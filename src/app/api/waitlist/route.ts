import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServiceSupabase } from "@/lib/supabase";

const schema = z.object({
  email: z.string().email(),
  desiredDestination: z.string().min(1),
  travelStyle: z.string().min(1),
  willingness: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const { error } = await getServiceSupabase().from("buyer_waitlist").insert({
      email: data.email,
      desired_destination: data.desiredDestination,
      travel_style: data.travelStyle,
      willingness: data.willingness,
    });

    if (error) {
      // 중복 이메일 처리
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "This email is already on the waitlist" },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "Failed to join waitlist" },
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
