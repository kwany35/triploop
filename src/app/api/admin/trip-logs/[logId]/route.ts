import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminKey } from "@/lib/admin-auth";
import { getServiceSupabase } from "@/lib/supabase";
import { calculateLogPoints } from "@/lib/points";

// admin이 trip_log를 승인/거절할 때만 포인트가 움직인다.
// Why: 즉시 지급 정책을 폐기. 부정 로그 방지 + 동일 로그에 대한 중복 지급 차단을 서버에서 강제.

const schema = z.object({
  status: z.enum(["approved", "rejected"]),
});

interface LogRow {
  id: string;
  buyer_uuid: string;
  status: "pending" | "approved" | "rejected";
  primary_category: string;
  comment: string;
  actual_total_cost: number;
  points_awarded: number;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ logId: string }> }
) {
  if (!verifyAdminKey(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { logId } = await params;
    const body = await req.json();
    const { status: nextStatus } = schema.parse(body);

    const supabase = getServiceSupabase();

    // 현재 상태를 먼저 fetch — pending에서만 transition 허용
    const { data: log, error: fetchError } = await supabase
      .from("trip_logs")
      .select("id, buyer_uuid, status, primary_category, comment, actual_total_cost, points_awarded")
      .eq("id", logId)
      .single<LogRow>();

    if (fetchError || !log) {
      return NextResponse.json({ error: "Log not found" }, { status: 404 });
    }

    // 이미 처리된 로그는 변경 불가 (중복 지급/취소 방지)
    if (log.status !== "pending") {
      return NextResponse.json(
        { error: `Log already ${log.status} and cannot be changed.` },
        { status: 409 }
      );
    }

    if (nextStatus === "rejected") {
      const { error } = await supabase
        .from("trip_logs")
        .update({
          status: "rejected",
          reviewed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", logId)
        .eq("status", "pending"); // 동시성 가드

      if (error) {
        return NextResponse.json({ error: "Update failed" }, { status: 500 });
      }
      return NextResponse.json({ success: true, status: "rejected", pointsAwarded: 0 });
    }

    // === approved 경로: 서버에서 포인트 계산 ===
    const breakdown = calculateLogPoints({
      primaryCategory: log.primary_category,
      commentLength: log.comment.length,
      actualTotalCost: Number(log.actual_total_cost),
    });

    // 1) trip_log status·points_awarded 갱신을 동시성 가드와 함께 수행
    const { data: updated, error: updateError } = await supabase
      .from("trip_logs")
      .update({
        status: "approved",
        points_awarded: breakdown.total,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", logId)
      .eq("status", "pending")  // 다른 admin이 동시에 처리한 경우 0 row 반환 → 안전
      .select("id")
      .single();

    if (updateError || !updated) {
      return NextResponse.json(
        { error: "Log status changed concurrently. Refresh and retry." },
        { status: 409 }
      );
    }

    // 2) 포인트 적립 (0 이상이면 ledger row 추가)
    if (breakdown.total > 0) {
      const { error: pointsError } = await supabase.from("points").insert({
        buyer_uuid: log.buyer_uuid,
        amount: breakdown.total,
        type: "earned_log",
        reference_id: log.id,
        description: `Trip log approved: ${log.primary_category} +${breakdown.total} pts`,
      });

      // 적립 실패 시 trip_log 상태 롤백 (보상 트랜잭션)
      if (pointsError) {
        await supabase
          .from("trip_logs")
          .update({
            status: "pending",
            points_awarded: 0,
            reviewed_at: null,
          })
          .eq("id", logId);
        return NextResponse.json({ error: "Failed to credit points. Rolled back." }, { status: 500 });
      }
    }

    return NextResponse.json({
      success: true,
      status: "approved",
      pointsAwarded: breakdown.total,
      breakdown,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
