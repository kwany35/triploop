import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServiceSupabase } from "@/lib/supabase";

// GET /api/user-trips?uuid=<buyerUuid>
// Why: buyer_uuid 형식이 UUID인지 서버에서 강제 — 임의 문자열로 row 열거 시도를 차단.
export async function GET(req: NextRequest) {
  const uuid = req.nextUrl.searchParams.get("uuid");
  const parsed = z.string().uuid().safeParse(uuid);
  if (!parsed.success) {
    return NextResponse.json({ error: "valid uuid required" }, { status: 400 });
  }

  try {
    const { data, error } = await getServiceSupabase()
      .from("user_trips")
      .select("*")
      .eq("buyer_uuid", parsed.data)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Failed to fetch trips" }, { status: 500 });
    }

    return NextResponse.json({ trips: data ?? [] });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
