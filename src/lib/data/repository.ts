import crypto from "crypto";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/env";
import { hashValue } from "@/lib/auth/student-session";
import {
  COUNCIL_PROJECTS,
  INITIAL_SITE_SETTINGS,
  SCHOOL_QUICK_LINKS,
  SITE_IDENTITY,
} from "./seed-data";
import {
  castSecretBallotLocal,
  createAdminBorrowItemLocal,
  createAdminCampLocal,
  createAdminCampusRoomLocal,
  createAdminEventLocal,
  createAdminMemberLocal,
  createAdminNewsLocal,
  createAdminPollLocal,
  createAdminPortfolioLocal,
  createFeedbackTicketLocal,
  deleteAdminContentLocal,
  exportPortalBackupLocal,
  getAdminSnapshot,
  getPublicSnapshot,
  getPublishedNewsBySlug,
  getPublishedPollBySlug,
  importStudentsCsvLocal,
  lookupFeedbackTicketLocal,
  performBorrowActionLocal,
  transitionContentStatusLocal,
  updateBorrowItemStatusLocal,
  updateFeedbackTicketLocal,
  updateSiteSettingsLocal,
  upsertInstagramCalendarEventsLocal,
  verifyStudentCodeLocal,
  type DeletableEntityType,
  type WorkflowEntityType,
} from "./store";
import {
  fetchInstagramFeed,
  resolveInstagramFeedUrl,
} from "@/lib/instagram/behold";
import {
  extractCalendarEventsFromInstagramPosts,
  type ExtractedCalendarEvent,
} from "@/lib/ai/extract-ig-events";
import type {
  AdminRole,
  AdminSnapshot,
  AuditLogEntry,
  BorrowItem,
  BorrowStatus,
  CampItem,
  CampusBuilding,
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
  TicketStatus,
} from "@/types/portal";

function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9ก-๙\s]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
  return `${base || "item"}-${crypto.randomBytes(2).toString("hex")}`;
}

async function getCurrentAcademicYearId(): Promise<string | null> {
  const admin = createAdminSupabase();
  if (!admin) return null;
  const { data } = await admin
    .from("academic_years")
    .select("id")
    .eq("is_current", true)
    .limit(1)
    .maybeSingle();
  return data?.id ?? null;
}

// ============================================================================
// PUBLIC READS (Live Supabase PostgreSQL -> seamless Local Preview fallback)
// ============================================================================
export async function fetchPublicSnapshot(): Promise<PublicSnapshot> {
  if (!isSupabaseAdminConfigured()) {
    return getPublicSnapshot();
  }

  const admin = createAdminSupabase();
  if (!admin) return getPublicSnapshot();

  try {
    const [
      settingsRes,
      newsRes,
      eventsRes,
      pollsRes,
      borrowRes,
      buildingsRes,
      roomsRes,
      campsRes,
      portfoliosRes,
      membersRes,
    ] = await Promise.all([
      admin.from("site_settings").select("key, value").eq("key", "portal_settings").maybeSingle(),
      admin.from("news").select("*").eq("status", "published").order("is_pinned", { ascending: false }).order("published_at", { ascending: false }),
      admin.from("events").select("*").eq("status", "published").order("starts_at", { ascending: true }),
      admin.from("polls").select("*, poll_options(*)").eq("status", "published").order("created_at", { ascending: false }),
      admin.from("borrow_items").select("*").order("item_code", { ascending: true }),
      admin.from("campus_buildings").select("*").order("sort_order", { ascending: true }),
      admin.from("campus_rooms").select("*").order("room_code", { ascending: true }),
      admin.from("camps").select("*").eq("status", "published").order("created_at", { ascending: false }),
      admin.from("portfolios").select("*").eq("status", "published").eq("consent_confirmed", true).order("graduation_year_be", { ascending: false }),
      admin.from("members").select("*").eq("status", "published").order("sort_order", { ascending: true }),
    ]);

    if (newsRes.error) {
      return getPublicSnapshot();
    }

    const settings: SiteSettings = {
      ...INITIAL_SITE_SETTINGS,
      ...((settingsRes.data?.value as Partial<SiteSettings>) ?? {}),
    };

    const news: NewsItem[] = (newsRes.data ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      summary: row.summary || "",
      contentMd: row.content_md || "",
      category: row.category || "ประกาศ",
      coverImage: row.cover_image_path || "/images/poster-prekornor.webp",
      isPinned: Boolean(row.is_pinned),
      status: row.status as ContentStatus,
      specDate: row.spec_date || "ตามกำหนดการ",
      specTime: row.spec_time || "เวลาทำการ",
      specLocation: row.spec_location || "โรงเรียนสุรศักดิ์มนตรี",
      specAudience: row.spec_audience || "นักเรียนทุกคน",
      createdByName: row.created_by_name || "สภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
      reviewNote: row.review_note ?? undefined,
      publishedAt: row.published_at ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    const events: EventItem[] = (eventsRes.data ?? []).map((row) => {
      const starts = new Date(row.starts_at);
      const dateIso = starts.toISOString().slice(0, 10);
      const timeLabel = `${String(starts.getHours()).padStart(2, "0")}:${String(starts.getMinutes()).padStart(2, "0")}`;
      return {
        id: row.id,
        title: row.title,
        description: row.description || "",
        category: row.category || "กิจกรรม",
        location: row.location || "",
        dateIso,
        timeLabel,
        status: row.status as ContentStatus,
        createdByName: row.created_by_name || "ฝ่ายกิจกรรม ก.น.",
        reviewNote: row.review_note ?? undefined,
        createdAt: row.created_at,
      };
    });

    const polls: PollItem[] = [];
    for (const row of pollsRes.data ?? []) {
      const { data: counts } = await admin.rpc("get_poll_option_counts", {
        p_poll_id: row.id,
      });
      const countMap = new Map<string, number>();
      for (const c of (counts as { option_id: string; vote_count: number }[]) ?? []) {
        countMap.set(c.option_id, Number(c.vote_count));
      }
      const rawOpts = Array.isArray(row.poll_options) ? row.poll_options : [];
      const options = rawOpts
        .sort((a: { sort_order: number }, b: { sort_order: number }) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
        .map((o: { id: string; label: string; description?: string }) => ({
          id: o.id,
          label: o.label,
          description: o.description || "",
          votes: countMap.get(o.id) ?? 0,
        }));
      const totalVotes = options.reduce((sum: number, o: { votes: number }) => sum + o.votes, 0);
      polls.push({
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description || "",
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        requiresVerification: Boolean(row.requires_verification),
        isSecretBallot: Boolean(row.is_secret_ballot),
        resultVisibility: (row.result_visibility || "always") as PollResultVisibility,
        status: row.status as ContentStatus,
        options,
        totalVotes,
      });
    }

    const roomsByBuilding = new Map<string, CampusBuilding["rooms"]>();
    for (const r of roomsRes.data ?? []) {
      const list = roomsByBuilding.get(r.building_id) ?? [];
      list.push({
        id: r.id,
        floor: r.floor,
        roomCode: r.room_code,
        roomName: r.room_name,
        roomType: r.room_type,
        keywords: Array.isArray(r.keywords) ? r.keywords : [],
      });
      roomsByBuilding.set(r.building_id, list);
    }

    const buildings: CampusBuilding[] = (buildingsRes.data ?? []).map((b) => ({
      id: b.id,
      code: b.code,
      name: b.name,
      description: b.description || "",
      mapXPct: Number(b.map_x_pct ?? 50),
      mapYPct: Number(b.map_y_pct ?? 50),
      rooms: roomsByBuilding.get(b.id) ?? [],
    }));

    const borrowItems: BorrowItem[] = (borrowRes.data ?? []).map((b) => ({
      id: b.id,
      itemCode: b.item_code,
      category: b.category as BorrowItem["category"],
      name: b.name,
      condition: b.condition || "ปกติ",
      status: b.status as BorrowStatus,
      locationNote: b.location_note || "หน้าห้องสภานักเรียน",
    }));

    const camps: CampItem[] = (campsRes.data ?? []).map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      organizer: c.organizer,
      description: c.description || "",
      targetGrades: c.target_grades || "ม.1 ถึง ม.6",
      deadlineLabel: c.event_dates_text || c.deadline_at || "ติดตามประกาศสภา",
      applyUrl: c.apply_url || "/calendar",
      tags: Array.isArray(c.tags) ? c.tags : [],
      status: c.status as ContentStatus,
    }));

    const portfolios: PortfolioItem[] = (portfoliosRes.data ?? []).map((p) => ({
      id: p.id,
      slug: p.slug,
      ownerDisplayName: p.owner_display_name,
      graduationYearBe: p.graduation_year_be,
      university: p.university,
      faculty: p.faculty,
      admissionRound: p.admission_round,
      fileUrl: p.file_path_or_url,
      consentConfirmed: Boolean(p.consent_confirmed),
      status: p.status as ContentStatus,
    }));

    const members: MemberItem[] = (membersRes.data ?? []).map((m) => ({
      id: m.id,
      fullName: m.full_name,
      position: m.position,
      department: m.department,
      tier: m.tier as MemberTier,
      sortOrder: m.sort_order ?? 0,
      status: m.status as ContentStatus,
    }));

    return {
      identity: SITE_IDENTITY,
      settings,
      timeline: settings.timelineSteps,
      schoolLinks: SCHOOL_QUICK_LINKS,
      projects: COUNCIL_PROJECTS,
      news,
      events,
      polls,
      borrowItems,
      buildings,
      camps,
      portfolios,
      members,
    };
  } catch {
    return getPublicSnapshot();
  }
}

