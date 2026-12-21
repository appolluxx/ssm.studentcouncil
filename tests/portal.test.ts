import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  checkRateLimit,
  createStudentSessionToken,
  sanitizeStudentCode,
  verifyStudentSessionToken,
} from "../src/lib/auth/student-session";
import { generateQrSvg } from "../src/lib/qr/generate-svg";
import { buildEventsIcs } from "../src/lib/calendar/ics";
import {
  isValidBeholdFeedUrl,
  parseBeholdPayload,
} from "../src/lib/instagram/behold";
import {
  extractCalendarEventsFromInstagramPosts,
  extractEventsFromPostHeuristic,
} from "../src/lib/ai/extract-ig-events";
import { INITIAL_MEMBERS } from "../src/lib/data/seed-data";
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
  importStudentsCsvLocal,
  lookupFeedbackTicketLocal,
  performBorrowActionLocal,
  resetLocalStoreForTests,
  transitionContentStatusLocal,
  updateFeedbackTicketLocal,
  updateSiteSettingsLocal,
  upsertInstagramCalendarEventsLocal,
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

    const tampered = `${token.slice(0, -4)}AAAA`;
    expect(verifyStudentSessionToken(tampered)).toBeNull();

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

describe("Secret Ballot Voting & Strict Student Roster Verification", () => {
  let pollSlug = "";
  let optionAId = "";
  let optionBId = "";

  beforeEach(() => {
    resetLocalStoreForTests();
    const poll = createAdminPollLocal({
      title: "โหวตแบบเสื้อกีฬาคณะสี 2569",
      description: "โหวตลับ",
      endsAt: "2027-03-31T23:59:59+07:00",
      options: [
        { label: "แบบ A คลาสสิก", description: "ทางการ" },
        { label: "แบบ B สปอร์ต", description: "สปอร์ต" },
      ],
      resultVisibility: "always",
      submitForReview: true,
      actorName: "ฝ่ายกิจกรรม",
      actorRole: "editor",
    });
    transitionContentStatusLocal({
      id: poll.id,
      entityType: "poll",
      status: "published",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    pollSlug = poll.slug;
    optionAId = poll.options[0].id;
    optionBId = poll.options[1].id;
  });

  it("accepts first valid vote and blocks duplicate vote with 409", () => {
    const first = castSecretBallotLocal(pollSlug, "55001", optionAId);
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.poll.totalVotes).toBe(1);
      expect(first.poll.options.find((o) => o.id === optionAId)?.votes).toBe(1);
    }

    const dup = castSecretBallotLocal(pollSlug, "55001", optionBId);
    expect(dup.ok).toBe(false);
    if (!dup.ok) {
      expect(dup.status).toBe(409);
      expect(dup.code).toBe("ALREADY_VOTED");
    }

    const secondStudent = castSecretBallotLocal(pollSlug, "55002", optionBId);
    expect(secondStudent.ok).toBe(true);
    if (secondStudent.ok) {
      expect(secondStudent.poll.totalVotes).toBe(2);
    }
  });

  it("enforces Super Admin CSV student roster when strict mode is enabled", () => {
    const editorTry = importStudentsCsvLocal({
      csvText: "55101,ม.5,5/1",
      enforceStrictRoster: true,
      actorName: "ฝ่ายประชาสัมพันธ์",
      actorRole: "editor",
    });
    expect(editorTry.ok).toBe(false);
    if (!editorTry.ok) expect(editorTry.status).toBe(403);

    const approverTry = importStudentsCsvLocal({
      csvText: "55101,ม.5,5/1",
      enforceStrictRoster: true,
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(approverTry.ok).toBe(false);
    if (!approverTry.ok) expect(approverTry.status).toBe(403);

    const imported = importStudentsCsvLocal({
      csvText: "student_code,grade_level,classroom\n55101,ม.5,5/1\n55102,ม.6,6/2\nbadrow",
      enforceStrictRoster: true,
      actorName: "ผู้ดูแลระบบ",
      actorRole: "super_admin",
    });
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.imported).toBe(2);
      expect(imported.skipped).toBe(1);
      expect(imported.summary.totalStudents).toBe(2);
    }

    const outsiderVote = castSecretBallotLocal(pollSlug, "99999", optionAId);
    expect(outsiderVote.ok).toBe(false);
    if (!outsiderVote.ok) expect(outsiderVote.status).toBe(403);

    const validVote = castSecretBallotLocal(pollSlug, "55101", optionAId);
    expect(validVote.ok).toBe(true);
  });
});

