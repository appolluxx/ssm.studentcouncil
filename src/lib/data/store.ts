import crypto from "crypto";
import fs from "fs";
import path from "path";
import type {
  AdminRole,
  AdminSnapshot,
  AuditLogEntry,
  BorrowItem,
  BorrowStatus,
  BorrowTransactionRecord,
  CampItem,
  CampusBuilding,
  CampusRoom,
  ContentStatus,
  EventItem,
  FeedbackTicket,
  MemberItem,
  MemberTier,
  NewsItem,
  PollItem,
  PollResultVisibility,
  PortfolioItem,
  PublicSnapshot,
  SiteSettings,
  StudentRecordInternal,
  StudentRosterSummary,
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
  INITIAL_SITE_SETTINGS,
  SCHOOL_QUICK_LINKS,
  SITE_IDENTITY,
} from "./seed-data";

export type WorkflowEntityType =
  | "news"
  | "event"
  | "poll"
  | "camp"
  | "portfolio"
  | "member";

export type DeletableEntityType =
  | WorkflowEntityType
  | "borrow_item"
  | "campus_room";

export interface LocalStoreState {
  settings: SiteSettings;
  news: NewsItem[];
  events: EventItem[];
  polls: PollItem[];
  pollVoterHashes: Record<string, string[]>; // Separate from option votes (secret ballot!)
  feedback: FeedbackTicket[];
  borrowItems: BorrowItem[];
  borrowTransactions: BorrowTransactionRecord[];
  buildings: CampusBuilding[];
  camps: CampItem[];
  portfolios: PortfolioItem[];
  members: MemberItem[];
  students: StudentRecordInternal[];
  enforceStrictRoster: boolean;
  auditLogs: AuditLogEntry[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "local-store.json");

function buildDefaultState(): LocalStoreState {
  return {
    settings: structuredClone(INITIAL_SITE_SETTINGS),
    news: structuredClone(INITIAL_NEWS),
    events: structuredClone(INITIAL_EVENTS),
    polls: structuredClone(INITIAL_POLLS),
    pollVoterHashes: {},
    feedback: structuredClone(INITIAL_FEEDBACK),
    borrowItems: structuredClone(INITIAL_BORROW_ITEMS),
    borrowTransactions: [],
    buildings: structuredClone(INITIAL_BUILDINGS),
    camps: structuredClone(INITIAL_CAMPS),
    portfolios: structuredClone(INITIAL_PORTFOLIOS),
    members: structuredClone(INITIAL_MEMBERS),
    students: [],
    enforceStrictRoster: false,
    auditLogs: structuredClone(INITIAL_AUDIT_LOGS),
  };
}

function hydrateState(raw: Partial<LocalStoreState>): LocalStoreState {
  const defaults = buildDefaultState();
  return {
    settings: {
      ...defaults.settings,
      ...(raw.settings ?? {}),
      timelineSteps: Array.isArray(raw.settings?.timelineSteps)
        ? raw.settings.timelineSteps
        : defaults.settings.timelineSteps,
      instagramAutoCalendar:
        typeof raw.settings?.instagramAutoCalendar === "boolean"
          ? raw.settings.instagramAutoCalendar
          : defaults.settings.instagramAutoCalendar,
      instagramAutoPublishEvents:
        typeof raw.settings?.instagramAutoPublishEvents === "boolean"
          ? raw.settings.instagramAutoPublishEvents
          : defaults.settings.instagramAutoPublishEvents,
    },
    news: Array.isArray(raw.news) ? raw.news : defaults.news,
    events: Array.isArray(raw.events) ? raw.events : defaults.events,
    polls: Array.isArray(raw.polls)
      ? raw.polls.map((p) => ({
          ...p,
          resultVisibility: p.resultVisibility ?? "always",
        }))
      : defaults.polls,
    pollVoterHashes: raw.pollVoterHashes ?? {},
    feedback: Array.isArray(raw.feedback) ? raw.feedback : defaults.feedback,
    borrowItems: Array.isArray(raw.borrowItems)
      ? raw.borrowItems
      : defaults.borrowItems,
    borrowTransactions: Array.isArray(raw.borrowTransactions)
      ? raw.borrowTransactions
      : [],
    buildings: Array.isArray(raw.buildings)
      ? raw.buildings.map((b, i) => ({
          ...b,
          mapXPct: typeof b.mapXPct === "number" ? b.mapXPct : 25 + i * 18,
          mapYPct: typeof b.mapYPct === "number" ? b.mapYPct : 40 + (i % 2) * 24,
        }))
      : defaults.buildings,
    camps: Array.isArray(raw.camps) ? raw.camps : defaults.camps,
    portfolios: Array.isArray(raw.portfolios)
      ? raw.portfolios
      : defaults.portfolios,
    members: Array.isArray(raw.members) ? raw.members : defaults.members,
    students: Array.isArray(raw.students) ? raw.students : [],
    enforceStrictRoster: Boolean(raw.enforceStrictRoster),
    auditLogs: Array.isArray(raw.auditLogs)
      ? raw.auditLogs
      : defaults.auditLogs,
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
      const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
      if (parsed && Array.isArray(parsed.news)) {
        const hydrated = hydrateState(parsed);
        memoryState = hydrated;
        return hydrated;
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
  state.auditLogs = state.auditLogs.slice(0, 200);
}

function buildStudentSummary(state: LocalStoreState): StudentRosterSummary {
  const byGrade: Record<string, number> = {};
  let activeCount = 0;
  for (const s of state.students) {
    if (!s.isActive) continue;
    activeCount += 1;
    const key = s.gradeLevel || "ไม่ระบุชั้น";
    byGrade[key] = (byGrade[key] ?? 0) + 1;
  }
  return {
    totalStudents: activeCount,
    enforceStrictRoster: state.enforceStrictRoster,
    byGrade,
  };
}

// ----------------------------------------------------------------------------
// Public Read Queries (Strictly published items only!)
// ----------------------------------------------------------------------------
export function getPublicSnapshot(): PublicSnapshot {
  const state = readState();
  return {
    identity: SITE_IDENTITY,
    settings: state.settings,
    timeline: state.settings.timelineSteps,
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

export function getPublishedPollBySlug(slug: string): PollItem | null {
  const state = readState();
  return (
    state.polls.find((p) => p.slug === slug && p.status === "published") ?? null
  );
}

// ----------------------------------------------------------------------------
// Student Verification (Server-Side Roster Check)
// ----------------------------------------------------------------------------
export function verifyStudentCodeLocal(studentCode: string):
  | {
      ok: true;
      studentId: string;
      studentCode: string;
      maskedCode: string;
      gradeLevel?: string;
    }
  | { ok: false; status: number; message: string } {
  const clean = studentCode.replace(/\D/g, "");
  if (!/^[0-9]{5}$/.test(clean)) {
    return {
      ok: false,
      status: 400,
      message: "กรุณากรอกเลขประจำตัวนักเรียนเป็นตัวเลขครบ 5 หลัก",
    };
  }

  const state = readState();
  const matched = state.students.find(
    (s) => s.studentCode === clean && s.isActive
  );

  if (state.enforceStrictRoster && state.students.length > 0 && !matched) {
    return {
      ok: false,
      status: 403,
      message: "ไม่พบรหัสนักเรียนนี้ในรายชื่อผู้มีสิทธิ์ปีการศึกษาปัจจุบัน",
    };
  }

  return {
    ok: true,
    studentId: matched?.id ?? `local-stu-${hashValue(clean).slice(0, 12)}`,
    studentCode: clean,
    maskedCode: `***${clean.slice(-2)}`,
    gradeLevel: matched?.gradeLevel,
  };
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
  const verify = verifyStudentCodeLocal(studentCode);
  if (!verify.ok) {
    return {
      ok: false,
      status: verify.status,
      code: "STUDENT_NOT_VERIFIED",
      message: verify.message,
    };
  }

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
  const voterKey = hashValue(`${poll.id}:${verify.studentCode}`);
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
  attachmentUrl?: string;
  isAnonymousPublic: boolean;
}): FeedbackTicket {
  const state = readState();
  let ticketCode = `SSM${crypto.randomInt(1000, 9999)}`;
  while (state.feedback.some((f) => f.ticketCode === ticketCode)) {
    ticketCode = `SSM${crypto.randomInt(1000, 9999)}`;
  }

  const now = new Date().toISOString();
  const ticket: FeedbackTicket = {
    id: `fb-${crypto.randomUUID().slice(0, 8)}`,
    ticketCode,
    category: input.category,
    title: input.title,
    detail: input.detail,
    location: input.location,
    attachmentUrl: input.attachmentUrl || undefined,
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
// QR Borrow Checkout / Return (Atomic single-borrow lock + transaction log)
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
    const verify = verifyStudentCodeLocal(input.studentCode || "");
    if (!verify.ok) {
      return {
        ok: false,
        status: verify.status,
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
    const now = new Date();
    const dueIso = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    const masked = `รหัส ${verify.maskedCode}`;
    item.status = "borrowed";
    item.borrowedByMasked = masked;
    item.dueAt = dueIso;

    state.borrowTransactions.unshift({
      id: `tx-${crypto.randomUUID().slice(0, 8)}`,
      itemCode: item.itemCode,
      itemName: item.name,
      studentCodeMasked: masked,
      borrowedAt: now.toISOString(),
      dueAt: dueIso,
    });
    state.borrowTransactions = state.borrowTransactions.slice(0, 200);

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

  const activeTx = state.borrowTransactions.find(
    (t) => t.itemCode === item.itemCode && !t.returnedAt
  );
  if (activeTx) {
    activeTx.returnedAt = new Date().toISOString();
  }

  writeState(state);
  return {
    ok: true,
    item,
    message: `บันทึกการคืน ${item.name} เรียบร้อยแล้ว`,
  };
}

// ----------------------------------------------------------------------------
// Admin CMS Operations & Approval Workflow RBAC (ALL 10 Modules)
// ----------------------------------------------------------------------------
export function getAdminSnapshot(): AdminSnapshot {
  const state = readState();
  return {
    settings: state.settings,
    news: state.news,
    events: state.events,
    polls: state.polls,
    camps: state.camps,
    portfolios: state.portfolios,
    members: state.members.slice().sort((a, b) => a.sortOrder - b.sortOrder),
    buildings: state.buildings,
    feedback: state.feedback,
    borrowItems: state.borrowItems,
    borrowTransactions: state.borrowTransactions,
    studentSummary: buildStudentSummary(state),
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

export function createAdminPollLocal(input: {
  title: string;
  description: string;
  endsAt: string;
  options: { label: string; description: string }[];
  resultVisibility: PollResultVisibility;
  submitForReview: boolean;
  actorName: string;
  actorRole: AdminRole;
}): PollItem {
  const state = readState();
  const status: ContentStatus = input.submitForReview
    ? "pending_review"
    : "draft";
  const poll: PollItem = {
    id: `poll-${crypto.randomUUID().slice(0, 8)}`,
    slug: slugify(input.title),
    title: input.title,
    description: input.description,
    startsAt: new Date().toISOString(),
    endsAt: input.endsAt,
    requiresVerification: true,
    isSecretBallot: true,
    resultVisibility: input.resultVisibility,
    status,
    options: input.options.map((opt, idx) => ({
      id: `opt-${crypto.randomUUID().slice(0, 6)}-${idx + 1}`,
      label: opt.label,
      description: opt.description,
      votes: 0,
    })),
    totalVotes: 0,
  };
  state.polls.unshift(poll);
  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: input.submitForReview ? "submit" : "create",
    entityType: "poll",
    entityId: poll.id,
    summary: `${input.submitForReview ? "ส่งตรวจ" : "สร้างร่าง"}โหวต: ${poll.title}`,
  });
  writeState(state);
  return poll;
}

export function createAdminCampLocal(input: {
  title: string;
  organizer: string;
  description?: string;
  targetGrades: string;
  deadlineLabel: string;
  applyUrl: string;
  tags: string[];
  submitForReview: boolean;
  actorName: string;
  actorRole: AdminRole;
}): CampItem {
  const state = readState();
  const status: ContentStatus = input.submitForReview
    ? "pending_review"
    : "draft";
  const camp: CampItem = {
    id: `camp-${crypto.randomUUID().slice(0, 8)}`,
    slug: slugify(input.title),
    title: input.title,
    organizer: input.organizer,
    description: input.description || "",
    targetGrades: input.targetGrades,
    deadlineLabel: input.deadlineLabel,
    applyUrl: input.applyUrl || "/calendar",
    tags: input.tags.length > 0 ? input.tags : ["กิจกรรม"],
    status,
  };
  state.camps.unshift(camp);
  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: input.submitForReview ? "submit" : "create",
    entityType: "camp",
    entityId: camp.id,
    summary: `${input.submitForReview ? "ส่งตรวจ" : "สร้างร่าง"}ค่าย: ${camp.title}`,
  });
  writeState(state);
  return camp;
}

export function createAdminPortfolioLocal(input: {
  ownerDisplayName: string;
  graduationYearBe: number;
  university: string;
  faculty: string;
  admissionRound: string;
  fileUrl: string;
  consentConfirmed: boolean;
  submitForReview: boolean;
  actorName: string;
  actorRole: AdminRole;
}): PortfolioItem {
  const state = readState();
  const status: ContentStatus = input.submitForReview
    ? "pending_review"
    : "draft";
  const item: PortfolioItem = {
    id: `pf-${crypto.randomUUID().slice(0, 8)}`,
    slug: slugify(`${input.faculty}-${input.university}`),
    ownerDisplayName: input.ownerDisplayName,
    graduationYearBe: input.graduationYearBe,
    university: input.university,
    faculty: input.faculty,
    admissionRound: input.admissionRound,
    fileUrl: input.fileUrl,
    consentConfirmed: input.consentConfirmed,
    status,
  };
  state.portfolios.unshift(item);
  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: input.submitForReview ? "submit" : "create",
    entityType: "portfolio",
    entityId: item.id,
    summary: `${input.submitForReview ? "ส่งตรวจ" : "สร้างร่าง"}พอร์ตรุ่นพี่: ${item.faculty} (${item.university})`,
  });
  writeState(state);
  return item;
}

export function createAdminMemberLocal(input: {
  fullName: string;
  position: string;
  department: string;
  tier: MemberTier;
  sortOrder?: number;
  submitForReview: boolean;
  actorName: string;
  actorRole: AdminRole;
}): MemberItem {
  const state = readState();
  const status: ContentStatus = input.submitForReview
    ? "pending_review"
    : "draft";
  const maxOrder = state.members.reduce(
    (max, m) => Math.max(max, m.sortOrder),
    0
  );
  const member: MemberItem = {
    id: `m-${crypto.randomUUID().slice(0, 8)}`,
    fullName: input.fullName,
    position: input.position,
    department: input.department,
    tier: input.tier,
    sortOrder: input.sortOrder ?? maxOrder + 1,
    status,
  };
  state.members.push(member);
  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: input.submitForReview ? "submit" : "create",
    entityType: "member",
    entityId: member.id,
    summary: `เพิ่มรายชื่อทำเนียบ ก.น.: ${member.fullName} (${member.position})`,
  });
  writeState(state);
  return member;
}

export function createAdminBorrowItemLocal(input: {
  itemCode: string;
  category: "umbrella" | "sport" | "equipment";
  name: string;
  condition: string;
  locationNote: string;
  actorName: string;
  actorRole: AdminRole;
}): { ok: true; item: BorrowItem } | { ok: false; status: number; message: string } {
  const state = readState();
  const cleanCode = input.itemCode.trim().toUpperCase();
  if (state.borrowItems.some((b) => b.itemCode.toUpperCase() === cleanCode)) {
    return {
      ok: false,
      status: 409,
      message: `รหัสอุปกรณ์ ${cleanCode} มีอยู่ในระบบแล้ว`,
    };
  }
  const item: BorrowItem = {
    id: `item-${crypto.randomUUID().slice(0, 8)}`,
    itemCode: cleanCode,
    category: input.category,
    name: input.name,
    condition: input.condition || "ปกติ",
    status: "available",
    locationNote: input.locationNote || "หน้าห้องสภานักเรียน",
  };
  state.borrowItems.push(item);
  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: "create",
    entityType: "borrow_item",
    entityId: item.itemCode,
    summary: `เพิ่มอุปกรณ์ QR: ${item.itemCode} ${item.name}`,
  });
  writeState(state);
  return { ok: true, item };
}

