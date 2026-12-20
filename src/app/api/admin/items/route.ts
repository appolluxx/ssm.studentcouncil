import { NextResponse } from "next/server";
import { resolveAdminActor } from "@/lib/auth/admin-guard";
import {
  createAdminBorrowItemSchema,
  createAdminCampSchema,
  createAdminCampusRoomSchema,
  createAdminEventSchema,
  createAdminMemberSchema,
  createAdminNewsSchema,
  createAdminPollSchema,
  createAdminPortfolioSchema,
} from "@/lib/validation/schemas";
import {
  createAdminBorrowItem,
  createAdminCamp,
  createAdminCampusRoom,
  createAdminEvent,
  createAdminMember,
  createAdminNews,
  createAdminPoll,
  createAdminPortfolio,
  fetchAdminSnapshot,
} from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const actor = await resolveAdminActor();
  if (!actor.ok) {
    return NextResponse.json(
      { ok: false, message: actor.message },
      { status: actor.status }
    );
  }
  const snapshot = await fetchAdminSnapshot();
  return NextResponse.json({
    ok: true,
    ...snapshot,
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
        { ok: false, message: parsed.error.issues[0]?.message || "ข้อมูลข่าวไม่ครบถ้วน" },
        { status: 400 }
      );
    }
    const actor = await resolveAdminActor(parsed.data);
    if (!actor.ok) return NextResponse.json({ ok: false, message: actor.message }, { status: actor.status });
    const item = await createAdminNews({
      ...parsed.data,
      actorName: actor.actorName,
      actorRole: actor.actorRole,
    });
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
        { ok: false, message: parsed.error.issues[0]?.message || "ข้อมูลกิจกรรมไม่ครบถ้วน" },
        { status: 400 }
      );
    }
    const actor = await resolveAdminActor(parsed.data);
    if (!actor.ok) return NextResponse.json({ ok: false, message: actor.message }, { status: actor.status });
    const item = await createAdminEvent({
      ...parsed.data,
      actorName: actor.actorName,
      actorRole: actor.actorRole,
    });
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

  if (entityType === "poll") {
    const parsed = createAdminPollSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.error.issues[0]?.message || "ข้อมูลโหวตไม่ครบถ้วน" },
        { status: 400 }
      );
    }
    const actor = await resolveAdminActor(parsed.data);
    if (!actor.ok) return NextResponse.json({ ok: false, message: actor.message }, { status: actor.status });
    const item = await createAdminPoll({
      ...parsed.data,
      actorName: actor.actorName,
      actorRole: actor.actorRole,
    });
    return NextResponse.json(
      {
        ok: true,
        item,
        message: parsed.data.submitForReview
          ? "สร้างโหวตและส่งเข้าคิวอนุมัติเรียบร้อยแล้ว"
          : "บันทึกร่างโหวตเรียบร้อยแล้ว",
      },
      { status: 201 }
    );
  }

  if (entityType === "camp") {
    const parsed = createAdminCampSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.error.issues[0]?.message || "ข้อมูลค่ายไม่ครบถ้วน" },
        { status: 400 }
      );
    }
    const actor = await resolveAdminActor(parsed.data);
    if (!actor.ok) return NextResponse.json({ ok: false, message: actor.message }, { status: actor.status });
    const item = await createAdminCamp({
      ...parsed.data,
      actorName: actor.actorName,
      actorRole: actor.actorRole,
    });
    return NextResponse.json(
      { ok: true, item, message: "บันทึกข้อมูลค่ายเรียบร้อยแล้ว" },
      { status: 201 }
    );
  }

  if (entityType === "portfolio") {
    const parsed = createAdminPortfolioSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.error.issues[0]?.message || "ข้อมูลพอร์ตไม่ครบถ้วน" },
        { status: 400 }
      );
    }
    const actor = await resolveAdminActor(parsed.data);
    if (!actor.ok) return NextResponse.json({ ok: false, message: actor.message }, { status: actor.status });
    const item = await createAdminPortfolio({
      ...parsed.data,
      actorName: actor.actorName,
      actorRole: actor.actorRole,
    });
    return NextResponse.json(
      { ok: true, item, message: "บันทึกข้อมูลพอร์ตรุ่นพี่เรียบร้อยแล้ว" },
      { status: 201 }
    );
  }

  if (entityType === "member") {
    const parsed = createAdminMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.error.issues[0]?.message || "ข้อมูลกรรมการไม่ครบถ้วน" },
        { status: 400 }
      );
    }
    const actor = await resolveAdminActor(parsed.data);
    if (!actor.ok) return NextResponse.json({ ok: false, message: actor.message }, { status: actor.status });
    const item = await createAdminMember({
      ...parsed.data,
      actorName: actor.actorName,
      actorRole: actor.actorRole,
    });
    return NextResponse.json(
      { ok: true, item, message: "เพิ่มรายชื่อทำเนียบ ก.น. เรียบร้อยแล้ว" },
      { status: 201 }
    );
  }

  if (entityType === "borrow_item") {
    const parsed = createAdminBorrowItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.error.issues[0]?.message || "ข้อมูลอุปกรณ์ไม่ครบถ้วน" },
        { status: 400 }
      );
    }
    const actor = await resolveAdminActor(parsed.data);
    if (!actor.ok) return NextResponse.json({ ok: false, message: actor.message }, { status: actor.status });
    const res = await createAdminBorrowItem({
      ...parsed.data,
      actorName: actor.actorName,
      actorRole: actor.actorRole,
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, message: res.message }, { status: res.status });
    }
    return NextResponse.json(
      { ok: true, item: res.item, message: `เพิ่มอุปกรณ์ ${res.item.itemCode} เรียบร้อยแล้ว` },
      { status: 201 }
    );
  }

  if (entityType === "campus_room") {
    const parsed = createAdminCampusRoomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.error.issues[0]?.message || "ข้อมูลห้องเรียนไม่ครบถ้วน" },
        { status: 400 }
      );
    }
    const actor = await resolveAdminActor(parsed.data);
    if (!actor.ok) return NextResponse.json({ ok: false, message: actor.message }, { status: actor.status });
    const res = await createAdminCampusRoom({
      ...parsed.data,
      actorName: actor.actorName,
      actorRole: actor.actorRole,
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, message: res.message }, { status: res.status });
    }
    return NextResponse.json(
      { ok: true, room: res.room, message: `เพิ่มห้อง ${res.room.roomCode} เรียบร้อยแล้ว` },
      { status: 201 }
    );
  }

  return NextResponse.json(
    { ok: false, message: "ไม่รองรับประเภทเนื้อหานี้" },
    { status: 400 }
  );
}
