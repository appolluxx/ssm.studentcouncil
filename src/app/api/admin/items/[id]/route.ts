import { NextResponse } from "next/server";
import { adminStatusTransitionSchema } from "@/lib/validation/schemas";
import {
  deleteAdminContentLocal,
  transitionContentStatusLocal,
} from "@/lib/data/store";
import type { AdminRole } from "@/types/portal";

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

  const parsed = adminStatusTransitionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง",
      },
      { status: 400 }
    );
  }

  const result = transitionContentStatusLocal({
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
    item: result.item,
    previousStatus: result.previousStatus,
    message: "อัปเดตสถานะเรียบร้อยแล้ว",
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const entityType = searchParams.get("entityType");
  const actorRole = (searchParams.get("actorRole") || "approver") as AdminRole;
  const actorName = searchParams.get("actorName") || "ประธานนักเรียน";

  if (entityType !== "news" && entityType !== "event") {
    return NextResponse.json(
      { ok: false, message: "กรุณาระบุประเภทเนื้อหาที่จะลบ" },
      { status: 400 }
    );
  }

  const result = deleteAdminContentLocal({
    id,
    entityType,
    actorName,
    actorRole,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.status }
    );
  }

  return NextResponse.json({ ok: true, message: "ลบรายการเรียบร้อยแล้ว" });
}
