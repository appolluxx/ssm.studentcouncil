import { beforeEach, describe, expect, it } from "vitest";
import {
  checkRateLimit,
  createStudentSessionToken,
  sanitizeStudentCode,
  verifyStudentSessionToken,
} from "../src/lib/auth/student-session";
import {
  castSecretBallotLocal,
  createAdminEventLocal,
  createAdminNewsLocal,
  createFeedbackTicketLocal,
  deleteAdminContentLocal,
  getAdminSnapshot,
  getPublicSnapshot,
  lookupFeedbackTicketLocal,
  performBorrowActionLocal,
  resetLocalStoreForTests,
  transitionContentStatusLocal,
  updateFeedbackTicketLocal,
} from "../src/lib/data/store";

describe("Student Session & Forgiving Input Helpers", () => {
  it("sanitizes student codes with spaces or dashes cleanly", () => {
    expect(sanitizeStudentCode(" 54-321 ")).toBe("54321");
    expect(sanitizeStudentCode("54 321")).toBe("54321");
    expect(sanitizeStudentCode("abc")).toBe("");
  });

  it("signs, verifies, and rejects tampered or expired student session tokens", () => {
    const token = createStudentSessionToken("stu-001", "54321", 60);
    const verified = verifyStudentSessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.studentId).toBe("stu-001");
    expect(verified?.studentCodeHash).toHaveLength(64);

    // Tampered token must fail verification
    const tampered = `${token.slice(0, -4)}AAAA`;
    expect(verifyStudentSessionToken(tampered)).toBeNull();

    // Expired token must fail verification
    const expired = createStudentSessionToken("stu-001", "54321", -10);
    expect(verifyStudentSessionToken(expired)).toBeNull();
  });

  it("enforces sliding-window rate limits", () => {
    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false);
  });
});

describe("Secret Ballot Voting (1 Person 1 Vote)", () => {
  beforeEach(() => {
    resetLocalStoreForTests();
  });

  it("accepts first valid vote and blocks duplicate vote with 409", () => {
    const first = castSecretBallotLocal("sports-shirt-2569", "55001", "opt-classic");
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.poll.totalVotes).toBe(1);
      expect(first.poll.options.find((o) => o.id === "opt-classic")?.votes).toBe(1);
    }

    const dup = castSecretBallotLocal("sports-shirt-2569", "55001", "opt-sport");
    expect(dup.ok).toBe(false);
    if (!dup.ok) {
      expect(dup.status).toBe(409);
      expect(dup.code).toBe("ALREADY_VOTED");
    }

    const secondStudent = castSecretBallotLocal("sports-shirt-2569", "55002", "opt-sport");
    expect(secondStudent.ok).toBe(true);
    if (secondStudent.ok) {
      expect(secondStudent.poll.totalVotes).toBe(2);
    }
  });
});

