import { NextResponse } from "next/server";
import {
  createAdminEventSchema,
  createAdminNewsSchema,
} from "@/lib/validation/schemas";
import {
  createAdminEventLocal,
  createAdminNewsLocal,
  getAdminSnapshot,
} from "@/lib/data/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    ...getAdminSnapshot(),
  });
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

  const entityType =
    typeof body === "object" && body !== null && "entityType" in body
      ? (body as { entityType?: unknown }).entityType
      : undefined;

  if (entityType === "news") {
    const parsed = createAdminNewsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          message: parsed.error.issues[0]?.message || "ข้อมูลข่าวไม่ครบถ้วน",
        },
        { status: 400 }
      );
    }
    const item = createAdminNewsLocal(parsed.data);
    return NextResponse.json(
      {
        ok: true,
        item,
        message: parsed.data.submitForReview
          ? "บันทึกและส่งตรวจขออนุมัติเรียบร้อยแล้ว"
          : "บันทึกร่างข่าวเรียบร้อยแล้ว",
      },
      { status: 201 }
    );
  }

  if (entityType === "event") {
    const parsed = createAdminEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          message: parsed.error.issues[0]?.message || "ข้อมูลกิจกรรมไม่ครบถ้วน",
        },
        { status: 400 }
      );
    }
    const item = createAdminEventLocal(parsed.data);
    return NextResponse.json(
      {
        ok: true,
        item,
        message: parsed.data.submitForReview
          ? "บันทึกและส่งตรวจกิจกรรมเรียบร้อยแล้ว"
          : "บันทึกร่างกิจกรรมเรียบร้อยแล้ว",
      },
      { status: 201 }
    );
  }

  return NextResponse.json(
    { ok: false, message: "ไม่รองรับประเภทเนื้อหานี้" },
    { status: 400 }
  );
}
