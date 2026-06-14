import { NextRequest, NextResponse } from "next/server";
import { verifyAdminKey } from "@/lib/admin-auth";
import { getServiceSupabase } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  if (!verifyAdminKey(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = getServiceSupabase();

    const { data, error } = await supabase
      .from("trip_logs")
      .select(`
        id,
        buyer_uuid,
        rating,
        comment,
        actual_total_cost,
        photo_urls,
        primary_category,
        points_awarded,
        status,
        created_at,
        user_trips (
          trip_title,
          trip_destination,
          trip_duration
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Database error" }, { status: 500 });
    }

    return NextResponse.json({ logs: data ?? [] });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
