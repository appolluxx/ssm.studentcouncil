import crypto from "crypto";
import fs from "fs";
import path from "path";
import type {
  AdminRole,
  AuditLogEntry,
  BorrowItem,
  CampItem,
  CampusBuilding,
  ContentStatus,
  EventItem,
  FeedbackTicket,
  MemberItem,
  NewsItem,
  PollItem,
  PortfolioItem,
  TicketStatus,
} from "@/types/portal";
import { hashValue } from "@/lib/auth/student-session";
import {
  COUNCIL_PROJECTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BORROW_ITEMS,
  INITIAL_BUILDINGS,
  INITIAL_CAMPS,
  INITIAL_EVENTS,
  INITIAL_FEEDBACK,
  INITIAL_MEMBERS,
  INITIAL_NEWS,
  INITIAL_POLLS,
  INITIAL_PORTFOLIOS,
  SCHOOL_QUICK_LINKS,
  SITE_IDENTITY,
  TIMELINE_STEPS,
} from "./seed-data";

export interface LocalStoreState {
  news: NewsItem[];
  events: EventItem[];
  polls: PollItem[];
  pollVoterHashes: Record<string, string[]>; // Separate from option votes (secret ballot!)
  feedback: FeedbackTicket[];
  borrowItems: BorrowItem[];
  buildings: CampusBuilding[];
  camps: CampItem[];
  portfolios: PortfolioItem[];
  members: MemberItem[];
  auditLogs: AuditLogEntry[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "local-store.json");

function buildDefaultState(): LocalStoreState {
  return {
    news: structuredClone(INITIAL_NEWS),
    events: structuredClone(INITIAL_EVENTS),
    polls: structuredClone(INITIAL_POLLS),
    pollVoterHashes: {},
    feedback: structuredClone(INITIAL_FEEDBACK),
    borrowItems: structuredClone(INITIAL_BORROW_ITEMS),
    buildings: structuredClone(INITIAL_BUILDINGS),
    camps: structuredClone(INITIAL_CAMPS),
    portfolios: structuredClone(INITIAL_PORTFOLIOS),
    members: structuredClone(INITIAL_MEMBERS),
    auditLogs: structuredClone(INITIAL_AUDIT_LOGS),
  };
}

let memoryState: LocalStoreState | null = null;

function readState(): LocalStoreState {
  if (process.env.VITEST) {
    if (!memoryState) memoryState = buildDefaultState();
    return memoryState;
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw) as LocalStoreState;
      if (parsed && Array.isArray(parsed.news)) {
        memoryState = parsed;
        return parsed;
      }
    }
  } catch {
    // Recover safely from corrupted local dev store
  }

  const initial = buildDefaultState();
  writeState(initial);
  return initial;
}

function writeState(state: LocalStoreState): void {
  memoryState = state;
  if (process.env.VITEST) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Serverless read-only FS fallback stays in memory cleanly
  }
}

export function resetLocalStoreForTests() {
  memoryState = buildDefaultState();
}

function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9ก-๙\s]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
  const suffix = crypto.randomBytes(2).toString("hex");
  return base ? `${base}-${suffix}` : `item-${suffix}`;
}

function appendAudit(
  state: LocalStoreState,
  entry: Omit<AuditLogEntry, "id" | "createdAt">
) {
  state.auditLogs.unshift({
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
    ...entry,
  });
  state.auditLogs = state.auditLogs.slice(0, 100);
}

