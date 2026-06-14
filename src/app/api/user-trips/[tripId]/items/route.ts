import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServiceSupabase } from "@/lib/supabase";

const schema = z.object({
  itemId: z.string().uuid(),
  isCompleted: z.boolean(),
  actualCost: z.number().min(0).nullable().optional(),
  buyerUuid: z.string().uuid(),
});

// PATCH /api/user-trips/<tripId>/items — 아이템 체크 및 실제 비용 업데이트
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const { tripId } = await params;

  try {
    const body = await req.json();
    const data = schema.parse(body);

    const supabase = getServiceSupabase();

    // 소유자 검증
    const { data: trip } = await supabase
      .from("user_trips")
      .select("id, status")
      .eq("id", tripId)
      .eq("buyer_uuid", data.buyerUuid)
      .single();

    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    // 아이템 업데이트
    const updatePayload: Record<string, unknown> = { is_completed: data.isCompleted };
    if (data.actualCost !== undefined) {
      updatePayload.actual_cost = data.actualCost;
    }

    const { error: itemError } = await supabase
      .from("user_trip_items")
      .update(updatePayload)
      .eq("id", data.itemId)
      .eq("user_trip_id", tripId);

    if (itemError) {
      return NextResponse.json({ error: "Failed to update item" }, { status: 500 });
    }

    // 전체 진행률 재계산
    const { data: allItems } = await supabase
      .from("user_trip_items")
      .select("is_completed")
      .eq("user_trip_id", tripId);

    const total = allItems?.length ?? 0;
    const completed = allItems?.filter((i: { is_completed: boolean }) => i.is_completed).length ?? 0;
    const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

    // 여행 상태 + 진행률 업데이트
    const newStatus =
      progressPercent === 100
        ? "completed"
        : progressPercent > 0
        ? "in_progress"
        : "purchased";

    await supabase
      .from("user_trips")
      .update({ progress_percent: progressPercent, status: newStatus })
      .eq("id", tripId);

    return NextResponse.json({ success: true, progressPercent, status: newStatus });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input", details: err.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