describe("Feedback Tickets & QR Borrow Lifecycle", () => {
  beforeEach(() => {
    resetLocalStoreForTests();
  });

  it("creates a ticket, looks it up case-insensitively, and reflects admin reply", () => {
    const ticket = createFeedbackTicketLocal({
      category: "สถานที่และอุปกรณ์",
      title: "หลอดไฟทางเดินอาคาร 2 ดับ",
      detail: "หลอดไฟหน้าห้อง 221 ดับ 2 ดวงในช่วงเย็น",
      location: "อาคาร 2 ชั้น 2",
      isAnonymousPublic: true,
    });
    expect(ticket.ticketCode).toMatch(/^SSM\d{4}$/);

    const found = lookupFeedbackTicketLocal(ticket.ticketCode.toLowerCase());
    expect(found?.id).toBe(ticket.id);

    const editorBlocked = updateFeedbackTicketLocal({
      id: ticket.id,
      status: "in_progress",
      councilReply: "ลองตอบด้วยสิทธิ์ editor",
      actorName: "ฝ่ายประชาสัมพันธ์",
      actorRole: "editor",
    });
    expect(editorBlocked.ok).toBe(false);
    if (!editorBlocked.ok) expect(editorBlocked.status).toBe(403);

    const updated = updateFeedbackTicketLocal({
      id: ticket.id,
      status: "resolved",
      councilReply: "ประสานงานฝ่ายอาคารเปลี่ยนหลอดไฟเรียบร้อยแล้ว",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(updated.ok).toBe(true);

    const afterReply = lookupFeedbackTicketLocal(ticket.ticketCode);
    expect(afterReply?.status).toBe("resolved");
    expect(afterReply?.councilReply).toContain("เปลี่ยนหลอดไฟเรียบร้อยแล้ว");
  });

  it("prevents double-checkout on QR borrow and restores availability on return", () => {
    const checkout1 = performBorrowActionLocal({
      itemCode: "UMB-001",
      action: "checkout",
      studentCode: "54321",
    });
    expect(checkout1.ok).toBe(true);
    if (checkout1.ok) {
      expect(checkout1.item.status).toBe("borrowed");
      expect(checkout1.item.borrowedByMasked).toBe("รหัส ***21");
    }

    const doubleCheckout = performBorrowActionLocal({
      itemCode: "UMB-001",
      action: "checkout",
      studentCode: "54322",
    });
    expect(doubleCheckout.ok).toBe(false);
    if (!doubleCheckout.ok) expect(doubleCheckout.status).toBe(409);

    const returned = performBorrowActionLocal({
      itemCode: "UMB-001",
      action: "return",
    });
    expect(returned.ok).toBe(true);
    if (returned.ok) expect(returned.item.status).toBe("available");
  });
});

describe("No-Code Admin Approval Workflow & Strict RBAC", () => {
  beforeEach(() => {
    resetLocalStoreForTests();
  });

  it("blocks editor from publishing/deleting, lets approver publish to public feed, and logs audit", () => {
    const draft = createAdminNewsLocal({
      title: "ประกาศทดสอบระบบคิวอนุมัติ",
      summary: "สรุปข่าวทดสอบการส่งตรวจและอนุมัติเผยแพร่",
      contentMd: "รายละเอียดฉบับเต็มของข่าวทดสอบ",
      category: "กิจกรรม",
      coverImage: "/images/poster-prekornor.webp",
      specDate: "20 มิ.ย. 69",
      specTime: "15:30 น.",
      specLocation: "หอประชุม",
      specAudience: "นักเรียนทุกคน",
      submitForReview: true,
      actorName: "ฝ่ายประชาสัมพันธ์",
      actorRole: "editor",
    });

    // Must NOT appear in public snapshot before approval
    expect(getPublicSnapshot().news.some((n) => n.id === draft.id)).toBe(false);

    // Editor self-publish must fail with 403
    const selfPublish = transitionContentStatusLocal({
      id: draft.id,
      entityType: "news",
      status: "published",
      actorName: "ฝ่ายประชาสัมพันธ์",
      actorRole: "editor",
    });
    expect(selfPublish.ok).toBe(false);
    if (!selfPublish.ok) expect(selfPublish.status).toBe(403);

    // Editor delete must fail with 403
    const editorDelete = deleteAdminContentLocal({
      id: draft.id,
      entityType: "news",
      actorName: "ฝ่ายประชาสัมพันธ์",
      actorRole: "editor",
    });
    expect(editorDelete.ok).toBe(false);
    if (!editorDelete.ok) expect(editorDelete.status).toBe(403);

    // Approver publishes cleanly -> immediately visible publicly
    const approved = transitionContentStatusLocal({
      id: draft.id,
      entityType: "news",
      status: "published",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(approved.ok).toBe(true);
    expect(getPublicSnapshot().news.some((n) => n.id === draft.id)).toBe(true);

    // Create + approve event + audit log verification
    const ev = createAdminEventLocal({
      title: "กิจกรรมประชุมสภาสัญจร",
      description: "รับฟังความคิดเห็นระดับชั้น ม.ต้น",
      category: "สภา",
      location: "โดมอเนกประสงค์",
      dateIso: "2026-06-25",
      timeLabel: "15:30",
      submitForReview: true,
      actorName: "ฝ่ายกิจกรรม",
      actorRole: "editor",
    });
    const evApproved = transitionContentStatusLocal({
      id: ev.id,
      entityType: "event",
      status: "published",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(evApproved.ok).toBe(true);
    expect(getPublicSnapshot().events.some((e) => e.id === ev.id)).toBe(true);

    const logs = getAdminSnapshot().auditLogs;
    expect(logs.some((l) => l.entityId === draft.id && l.action === "approve")).toBe(true);
  });
});
