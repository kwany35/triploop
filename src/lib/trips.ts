// 서버 전용: Supabase에서 published 여행 데이터를 조회하는 함수 모음.
// Supabase 미설정 또는 오류 시 mock-data로 자동 fallback.

import { getServiceSupabase } from "@/lib/supabase";
import { MOCK_TRIPS } from "@/lib/mock-data";
import type { Trip, TripDay, TripItem, TravelerLog } from "@/types";

// purchases API가 user_trip_items 생성에 사용하는 간소화 타입
export interface TripForPurchase {
  id: string;
  slug: string;
  title: string;
  destination: string;
  duration: number;
  coverImageUrl: string;
  price: number;
  items: PurchaseTripItem[];
}

export interface PurchaseTripItem {
  id: string;
  dayNumber: number;
  title: string;
  description: string;
  time: string | null;
  category: string;
  estimatedCost: number | null;
}

function itemsToTripDays(
  items: Array<{
    id: string;
    day_number: number;
    sort_order: number;
    time: string | null;
    title: string;
    description: string;
    estimated_cost: number | null;
    category: string;
  }>
): TripDay[] {
  const byDay = new Map<number, typeof items>();
  for (const item of items) {
    const bucket = byDay.get(item.day_number) ?? [];
    bucket.push(item);
    byDay.set(item.day_number, bucket);
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => a - b)
    .map(([dayNumber, dayItems]) => ({
      dayNumber,
      title: `Day ${dayNumber}`,
      items: dayItems
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((item) => ({
          id: item.id,
          time: item.time ?? undefined,
          title: item.title,
          description: item.description,
          estimatedCost: item.estimated_cost ?? undefined,
          category: item.category as TripItem["category"],
        })),
    }));
}

type DbTripRow = {
  id: string;
  slug: string;
  title: string;
  destination: string;
  cover_image_url: string;
  price: number;
  duration: number;
  travel_styles: string[];
  short_description: string;
  full_description: string;
  created_at: string;
  creators: {
    id: string;
    username: string;
    name: string;
    bio: string;
    avatar_url: string;
    country: string;
  };
};

function buildTrip(
  row: DbTripRow,
  days: TripDay[],
  travelerLogs: TravelerLog[],
  totalBuyers: number
): Trip {
  const c = row.creators;
  const avgRating =
    travelerLogs.length > 0
      ? Math.round(
          (travelerLogs.reduce((s, l) => s + l.rating, 0) / travelerLogs.length) * 10
        ) / 10
      : 0;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    destination: row.destination,
    coverImageUrl: row.cover_image_url,
    price: Number(row.price),
    duration: row.duration,
    travelStyles: (row.travel_styles ?? []) as Trip["travelStyles"],
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    creator: {
      id: c.id,
      username: c.username,
      name: c.name,
      bio: c.bio,
      avatarUrl: c.avatar_url || "https://i.pravatar.cc/150?img=1",
      country: c.country,
      socialLinks: {},
      followerCount: 0,
      tripsPublished: 0,
    },
    days,
    travelerLogs,
    rating: avgRating,
    totalBuyers,
    isVerified: travelerLogs.length > 0,
    publishedAt: row.created_at,
  };
}

const TRIP_SELECT =
  "id, slug, title, destination, cover_image_url, price, duration, travel_styles, short_description, full_description, created_at, creators(id, username, name, bio, avatar_url, country)";

// Explore 페이지용: published 여행 목록 (통계는 기본값 0)
export async function fetchPublishedTrips(): Promise<Trip[]> {
  try {
    const supabase = getServiceSupabase();
    const { data, error } = await supabase
      .from("creator_trips")
      .select(TRIP_SELECT)
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) return MOCK_TRIPS;

    return (data as unknown as DbTripRow[]).map((row) =>
      buildTrip(row, [], [], 0)
    );
  } catch {
    return MOCK_TRIPS;
  }
}