export async function fetchPublishedNewsBySlug(slug: string): Promise<NewsItem | null> {
  if (!isSupabaseAdminConfigured()) return getPublishedNewsBySlug(slug);
  const snap = await fetchPublicSnapshot();
  return snap.news.find((n) => n.slug === slug) ?? null;
}

export async function fetchPublishedPollBySlug(slug: string): Promise<PollItem | null> {
  if (!isSupabaseAdminConfigured()) return getPublishedPollBySlug(slug);
  const snap = await fetchPublicSnapshot();
  return snap.polls.find((p) => p.slug === slug) ?? null;
}

// ============================================================================
// INTERACTIVE STUDENT ACTIONS (Live Supabase RPC + Local Fallback)
// ============================================================================
export async function verifyStudentCode(studentCode: string) {
  if (!isSupabaseAdminConfigured()) {
    return verifyStudentCodeLocal(studentCode);
  }
  const clean = studentCode.replace(/\D/g, "");
  if (!/^[0-9]{5}$/.test(clean)) {
    return {
      ok: false as const,
      status: 400,
      message: "กรุณากรอกเลขประจำตัวนักเรียนเป็นตัวเลขครบ 5 หลัก",
    };
  }
  const admin = createAdminSupabase();
  if (!admin) return verifyStudentCodeLocal(clean);

  const { data: student } = await admin
    .from("students")
    .select("id, student_code, grade_level, is_active")
    .eq("student_code", clean)
    .eq("is_active", true)
    .maybeSingle();

  if (!student) {
    return {
      ok: false as const,
      status: 403,
      message: "ไม่พบรหัสประจำตัวนักเรียนนี้ในฐานข้อมูลปีการศึกษาปัจจุบัน",
    };
  }

  return {
    ok: true as const,
    studentId: student.id as string,
    studentCode: clean,
    maskedCode: `***${clean.slice(-2)}`,
    gradeLevel: (student.grade_level as string) || undefined,
  };
}

export async function castSecretBallot(
  pollSlug: string,
  studentCode: string,
  optionId: string
): Promise<
  | { ok: true; poll: PollItem; message: string }
  | { ok: false; status: number; code: string; message: string }
> {
  if (!isSupabaseAdminConfigured()) {
    return castSecretBallotLocal(pollSlug, studentCode, optionId);
  }

  const admin = createAdminSupabase();
  if (!admin) return castSecretBallotLocal(pollSlug, studentCode, optionId);

  const verified = await verifyStudentCode(studentCode);
  if (!verified.ok) {
    return {
      ok: false,
      status: verified.status,
      code: "STUDENT_NOT_VERIFIED",
      message: verified.message,
    };
  }

  const { data: pollRow } = await admin
    .from("polls")
    .select("id")
    .eq("slug", pollSlug)
    .eq("status", "published")
    .maybeSingle();

  if (!pollRow) {
    return {
      ok: false,
      status: 404,
      code: "POLL_NOT_FOUND",
      message: "ไม่พบรายการโหวตที่เปิดใช้งาน",
    };
  }

  const { data: rpcRes, error } = await admin.rpc("cast_secret_ballot", {
    p_poll_id: pollRow.id,
    p_option_id: optionId,
    p_student_id: verified.studentId,
  });

  if (error || !rpcRes) {
    return {
      ok: false,
      status: 500,
      code: "RPC_ERROR",
      message: "เกิดข้อผิดพลาดระหว่างบันทึกคะแนนโหวต",
    };
  }

  const result = rpcRes as { ok: boolean; code: string; message: string };
  if (!result.ok) {
    const status =
      result.code === "ALREADY_VOTED"
        ? 409
        : result.code === "POLL_NOT_FOUND"
          ? 404
          : 400;
    return { ok: false, status, code: result.code, message: result.message };
  }

  const updatedPoll = await fetchPublishedPollBySlug(pollSlug);
  if (!updatedPoll) {
    return {
      ok: false,
      status: 404,
      code: "POLL_NOT_FOUND",
      message: "บันทึกแล้วแต่ไม่พบข้อมูลโหวตล่าสุด",
    };
  }

  return {
    ok: true,
    poll: updatedPoll,
    message: result.message || "บันทึกคะแนนโหวตเรียบร้อยแล้ว",
  };
}

