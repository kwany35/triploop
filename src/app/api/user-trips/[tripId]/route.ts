import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServiceSupabase } from "@/lib/supabase";

// GET /api/user-trips/<tripId>?uuid=<buyerUuid>
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const { tripId } = await params;
  const uuid = req.nextUrl.searchParams.get("uuid");

  // tripId·uuid 둘 다 UUID 형식 강제 (열거 차단)
  const tripIdParsed = z.string().uuid().safeParse(tripId);
  const uuidParsed = z.string().uuid().safeParse(uuid);
  if (!tripIdParsed.success || !uuidParsed.success) {
    return NextResponse.json({ error: "valid uuid required" }, { status: 400 });
  }

  try {
    const supabase = getServiceSupabase();

    const { data: trip, error: tripError } = await supabase
      .from("user_trips")
      .select("*")
      .eq("id", tripId)
      .eq("buyer_uuid", uuid)
      .single();

    if (tripError || !trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    const { data: items, error: itemsError } = await supabase
      .from("user_trip_items")
      .select("*")
      .eq("user_trip_id", tripId)
      .order("day_number", { ascending: true });

    if (itemsError) {
      return NextResponse.json({ error: "Failed to fetch items" }, { status: 500 });
    }

    return NextResponse.json({ trip, items: items ?? [] });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
