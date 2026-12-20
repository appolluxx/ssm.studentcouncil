import { NextResponse } from "next/server";
import { resolveAdminActor } from "@/lib/auth/admin-guard";
import { runInstagramCalendarAiSync } from "@/lib/data/repository";
import type { AdminRole } from "@/types/portal";

export async function POST(request: Request) {
  let body: { actorName?: string; actorRole?: AdminRole } = {};
  try {
    body = await request.json();
  } catch {
    // Allow empty body
  }

  const actor = await resolveAdminActor({
    actorName: body.actorName,
    actorRole: body.actorRole,
  });
  if (!actor.ok) {
    return NextResponse.json(
      { ok: false, message: actor.message },
      { status: actor.status }
    );
  }

  if (actor.actorRole === "editor") {
    return NextResponse.json(
      {
        ok: false,
        message: "เฉพาะ Approver หรือ Super Admin เท่านั้นที่สั่งให้ AI สแกนลงปฏิทินได้",
      },
      { status: 403 }
    );
  }

  const result = await runInstagramCalendarAiSync({
    force: true,
    actorName: actor.actorName,
    actorRole: actor.actorRole,
  });

  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
