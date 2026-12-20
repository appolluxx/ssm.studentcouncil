import { NextResponse } from "next/server";
import { adminFeedbackUpdateSchema } from "@/lib/validation/schemas";
import { updateFeedbackTicketLocal } from "@/lib/data/store";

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

  const result = updateFeedbackTicketLocal({
    id,
    ...parsed.data,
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
