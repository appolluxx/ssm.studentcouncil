import { NextResponse } from "next/server";
import { resolveAdminActor } from "@/lib/auth/admin-guard";
import { adminSiteSettingsSchema } from "@/lib/validation/schemas";
import { updateSiteSettings } from "@/lib/data/repository";

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "รูปแบบข้อมูลไม่ถูกต้อง" },
      { status: 400 }
    );
  }

  const parsed = adminSiteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลการตั้งค่าไม่ถูกต้อง",
      },
      { status: 400 }
    );
  }

  const actor = await resolveAdminActor({
    actorName: parsed.data.actorName,
    actorRole: parsed.data.actorRole,
  });
  if (!actor.ok) {
    return NextResponse.json(
      { ok: false, message: actor.message },
      { status: actor.status }
    );
  }

  const { actorName: _a, actorRole: _r, ...settingsPatch } = parsed.data;
  void _a;
  void _r;

  const result = await updateSiteSettings({
    settings: settingsPatch,
    actorName: actor.actorName,
    actorRole: actor.actorRole,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.status }
    );
  }

  return NextResponse.json({
    ok: true,
    settings: result.settings,
    message: "บันทึกการตั้งค่าหน้าแรกเรียบร้อยแล้ว",
  });
}