describe("Feedback Tickets & QR Borrow Lifecycle", () => {
  beforeEach(() => {
    resetLocalStoreForTests();
  });

  it("creates a ticket with optional attachment, looks it up, and reflects admin reply", () => {
    const ticket = createFeedbackTicketLocal({
      category: "สถานที่และอุปกรณ์",
      title: "หลอดไฟทางเดินอาคาร 2 ดับ",
      detail: "หลอดไฟหน้าห้อง 221 ดับ 2 ดวงในช่วงเย็น",
      location: "อาคาร 2 ชั้น 2",
      attachmentUrl: "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=",
      isAnonymousPublic: true,
    });
    expect(ticket.ticketCode).toMatch(/^SSM\d{4}$/);
    expect(ticket.attachmentUrl).toContain("data:image/webp");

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

  it("prevents double-checkout on QR borrow, records transaction history, and restores on return", () => {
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

    const txs = getAdminSnapshot().borrowTransactions;
    expect(txs.length).toBe(1);
    expect(txs[0].itemCode).toBe("UMB-001");
    expect(txs[0].returnedAt).toBeTruthy();
  });
});

describe("No-Code Admin CMS Across All 10 Modules, PDPA & Handover Backup", () => {
  beforeEach(() => {
    resetLocalStoreForTests();
  });

  it("enforces RBAC on news/events/polls/camps/members and PDPA consent on portfolios", () => {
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

    expect(getPublicSnapshot().news.some((n) => n.id === draft.id)).toBe(false);

    const selfPublish = transitionContentStatusLocal({
      id: draft.id,
      entityType: "news",
      status: "published",
      actorName: "ฝ่ายประชาสัมพันธ์",
      actorRole: "editor",
    });
    expect(selfPublish.ok).toBe(false);
    if (!selfPublish.ok) expect(selfPublish.status).toBe(403);

    const editorDelete = deleteAdminContentLocal({
      id: draft.id,
      entityType: "news",
      actorName: "ฝ่ายประชาสัมพันธ์",
      actorRole: "editor",
    });
    expect(editorDelete.ok).toBe(false);
    if (!editorDelete.ok) expect(editorDelete.status).toBe(403);

    const approved = transitionContentStatusLocal({
      id: draft.id,
      entityType: "news",
      status: "published",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(approved.ok).toBe(true);
    expect(getPublicSnapshot().news.some((n) => n.id === draft.id)).toBe(true);

    // Poll creation -> approval -> live secret vote
    const newPoll = createAdminPollLocal({
      title: "โหวตวงดนตรีงานวันเด็ก",
      description: "เลือกวงดนตรีเปิดเวที",
      endsAt: "2027-06-30T23:59:59+07:00",
      options: [
        { label: "วงที่ 1 อะคูสติก", description: "โฟล์คซอง" },
        { label: "วงที่ 2 ร็อก", description: "สตริง" },
      ],
      resultVisibility: "after_vote",
      submitForReview: true,
      actorName: "ฝ่ายกิจกรรม",
      actorRole: "editor",
    });
    expect(getPublicSnapshot().polls.some((p) => p.id === newPoll.id)).toBe(false);
    transitionContentStatusLocal({
      id: newPoll.id,
      entityType: "poll",
      status: "published",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(getPublicSnapshot().polls.some((p) => p.id === newPoll.id)).toBe(true);

    // Portfolio without PDPA consent MUST NOT publish!
    const noConsentPf = createAdminPortfolioLocal({
      ownerDisplayName: "รุ่นพี่ไม่ยินยอม",
      graduationYearBe: 2569,
      university: "มก.",
      faculty: "วิศวกรรมศาสตร์",
      admissionRound: "TCAS รอบ 1",
      fileUrl: "https://example.com/pf",
      consentConfirmed: false,
      submitForReview: true,
      actorName: "ฝ่ายวิชาการ",
      actorRole: "editor",
    });
    const blockedPf = transitionContentStatusLocal({
      id: noConsentPf.id,
      entityType: "portfolio",
      status: "published",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(blockedPf.ok).toBe(false);
    if (!blockedPf.ok) expect(blockedPf.status).toBe(400);

    // Camp, Member, QR Item, Campus Room, Site Settings
    const camp = createAdminCampLocal({
      title: "ค่ายเยาวชนผู้นำ ส.ศ.ม.",
      organizer: "สภานักเรียน",
      targetGrades: "ม.4 ถึง ม.5",
      deadlineLabel: "30 มิ.ย. 69",
      applyUrl: "/calendar",
      tags: ["ภาวะผู้นำ"],
      submitForReview: true,
      actorName: "ฝ่ายวิชาการ",
      actorRole: "editor",
    });
    transitionContentStatusLocal({
      id: camp.id,
      entityType: "camp",
      status: "published",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(getPublicSnapshot().camps.some((c) => c.id === camp.id)).toBe(true);

    const member = createAdminMemberLocal({
      fullName: "ทดสอบ กรรมการใหม่",
      position: "ฝ่ายเทคโนโลยี",
      department: "ฝ่ายสื่อสารองค์กร",
      tier: "committee",
      submitForReview: true,
      actorName: "ฝ่ายเลขานุการ",
      actorRole: "editor",
    });
    transitionContentStatusLocal({
      id: member.id,
      entityType: "member",
      status: "published",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(getPublicSnapshot().members.some((m) => m.id === member.id)).toBe(true);

    const qrItem = createAdminBorrowItemLocal({
      itemCode: "UMB-009",
      category: "umbrella",
      name: "ร่มสภา คันที่ 09",
      condition: "ปกติ",
      locationNote: "ห้องสภา",
      actorName: "ฝ่ายพัสดุ",
      actorRole: "editor",
    });
    expect(qrItem.ok).toBe(true);

    const room = createAdminCampusRoomLocal({
      buildingId: "b-1",
      floor: "ชั้น 1",
      roomCode: "115",
      roomName: "ห้องพยาบาล",
      roomType: "บริการ",
      keywords: ["พยาบาล", "ยา"],
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(room.ok).toBe(true);

    const settingsUpdated = updateSiteSettingsLocal({
      settings: {
        urgentBannerEnabled: true,
        urgentBannerText: "ประกาศทดสอบแบนเนอร์ด่วน",
      },
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(settingsUpdated.ok).toBe(true);
    expect(getPublicSnapshot().settings.urgentBannerEnabled).toBe(true);

    // Backup export strictly Super Admin and omits students & voter hashes
    expect(exportPortalBackupLocal("approver").ok).toBe(false);
    const backup = exportPortalBackupLocal("super_admin");
    expect(backup.ok).toBe(true);
    if (backup.ok) {
      expect("students" in backup.data).toBe(false);
      expect("pollVoterHashes" in backup.data).toBe(false);
    }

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
    transitionContentStatusLocal({
      id: ev.id,
      entityType: "event",
      status: "published",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(getPublicSnapshot().events.some((e) => e.id === ev.id)).toBe(true);

    const logs = getAdminSnapshot().auditLogs;
    expect(logs.some((l) => l.entityId === draft.id && l.action === "approve")).toBe(true);
  });
});

describe("QR SVG Generator & RFC 5545 Calendar (.ics) Builder", () => {
  it("generates a valid SVG QR code locally", async () => {
    const svg = await generateQrSvg("https://council.surasak.ac.th/borrow?code=UMB-001");
    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");
    expect(svg).toContain("<path");
  });

  it("generates a valid VCALENDAR .ics file for council events", () => {
    resetLocalStoreForTests();
    const ev = createAdminEventLocal({
      title: "กิจกรรมทดสอบปฏิทิน",
      description: "รายละเอียด",
      category: "กิจกรรม",
      location: "โรงเรียนสุรศักดิ์มนตรี",
      dateIso: "2026-12-18",
      timeLabel: "11:30",
      submitForReview: true,
      actorName: "ฝ่ายกิจกรรม",
      actorRole: "editor",
    });
    transitionContentStatusLocal({
      id: ev.id,
      entityType: "event",
      status: "published",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    const { events } = getPublicSnapshot();
    const ics = buildEventsIcs(events);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("DTSTART;TZID=Asia/Bangkok:");
    expect(ics).toContain("END:VCALENDAR");
  });
});

describe("Behold.so Instagram Auto-Sync & AI Calendar Event Extraction", () => {
  it("accepts only official https://feeds.behold.so/ URLs and blocks SSRF attempts", () => {
    expect(isValidBeholdFeedUrl("https://feeds.behold.so/AbC123_xyz")).toBe(true);
    expect(isValidBeholdFeedUrl("http://feeds.behold.so/AbC123")).toBe(false);
    expect(isValidBeholdFeedUrl("https://localhost:3000/api/admin")).toBe(false);
    expect(isValidBeholdFeedUrl("https://evil.com/feeds.behold.so/abc")).toBe(false);
  });

  it("parses Behold v2 payload stripping Thai hashtags cleanly without UTF-8 corruption", () => {
    const parsed = parseBeholdPayload(
      {
        username: "ssm.studentcouncil",
        posts: [
          {
            id: "ig-1",
            permalink: "https://www.instagram.com/p/ABC123/",
            mediaType: "IMAGE",
            mediaUrl: "https://scontent.cdninstagram.com/raw.jpg",
            prunedCaption: "ประกาศ ุรศักดิ์มนตรี",
            caption: "ประกาศกิจกรรมวันศุกร์ #สุรศักดิ์มนตรี #SSM",
            timestamp: "2026-12-12T08:00:00+0000",
            sizes: {
              medium: {
                mediaUrl: "https://behold.pictures/abc/medium.webp",
                width: 700,
                height: 875,
              },
            },
          },
          {
            id: "ig-2",
            permalink: "https://www.instagram.com/reel/XYZ789/",
            mediaType: "VIDEO",
            mediaUrl: null,
            caption: "บรรยากาศงานราชพฤกษ์เกมส์ #กีฬาสี",
            timestamp: "2026-12-15T10:00:00+0000",
            sizes: {
              medium: {
                mediaUrl: "https://behold.pictures/xyz/thumb.webp",
                width: 700,
                height: 875,
              },
            },
          },
        ],
      },
      8
    );

    expect(parsed.username).toBe("ssm.studentcouncil");
    expect(parsed.posts).toHaveLength(2);
    expect(parsed.posts[0].imageUrl).toBe("https://behold.pictures/abc/medium.webp");
    expect(parsed.posts[0].caption).toBe("ประกาศกิจกรรมวันศุกร์");
    expect(parsed.posts[1].mediaType).toBe("VIDEO");
    expect(parsed.posts[1].imageUrl).toBe("https://behold.pictures/xyz/thumb.webp");
  });

  it("extracts Thai numerals, multi-day exams, and timed events accurately and deduplicates on re-sync", () => {
    resetLocalStoreForTests();

    const examEvents = extractEventsFromPostHeuristic({
      id: "ig-exam",
      permalink: "https://www.instagram.com/p/exam/",
      imageUrl: "https://behold.pictures/exam.webp",
      mediaType: "IMAGE",
      timestamp: "2026-12-10T13:51:05+0000",
      dateLabel: "10 ธ.ค. 69",
      caption:
        "📢 ประกาศกำหนดการสอบกลางภาคเรียนที่ 2 ปีการศึกษา 2569\n🔹 ระดับชั้นมัธยมศึกษาปีที่ 1–3\nวันที่ 22 และ 24 ธันวาคม 2569\n🔹 ระดับชั้นมัธยมศึกษาปีที่ 4–6\nวันที่ 21, 23 และ 25 ธันวาคม 2569",
    });
    expect(examEvents.map((e) => e.dateIso).sort()).toEqual([
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
      "2026-12-25",
    ]);
    expect(examEvents[0].category).toBe("สอบและวิชาการ");

    const thaiDigitHoliday = extractEventsFromPostHeuristic({
      id: "ig-hol",
      permalink: "https://www.instagram.com/p/hol/",
      imageUrl: "https://behold.pictures/hol.webp",
      mediaType: "IMAGE",
      timestamp: "2026-12-15T08:47:28+0000",
      dateLabel: "15 ธ.ค. 69",
      caption: "๑๖ ธันวาคม ๒๕๖๙\nเนื่องในวันหยุดราชการกรณีพิเศษ",
    });
    expect(thaiDigitHoliday).toHaveLength(1);
    expect(thaiDigitHoliday[0].dateIso).toBe("2026-12-16");

    const tourEvent = extractEventsFromPostHeuristic({
      id: "ig-tour",
      permalink: "https://www.instagram.com/p/tour/",
      imageUrl: "https://behold.pictures/tour.webp",
      mediaType: "IMAGE",
      timestamp: "2026-12-17T13:18:01+0000",
      dateLabel: "17 ธ.ค. 69",
      caption:
        "SCHOOL TOUR IS COMING!\nเตรียมพบกับ BNK48 & CGM48\n📅 18 ธันวาคม 2569\n⏰ เวลา 11.30 น. เป็นต้นไป\n📍 โรงเรียนสุรศักดิ์มนตรี",
    });
    expect(tourEvent).toHaveLength(1);
    expect(tourEvent[0].dateIso).toBe("2026-12-18");
    expect(tourEvent[0].timeLabel).toBe("11:30");

    const noDateSticker = extractEventsFromPostHeuristic({
      id: "ig-sticker",
      permalink: "https://www.instagram.com/p/sticker/",
      imageUrl: "https://behold.pictures/sticker.webp",
      mediaType: "IMAGE",
      timestamp: "2026-12-17T02:27:12+0000",
      dateLabel: "17 ธ.ค. 69",
      caption: "วางขายแล้ว! SSM STICKERS เซตละ 25 บาท บนหอประชุม อาคาร 6 ชั้น 3",
    });
    expect(noDateSticker).toHaveLength(0);

    // Upsert twice -> second call must skip duplicates cleanly
    const allExtracted = [...examEvents, ...thaiDigitHoliday, ...tourEvent];
    const firstSync = upsertInstagramCalendarEventsLocal({
      extracted: allExtracted,
      autoPublish: true,
      actorName: "AI ปฏิทินอัตโนมัติ",
      actorRole: "approver",
    });
    expect(firstSync.added).toHaveLength(7);

    const secondSync = upsertInstagramCalendarEventsLocal({
      extracted: allExtracted,
      autoPublish: true,
      actorName: "AI ปฏิทินอัตโนมัติ",
      actorRole: "approver",
    });
    expect(secondSync.added).toHaveLength(0);
    expect(secondSync.skipped).toBe(7);
  });

  it("calls Groq AI (openai/gpt-oss-120b) when GROQ_API_KEY is set and returns parsed Thai schedule events", async () => {
    const originalGroqKey = process.env.GROQ_API_KEY;
    const originalGroqModel = process.env.GROQ_MODEL;
    const originalGeminiKey = process.env.GEMINI_API_KEY;
    const originalFetch = global.fetch;

    try {
      process.env.GROQ_API_KEY = "test-groq-api-key-placeholder";
      delete process.env.GROQ_MODEL;
      delete process.env.GEMINI_API_KEY;

      const samplePost = {
        id: "ig-groq-1",
        permalink: "https://www.instagram.com/p/GROQ123/",
        imageUrl: "https://behold.pictures/groq/medium.webp",
        mediaType: "IMAGE" as const,
        timestamp: "2026-12-10T09:00:00+0000",
        dateLabel: "10 ธ.ค. 69",
        caption:
          "ประกาศกิจกรรมวันกีฬาสีราชพฤกษ์เกมส์ วันที่ 20 ธันวาคม 2569 เวลา 08.30 น. ณ สนามฟุตบอลหลัก",
      };

      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  events: [
                    {
                      title: "วันกีฬาสีราชพฤกษ์เกมส์",
                      description: "การแข่งขันกีฬาสีประจำปีทั้ง 5 คณะสี",
                      category: "กีฬาสี",
                      location: "สนามฟุตบอลหลัก",
                      dateIso: "2026-12-20",
                      timeLabel: "08:30",
                      sourceInstagramId: "ig-groq-1",
                      sourcePermalink: "https://www.instagram.com/p/GROQ123/",
                    },
                  ],
                }),
              },
            },
          ],
        }),
      } as unknown as Response);

      global.fetch = fetchMock as unknown as typeof fetch;

      const result = await extractCalendarEventsFromInstagramPosts([samplePost]);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [calledUrl, calledInit] = fetchMock.mock.calls[0] as [
        string,
        RequestInit,
      ];
      expect(calledUrl).toBe("https://api.groq.com/openai/v1/chat/completions");
      expect(calledInit.method).toBe("POST");
      const headers = calledInit.headers as Record<string, string>;
      expect(headers.Authorization).toBe("Bearer test-groq-api-key-placeholder");

      const parsedBody = JSON.parse(String(calledInit.body));
      expect(parsedBody.model).toBe("openai/gpt-oss-120b");
      expect(parsedBody.response_format).toEqual({ type: "json_object" });

      expect(result.engine).toBe("groq-ai");
      expect(result.events).toHaveLength(1);
      expect(result.events[0]).toEqual({
        title: "วันกีฬาสีราชพฤกษ์เกมส์",
        description: "การแข่งขันกีฬาสีประจำปีทั้ง 5 คณะสี",
        category: "กีฬาสี",
        location: "สนามฟุตบอลหลัก",
        dateIso: "2026-12-20",
        timeLabel: "08:30",
        sourceInstagramId: "ig-groq-1",
        sourcePermalink: "https://www.instagram.com/p/GROQ123/",
      });
    } finally {
      if (originalGroqKey === undefined) delete process.env.GROQ_API_KEY;
      else process.env.GROQ_API_KEY = originalGroqKey;

      if (originalGroqModel === undefined) delete process.env.GROQ_MODEL;
      else process.env.GROQ_MODEL = originalGroqModel;

      if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = originalGeminiKey;

      global.fetch = originalFetch;
    }
  });

  it("falls back gracefully to thai-nlp engine when Groq API returns HTTP 500", async () => {
    const originalGroqKey = process.env.GROQ_API_KEY;
    const originalGroqModel = process.env.GROQ_MODEL;
    const originalGeminiKey = process.env.GEMINI_API_KEY;
    const originalFetch = global.fetch;

    try {
      process.env.GROQ_API_KEY = "test-groq-api-key-placeholder";
      delete process.env.GROQ_MODEL;
      delete process.env.GEMINI_API_KEY;

      const samplePost = {
        id: "ig-groq-500",
        permalink: "https://www.instagram.com/p/FALLBACK500/",
        imageUrl: "https://behold.pictures/fallback/medium.webp",
        mediaType: "IMAGE" as const,
        timestamp: "2026-12-12T08:00:00+0000",
        dateLabel: "12 ธ.ค. 69",
        caption:
          "ประกาศกิจกรรม Friday Showcase\n📅 19 ธันวาคม 2569\n⏰ เวลา 15.30 น.\n📍 โดมอเนกประสงค์",
      };

      const fetchMock = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ error: { message: "Upstream server error" } }),
      } as unknown as Response);

      global.fetch = fetchMock as unknown as typeof fetch;

      const result = await extractCalendarEventsFromInstagramPosts([samplePost]);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock.mock.calls[0][0]).toBe(
        "https://api.groq.com/openai/v1/chat/completions"
      );
      expect(result.engine).toBe("thai-nlp");
      expect(result.events).toHaveLength(1);
      expect(result.events[0].dateIso).toBe("2026-12-19");
      expect(result.events[0].timeLabel).toBe("15:30");
      expect(result.events[0].sourceInstagramId).toBe("ig-groq-500");
    } finally {
      if (originalGroqKey === undefined) delete process.env.GROQ_API_KEY;
      else process.env.GROQ_API_KEY = originalGroqKey;

      if (originalGroqModel === undefined) delete process.env.GROQ_MODEL;
      else process.env.GROQ_MODEL = originalGroqModel;

      if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = originalGeminiKey;

      global.fetch = originalFetch;
    }
  });
});

describe("Gen 55 Council Directory Photos & Public Senior Portfolio Queue", () => {
  beforeEach(() => {
    resetLocalStoreForTests();
  });

  it("ensures all 31 members in INITIAL_MEMBERS define /images/members/ photoUrl and matching files exist on disk", () => {
    expect(INITIAL_MEMBERS).toHaveLength(31);

    const seenPhotos = new Set<string>();
    for (const member of INITIAL_MEMBERS) {
      expect(member.photoUrl).toBeTruthy();
      expect(member.photoUrl).toMatch(/^\/images\/members\/[a-z0-9-]+\.webp$/);
      seenPhotos.add(member.photoUrl!);

      const diskPath = path.join(
        process.cwd(),
        "public",
        member.photoUrl!.replace(/^\//, "")
      );
      expect(
        fs.existsSync(diskPath),
        `Expected member photo file to exist: ${diskPath}`
      ).toBe(true);
      expect(fs.statSync(diskPath).size).toBeGreaterThan(0);
    }

    expect(seenPhotos.size).toBe(31);
  });

  it("saves createAdminPortfolioLocal with submitForReview: true as pending_review while preserving consentConfirmed: true", () => {
    const created = createAdminPortfolioLocal({
      ownerDisplayName: "รุ่นพี่ 69 (นามแฝง)",
      graduationYearBe: 2569,
      university: "จุฬาลงกรณ์มหาวิทยาลัย",
      faculty: "คณะวิศวกรรมศาสตร์",
      admissionRound: "รอบที่ 1 Portfolio",
      fileUrl: "/uploads/portfolios/sample-pf-69.pdf",
      consentConfirmed: true,
      submitForReview: true,
      actorName: "รุ่นพี่ (รุ่นพี่ 69)",
      actorRole: "editor",
    });

    expect(created.status).toBe("pending_review");
    expect(created.consentConfirmed).toBe(true);

    const inAdminQueue = getAdminSnapshot().portfolios.find(
      (p) => p.id === created.id
    );
    expect(inAdminQueue?.status).toBe("pending_review");
    expect(inAdminQueue?.consentConfirmed).toBe(true);

    // Must remain hidden from public directory until an Approver approves it
    expect(getPublicSnapshot().portfolios.some((p) => p.id === created.id)).toBe(
      false
    );

    const approved = transitionContentStatusLocal({
      id: created.id,
      entityType: "portfolio",
      status: "published",
      actorName: "ประธานนักเรียน",
      actorRole: "approver",
    });
    expect(approved.ok).toBe(true);

    const published = getPublicSnapshot().portfolios.find(
      (p) => p.id === created.id
    );
    expect(published?.status).toBe("published");
    expect(published?.consentConfirmed).toBe(true);
  });
});