export function updateBorrowItemStatusLocal(input: {
  id: string;
  status?: BorrowStatus;
  condition?: string;
  locationNote?: string;
  actorName: string;
  actorRole: AdminRole;
}): { ok: true; item: BorrowItem } | { ok: false; status: number; message: string } {
  const state = readState();
  const item = state.borrowItems.find(
    (b) => b.id === input.id || b.itemCode.toUpperCase() === input.id.toUpperCase()
  );
  if (!item) {
    return { ok: false, status: 404, message: "ไม่พบอุปกรณ์ที่ระบุ" };
  }
  if (input.status) {
    item.status = input.status;
    if (input.status === "available") {
      item.borrowedByMasked = undefined;
      item.dueAt = undefined;
    }
  }
  if (input.condition) item.condition = input.condition;
  if (input.locationNote) item.locationNote = input.locationNote;

  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: "update",
    entityType: "borrow_item",
    entityId: item.itemCode,
    summary: `อัปเดตอุปกรณ์ ${item.itemCode} สถานะ ${item.status}`,
  });
  writeState(state);
  return { ok: true, item };
}

export function createAdminCampusRoomLocal(input: {
  buildingId: string;
  floor: string;
  roomCode: string;
  roomName: string;
  roomType: string;
  keywords: string[];
  actorName: string;
  actorRole: AdminRole;
}): { ok: true; room: CampusRoom } | { ok: false; status: number; message: string } {
  if (input.actorRole === "editor") {
    return {
      ok: false,
      status: 403,
      message: "เฉพาะ Approver หรือ Super Admin เท่านั้นที่แก้ไขแผนที่อาคารได้",
    };
  }
  const state = readState();
  const building = state.buildings.find((b) => b.id === input.buildingId);
  if (!building) {
    return { ok: false, status: 404, message: "ไม่พบอาคารที่เลือก" };
  }
  const room: CampusRoom = {
    id: `r-${crypto.randomUUID().slice(0, 8)}`,
    floor: input.floor,
    roomCode: input.roomCode,
    roomName: input.roomName,
    roomType: input.roomType || "ห้องเรียน",
    keywords: input.keywords,
  };
  building.rooms.push(room);
  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: "create",
    entityType: "campus_room",
    entityId: room.id,
    summary: `เพิ่มห้อง ${room.roomCode} ${room.roomName} ใน ${building.name}`,
  });
  writeState(state);
  return { ok: true, room };
}

