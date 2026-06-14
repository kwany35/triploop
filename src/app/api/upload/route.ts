import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServiceSupabase } from "@/lib/supabase";
import {
  MAX_PHOTOS_PER_LOG,
  MAX_FILE_BYTES,
  ALLOWED_IMAGE_MIME_TYPES,
} from "@/lib/constants";

const BUCKET = "trip-photos";

// 업로드는 trip log 흐름에서만 호출되며, 호출 시 buyer_uuid를 함께 전달받아 최소한의 신원 확인을 한다.
// Why: 인증 없이 누구나 무한 업로드할 수 있으면 스토리지 비용 폭주 + XSS 호스팅 위험.
// 완전한 RBAC는 MVP 범위 밖이지만, buyer가 자신의 user_trip을 갖고 있는지로 1차 게이트 부여.

const ALLOWED = new Set<string>(ALLOWED_IMAGE_MIME_TYPES);

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    const buyerUuidRaw = formData.get("buyerUuid");

    const buyerUuidParsed = z.string().uuid().safeParse(buyerUuidRaw);
    if (!buyerUuidParsed.success) {
      return NextResponse.json({ error: "buyerUuid required" }, { status: 400 });
    }

    if (!files.length) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }
    if (files.length > MAX_PHOTOS_PER_LOG) {
      return NextResponse.json(
        { error: `Maximum ${MAX_PHOTOS_PER_LOG} files allowed` },
        { status: 400 }
      );
    }

    const supabase = getServiceSupabase();

    // 1차 게이트: 이 buyer_uuid가 실제로 user_trip을 보유하고 있는지 확인
    const { data: trips, error: tripsError } = await supabase
      .from("user_trips")
      .select("id")
      .eq("buyer_uuid", buyerUuidParsed.data)
      .limit(1);

    if (tripsError) {
      return NextResponse.json({ error: "Auth check failed" }, { status: 500 });
    }
    if (!trips || trips.length === 0) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const urls: string[] = [];

    for (const file of files) {
      if (!ALLOWED.has(file.type)) {
        return NextResponse.json(
          { error: `Invalid file type: ${file.type}` },
          { status: 400 }
        );
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: "File too large (max 5MB per image)" },
          { status: 400 }
        );
      }

      const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      // 파일명에 buyer_uuid prefix를 넣어 객체 단위로 소유권 추적 가능하게 함
      const path = `logs/${buyerUuidParsed.data}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${ext || "jpg"}`;
      const buffer = Buffer.from(await file.arrayBuffer());

      const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, {
        contentType: file.type,
        upsert: false,
      });

      if (error) {
        return NextResponse.json(
          { error: "Upload failed. Check Supabase Storage bucket." },
          { status: 500 }
        );
      }

      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      urls.push(data.publicUrl);
    }

    return NextResponse.json({ urls });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