export async function createFeedbackTicket(input: {
  category: string;
  title: string;
  detail: string;
  location: string;
  attachmentUrl?: string;
  isAnonymousPublic: boolean;
}): Promise<FeedbackTicket> {
  if (!isSupabaseAdminConfigured()) {
    return createFeedbackTicketLocal(input);
  }
  const admin = createAdminSupabase();
  if (!admin) return createFeedbackTicketLocal(input);

  const ticketCode = `SSM${crypto.randomInt(1000, 9999)}`;
  const { data, error } = await admin
    .from("feedback_tickets")
    .insert({
      ticket_code: ticketCode,
      category: input.category,
      title: input.title,
      detail: input.detail,
      location: input.location,
      attachment_path: input.attachmentUrl || null,
      is_anonymous_public: input.isAnonymousPublic,
      status: "new",
    })
    .select("*")
    .single();

  if (error || !data) {
    return createFeedbackTicketLocal(input);
  }

  return {
    id: data.id,
    ticketCode: data.ticket_code,
    category: data.category,
    title: data.title,
    detail: data.detail,
    location: data.location || "",
    attachmentUrl: data.attachment_path ?? undefined,
    isAnonymousPublic: Boolean(data.is_anonymous_public),
    status: data.status as TicketStatus,
    councilReply: data.council_reply ?? undefined,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function lookupFeedbackTicket(
  ticketCode: string
): Promise<FeedbackTicket | null> {
  if (!isSupabaseAdminConfigured()) {
    return lookupFeedbackTicketLocal(ticketCode);
  }
  const admin = createAdminSupabase();
  if (!admin) return lookupFeedbackTicketLocal(ticketCode);

  const clean = ticketCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!clean) return null;

  const { data } = await admin
    .from("feedback_tickets")
    .select("*")
    .ilike("ticket_code", clean)
    .maybeSingle();

  if (!data) return null;
  return {
    id: data.id,
    ticketCode: data.ticket_code,
    category: data.category,
    title: data.title,
    detail: data.detail,
    location: data.location || "",
    attachmentUrl: data.attachment_path ?? undefined,
    isAnonymousPublic: Boolean(data.is_anonymous_public),
    status: data.status as TicketStatus,
    councilReply: data.council_reply ?? undefined,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function performBorrowAction(input: {
  itemCode: string;
  action: "checkout" | "return";
  studentCode?: string;
}): Promise<
  | { ok: true; item: BorrowItem; message: string }
  | { ok: false; status: number; message: string }
> {
  if (!isSupabaseAdminConfigured()) {
    return performBorrowActionLocal(input);
  }
  const admin = createAdminSupabase();
  if (!admin) return performBorrowActionLocal(input);

  const cleanCode = input.itemCode.trim().toUpperCase();
  if (input.action === "checkout") {
    const verified = await verifyStudentCode(input.studentCode || "");
    if (!verified.ok) {
      return { ok: false, status: verified.status, message: verified.message };
    }
    const { data: rpcRes } = await admin.rpc("checkout_borrow_item", {
      p_item_code: cleanCode,
      p_student_id: verified.studentId,
      p_due_hours: 24,
    });
    const res = rpcRes as { ok?: boolean; code?: string; message?: string; item_name?: string } | null;
    if (!res?.ok) {
      return {
        ok: false,
        status: res?.code === "ITEM_UNAVAILABLE" ? 409 : 404,
        message: res?.message || "ไม่สามารถทำรายการยืมได้",
      };
    }
  } else {
    const { data: rpcRes } = await admin.rpc("return_borrow_item", {
      p_item_code: cleanCode,
    });
    const res = rpcRes as { ok?: boolean; message?: string } | null;
    if (!res?.ok) {
      return {
        ok: false,
        status: 404,
        message: res?.message || "ไม่สามารถทำรายการคืนได้",
      };
    }
  }

  const { data: itemRow } = await admin
    .from("borrow_items")
    .select("*")
    .eq("item_code", cleanCode)
    .maybeSingle();

  if (!itemRow) {
    return { ok: false, status: 404, message: "ไม่พบข้อมูลอุปกรณ์หลังอัปเดต" };
  }

  return {
    ok: true,
    item: {
      id: itemRow.id,
      itemCode: itemRow.item_code,
      category: itemRow.category as BorrowItem["category"],
      name: itemRow.name,
      condition: itemRow.condition || "ปกติ",
      status: itemRow.status as BorrowStatus,
      locationNote: itemRow.location_note || "หน้าห้องสภานักเรียน",
    },
    message:
      input.action === "checkout"
        ? `บันทึกการยืม ${itemRow.name} เรียบร้อยแล้ว`
        : `บันทึกการคืน ${itemRow.name} เรียบร้อยแล้ว`,
  };
}

// ============================================================================
// ADMIN SNAPSHOT & MUTATIONS (Live Supabase + Local Preview Parity)
// ============================================================================
export async function fetchAdminSnapshot(): Promise<AdminSnapshot> {
  if (!isSupabaseAdminConfigured()) {
    return getAdminSnapshot();
  }
  const admin = createAdminSupabase();
  if (!admin) return getAdminSnapshot();

  try {
    const [
      settingsRes,
      newsRes,
      eventsRes,
      pollsRes,
      campsRes,
      portfoliosRes,
      membersRes,
      buildingsRes,
      roomsRes,
      feedbackRes,
      borrowRes,
      logsRes,
      studentsRes,
    ] = await Promise.all([
      admin.from("site_settings").select("value").eq("key", "portal_settings").maybeSingle(),
      admin.from("news").select("*").order("created_at", { ascending: false }),
      admin.from("events").select("*").order("starts_at", { ascending: true }),
      admin.from("polls").select("*, poll_options(*)").order("created_at", { ascending: false }),
      admin.from("camps").select("*").order("created_at", { ascending: false }),
      admin.from("portfolios").select("*").order("created_at", { ascending: false }),
      admin.from("members").select("*").order("sort_order", { ascending: true }),
      admin.from("campus_buildings").select("*").order("sort_order", { ascending: true }),
      admin.from("campus_rooms").select("*").order("room_code", { ascending: true }),
      admin.from("feedback_tickets").select("*").order("created_at", { ascending: false }),
      admin.from("borrow_items").select("*").order("item_code", { ascending: true }),
      admin.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100),
      admin.from("students").select("grade_level").eq("is_active", true),
    ]);

    if (newsRes.error) return getAdminSnapshot();

    const byGrade: Record<string, number> = {};
    for (const s of studentsRes.data ?? []) {
      const k = s.grade_level || "ไม่ระบุชั้น";
      byGrade[k] = (byGrade[k] ?? 0) + 1;
    }

    const roomsByBuilding = new Map<string, CampusBuilding["rooms"]>();
    for (const r of roomsRes.data ?? []) {
      const list = roomsByBuilding.get(r.building_id) ?? [];
      list.push({
        id: r.id,
        floor: r.floor,
        roomCode: r.room_code,
        roomName: r.room_name,
        roomType: r.room_type,
        keywords: Array.isArray(r.keywords) ? r.keywords : [],
      });
      roomsByBuilding.set(r.building_id, list);
    }

    const polls: PollItem[] = [];
    for (const row of pollsRes.data ?? []) {
      const { data: counts } = await admin.rpc("get_poll_option_counts", { p_poll_id: row.id });
      const countMap = new Map<string, number>();
      for (const c of (counts as { option_id: string; vote_count: number }[]) ?? []) {
        countMap.set(c.option_id, Number(c.vote_count));
      }
      const options = (Array.isArray(row.poll_options) ? row.poll_options : []).map(
        (o: { id: string; label: string; description?: string }) => ({
          id: o.id,
          label: o.label,
          description: o.description || "",
          votes: countMap.get(o.id) ?? 0,
        })
      );
      polls.push({
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description || "",
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        requiresVerification: Boolean(row.requires_verification),
        isSecretBallot: Boolean(row.is_secret_ballot),
        resultVisibility: (row.result_visibility || "always") as PollResultVisibility,
        status: row.status as ContentStatus,
        options,
        totalVotes: options.reduce((acc: number, o: { votes: number }) => acc + o.votes, 0),
      });
    }

    return {
      settings: {
        ...INITIAL_SITE_SETTINGS,
        ...((settingsRes.data?.value as Partial<SiteSettings>) ?? {}),
      },
      news: (newsRes.data ?? []).map((row) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        summary: row.summary || "",
        contentMd: row.content_md || "",
        category: row.category || "ประกาศ",
        coverImage: row.cover_image_path || "/images/poster-prekornor.webp",
        isPinned: Boolean(row.is_pinned),
        status: row.status as ContentStatus,
        specDate: row.spec_date || "ตามกำหนดการ",
        specTime: row.spec_time || "เวลาทำการ",
        specLocation: row.spec_location || "โรงเรียนสุรศักดิ์มนตรี",
        specAudience: row.spec_audience || "นักเรียนทุกคน",
        createdByName: row.created_by_name || "ฝ่ายประชาสัมพันธ์ ก.น.",
        reviewNote: row.review_note ?? undefined,
        publishedAt: row.published_at ?? undefined,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      })),
      events: (eventsRes.data ?? []).map((row) => {
        const starts = new Date(row.starts_at);
        return {
          id: row.id,
          title: row.title,
          description: row.description || "",
          category: row.category || "กิจกรรม",
          location: row.location || "",
          dateIso: starts.toISOString().slice(0, 10),
          timeLabel: `${String(starts.getHours()).padStart(2, "0")}:${String(starts.getMinutes()).padStart(2, "0")}`,
          status: row.status as ContentStatus,
          createdByName: row.created_by_name || "ฝ่ายกิจกรรม ก.น.",
          reviewNote: row.review_note ?? undefined,
          createdAt: row.created_at,
        };
      }),
      polls,
      camps: (campsRes.data ?? []).map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        organizer: c.organizer,
        description: c.description || "",
        targetGrades: c.target_grades || "ม.1 ถึง ม.6",
        deadlineLabel: c.event_dates_text || c.deadline_at || "ติดตามประกาศ",
        applyUrl: c.apply_url || "/calendar",
        tags: Array.isArray(c.tags) ? c.tags : [],
        status: c.status as ContentStatus,
      })),
      portfolios: (portfoliosRes.data ?? []).map((p) => ({
        id: p.id,
        slug: p.slug,
        ownerDisplayName: p.owner_display_name,
        graduationYearBe: p.graduation_year_be,
        university: p.university,
        faculty: p.faculty,
        admissionRound: p.admission_round,
        fileUrl: p.file_path_or_url,
        consentConfirmed: Boolean(p.consent_confirmed),
        status: p.status as ContentStatus,
      })),
      members: (membersRes.data ?? []).map((m) => ({
        id: m.id,
        fullName: m.full_name,
        position: m.position,
        department: m.department,
        tier: m.tier as MemberTier,
        sortOrder: m.sort_order ?? 0,
        status: m.status as ContentStatus,
      })),
      buildings: (buildingsRes.data ?? []).map((b) => ({
        id: b.id,
        code: b.code,
        name: b.name,
        description: b.description || "",
        mapXPct: Number(b.map_x_pct ?? 50),
        mapYPct: Number(b.map_y_pct ?? 50),
        rooms: roomsByBuilding.get(b.id) ?? [],
      })),
      feedback: (feedbackRes.data ?? []).map((f) => ({
        id: f.id,
        ticketCode: f.ticket_code,
        category: f.category,
        title: f.title,
        detail: f.detail,
        location: f.location || "",
        attachmentUrl: f.attachment_path ?? undefined,
        isAnonymousPublic: Boolean(f.is_anonymous_public),
        status: f.status as TicketStatus,
        councilReply: f.council_reply ?? undefined,
        createdAt: f.created_at,
        updatedAt: f.updated_at,
      })),
      borrowItems: (borrowRes.data ?? []).map((b) => ({
        id: b.id,
        itemCode: b.item_code,
        category: b.category as BorrowItem["category"],
        name: b.name,
        condition: b.condition || "ปกติ",
        status: b.status as BorrowStatus,
        locationNote: b.location_note || "หน้าห้องสภานักเรียน",
      })),
      borrowTransactions: [],
      studentSummary: {
        totalStudents: (studentsRes.data ?? []).length,
        enforceStrictRoster: true,
        byGrade,
      },
      auditLogs: (logsRes.data ?? []).map((l) => ({
        id: l.id,
        actorName: l.actor_name || "system",
        actorRole: (l.actor_role || "approver") as AdminRole,
        action: l.action as AuditLogEntry["action"],
        entityType: l.entity_type,
        entityId: l.entity_id,
        summary:
          (l.diff_summary as { summary?: string } | null)?.summary ||
          `${l.action} ${l.entity_type}`,
        createdAt: l.created_at,
      })),
    };
  } catch {
    return getAdminSnapshot();
  }
}

