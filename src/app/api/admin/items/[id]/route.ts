import { NextResponse } from "next/server";
import { resolveAdminActor } from "@/lib/auth/admin-guard";
import { adminStatusTransitionSchema } from "@/lib/validation/schemas";
import {
  deleteAdminContent,
  transitionContentStatus,
  updateBorrowItemStatus,
} from "@/lib/data/repository";
import type { DeletableEntityType, WorkflowEntityType } from "@/lib/data/store";
import type { AdminRole } from "@/types/portal";

const VALID_DELETABLE = new Set<DeletableEntityType>([
  "news",
  "event",
  "poll",
  "camp",
  "portfolio",
  "member",
  "borrow_item",
  "campus_room",
]);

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

  if (parsed.data.entityType === "borrow_item") {
    const result = await updateBorrowItemStatus({
      id,
      status: parsed.data.borrowStatus,
      condition: parsed.data.condition,
      locationNote: parsed.data.locationNote,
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
      item: result.item,
      message: "อัปเดตสถานะอุปกรณ์เรียบร้อยแล้ว",
    });
  }

  const result = await transitionContentStatus({
    id,
    entityType: parsed.data.entityType as WorkflowEntityType,
    status: parsed.data.status,
    reviewNote: parsed.data.reviewNote,
    title: parsed.data.title,
    summary: parsed.data.summary,
    contentMd: parsed.data.contentMd,
    description: parsed.data.description,
    category: parsed.data.category,
    location: parsed.data.location,
    dateIso: parsed.data.dateIso,
    timeLabel: parsed.data.timeLabel,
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
  const entityType = searchParams.get("entityType") as DeletableEntityType | null;
  const roleParam = (searchParams.get("actorRole") || "approver") as AdminRole;
  const nameParam = searchParams.get("actorName") || "ประธานนักเรียน";

  if (!entityType || !VALID_DELETABLE.has(entityType)) {
    return NextResponse.json(
      { ok: false, message: "กรุณาระบุประเภทเนื้อหาที่จะลบให้ถูกต้อง" },
      { status: 400 }
    );
  }

  const actor = await resolveAdminActor({
    actorName: nameParam,
    actorRole: roleParam,
  });
  if (!actor.ok) {
    return NextResponse.json(
      { ok: false, message: actor.message },
      { status: actor.status }
    );
  }

  const result = await deleteAdminContent({
    id,
    entityType,
    actorName: actor.actorName,
    actorRole: actor.actorRole,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.status }
    );
  }

  return NextResponse.json({ ok: true, message: "ลบรายการเรียบร้อยแล้ว" });
}
