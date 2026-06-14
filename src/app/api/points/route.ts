import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServiceSupabase } from "@/lib/supabase";

// GET /api/points?uuid=<buyerUuid>
// Why: 클라이언트가 받은 balance를 결제에 직접 신뢰하지 않도록, 이 라우트는 표시 전용임.
// 실제 결제 검증은 /api/purchases가 ledger를 다시 합산해서 수행.
export async function GET(req: NextRequest) {
  const uuid = req.nextUrl.searchParams.get("uuid");
  const parsed = z.string().uuid().safeParse(uuid);
  if (!parsed.success) {
    return NextResponse.json({ error: "valid uuid required" }, { status: 400 });
  }

  try {
    const { data, error } = await getServiceSupabase()
      .from("points")
      .select("*")
      .eq("buyer_uuid", parsed.data)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Failed to fetch points" }, { status: 500 });
    }

    const transactions = data ?? [];
    const balance = transactions.reduce(
      (sum: number, row: { amount: number }) => sum + row.amount,
      0
    );

    return NextResponse.json({ balance, transactions });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