// ----------------------------------------------------------------------------
// Public Read Queries (Strictly published items only!)
// ----------------------------------------------------------------------------
export function getPublicSnapshot() {
  const state = readState();
  return {
    identity: SITE_IDENTITY,
    timeline: TIMELINE_STEPS,
    schoolLinks: SCHOOL_QUICK_LINKS,
    projects: COUNCIL_PROJECTS,
    news: state.news.filter((n) => n.status === "published"),
    events: state.events
      .filter((e) => e.status === "published")
      .sort((a, b) => a.dateIso.localeCompare(b.dateIso)),
    polls: state.polls.filter((p) => p.status === "published"),
    borrowItems: state.borrowItems,
    buildings: state.buildings,
    camps: state.camps.filter((c) => c.status === "published"),
    portfolios: state.portfolios.filter(
      (p) => p.status === "published" && p.consentConfirmed
    ),
    members: state.members
      .filter((m) => m.status === "published")
      .sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

export function getPublishedNewsBySlug(slug: string): NewsItem | null {
  const state = readState();
  return (
    state.news.find((n) => n.slug === slug && n.status === "published") ?? null
  );
}

// ----------------------------------------------------------------------------
// Secret Ballot Voting (1-per-student server check + unlinkable ballot tally)
// ----------------------------------------------------------------------------
export function castSecretBallotLocal(
  pollSlug: string,
  studentCode: string,
  optionId: string
):
  | { ok: true; poll: PollItem; message: string }
  | { ok: false; status: number; code: string; message: string } {
  const state = readState();
  const poll = state.polls.find(
    (p) => p.slug === pollSlug && p.status === "published"
  );
  if (!poll) {
    return {
      ok: false,
      status: 404,
      code: "POLL_NOT_FOUND",
      message: "ไม่พบรายการโหวตที่เปิดใช้งาน",
    };
  }

  const now = Date.now();
  if (now < Date.parse(poll.startsAt) || now > Date.parse(poll.endsAt)) {
    return {
      ok: false,
      status: 400,
      code: "POLL_CLOSED",
      message: "รายการโหวตนี้ปิดรับลงคะแนนแล้ว",
    };
  }

  const option = poll.options.find((o) => o.id === optionId);
  if (!option) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_OPTION",
      message: "ไม่พบตัวเลือกที่ระบุ",
    };
  }

  // Secret ballot separation: hash student code into participation set ONLY
  const voterKey = hashValue(`${poll.id}:${studentCode}`);
  const voters = state.pollVoterHashes[poll.id] ?? [];
  if (voters.includes(voterKey)) {
    return {
      ok: false,
      status: 409,
      code: "ALREADY_VOTED",
      message: "รหัสนักเรียนนี้ใช้สิทธิ์ลงคะแนนในรายการนี้ไปแล้ว",
    };
  }

  state.pollVoterHashes[poll.id] = [...voters, voterKey];
  option.votes += 1;
  poll.totalVotes += 1;
  writeState(state);

  return {
    ok: true,
    poll,
    message: "บันทึกคะแนนโหวตเรียบร้อยแล้ว ใช้สิทธิ์ครบ 1 จาก 1 ครั้ง",
  };
}

// ----------------------------------------------------------------------------
// Feedback Tickets (Create + Lookup by Ticket Code)
// ----------------------------------------------------------------------------
export function createFeedbackTicketLocal(input: {
  category: string;
  title: string;
  detail: string;
  location: string;
  isAnonymousPublic: boolean;
}): FeedbackTicket {
  const state = readState();
  const num = crypto.randomInt(1000, 9999);
  const ticketCode = `SSM${num}`;
  const now = new Date().toISOString();
  const ticket: FeedbackTicket = {
    id: `fb-${crypto.randomUUID().slice(0, 8)}`,
    ticketCode,
    category: input.category,
    title: input.title,
    detail: input.detail,
    location: input.location,
    isAnonymousPublic: input.isAnonymousPublic,
    status: "new",
    createdAt: now,
    updatedAt: now,
  };
  state.feedback.unshift(ticket);
  writeState(state);
  return ticket;
}

export function lookupFeedbackTicketLocal(
  ticketCode: string
): FeedbackTicket | null {
  const clean = ticketCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!clean) return null;
  const state = readState();
  return (
    state.feedback.find(
      (f) => f.ticketCode.toUpperCase().replace(/[^A-Z0-9]/g, "") === clean
    ) ?? null
  );
}

// ----------------------------------------------------------------------------
// QR Borrow Checkout / Return (Atomic single-borrow lock)
// ----------------------------------------------------------------------------
export function performBorrowActionLocal(input: {
  itemCode: string;
  action: "checkout" | "return";
  studentCode?: string;
}):
  | { ok: true; item: BorrowItem; message: string }
  | { ok: false; status: number; message: string } {
  const state = readState();
  const item = state.borrowItems.find(
    (b) => b.itemCode.toUpperCase() === input.itemCode.trim().toUpperCase()
  );
  if (!item) {
    return { ok: false, status: 404, message: "ไม่พบรหัสอุปกรณ์นี้ในระบบ" };
  }

  if (input.action === "checkout") {
    if (!input.studentCode || !/^[0-9]{5}$/.test(input.studentCode)) {
      return {
        ok: false,
        status: 400,
        message: "กรุณากรอกรหัสประจำตัวนักเรียน 5 หลักก่อนยืมอุปกรณ์",
      };
    }
    if (item.status !== "available") {
      return {
        ok: false,
        status: 409,
        message: "อุปกรณ์ชิ้นนี้ถูกยืมอยู่หรือไม่พร้อมให้บริการ",
      };
    }
    item.status = "borrowed";
    item.borrowedByMasked = `รหัส ***${input.studentCode.slice(-2)}`;
    item.dueAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    writeState(state);
    return {
      ok: true,
      item,
      message: `บันทึกการยืม ${item.name} เรียบร้อยแล้ว`,
    };
  }

  if (item.status !== "borrowed") {
    return {
      ok: false,
      status: 409,
      message: "อุปกรณ์ชิ้นนี้ไม่ได้อยู่ในสถานะถูกยืม",
    };
  }

  item.status = "available";
  item.borrowedByMasked = undefined;
  item.dueAt = undefined;
  writeState(state);
  return {
    ok: true,
    item,
    message: `บันทึกการคืน ${item.name} เรียบร้อยแล้ว`,
  };
}

