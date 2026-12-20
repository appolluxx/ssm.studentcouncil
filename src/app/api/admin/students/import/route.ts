import { NextResponse } from "next/server";
import { resolveAdminActor } from "@/lib/auth/admin-guard";
import { importStudentsCsvSchema } from "@/lib/validation/schemas";
import { importStudentsCsv } from "@/lib/data/repository";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "รูปแบบข้อมูลไม่ถูกต้อง" },
      { status: 400 }
    );
  }

  const parsed = importStudentsCsvSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูล CSV ไม่ถูกต้อง",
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

  const result = await importStudentsCsv({
    csvText: parsed.data.csvText,
    enforceStrictRoster: parsed.data.enforceStrictRoster,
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
    imported: result.imported,
    skipped: result.skipped,
    summary: result.summary,
    message: `นำเข้ารายชื่อนักเรียนเรียบร้อย ${result.imported} รายชื่อ`,
  });
}