async function writeSupabaseAudit(
  actorName: string,
  actorRole: AdminRole,
  action: AuditLogEntry["action"],
  entityType: string,
  entityId: string,
  summary: string
) {
  const admin = createAdminSupabase();
  if (!admin) return;
  await admin.from("audit_logs").insert({
    actor_name: actorName,
    actor_role: actorRole,
    action,
    entity_type: entityType,
    entity_id: entityId,
    diff_summary: { summary },
  });
}

export async function createAdminNews(
  input: Parameters<typeof createAdminNewsLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return createAdminNewsLocal(input);
  const admin = createAdminSupabase();
  const yearId = await getCurrentAcademicYearId();
  if (!admin || !yearId) return createAdminNewsLocal(input);

  const status: ContentStatus = input.submitForReview ? "pending_review" : "draft";
  const { data, error } = await admin
    .from("news")
    .insert({
      academic_year_id: yearId,
      slug: slugify(input.title),
      title: input.title,
      summary: input.summary,
      content_md: input.contentMd || input.summary,
      category: input.category,
      cover_image_path: input.coverImage,
      spec_date: input.specDate,
      spec_time: input.specTime,
      spec_location: input.specLocation,
      spec_audience: input.specAudience,
      created_by_name: input.actorName,
      status,
    })
    .select("*")
    .single();

  if (error || !data) return createAdminNewsLocal(input);
  await writeSupabaseAudit(
    input.actorName,
    input.actorRole,
    input.submitForReview ? "submit" : "create",
    "news",
    data.id,
    `${input.submitForReview ? "ส่งตรวจ" : "สร้างร่าง"}ข่าว: ${data.title}`
  );
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    summary: data.summary,
    contentMd: data.content_md,
    category: data.category,
    coverImage: data.cover_image_path,
    isPinned: false,
    status: data.status as ContentStatus,
    specDate: data.spec_date,
    specTime: data.spec_time,
    specLocation: data.spec_location,
    specAudience: data.spec_audience,
    createdByName: data.created_by_name,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  } satisfies NewsItem;
}

