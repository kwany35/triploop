import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServiceSupabase } from "@/lib/supabase";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  country: z.string().min(2),
  platform: z.string().min(1),
  socialLink: z.string().url(),
  followerSize: z.string().min(1),
  mainDestinations: z.string().min(5),
  whySell: z.string().min(20),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const { error } = await getServiceSupabase().from("creator_applications").insert({
      name: data.name,
      email: data.email,
      country: data.country,
      platform: data.platform,
      social_link: data.socialLink,
      follower_size: data.followerSize,
      main_destinations: data.mainDestinations,
      why_sell: data.whySell,
      status: "pending",
    });

    if (error) {
      return NextResponse.json(
        { error: "Failed to save application" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