// ----------------------------------------------------------------------------
// Admin CMS Operations & Approval Workflow RBAC
// ----------------------------------------------------------------------------
export function getAdminSnapshot() {
  const state = readState();
  return {
    news: state.news,
    events: state.events,
    feedback: state.feedback,
    polls: state.polls,
    borrowItems: state.borrowItems,
    auditLogs: state.auditLogs,
  };
}

export function createAdminNewsLocal(input: {
  title: string;
  summary: string;
  contentMd: string;
  category: string;
  coverImage: string;
  specDate: string;
  specTime: string;
  specLocation: string;
  specAudience: string;
  submitForReview: boolean;
  actorName: string;
  actorRole: AdminRole;
}): NewsItem {
  const state = readState();
  const now = new Date().toISOString();
  const status: ContentStatus = input.submitForReview
    ? "pending_review"
    : "draft";
  const item: NewsItem = {
    id: `news-${crypto.randomUUID().slice(0, 8)}`,
    slug: slugify(input.title),
    title: input.title,
    summary: input.summary,
    contentMd: input.contentMd || input.summary,
    category: input.category,
    coverImage: input.coverImage || "/images/poster-prekornor.webp",
    isPinned: false,
    status,
    specDate: input.specDate,
    specTime: input.specTime,
    specLocation: input.specLocation,
    specAudience: input.specAudience,
    createdByName: input.actorName,
    createdAt: now,
    updatedAt: now,
  };
  state.news.unshift(item);
  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: input.submitForReview ? "submit" : "create",
    entityType: "news",
    entityId: item.id,
    summary: `${input.submitForReview ? "ส่งตรวจ" : "สร้างร่าง"}ข่าว: ${item.title}`,
  });
  writeState(state);
  return item;
}

export function createAdminEventLocal(input: {
  title: string;
  description: string;
  category: string;
  location: string;
  dateIso: string;
  timeLabel: string;
  submitForReview: boolean;
  actorName: string;
  actorRole: AdminRole;
}): EventItem {
  const state = readState();
  const now = new Date().toISOString();
  const status: ContentStatus = input.submitForReview
    ? "pending_review"
    : "draft";
  const item: EventItem = {
    id: `ev-${crypto.randomUUID().slice(0, 8)}`,
    title: input.title,
    description: input.description,
    category: input.category,
    location: input.location,
    dateIso: input.dateIso,
    timeLabel: input.timeLabel,
    status,
    createdByName: input.actorName,
    createdAt: now,
  };
  state.events.unshift(item);
  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: input.submitForReview ? "submit" : "create",
    entityType: "event",
    entityId: item.id,
    summary: `${input.submitForReview ? "ส่งตรวจ" : "สร้างร่าง"}กิจกรรม: ${item.title}`,
  });
  writeState(state);
  return item;
}