export async function createAdminEvent(
  input: Parameters<typeof createAdminEventLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return createAdminEventLocal(input);
  const admin = createAdminSupabase();
  const yearId = await getCurrentAcademicYearId();
  if (!admin || !yearId) return createAdminEventLocal(input);

  const status: ContentStatus = input.submitForReview ? "pending_review" : "draft";
  const startsAt = `${input.dateIso}T${input.timeLabel.includes(":") ? input.timeLabel : "08:30"}:00+07:00`;
  const { data, error } = await admin
    .from("events")
    .insert({
      academic_year_id: yearId,
      title: input.title,
      description: input.description,
      category: input.category,
      location: input.location,
      starts_at: startsAt,
      created_by_name: input.actorName,
      status,
    })
    .select("*")
    .single();

  if (error || !data) return createAdminEventLocal(input);
  await writeSupabaseAudit(
    input.actorName,
    input.actorRole,
    input.submitForReview ? "submit" : "create",
    "event",
    data.id,
    `${input.submitForReview ? "ส่งตรวจ" : "สร้างร่าง"}กิจกรรม: ${data.title}`
  );
  return {
    id: data.id,
    title: data.title,
    description: data.description,
    category: data.category,
    location: data.location,
    dateIso: input.dateIso,
    timeLabel: input.timeLabel,
    status: data.status as ContentStatus,
    createdByName: data.created_by_name,
    createdAt: data.created_at,
  } satisfies EventItem;
}

export async function createAdminPoll(
  input: Parameters<typeof createAdminPollLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return createAdminPollLocal(input);
  const admin = createAdminSupabase();
  const yearId = await getCurrentAcademicYearId();
  if (!admin || !yearId) return createAdminPollLocal(input);

  const status: ContentStatus = input.submitForReview ? "pending_review" : "draft";
  const { data: poll, error } = await admin
    .from("polls")
    .insert({
      academic_year_id: yearId,
      slug: slugify(input.title),
      title: input.title,
      description: input.description,
      starts_at: new Date().toISOString(),
      ends_at: input.endsAt,
      requires_verification: true,
      is_secret_ballot: true,
      result_visibility: input.resultVisibility,
      status,
    })
    .select("*")
    .single();

  if (error || !poll) return createAdminPollLocal(input);

  const { data: opts } = await admin
    .from("poll_options")
    .insert(
      input.options.map((o, idx) => ({
        poll_id: poll.id,
        label: o.label,
        description: o.description,
        sort_order: idx + 1,
      }))
    )
    .select("*");

  await writeSupabaseAudit(
    input.actorName,
    input.actorRole,
    input.submitForReview ? "submit" : "create",
    "poll",
    poll.id,
    `${input.submitForReview ? "ส่งตรวจ" : "สร้างร่าง"}โหวต: ${poll.title}`
  );

  return {
    id: poll.id,
    slug: poll.slug,
    title: poll.title,
    description: poll.description,
    startsAt: poll.starts_at,
    endsAt: poll.ends_at,
    requiresVerification: true,
    isSecretBallot: true,
    resultVisibility: poll.result_visibility as PollResultVisibility,
    status: poll.status as ContentStatus,
    options: (opts ?? []).map((o) => ({
      id: o.id,
      label: o.label,
      description: o.description || "",
      votes: 0,
    })),
    totalVotes: 0,
  } satisfies PollItem;
}

export async function createAdminCamp(
  input: Parameters<typeof createAdminCampLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return createAdminCampLocal(input);
  const admin = createAdminSupabase();
  const yearId = await getCurrentAcademicYearId();
  if (!admin || !yearId) return createAdminCampLocal(input);

  const status: ContentStatus = input.submitForReview ? "pending_review" : "draft";
  const { data, error } = await admin
    .from("camps")
    .insert({
      academic_year_id: yearId,
      slug: slugify(input.title),
      title: input.title,
      organizer: input.organizer,
      description: input.description || "",
      target_grades: input.targetGrades,
      event_dates_text: input.deadlineLabel,
      apply_url: input.applyUrl,
      tags: input.tags,
      status,
    })
    .select("*")
    .single();

  if (error || !data) return createAdminCampLocal(input);
  await writeSupabaseAudit(input.actorName, input.actorRole, "create", "camp", data.id, `เพิ่มค่าย: ${data.title}`);
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    organizer: data.organizer,
    description: data.description,
    targetGrades: data.target_grades,
    deadlineLabel: data.event_dates_text,
    applyUrl: data.apply_url,
    tags: data.tags ?? [],
    status: data.status as ContentStatus,
  } satisfies CampItem;
}