export function transitionContentStatusLocal(input: {
  id: string;
  entityType: WorkflowEntityType;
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
  | {
      ok: true;
      item: NewsItem | EventItem | PollItem | CampItem | PortfolioItem | MemberItem;
      previousStatus: ContentStatus;
    }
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
      message:
        "สิทธิ์ Editor ไม่สามารถอนุมัติเผยแพร่ได้ ต้องให้ประธานหรือครูที่ปรึกษาอนุมัติ",
    };
  }

  const state = readState();
  const collectionMap = {
    news: state.news,
    event: state.events,
    poll: state.polls,
    camp: state.camps,
    portfolio: state.portfolios,
    member: state.members,
  };
  const collection = collectionMap[input.entityType] as (
    | NewsItem
    | EventItem
    | PollItem
    | CampItem
    | PortfolioItem
    | MemberItem
  )[];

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

  // PDPA rule: portfolio cannot be published without owner consent!
  if (
    input.entityType === "portfolio" &&
    input.status === "published" &&
    "consentConfirmed" in target &&
    !target.consentConfirmed
  ) {
    return {
      ok: false,
      status: 400,
      message: "ไม่สามารถเผยแพร่พอร์ตโฟลิโอได้จนกว่าจะยืนยันความยินยอมจากเจ้าของผลงาน",
    };
  }

  const previousStatus = target.status;

  if (input.entityType === "news" && "summary" in target) {
    if (input.title) target.title = input.title;
    if (input.category) target.category = input.category;
    if (input.summary) target.summary = input.summary;
    if (typeof input.contentMd === "string") target.contentMd = input.contentMd;
    target.updatedAt = new Date().toISOString();
    if (input.status === "published" && !target.publishedAt) {
      target.publishedAt = new Date().toISOString();
    }
    if (typeof input.reviewNote === "string") target.reviewNote = input.reviewNote;
  } else if (input.entityType === "event" && "dateIso" in target) {
    if (input.title) target.title = input.title;
    if (input.category) target.category = input.category;
    if (typeof input.description === "string") target.description = input.description;
    if (input.location) target.location = input.location;
    if (input.dateIso) target.dateIso = input.dateIso;
    if (input.timeLabel) target.timeLabel = input.timeLabel;
    if (typeof input.reviewNote === "string") target.reviewNote = input.reviewNote;
  } else if ("title" in target && input.title) {
    target.title = input.title;
  }

  if (input.status) {
    target.status = input.status;
  }

  const displayName =
    "title" in target
      ? target.title
      : "fullName" in target
        ? target.fullName
        : "faculty" in target
          ? target.faculty
          : input.id;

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
      ? `เปลี่ยนสถานะ "${displayName}" เป็น ${input.status}${input.reviewNote ? ` (${input.reviewNote})` : ""}`
      : `แก้ไขเนื้อหา "${displayName}"`,
  });

  writeState(state);
  return { ok: true, item: target, previousStatus };
}

