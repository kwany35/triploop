// 서버 전용: Creator 프로필 페이지용 DB 조회 함수
// Supabase 미설정 또는 오류 시 mock-data로 자동 fallback

import { getServiceSupabase } from "@/lib/supabase";
import { MOCK_CREATORS, MOCK_TRIPS } from "@/lib/mock-data";
import type { Creator, Trip } from "@/types";

export interface CreatorProfileData {
  creator: Creator;
  trips: Trip[];
  totalLogs: number;
  totalBuyers: number;
}

function mockFallback(username: string): CreatorProfileData | null {
  const creator = MOCK_CREATORS.find((c) => c.username === username);
  if (!creator) return null;
  const trips = MOCK_TRIPS.filter((t) => t.creator.username === username);
  return {
    creator,
    trips,
    totalLogs: trips.reduce((acc, t) => acc + t.travelerLogs.length, 0),
    totalBuyers: trips.reduce((acc, t) => acc + t.totalBuyers, 0),
  };
}

export async function fetchCreatorProfile(
  username: string
): Promise<CreatorProfileData | null> {
  try {
    const supabase = getServiceSupabase();

    const { data: row, error } = await supabase
      .from("creators")
      .select("id, username, name, bio, avatar_url, country")
      .eq("username", username)
      .single();

    if (error || !row) return mockFallback(username);

    const { data: tripRows } = await supabase
      .from("creator_trips")
      .select(
        "id, slug, title, destination, cover_image_url, price, duration, travel_styles, short_description, full_description, created_at"
      )
      .eq("creator_id", row.id)
      .eq("status", "published")
      .order("created_at", { ascending: false });

    const creator: Creator = {
      id: row.id as string,
      username: row.username as string,
      name: row.name as string,
      bio: (row.bio as string) || "",
      avatarUrl: (row.avatar_url as string) || "https://i.pravatar.cc/150?img=1",
      country: (row.country as string) || "",
      socialLinks: {},
      followerCount: 0,
      tripsPublished: tripRows?.length ?? 0,
    };

    const trips: Trip[] = (tripRows ?? []).map((t) => ({
      id: t.id as string,
      slug: t.slug as string,
      title: t.title as string,
      destination: t.destination as string,
      coverImageUrl: (t.cover_image_url as string) || "",
      price: Number(t.price),
      duration: t.duration as number,
      travelStyles: ((t.travel_styles as string[]) ?? []) as Trip["travelStyles"],
      shortDescription: (t.short_description as string) || "",
      fullDescription: (t.full_description as string) || "",
      creator,
      days: [],
      travelerLogs: [],
      rating: 0,
      totalBuyers: 0,
      isVerified: false,
      publishedAt: t.created_at as string,
    }));

    let totalLogs = 0;
    let totalBuyers = 0;

    const slugs = trips.map((t) => t.slug);
    if (slugs.length > 0) {
      const [{ count: buyerCount }, { data: userTrips }] = await Promise.all([
        supabase
          .from("purchases")
          .select("*", { count: "exact", head: true })
          .in("trip_slug", slugs),
        supabase.from("user_trips").select("id").in("trip_slug", slugs),
      ]);
      totalBuyers = buyerCount ?? 0;

      const userTripIds = (userTrips ?? []).map((ut) => ut.id as string);
      if (userTripIds.length > 0) {
        const { count: logCount } = await supabase
          .from("trip_logs")
          .select("*", { count: "exact", head: true })
          .in("user_trip_id", userTripIds)
          .eq("status", "approved");
        totalLogs = logCount ?? 0;
      }
    }

    return { creator, trips, totalLogs, totalBuyers };
  } catch {
    return mockFallback(username);
  }
}