export async function createAdminPortfolio(
  input: Parameters<typeof createAdminPortfolioLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return createAdminPortfolioLocal(input);
  const admin = createAdminSupabase();
  const yearId = await getCurrentAcademicYearId();
  if (!admin || !yearId) return createAdminPortfolioLocal(input);

  const status: ContentStatus = input.submitForReview ? "pending_review" : "draft";
  const { data, error } = await admin
    .from("portfolios")
    .insert({
      academic_year_id: yearId,
      slug: slugify(`${input.faculty}-${input.university}`),
      owner_display_name: input.ownerDisplayName,
      graduation_year_be: input.graduationYearBe,
      university: input.university,
      faculty: input.faculty,
      admission_round: input.admissionRound,
      file_path_or_url: input.fileUrl,
      consent_confirmed: input.consentConfirmed,
      status,
    })
    .select("*")
    .single();

  if (error || !data) return createAdminPortfolioLocal(input);
  await writeSupabaseAudit(input.actorName, input.actorRole, "create", "portfolio", data.id, `เพิ่มพอร์ตรุ่นพี่: ${data.faculty}`);
  return {
    id: data.id,
    slug: data.slug,
    ownerDisplayName: data.owner_display_name,
    graduationYearBe: data.graduation_year_be,
    university: data.university,
    faculty: data.faculty,
    admissionRound: data.admission_round,
    fileUrl: data.file_path_or_url,
    consentConfirmed: Boolean(data.consent_confirmed),
    status: data.status as ContentStatus,
  } satisfies PortfolioItem;
}

export async function createAdminMember(
  input: Parameters<typeof createAdminMemberLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return createAdminMemberLocal(input);
  const admin = createAdminSupabase();
  const yearId = await getCurrentAcademicYearId();
  if (!admin || !yearId) return createAdminMemberLocal(input);

  const status: ContentStatus = input.submitForReview ? "pending_review" : "draft";
  const { data, error } = await admin
    .from("members")
    .insert({
      academic_year_id: yearId,
      full_name: input.fullName,
      position: input.position,
      department: input.department,
      tier: input.tier,
      sort_order: input.sortOrder ?? 99,
      status,
    })
    .select("*")
    .single();

  if (error || !data) return createAdminMemberLocal(input);
  await writeSupabaseAudit(input.actorName, input.actorRole, "create", "member", data.id, `เพิ่มรายชื่อทำเนียบ: ${data.full_name}`);
  return {
    id: data.id,
    fullName: data.full_name,
    position: data.position,
    department: data.department,
    tier: data.tier as MemberTier,
    sortOrder: data.sort_order,
    status: data.status as ContentStatus,
  } satisfies MemberItem;
}

export async function createAdminBorrowItem(
  input: Parameters<typeof createAdminBorrowItemLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return createAdminBorrowItemLocal(input);
  const admin = createAdminSupabase();
  if (!admin) return createAdminBorrowItemLocal(input);

  const cleanCode = input.itemCode.trim().toUpperCase();
  const { data, error } = await admin
    .from("borrow_items")
    .insert({
      item_code: cleanCode,
      category: input.category,
      name: input.name,
      condition: input.condition || "ปกติ",
      status: "available",
      location_note: input.locationNote || "หน้าห้องสภานักเรียน",
    })
    .select("*")
    .single();

  if (error || !data) {
    return {
      ok: false as const,
      status: 409,
      message: `ไม่สามารถเพิ่มอุปกรณ์ ${cleanCode} ได้ (รหัสอาจซ้ำ)`,
    };
  }
  await writeSupabaseAudit(input.actorName, input.actorRole, "create", "borrow_item", data.item_code, `เพิ่มอุปกรณ์ QR: ${data.item_code}`);
  return {
    ok: true as const,
    item: {
      id: data.id,
      itemCode: data.item_code,
      category: data.category as BorrowItem["category"],
      name: data.name,
      condition: data.condition,
      status: data.status as BorrowStatus,
      locationNote: data.location_note,
    },
  };
}

export async function updateBorrowItemStatus(
  input: Parameters<typeof updateBorrowItemStatusLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return updateBorrowItemStatusLocal(input);
  const admin = createAdminSupabase();
  if (!admin) return updateBorrowItemStatusLocal(input);

  const patch: Record<string, unknown> = {};
  if (input.status) patch.status = input.status;
  if (input.condition) patch.condition = input.condition;
  if (input.locationNote) patch.location_note = input.locationNote;

  const { data, error } = await admin
    .from("borrow_items")
    .update(patch)
    .eq("id", input.id)
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false as const, status: 404, message: "ไม่พบอุปกรณ์ที่ระบุ" };
  }
  return {
    ok: true as const,
    item: {
      id: data.id,
      itemCode: data.item_code,
      category: data.category as BorrowItem["category"],
      name: data.name,
      condition: data.condition,
      status: data.status as BorrowStatus,
      locationNote: data.location_note,
    },
  };
}

export async function createAdminCampusRoom(
  input: Parameters<typeof createAdminCampusRoomLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return createAdminCampusRoomLocal(input);
  if (input.actorRole === "editor") {
    return {
      ok: false as const,
      status: 403,
      message: "เฉพาะ Approver หรือ Super Admin เท่านั้นที่แก้ไขแผนที่อาคารได้",
    };
  }
  const admin = createAdminSupabase();
  if (!admin) return createAdminCampusRoomLocal(input);

  const { data, error } = await admin
    .from("campus_rooms")
    .insert({
      building_id: input.buildingId,
      floor: input.floor,
      room_code: input.roomCode,
      room_name: input.roomName,
      room_type: input.roomType,
      keywords: input.keywords,
    })
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false as const, status: 400, message: "ไม่สามารถเพิ่มห้องในอาคารนี้ได้" };
  }
  return {
    ok: true as const,
    room: {
      id: data.id,
      floor: data.floor,
      roomCode: data.room_code,
      roomName: data.room_name,
      roomType: data.room_type,
      keywords: data.keywords ?? [],
    },
  };
}

