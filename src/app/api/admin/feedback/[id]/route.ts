import { NextResponse } from "next/server";
import { resolveAdminActor } from "@/lib/auth/admin-guard";
import { adminFeedbackUpdateSchema } from "@/lib/validation/schemas";
import { updateFeedbackTicket } from "@/lib/data/repository";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "รูปแบบข้อมูลไม่ถูกต้อง" },
      { status: 400 }
    );
  }

  const parsed = adminFeedbackUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง",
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

  const result = await updateFeedbackTicket({
    id,
    status: parsed.data.status,
    councilReply: parsed.data.councilReply,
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
    ticket: result.ticket,
    message: "อัปเดตสถานะเรื่องร้องเรียนเรียบร้อยแล้ว",
  });
}
