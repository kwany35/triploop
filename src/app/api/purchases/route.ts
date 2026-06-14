import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServiceSupabase } from "@/lib/supabase";
import { fetchTripForPurchase } from "@/lib/trips";
import {
  POINTS_PER_DOLLAR,
  POINTS_EARN_RATE,
  MAX_DISCOUNT_RATE,
  CURRENCY,
} from "@/lib/constants";

// 결제 라우트는 클라이언트가 보낸 할인 금액이나 최종 가격을 신뢰하지 않는다.
// Why: trip 가격·최대 할인·잔액·최종 가격을 전부 서버에서 다시 계산해야 위변조를 막을 수 있음.

const schema = z.object({
  email: z.string().email(),
  tripSlug: z.string().min(1),
  pointsToUse: z.number().int().min(0).max(1_000_000).default(0),
  buyerUuid: z.string().uuid().nullable().optional(),
});

interface PointRow {
  amount: number;
}

export async function POST(req: NextRequest) {
  let createdPurchaseId: string | null = null;
  let createdUserTripId: string | null = null;
  const supabase = getServiceSupabase();

  try {
    const body = await req.json();
    const data = schema.parse(body);

    const trip = await fetchTripForPurchase(data.tripSlug);
    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }
    if (trip.price < 0) {
      return NextResponse.json({ error: "Invalid trip price" }, { status: 500 });
    }

    const buyerUuid: string = data.buyerUuid ?? crypto.randomUUID();

    // 1) 서버에서 최대 할인 한도 계산 (클라이언트 값 무시)
    const maxDiscount = Math.floor(trip.price * MAX_DISCOUNT_RATE * POINTS_PER_DOLLAR);
    const pointsToUse = Math.max(0, Math.min(data.pointsToUse, maxDiscount));

    // 2) 잔액 검증 (서버에서 ledger 합산 — 클라이언트가 보낸 balance 신뢰 불가)
    if (pointsToUse > 0) {
      const { data: pointRows, error: pointsFetchError } = await supabase
        .from("points")
        .select("amount")
        .eq("buyer_uuid", buyerUuid);

      if (pointsFetchError) {
        return NextResponse.json({ error: "Failed to read points balance" }, { status: 500 });
      }

      const balance = (pointRows ?? []).reduce(
        (sum: number, row: PointRow) => sum + row.amount,
        0
      );

      if (balance < pointsToUse) {
        // 잔액 부족 시 0으로 fallback (UX) — 또는 400 에러로 차단할 수도 있음. 현 정책은 차단.
        return NextResponse.json(
          { error: "Insufficient points balance" },
          { status: 400 }
        );
      }
    }

    // 3) 최종 금액 — 절대 음수 불가
    const discount = pointsToUse / POINTS_PER_DOLLAR;
    const finalAmount = Math.max(0, Number((trip.price - discount).toFixed(2)));

    // 4) 중복 구매 가드: 같은 buyer + 같은 slug + 최근 5초 이내 row가 있으면 차단
    //    (네트워크 더블 제출이나 React 더블 클릭 방어용 idempotency)
    const fiveSecondsAgo = new Date(Date.now() - 5_000).toISOString();
    const { data: recent } = await supabase
      .from("purchases")
      .select("id")
      .eq("buyer_uuid", buyerUuid)
      .eq("trip_slug", trip.slug)
      .gte("created_at", fiveSecondsAgo)
      .limit(1);

    if (recent && recent.length > 0) {
      return NextResponse.json(
        { error: "Duplicate purchase detected. Please wait a moment." },
        { status: 429 }
      );
    }

    // 5) purchase 생성
    const { data: purchase, error: purchaseError } = await supabase
      .from("purchases")
      .insert({
        email: data.email,
        trip_id: trip.id,
        trip_slug: trip.slug,
        buyer_uuid: buyerUuid,
        amount_usd: finalAmount,
        currency: CURRENCY,
        points_used: pointsToUse,
        status: "completed",
      })
      .select("id")
      .single();

    if (purchaseError || !purchase) {
      return NextResponse.json({ error: "Failed to create purchase" }, { status: 500 });
    }
    createdPurchaseId = purchase.id;

    // 6) user_trip 생성
    const { data: userTrip, error: tripError } = await supabase
      .from("user_trips")
      .insert({
        purchase_id: purchase.id,
        buyer_uuid: buyerUuid,
        trip_slug: trip.slug,
        trip_title: trip.title,
        trip_destination: trip.destination,
        trip_duration: trip.duration,
        cover_image_url: trip.coverImageUrl,
        status: "purchased",
        progress_percent: 0,
      })
      .select("id")
      .single();

    if (tripError || !userTrip) {
      throw new Error("user_trip insert failed");
    }
    createdUserTripId = userTrip.id;

    // 7) 템플릿 아이템 복사
    const itemRows = trip.items.map((item) => ({
      user_trip_id: userTrip.id,
      day_number: item.dayNumber,
      item_id: item.id,
      title: item.title,
      description: item.description,
      time: item.time,
      category: item.category,
      estimated_cost: item.estimatedCost,
      actual_cost: null,
      is_completed: false,
    }));

    const { error: itemsError } = await supabase.from("user_trip_items").insert(itemRows);
    if (itemsError) {
      throw new Error("items insert failed");
    }

    // 8) 포인트 ledger 기록 (사용분과 적립분 함께 INSERT — 부분 실패 시 보상 트랜잭션)
    const ledgerRows: Array<{
      buyer_uuid: string;
      amount: number;
      type: string;
      reference_id: string;
      description: string;
    }> = [];

    if (pointsToUse > 0) {
      ledgerRows.push({
        buyer_uuid: buyerUuid,
        amount: -pointsToUse,
        type: "used_discount",
        reference_id: purchase.id,
        description: `Used ${pointsToUse} points for ${trip.title}`,
      });
    }

    const pointsEarned = Math.floor(finalAmount * POINTS_EARN_RATE * POINTS_PER_DOLLAR);
    if (pointsEarned > 0) {
      ledgerRows.push({
        buyer_uuid: buyerUuid,
        amount: pointsEarned,
        type: "earned_purchase",
        reference_id: purchase.id,
        description: `Earned ${pointsEarned} points for purchasing ${trip.title}`,
      });
    }

    if (ledgerRows.length > 0) {
      const { error: ledgerError } = await supabase.from("points").insert(ledgerRows);
      if (ledgerError) {
        throw new Error("ledger insert failed");
      }
    }

    return NextResponse.json(
      {
        success: true,
        buyerUuid,
        userTripId: userTrip.id,
        finalAmount,
        pointsEarned,
        currency: CURRENCY,
      },
      { status: 201 }
    );
  } catch (err) {
    // 보상 트랜잭션: 중간 단계에서 만들어진 row들을 역순으로 정리
    // Why: Supabase는 단일 트랜잭션을 직접 노출하지 않으므로 보상 패턴이 가장 단순한 정합성 보장.
    try {
      if (createdUserTripId) {
        // user_trip 삭제 시 cascade로 items도 함께 삭제됨
        await supabase.from("user_trips").delete().eq("id", createdUserTripId);
      }
      if (createdPurchaseId) {
        await supabase.from("points").delete().eq("reference_id", createdPurchaseId);
        await supabase.from("purchases").delete().eq("id", createdPurchaseId);
      }
    } catch {
      // 정리 실패는 무시 — 운영에서 monitoring으로 catch
    }

    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Purchase failed. Please try again." }, { status: 500 });
  }
}
