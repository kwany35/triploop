import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCreatorFromRequest } from "@/lib/creator-auth";
import { getServiceSupabase } from "@/lib/supabase";

const schema = z.object({
  status: z.enum(["draft", "published"]),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tripId: string }> }
) {
  const creator = await getCreatorFromRequest(req);
  if (!creator) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { tripId } = await params;
    const body = await req.json();
    const { status } = schema.parse(body);

    const supabase = getServiceSupabase();
    const { error } = await supabase
      .from("creator_trips")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", tripId)
      .eq("creator_id", creator.id);

    if (error) {
      return NextResponse.json({ error: "Failed to update status." }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}