export function transitionContentStatusLocal(input: {
  id: string;
  entityType: "news" | "event";
  status?: ContentStatus;
  reviewNote?: string;
  title?: string;
  summary?: string;
  contentMd?: string;
  description?: string;
  category?: string;
  location?: string;
  dateIso?: string;
  timeLabel?: string;
  actorName: string;
  actorRole: AdminRole;
}):
  | { ok: true; item: NewsItem | EventItem; previousStatus: ContentStatus }
  | { ok: false; status: number; message: string } {
  // Enforce RBAC strictly: editors CANNOT self-publish, reject, or archive!
  if (
    input.actorRole === "editor" &&
    (input.status === "published" ||
      input.status === "rejected" ||
      input.status === "archived")
  ) {
    return {
      ok: false,
      status: 403,
      message: "สิทธิ์ Editor ไม่สามารถอนุมัติเผยแพร่ได้ ต้องให้ประธานหรือครูที่ปรึกษาอนุมัติ",
    };
  }

  const state = readState();
  const collection = input.entityType === "news" ? state.news : state.events;
  const target = collection.find((x) => x.id === input.id);
  if (!target) {
    return { ok: false, status: 404, message: "ไม่พบรายการที่ต้องการปรับสถานะ" };
  }

  if (input.actorRole === "editor" && target.status === "published") {
    return {
      ok: false,
      status: 403,
      message: "สิทธิ์ Editor ไม่สามารถแก้ไขเนื้อหาที่เผยแพร่แล้วได้",
    };
  }

  const previousStatus = target.status;
  if (input.title) target.title = input.title;
  if (input.category) target.category = input.category;

  if ("summary" in target) {
    if (input.summary) target.summary = input.summary;
    if (typeof input.contentMd === "string") target.contentMd = input.contentMd;
    target.updatedAt = new Date().toISOString();
  } else {
    if (typeof input.description === "string") target.description = input.description;
    if (input.location) target.location = input.location;
    if (input.dateIso) target.dateIso = input.dateIso;
    if (input.timeLabel) target.timeLabel = input.timeLabel;
  }

  if (input.status) {
    target.status = input.status;
    if ("updatedAt" in target && input.status === "published" && !target.publishedAt) {
      target.publishedAt = new Date().toISOString();
    }
  }
  if (typeof input.reviewNote === "string") {
    target.reviewNote = input.reviewNote;
  }

  const actionMap: Record<ContentStatus, AuditLogEntry["action"]> = {
    draft: "update",
    pending_review: "submit",
    published: "approve",
    rejected: "reject",
    archived: "archive",
  };

  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: input.status ? actionMap[input.status] : "update",
    entityType: input.entityType,
    entityId: target.id,
    summary: input.status
      ? `เปลี่ยนสถานะ "${target.title}" เป็น ${input.status}${input.reviewNote ? ` (${input.reviewNote})` : ""}`
      : `แก้ไขเนื้อหา "${target.title}"`,
  });

  writeState(state);
  return { ok: true, item: target, previousStatus };
}

export function deleteAdminContentLocal(input: {
  id: string;
  entityType: "news" | "event";
  actorName: string;
  actorRole: AdminRole;
}): { ok: true } | { ok: false; status: number; message: string } {
  if (input.actorRole === "editor") {
    return {
      ok: false,
      status: 403,
      message: "เฉพาะประธานนักเรียน ครูที่ปรึกษา หรือผู้ดูแลระบบเท่านั้นที่ลบรายการได้",
    };
  }

  const state = readState();
  if (input.entityType === "news") {
    const idx = state.news.findIndex((n) => n.id === input.id);
    if (idx === -1) return { ok: false, status: 404, message: "ไม่พบข่าวที่ต้องการลบ" };
    const [removed] = state.news.splice(idx, 1);
    appendAudit(state, {
      actorName: input.actorName,
      actorRole: input.actorRole,
      action: "delete",
      entityType: "news",
      entityId: removed.id,
      summary: `ลบข่าว: ${removed.title}`,
    });
  } else {
    const idx = state.events.findIndex((e) => e.id === input.id);
    if (idx === -1) return { ok: false, status: 404, message: "ไม่พบกิจกรรมที่ต้องการลบ" };
    const [removed] = state.events.splice(idx, 1);
    appendAudit(state, {
      actorName: input.actorName,
      actorRole: input.actorRole,
      action: "delete",
      entityType: "event",
      entityId: removed.id,
      summary: `ลบกิจกรรม: ${removed.title}`,
    });
  }

  writeState(state);
  return { ok: true };
}

export function updateFeedbackTicketLocal(input: {
  id: string;
  status: TicketStatus;
  councilReply?: string;
  actorName: string;
  actorRole: AdminRole;
}):
  | { ok: true; ticket: FeedbackTicket }
  | { ok: false; status: number; message: string } {
  if (input.actorRole === "editor") {
    return {
      ok: false,
      status: 403,
      message: "เฉพาะ Approver หรือผู้ดูแลระบบเท่านั้นที่ตอบและเปลี่ยนสถานะเรื่องร้องเรียนได้",
    };
  }

  const state = readState();
  const ticket = state.feedback.find((t) => t.id === input.id);
  if (!ticket) {
    return { ok: false, status: 404, message: "ไม่พบเรื่องร้องเรียนนี้" };
  }

  ticket.status = input.status;
  if (typeof input.councilReply === "string") {
    ticket.councilReply = input.councilReply;
  }
  ticket.updatedAt = new Date().toISOString();

  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: "reply",
    entityType: "feedback",
    entityId: ticket.ticketCode,
    summary: `อัปเดตเรื่อง ${ticket.ticketCode} เป็นสถานะ ${ticket.status}`,
  });

  writeState(state);
  return { ok: true, ticket };
}
