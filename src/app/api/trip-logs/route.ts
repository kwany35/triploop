import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServiceSupabase } from "@/lib/supabase";
import { LOG_CATEGORIES } from "@/lib/constants";

// 정책 변경: 로그 제출 즉시 포인트를 지급하지 않는다.
// Why: admin 승인 전 부정 로그로 포인트가 적립되면 검증 목표(신뢰 기반 정보 축적)가 무너짐.
// 지금은 status='pending'으로만 저장하고, points_awarded=0으로 남겨둠.
// 실제 지급은 /api/admin/trip-logs/[logId] 에서 status='approved' 처리 시 일어남.

const schema = z.object({
  userTripId: z.string().uuid(),
  buyerUuid: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(10).max(5000),
  actualTotalCost: z.number().min(0).max(1_000_000),
  photoUrls: z.array(z.string().url()).max(5).default([]),
  primaryCategory: z.enum(LOG_CATEGORIES),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const supabase = getServiceSupabase();

    // 소유자 검증: user_trip이 정말 이 buyer의 것인지 서버에서 확인
    const { data: trip, error: tripError } = await supabase
      .from("user_trips")
      .select("id, status, buyer_uuid")
      .eq("id", data.userTripId)
      .eq("buyer_uuid", data.buyerUuid)
      .single();

    if (tripError || !trip) {
      return NextResponse.json({ error: "Trip not found or access denied" }, { status: 404 });
    }

    // 이미 로그가 올라가있는 trip은 차단 (status === 'log_uploaded' 또는 partial unique index가 catch)
    if (trip.status === "log_uploaded") {
      return NextResponse.json({ error: "Log already uploaded for this trip" }, { status: 409 });
    }

    // 로그 생성 (status='pending', points_awarded=0)
    const { data: log, error: logError } = await supabase
      .from("trip_logs")
      .insert({
        user_trip_id: data.userTripId,
        buyer_uuid: data.buyerUuid,
        rating: data.rating,
        comment: data.comment,
        actual_total_cost: data.actualTotalCost,
        photo_urls: data.photoUrls,
        primary_category: data.primaryCategory,
        status: "pending",
        points_awarded: 0,
      })
      .select("id")
      .single();

    if (logError || !log) {
      // partial unique index 위반(동일 user_trip에 이미 non-rejected log) → 409로 변환
      if (logError?.code === "23505") {
        return NextResponse.json(
          { error: "An active log already exists for this trip." },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: "Failed to save log" }, { status: 500 });
    }

    // 여행 상태 표기만 갱신 (포인트는 아직 지급 X)
    await supabase
      .from("user_trips")
      .update({ status: "log_uploaded", updated_at: new Date().toISOString() })
      .eq("id", data.userTripId);

    return NextResponse.json(
      {
        success: true,
        logId: log.id,
        message: "Log submitted. Points will be credited after admin review.",
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