// Trip Detail + Checkout 페이지용: slug로 상세 조회
export async function fetchTripBySlug(slug: string): Promise<Trip | null> {
  try {
    const supabase = getServiceSupabase();
    const { data: row, error } = await supabase
      .from("creator_trips")
      .select(TRIP_SELECT)
      .eq("slug", slug)
      .eq("status", "published")
      .single();

    if (error || !row) {
      return MOCK_TRIPS.find((t) => t.slug === slug) ?? null;
    }

    const [{ data: items }, { data: userTrips }, { count: totalBuyers }] =
      await Promise.all([
        supabase
          .from("creator_trip_items")
          .select("id, day_number, sort_order, time, title, description, estimated_cost, category")
          .eq("trip_id", row.id)
          .order("day_number")
          .order("sort_order"),
        supabase.from("user_trips").select("id").eq("trip_slug", slug),
        supabase
          .from("purchases")
          .select("*", { count: "exact", head: true })
          .eq("trip_slug", slug),
      ]);

    const userTripIds = (userTrips ?? []).map((ut) => ut.id);
    const logs =
      userTripIds.length > 0
        ? (
            await supabase
              .from("trip_logs")
              .select("id, rating, comment, actual_total_cost, photo_urls, created_at")
              .in("user_trip_id", userTripIds)
              .eq("status", "approved")
              .order("created_at", { ascending: false })
          ).data ?? []
        : [];

    const travelerLogs: TravelerLog[] = logs.map((log) => ({
      id: log.id as string,
      buyerName: "Verified Buyer",
      tripDate: (log.created_at as string).slice(0, 7),
      rating: log.rating as number,
      comment: log.comment as string,
      photos: (log.photo_urls as string[]) ?? [],
      actualCost: Number(log.actual_total_cost),
    }));

    const days = itemsToTripDays(
      (items ?? []) as Parameters<typeof itemsToTripDays>[0]
    );

    return buildTrip(
      row as unknown as DbTripRow,
      days,
      travelerLogs,
      totalBuyers ?? 0
    );
  } catch {
    return MOCK_TRIPS.find((t) => t.slug === slug) ?? null;
  }
}

// purchases API 전용: trip 가격·아이템 조회 (Trip 전체 빌드 불필요)
export async function fetchTripForPurchase(
  slug: string
): Promise<TripForPurchase | null> {
  try {
    const supabase = getServiceSupabase();
    const { data: row, error } = await supabase
      .from("creator_trips")
      .select("id, slug, title, destination, duration, cover_image_url, price")
      .eq("slug", slug)
      .eq("status", "published")
      .single();

    if (!error && row) {
      const { data: items } = await supabase
        .from("creator_trip_items")
        .select("id, day_number, time, title, description, estimated_cost, category")
        .eq("trip_id", row.id)
        .order("day_number")
        .order("sort_order");

      return {
        id: row.id as string,
        slug: row.slug as string,
        title: row.title as string,
        destination: row.destination as string,
        duration: row.duration as number,
        coverImageUrl: row.cover_image_url as string,
        price: Number(row.price),
        items: (items ?? []).map((item) => ({
          id: item.id as string,
          dayNumber: item.day_number as number,
          title: item.title as string,
          description: item.description as string,
          time: (item.time as string | null) ?? null,
          category: item.category as string,
          estimatedCost: item.estimated_cost != null ? Number(item.estimated_cost) : null,
        })),
      };
    }
  } catch {
    // Supabase 미설정 시 mock fallback
  }

  const mock = MOCK_TRIPS.find((t) => t.slug === slug);
  if (!mock) return null;
  return {
    id: mock.id,
    slug: mock.slug,
    title: mock.title,
    destination: mock.destination,
    duration: mock.duration,
    coverImageUrl: mock.coverImageUrl,
    price: mock.price,
    items: mock.days.flatMap((day) =>
      day.items.map((item) => ({
        id: item.id,
        dayNumber: day.dayNumber,
        title: item.title,
        description: item.description,
        time: item.time ?? null,
        category: item.category,
        estimatedCost: item.estimatedCost ?? null,
      }))
    ),
  };
}
