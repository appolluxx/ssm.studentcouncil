import { NextResponse } from "next/server";
import { resolveAdminActor } from "@/lib/auth/admin-guard";
import { exportPortalBackup } from "@/lib/data/repository";
import type { AdminRole } from "@/types/portal";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roleParam = searchParams.get("actorRole") as AdminRole | null;

  const actor = await resolveAdminActor({
    actorRole:
      roleParam === "editor" ||
      roleParam === "approver" ||
      roleParam === "super_admin"
        ? roleParam
        : "super_admin",
  });
  if (!actor.ok) {
    return NextResponse.json(
      { ok: false, message: actor.message },
      { status: actor.status }
    );
  }

  const result = await exportPortalBackup(actor.actorRole);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.status }
    );
  }

  return new NextResponse(JSON.stringify(result, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="ssm-council-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
