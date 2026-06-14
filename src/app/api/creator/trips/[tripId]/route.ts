import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCreatorFromRequest } from "@/lib/creator-auth";
import { getServiceSupabase } from "@/lib/supabase";

const itemSchema = z.object({
  dayNumber: z.number().int().min(1),
  sortOrder: z.number().int().min(0),
  time: z.string().optional(),
  title: z.string().min(1),
  description: z.string(),
  estimatedCost: z.number().nullable().optional(),
  category: z.string(),
});

const tripSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  destination: z.string().min(1),
  coverImageUrl: z.string(),
  price: z.number().min(0),
  duration: z.number().int().min(1),
  travelStyles: z.array(z.string()),
  shortDescription: z.string(),
  fullDescription: z.string(),
  items: z.array(itemSchema),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const creator = await getCreatorFromRequest(req);
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { tripId } = await params;
  const supabase = getServiceSupabase();

  const { data: trip, error: tripError } = await supabase
    .from("creator_trips")
    .select("*")
    .eq("id", tripId)
    .eq("creator_id", creator.id)
    .single();

  if (tripError || !trip) {
    return NextResponse.json({ error: "Trip not found." }, { status: 404 });
  }

  const { data: items, error: itemsError } = await supabase
    .from("creator_trip_items")
    .select("*")
    .eq("trip_id", tripId)
    .order("day_number")
    .order("sort_order");

  if (itemsError) {
    return NextResponse.json({ error: "Failed to fetch items." }, { status: 500 });
  }

  return NextResponse.json({ trip, items: items ?? [] });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const creator = await getCreatorFromRequest(req);
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { tripId } = await params;

  try {
    const body = await req.json();
    const parsed = tripSchema.parse(body);
    const supabase = getServiceSupabase();

    const { error: updateError } = await supabase
      .from("creator_trips")
      .update({
        slug: parsed.slug,
        title: parsed.title,
        destination: parsed.destination,
        cover_image_url: parsed.coverImageUrl,
        price: parsed.price,
        duration: parsed.duration,
        travel_styles: parsed.travelStyles,
        short_description: parsed.shortDescription,
        full_description: parsed.fullDescription,
        updated_at: new Date().toISOString(),
      })
      .eq("id", tripId)
      .eq("creator_id", creator.id);

    if (updateError) {
      return NextResponse.json({ error: "Failed to update trip." }, { status: 500 });
    }

    // 기존 아이템 전체 삭제 후 재삽입
    await supabase.from("creator_trip_items").delete().eq("trip_id", tripId);

    if (parsed.items.length > 0) {
      const rows = parsed.items.map((item) => ({
        trip_id: tripId,
        day_number: item.dayNumber,
        sort_order: item.sortOrder,
        time: item.time ?? null,
        title: item.title,
        description: item.description,
        estimated_cost: item.estimatedCost ?? null,
        category: item.category,
      }));

      const { error: itemsError } = await supabase
        .from("creator_trip_items")
        .insert(rows);

      if (itemsError) {
        return NextResponse.json({ error: "Failed to save items." }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid trip data." }, { status: 400 });
    }
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}