export async function transitionContentStatus(input: {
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
}) {
  if (!isSupabaseAdminConfigured()) return transitionContentStatusLocal(input);
  if (
    input.actorRole === "editor" &&
    (input.status === "published" ||
      input.status === "rejected" ||
      input.status === "archived")
  ) {
    return {
      ok: false as const,
      status: 403,
      message: "สิทธิ์ Editor ไม่สามารถอนุมัติเผยแพร่ได้ ต้องให้ประธานหรือครูที่ปรึกษาอนุมัติ",
    };
  }

  const admin = createAdminSupabase();
  if (!admin) return transitionContentStatusLocal(input);

  const tableMap: Record<WorkflowEntityType, string> = {
    news: "news",
    event: "events",
    poll: "polls",
    camp: "camps",
    portfolio: "portfolios",
    member: "members",
  };
  const table = tableMap[input.entityType];

  const { data: existing } = await admin
    .from(table)
    .select("*")
    .eq("id", input.id)
    .maybeSingle();

  if (!existing) {
    return { ok: false as const, status: 404, message: "ไม่พบรายการที่ต้องการปรับสถานะ" };
  }

  const patch: Record<string, unknown> = {};
  if (input.status) {
    patch.status = input.status;
    if (input.status === "published") patch.published_at = new Date().toISOString();
  }
  if (typeof input.reviewNote === "string") patch.review_note = input.reviewNote;
  if (input.title) patch.title = input.title;
  if (input.summary) patch.summary = input.summary;
  if (typeof input.contentMd === "string") patch.content_md = input.contentMd;
  if (typeof input.description === "string") patch.description = input.description;
  if (input.category) patch.category = input.category;
  if (input.location) patch.location = input.location;

  const { error } = await admin.from(table).update(patch).eq("id", input.id);
  if (error) {
    return { ok: false as const, status: 400, message: error.message };
  }

  await writeSupabaseAudit(
    input.actorName,
    input.actorRole,
    input.status === "published" ? "approve" : input.status === "rejected" ? "reject" : "update",
    input.entityType,
    input.id,
    `อัปเดตรายการ (${input.entityType}) เป็น ${input.status ?? "edited"}`
  );

  return {
    ok: true as const,
    item: existing,
    previousStatus: existing.status as ContentStatus,
  };
}

export async function deleteAdminContent(input: {
  id: string;
  entityType: DeletableEntityType;
  actorName: string;
  actorRole: AdminRole;
}) {
  if (!isSupabaseAdminConfigured()) return deleteAdminContentLocal(input);
  if (input.actorRole === "editor") {
    return {
      ok: false as const,
      status: 403,
      message: "เฉพาะประธานนักเรียน ครูที่ปรึกษา หรือผู้ดูแลระบบเท่านั้นที่ลบรายการได้",
    };
  }
  const admin = createAdminSupabase();
  if (!admin) return deleteAdminContentLocal(input);

  const tableMap: Record<DeletableEntityType, string> = {
    news: "news",
    event: "events",
    poll: "polls",
    camp: "camps",
    portfolio: "portfolios",
    member: "members",
    borrow_item: "borrow_items",
    campus_room: "campus_rooms",
  };

  const { error } = await admin.from(tableMap[input.entityType]).delete().eq("id", input.id);
  if (error) {
    return { ok: false as const, status: 400, message: error.message };
  }
  await writeSupabaseAudit(input.actorName, input.actorRole, "delete", input.entityType, input.id, `ลบรายการ ${input.entityType}`);
  return { ok: true as const };
}

export async function updateFeedbackTicket(
  input: Parameters<typeof updateFeedbackTicketLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return updateFeedbackTicketLocal(input);
  if (input.actorRole === "editor") {
    return {
      ok: false as const,
      status: 403,
      message: "เฉพาะ Approver หรือผู้ดูแลระบบเท่านั้นที่ตอบและเปลี่ยนสถานะเรื่องร้องเรียนได้",
    };
  }
  const admin = createAdminSupabase();
  if (!admin) return updateFeedbackTicketLocal(input);

  const { data, error } = await admin
    .from("feedback_tickets")
    .update({
      status: input.status,
      council_reply: input.councilReply ?? null,
    })
    .eq("id", input.id)
    .select("*")
    .single();

  if (error || !data) {
    return { ok: false as const, status: 404, message: "ไม่พบเรื่องร้องเรียนนี้" };
  }
  await writeSupabaseAudit(input.actorName, input.actorRole, "reply", "feedback", data.ticket_code, `อัปเดตเรื่อง ${data.ticket_code}`);
  return {
    ok: true as const,
    ticket: {
      id: data.id,
      ticketCode: data.ticket_code,
      category: data.category,
      title: data.title,
      detail: data.detail,
      location: data.location || "",
      isAnonymousPublic: Boolean(data.is_anonymous_public),
      status: data.status as TicketStatus,
      councilReply: data.council_reply ?? undefined,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    },
  };
}

export async function updateSiteSettings(
  input: Parameters<typeof updateSiteSettingsLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return updateSiteSettingsLocal(input);
  if (input.actorRole === "editor") {
    return {
      ok: false as const,
      status: 403,
      message: "เฉพาะ Approver หรือ Super Admin เท่านั้นที่แก้ไขการตั้งค่าหน้าแรกได้",
    };
  }
  const admin = createAdminSupabase();
  if (!admin) return updateSiteSettingsLocal(input);

  const current = (await fetchPublicSnapshot()).settings;
  const merged: SiteSettings = { ...current, ...input.settings };
  const { error } = await admin.from("site_settings").upsert({
    key: "portal_settings",
    value: merged,
  });
  if (error) return { ok: false as const, status: 500, message: error.message };
  await writeSupabaseAudit(input.actorName, input.actorRole, "settings", "site_settings", "portal_settings", "อัปเดตการตั้งค่าหน้าแรก");
  return { ok: true as const, settings: merged };
}

export async function importStudentsCsv(
  input: Parameters<typeof importStudentsCsvLocal>[0]
) {
  if (!isSupabaseAdminConfigured()) return importStudentsCsvLocal(input);
  if (input.actorRole !== "super_admin") {
    return {
      ok: false as const,
      status: 403,
      message: "เฉพาะ Super Admin เท่านั้นที่นำเข้าฐานข้อมูลรายชื่อนักเรียนได้",
    };
  }
  const admin = createAdminSupabase();
  const yearId = await getCurrentAcademicYearId();
  if (!admin || !yearId) return importStudentsCsvLocal(input);

  const lines = input.csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const rows: {
    academic_year_id: string;
    student_code: string;
    verification_hash: string;
    grade_level: string;
    classroom: string;
    is_active: boolean;
  }[] = [];
  let skipped = 0;

  for (const line of lines) {
    const parts = line.split(/[,\t;]+/).map((p) => p.trim());
    const rawCode = (parts[0] || "").replace(/\D/g, "");
    if (!/^[0-9]{5}$/.test(rawCode)) {
      if (!/student|code|รหัส/i.test(parts[0] || "")) skipped += 1;
      continue;
    }
    rows.push({
      academic_year_id: yearId,
      student_code: rawCode,
      verification_hash: hashValue(rawCode),
      grade_level: parts[1] || "ไม่ระบุชั้น",
      classroom: parts[2] || "",
      is_active: true,
    });
  }

  if (rows.length > 0) {
    const { error } = await admin
      .from("students")
      .upsert(rows, { onConflict: "academic_year_id,student_code" });
    if (error) return { ok: false as const, status: 400, message: error.message };
  }

  await writeSupabaseAudit(input.actorName, input.actorRole, "import", "students", "csv", `นำเข้ารายชื่อนักเรียน ${rows.length} รายชื่อ`);
  const snap = await fetchAdminSnapshot();
  return { ok: true as const, imported: rows.length, skipped, summary: snap.studentSummary };
}