export function deleteAdminContentLocal(input: {
  id: string;
  entityType: DeletableEntityType;
  actorName: string;
  actorRole: AdminRole;
}): { ok: true } | { ok: false; status: number; message: string } {
  if (input.actorRole === "editor") {
    return {
      ok: false,
      status: 403,
      message:
        "เฉพาะประธานนักเรียน ครูที่ปรึกษา หรือผู้ดูแลระบบเท่านั้นที่ลบรายการได้",
    };
  }

  const state = readState();
  let removedLabel = "";

  if (input.entityType === "campus_room") {
    for (const b of state.buildings) {
      const idx = b.rooms.findIndex((r) => r.id === input.id);
      if (idx !== -1) {
        const [removed] = b.rooms.splice(idx, 1);
        removedLabel = `${removed.roomCode} ${removed.roomName}`;
        break;
      }
    }
    if (!removedLabel) {
      return { ok: false, status: 404, message: "ไม่พบห้องที่ต้องการลบ" };
    }
  } else {
    const listMap = {
      news: state.news,
      event: state.events,
      poll: state.polls,
      camp: state.camps,
      portfolio: state.portfolios,
      member: state.members,
      borrow_item: state.borrowItems,
    };
    const arr = listMap[input.entityType] as {
      id: string;
      title?: string;
      fullName?: string;
      name?: string;
      faculty?: string;
    }[];
    const idx = arr.findIndex((x) => x.id === input.id);
    if (idx === -1) {
      return { ok: false, status: 404, message: "ไม่พบรายการที่ต้องการลบ" };
    }
    const [removed] = arr.splice(idx, 1);
    removedLabel =
      removed.title || removed.fullName || removed.name || removed.faculty || removed.id;
  }

  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: "delete",
    entityType: input.entityType,
    entityId: input.id,
    summary: `ลบรายการ (${input.entityType}): ${removedLabel}`,
  });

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
      message:
        "เฉพาะ Approver หรือผู้ดูแลระบบเท่านั้นที่ตอบและเปลี่ยนสถานะเรื่องร้องเรียนได้",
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

