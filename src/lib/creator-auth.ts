import { NextRequest } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";

export interface CreatorProfile {
  id: string;
  email: string;
  name: string;
  username: string;
  bio: string;
  avatarUrl: string;
  country: string;
}

// x-creator-id 헤더의 UUID로 creators 테이블 조회
export async function getCreatorFromRequest(
  req: NextRequest
): Promise<CreatorProfile | null> {
  const creatorId = req.headers.get("x-creator-id");
  if (!creatorId) return null;

  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from("creators")
    .select("id, email, name, username, bio, avatar_url, country")
    .eq("id", creatorId)
    .single();

  if (error || !data) return null;

  return {
    id: data.id as string,
    email: data.email as string,
    name: data.name as string,
    username: data.username as string,
    bio: data.bio as string,
    avatarUrl: data.avatar_url as string,
    country: data.country as string,
  };
}
