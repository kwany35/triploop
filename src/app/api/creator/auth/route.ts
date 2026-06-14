import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServiceSupabase } from "@/lib/supabase";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = schema.parse(body);

    const supabase = getServiceSupabase();
    const { data, error } = await supabase
      .from("creators")
      .select("id, email, name, username, bio, avatar_url, country")
      .eq("email", email.toLowerCase())
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "No creator account found for this email." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      creator: {
        id: data.id,
        email: data.email,
        name: data.name,
        username: data.username,
        bio: data.bio,
        avatarUrl: data.avatar_url,
        country: data.country,
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid email." }, { status: 400 });
    }
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}