export function updateSiteSettingsLocal(input: {
  settings: Partial<SiteSettings>;
  actorName: string;
  actorRole: AdminRole;
}):
  | { ok: true; settings: SiteSettings }
  | { ok: false; status: number; message: string } {
  if (input.actorRole === "editor") {
    return {
      ok: false,
      status: 403,
      message: "เฉพาะ Approver หรือ Super Admin เท่านั้นที่แก้ไขการตั้งค่าหน้าแรกได้",
    };
  }

  const state = readState();
  state.settings = {
    ...state.settings,
    ...input.settings,
    timelineSteps: Array.isArray(input.settings.timelineSteps)
      ? input.settings.timelineSteps
      : state.settings.timelineSteps,
  };

  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: "settings",
    entityType: "site_settings",
    entityId: "hero_and_banner",
    summary: `อัปเดตการตั้งค่าหน้าแรกและประกาศด่วน (${state.settings.heroTitle})`,
  });

  writeState(state);
  return { ok: true, settings: state.settings };
}

export function importStudentsCsvLocal(input: {
  csvText: string;
  enforceStrictRoster: boolean;
  actorName: string;
  actorRole: AdminRole;
}):
  | { ok: true; imported: number; skipped: number; summary: StudentRosterSummary }
  | { ok: false; status: number; message: string } {
  if (input.actorRole !== "super_admin") {
    return {
      ok: false,
      status: 403,
      message: "เฉพาะ Super Admin เท่านั้นที่นำเข้าฐานข้อมูลรายชื่อนักเรียนได้",
    };
  }

  const state = readState();
  const lines = input.csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let imported = 0;
  let skipped = 0;
  const byCode = new Map(state.students.map((s) => [s.studentCode, s]));

  for (const line of lines) {
    const parts = line.split(/[,\t;]+/).map((p) => p.trim());
    const rawCode = (parts[0] || "").replace(/\D/g, "");
    if (!/^[0-9]{5}$/.test(rawCode)) {
      // Skip CSV header rows or malformed codes
      if (!/student|code|รหัส/i.test(parts[0] || "")) {
        skipped += 1;
      }
      continue;
    }

    const gradeLevel = parts[1] || "ไม่ระบุชั้น";
    const classroom = parts[2] || "";
    const existing = byCode.get(rawCode);
    if (existing) {
      existing.gradeLevel = gradeLevel;
      existing.classroom = classroom;
      existing.isActive = true;
    } else {
      byCode.set(rawCode, {
        id: `stu-${crypto.randomUUID().slice(0, 8)}`,
        studentCode: rawCode,
        verificationHash: hashValue(rawCode),
        gradeLevel,
        classroom,
        isActive: true,
      });
    }
    imported += 1;
  }

  state.students = Array.from(byCode.values());
  state.enforceStrictRoster = input.enforceStrictRoster;

  appendAudit(state, {
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: "import",
    entityType: "students",
    entityId: "csv_import",
    summary: `นำเข้าฐานข้อมูลนักเรียน ${imported} รายชื่อ (โหมดตรวจเข้มงวด: ${input.enforceStrictRoster ? "เปิด" : "ปิด"})`,
  });

  writeState(state);
  return {
    ok: true,
    imported,
    skipped,
    summary: buildStudentSummary(state),
  };
}

