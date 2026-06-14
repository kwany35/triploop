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

export async function GET(req: NextRequest) {
  const creator = await getCreatorFromRequest(req);
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from("creator_trips")
    .select("id, slug, title, destination, cover_image_url, price, duration, status, created_at, updated_at")
    .eq("creator_id", creator.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Failed to fetch trips." }, { status: 500 });
  }

  return NextResponse.json({ trips: data ?? [] });
}

export async function POST(req: NextRequest) {
  const creator = await getCreatorFromRequest(req);
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = tripSchema.parse(body);
    const supabase = getServiceSupabase();

    const { data: trip, error: tripError } = await supabase
      .from("creator_trips")
      .insert({
        creator_id: creator.id,
        slug: parsed.slug,
        title: parsed.title,
        destination: parsed.destination,
        cover_image_url: parsed.coverImageUrl,
        price: parsed.price,
        duration: parsed.duration,
        travel_styles: parsed.travelStyles,
        short_description: parsed.shortDescription,
        full_description: parsed.fullDescription,
        status: "draft",
      })
      .select("id")
      .single();

    if (tripError || !trip) {
      return NextResponse.json({ error: "Failed to create trip." }, { status: 500 });
    }

    if (parsed.items.length > 0) {
      const rows = parsed.items.map((item) => ({
        trip_id: trip.id,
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

    return NextResponse.json({ success: true, tripId: trip.id }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid trip data." }, { status: 400 });
    }
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}
