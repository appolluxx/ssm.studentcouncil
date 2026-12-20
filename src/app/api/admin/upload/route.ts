import crypto from "crypto";
import { NextResponse } from "next/server";
import { resolveAdminActor } from "@/lib/auth/admin-guard";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/env";

const MAX_BYTES = 1_572_864; // 1.5 MB
const ALLOWED_TYPES = new Set(["image/webp", "image/png", "image/jpeg"]);

export async function POST(request: Request) {
  const actor = await resolveAdminActor();
  if (!actor.ok) {
    return NextResponse.json(
      { ok: false, message: actor.message },
      { status: actor.status }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, message: "กรุณาส่งไฟล์ภาพผ่าน multipart/form-data" },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, message: "ไม่พบไฟล์ภาพที่ต้องการอัปโหลด" },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { ok: false, message: "รองรับเฉพาะไฟล์ภาพ WebP, PNG หรือ JPEG เท่านั้น" },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { ok: false, message: "ขนาดไฟล์ภาพต้องไม่เกิน 1.5 MB" },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.type === "image/webp" ? "webp" : file.type === "image/png" ? "png" : "jpg";

  if (isSupabaseAdminConfigured()) {
    const admin = createAdminSupabase();
    if (admin) {
      const objectPath = `posters/${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
      const { error } = await admin.storage
        .from("public-media")
        .upload(objectPath, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (!error) {
        const { data: pub } = admin.storage
          .from("public-media")
          .getPublicUrl(objectPath);
        return NextResponse.json({
          ok: true,
          url: pub.publicUrl,
          sizeBytes: file.size,
          storage: "supabase",
        });
      }
    }
  }

  // Local Preview Mode fallback: return safe data URL
  const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
  return NextResponse.json({
    ok: true,
    url: dataUrl,
    sizeBytes: file.size,
    storage: "local-preview",
  });
}