export function upsertInstagramCalendarEventsLocal(input: {
  extracted: {
    title: string;
    description: string;
    category: string;
    location: string;
    dateIso: string;
    timeLabel: string;
    sourceInstagramId: string;
    sourcePermalink: string;
  }[];
  autoPublish: boolean;
  actorName: string;
  actorRole: AdminRole;
}): { added: EventItem[]; skipped: number } {
  const state = readState();
  const added: EventItem[] = [];
  let skipped = 0;

  for (const item of input.extracted) {
    const duplicate = state.events.some(
      (ev) =>
        ev.dateIso === item.dateIso &&
        ((item.sourceInstagramId &&
          ev.sourceInstagramId === item.sourceInstagramId &&
          ev.title === item.title) ||
          ev.title.toLowerCase() === item.title.toLowerCase())
    );
    if (duplicate) {
      skipped += 1;
      continue;
    }

    const created: EventItem = {
      id: `ev-ig-${crypto.randomUUID().slice(0, 8)}`,
      title: item.title,
      description: item.description,
      category: item.category,
      location: item.location,
      dateIso: item.dateIso,
      timeLabel: item.timeLabel,
      status: input.autoPublish ? "published" : "pending_review",
      createdByName: "AI ปฏิทินอัตโนมัติ (Instagram)",
      sourceInstagramId: item.sourceInstagramId,
      sourcePermalink: item.sourcePermalink,
      createdAt: new Date().toISOString(),
    };
    state.events.push(created);
    added.push(created);
  }

  if (added.length > 0) {
    state.events.sort((a, b) => a.dateIso.localeCompare(b.dateIso));
    appendAudit(state, {
      actorName: input.actorName,
      actorRole: input.actorRole,
      action: "import",
      entityType: "event",
      entityId: "instagram_ai_sync",
      summary: `AI อ่านโพสต์ Instagram และมาร์กลงปฏิทินเพิ่ม ${added.length} รายการ`,
    });
    writeState(state);
  }

  return { added, skipped };
}

export function exportPortalBackupLocal(actorRole: AdminRole):
  | { ok: true; exportedAt: string; data: Record<string, unknown> }
  | { ok: false; status: number; message: string } {
  if (actorRole !== "super_admin") {
    return {
      ok: false,
      status: 403,
      message: "เฉพาะ Super Admin เท่านั้นที่ส่งออกไฟล์สำรองข้อมูลได้",
    };
  }
  const state = readState();
  // Explicitly omit raw students PII and pollVoterHashes from backup export!
  return {
    ok: true,
    exportedAt: new Date().toISOString(),
    data: {
      identity: SITE_IDENTITY,
      settings: state.settings,
      news: state.news,
      events: state.events,
      polls: state.polls,
      camps: state.camps,
      portfolios: state.portfolios,
      members: state.members,
      buildings: state.buildings,
      borrowItems: state.borrowItems,
      borrowTransactions: state.borrowTransactions,
      feedback: state.feedback,
      auditLogs: state.auditLogs,
    },
  };
}
