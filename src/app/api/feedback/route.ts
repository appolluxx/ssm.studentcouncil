import { NextResponse } from "next/server";
import { createFeedbackSchema } from "@/lib/validation/schemas";
import {
  createFeedbackTicket,
  lookupFeedbackTicket,
} from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("ticketCode") || "";
  if (!code.trim()) {
    return NextResponse.json(
      { ok: false, message: "กรุณาระบุรหัสติดตามเรื่อง" },
      { status: 400 }
    );
  }

  const ticket = await lookupFeedbackTicket(code);
  if (!ticket) {
    return NextResponse.json(
      { ok: false, message: "ไม่พบรหัสติดตามเรื่องนี้ในระบบ" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, ticket });
}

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

  const parsed = createFeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "กรุณากรอกข้อมูลให้ครบถ้วน",
      },
      { status: 400 }
    );
  }

  const ticket = await createFeedbackTicket({
    category: parsed.data.category,
    title: parsed.data.title,
    detail: parsed.data.detail,
    location: parsed.data.location,
    attachmentUrl: parsed.data.attachmentUrl,
    isAnonymousPublic: parsed.data.isAnonymousPublic,
  });

  return NextResponse.json(
    {
      ok: true,
      ticket,
      message: `รับเรื่องเรียบร้อยแล้ว รหัสติดตามของคุณคือ ${ticket.ticketCode}`,
    },
    { status: 201 }
  );
}