let lastAutoCalendarSyncAt = 0;
const AUTO_SYNC_COOLDOWN_MS = 10 * 60 * 1000;

export async function upsertInstagramCalendarEvents(input: {
  extracted: ExtractedCalendarEvent[];
  autoPublish: boolean;
  actorName: string;
  actorRole: AdminRole;
}): Promise<{ addedCount: number; skippedCount: number }> {
  if (!isSupabaseAdminConfigured()) {
    const res = upsertInstagramCalendarEventsLocal(input);
    return { addedCount: res.added.length, skippedCount: res.skipped };
  }

  const admin = createAdminSupabase();
  const yearId = await getCurrentAcademicYearId();
  if (!admin || !yearId) {
    const res = upsertInstagramCalendarEventsLocal(input);
    return { addedCount: res.added.length, skippedCount: res.skipped };
  }

  const { data: existingRows } = await admin
    .from("events")
    .select("title, starts_at");

  const existingKeys = new Set(
    (existingRows ?? []).map((r) => {
      const dateIso = new Date(r.starts_at).toISOString().slice(0, 10);
      return `${dateIso}:${String(r.title || "").toLowerCase()}`;
    })
  );

  let addedCount = 0;
  let skippedCount = 0;

  for (const item of input.extracted) {
    const key = `${item.dateIso}:${item.title.toLowerCase()}`;
    if (existingKeys.has(key)) {
      skippedCount += 1;
      continue;
    }

    const hhmm = /^\d{2}:\d{2}$/.test(item.timeLabel) ? item.timeLabel : "08:30";
    const startsAt = `${item.dateIso}T${hhmm}:00+07:00`;
    const { error } = await admin.from("events").insert({
      academic_year_id: yearId,
      title: item.title,
      description: item.description,
      category: item.category,
      location: item.location,
      starts_at: startsAt,
      is_all_day: item.timeLabel === "ตลอดวัน",
      registration_url: item.sourcePermalink || null,
      created_by_name: "AI ปฏิทินอัตโนมัติ (Instagram)",
      status: input.autoPublish ? "published" : "pending_review",
      published_at: input.autoPublish ? new Date().toISOString() : null,
    });

    if (!error) {
      existingKeys.add(key);
      addedCount += 1;
    }
  }

  if (addedCount > 0) {
    await writeSupabaseAudit(
      input.actorName,
      input.actorRole,
      "import",
      "event",
      "instagram_ai_sync",
      `AI อ่านโพสต์ Instagram และมาร์กลงปฏิทินเพิ่ม ${addedCount} รายการ`
    );
  }

  return { addedCount, skippedCount };
}

export async function runInstagramCalendarAiSync(options?: {
  force?: boolean;
  actorName?: string;
  actorRole?: AdminRole;
}): Promise<{
  ok: boolean;
  ran: boolean;
  engine?: "groq-ai" | "gemini-ai" | "thai-nlp";
  scannedPosts: number;
  extractedCount: number;
  addedCount: number;
  skippedCount: number;
  extractedEvents: ExtractedCalendarEvent[];
  message: string;
}> {
  const snapshot = await fetchPublicSnapshot();
  const feedUrl = resolveInstagramFeedUrl(snapshot.settings.instagramFeedUrl);
  if (!feedUrl) {
    return {
      ok: false,
      ran: false,
      scannedPosts: 0,
      extractedCount: 0,
      addedCount: 0,
      skippedCount: 0,
      extractedEvents: [],
      message: "ยังไม่ได้ตั้งค่าลิงก์ฟีด Instagram (Behold.so)",
    };
  }

  const now = Date.now();
  if (!options?.force) {
    if (!snapshot.settings.instagramAutoCalendar) {
      return {
        ok: true,
        ran: false,
        scannedPosts: 0,
        extractedCount: 0,
        addedCount: 0,
        skippedCount: 0,
        extractedEvents: [],
        message: "ปิดการซิงก์ปฏิทินอัตโนมัติอยู่",
      };
    }
    if (now - lastAutoCalendarSyncAt < AUTO_SYNC_COOLDOWN_MS) {
      return {
        ok: true,
        ran: false,
        scannedPosts: 0,
        extractedCount: 0,
        addedCount: 0,
        skippedCount: 0,
        extractedEvents: [],
        message: "ใช้ข้อมูลปฏิทินล่าสุดที่เพิ่งซิงก์แล้ว",
      };
    }
  }

  const igFeed = await fetchInstagramFeed(
    feedUrl,
    snapshot.settings.instagramPostLimit || 12,
    { bypassCache: Boolean(options?.force) }
  );

  if (!igFeed.ok || igFeed.posts.length === 0) {
    return {
      ok: false,
      ran: false,
      scannedPosts: 0,
      extractedCount: 0,
      addedCount: 0,
      skippedCount: 0,
      extractedEvents: [],
      message: igFeed.error || "ไม่พบโพสต์จากฟีด Instagram",
    };
  }

  lastAutoCalendarSyncAt = now;
  const extracted = await extractCalendarEventsFromInstagramPosts(igFeed.posts);
  const { addedCount, skippedCount } = await upsertInstagramCalendarEvents({
    extracted: extracted.events,
    autoPublish: snapshot.settings.instagramAutoPublishEvents !== false,
    actorName: options?.actorName || "AI ปฏิทินอัตโนมัติ",
    actorRole: options?.actorRole || "approver",
  });

  return {
    ok: true,
    ran: true,
    engine: extracted.engine,
    scannedPosts: igFeed.posts.length,
    extractedCount: extracted.events.length,
    addedCount,
    skippedCount,
    extractedEvents: extracted.events,
    message:
      addedCount > 0
        ? `AI อ่าน ${igFeed.posts.length} โพสต์จาก IG พบกำหนดการ ${extracted.events.length} วัน และเพิ่มลงปฏิทินใหม่ ${addedCount} รายการเรียบร้อยแล้ว`
        : `AI อ่าน ${igFeed.posts.length} โพสต์จาก IG พบกำหนดการ ${extracted.events.length} วัน (ทุกรายการอยู่ในปฏิทินครบแล้ว)`,
  };
}

export async function exportPortalBackup(actorRole: AdminRole) {
  if (!isSupabaseAdminConfigured()) return exportPortalBackupLocal(actorRole);
  if (actorRole !== "super_admin") {
    return {
      ok: false as const,
      status: 403,
      message: "เฉพาะ Super Admin เท่านั้นที่ส่งออกไฟล์สำรองข้อมูลได้",
    };
  }
  const snap = await fetchAdminSnapshot();
  return {
    ok: true as const,
    exportedAt: new Date().toISOString(),
    data: snap as unknown as Record<string, unknown>,
  };
}
