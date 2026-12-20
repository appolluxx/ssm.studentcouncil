import { z } from "zod";

const adminRoleEnum = z.enum(["editor", "approver", "super_admin"]);

export const studentVerifySchema = z.object({
  studentCode: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => /^[0-9]{5}$/.test(v), {
      message: "กรุณากรอกเลขประจำตัวนักเรียนเป็นตัวเลขครบ 5 หลัก",
    }),
});

export const castVoteSchema = z.object({
  studentCode: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => /^[0-9]{5}$/.test(v), {
      message: "กรุณากรอกเลขประจำตัวนักเรียนเป็นตัวเลขครบ 5 หลัก",
    }),
  optionId: z.string().min(1, "กรุณาเลือกตัวเลือกที่ต้องการลงคะแนน"),
});

export const createFeedbackSchema = z.object({
  category: z.string().min(1, "กรุณาเลือกหมวดหมู่").max(50),
  title: z.string().trim().min(3, "กรุณากรอกหัวข้ออย่างน้อย 3 ตัวอักษร").max(120),
  detail: z.string().trim().min(5, "กรุณากรอกรายละเอียดอย่างน้อย 5 ตัวอักษร").max(2000),
  location: z.string().trim().max(120).optional().default(""),
  attachmentUrl: z.string().max(1_500_000).optional(),
  isAnonymousPublic: z.boolean().optional().default(true),
  studentCode: z
    .string()
    .optional()
    .transform((v) => (v ? v.replace(/\D/g, "") : ""))
    .refine((v) => v === "" || /^[0-9]{5}$/.test(v), {
      message: "หากกรอกเลขประจำตัว ต้องเป็นตัวเลขครบ 5 หลัก",
    }),
});

export const borrowActionSchema = z.object({
  itemCode: z.string().trim().min(2, "กรุณาระบุรหัสอุปกรณ์").max(32),
  action: z.enum(["checkout", "return"]),
  studentCode: z
    .string()
    .optional()
    .transform((v) => (v ? v.replace(/\D/g, "") : ""))
    .refine((v) => v === "" || /^[0-9]{5}$/.test(v), {
      message: "กรุณากรอกเลขประจำตัวนักเรียนเป็นตัวเลขครบ 5 หลัก",
    }),
});

export const createAdminNewsSchema = z.object({
  entityType: z.literal("news"),
  title: z.string().trim().min(3, "กรุณากรอกหัวข้ออย่างน้อย 3 ตัวอักษร").max(140),
  summary: z.string().trim().min(5, "กรุณากรอกสรุปสั้นอย่างน้อย 5 ตัวอักษร").max(400),
  contentMd: z.string().trim().max(5000).optional().default(""),
  category: z.string().trim().min(1).max(40),
  coverImage: z.string().trim().optional().default("/images/poster-prekornor.webp"),
  specDate: z.string().trim().max(40).optional().default("ตามกำหนดการ"),
  specTime: z.string().trim().max(40).optional().default("เวลาทำการ"),
  specLocation: z.string().trim().max(60).optional().default("โรงเรียนสุรศักดิ์มนตรี"),
  specAudience: z.string().trim().max(60).optional().default("นักเรียนทุกคน"),
  submitForReview: z.boolean().optional().default(false),
  actorName: z.string().trim().max(80).optional().default("ทีมประชาสัมพันธ์ ก.น."),
  actorRole: adminRoleEnum.optional().default("editor"),
});

export const createAdminEventSchema = z.object({
  entityType: z.literal("event"),
  title: z.string().trim().min(3, "กรุณากรอกชื่อกิจกรรม").max(140),
  description: z.string().trim().max(1000).optional().default(""),
  category: z.string().trim().min(1).max(40),
  location: z.string().trim().max(100).optional().default("โรงเรียนสุรศักดิ์มนตรี"),
  dateIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "รูปแบบวันที่ต้องเป็น YYYY-MM-DD"),
  timeLabel: z.string().trim().min(1).max(40),
  submitForReview: z.boolean().optional().default(false),
  actorName: z.string().trim().max(80).optional().default("ฝ่ายกิจกรรม ก.น."),
  actorRole: adminRoleEnum.optional().default("editor"),
});

export const createAdminPollSchema = z.object({
  entityType: z.literal("poll"),
  title: z.string().trim().min(3, "กรุณากรอกชื่อหัวข้อโหวต").max(140),
  description: z.string().trim().max(1000).optional().default(""),
  endsAt: z.string().min(8, "กรุณาระบุวันปิดโหวต"),
  resultVisibility: z
    .enum(["always", "after_vote", "after_close", "admin_only"])
    .optional()
    .default("always"),
  options: z
    .array(
      z.object({
        label: z.string().trim().min(1, "กรุณากรอกชื่อตัวเลือก").max(80),
        description: z.string().trim().max(240).optional().default(""),
      })
    )
    .min(2, "ต้องมีตัวเลือกอย่างน้อย 2 ตัวเลือก")
    .max(8, "มีตัวเลือกได้สูงสุด 8 ตัวเลือก"),
  submitForReview: z.boolean().optional().default(false),
  actorName: z.string().trim().max(80).optional().default("ฝ่ายกิจกรรม ก.น."),
  actorRole: adminRoleEnum.optional().default("editor"),
});

export const createAdminCampSchema = z.object({
  entityType: z.literal("camp"),
  title: z.string().trim().min(3, "กรุณากรอกชื่อค่ายหรือการแข่งขัน").max(140),
  organizer: z.string().trim().min(2, "กรุณากรอกชื่อผู้จัด").max(120),
  description: z.string().trim().max(1000).optional().default(""),
  targetGrades: z.string().trim().min(2).max(80).optional().default("ม.1 ถึง ม.6"),
  deadlineLabel: z.string().trim().min(2).max(80).optional().default("ติดตามประกาศ"),
  applyUrl: z.string().trim().min(1).max(300).optional().default("/calendar"),
  tags: z.array(z.string().trim().min(1).max(30)).optional().default(["กิจกรรม"]),
  submitForReview: z.boolean().optional().default(false),
  actorName: z.string().trim().max(80).optional().default("ฝ่ายวิชาการ ก.น."),
  actorRole: adminRoleEnum.optional().default("editor"),
});

export const createAdminPortfolioSchema = z.object({
  entityType: z.literal("portfolio"),
  ownerDisplayName: z.string().trim().min(2, "กรุณากรอกชื่อที่แสดงของรุ่นพี่").max(120),
  graduationYearBe: z.coerce.number().int().min(2550).max(2620),
  university: z.string().trim().min(2, "กรุณากรอกชื่อมหาวิทยาลัย").max(120),
  faculty: z.string().trim().min(2, "กรุณากรอกชื่อคณะหรือสาขา").max(120),
  admissionRound: z.string().trim().max(80).optional().default("TCAS รอบ 1 Portfolio"),
  fileUrl: z.string().trim().min(1, "กรุณาใส่ลิงก์ไฟล์พอร์ตโฟลิโอ").max(400),
  consentConfirmed: z.boolean(),
  submitForReview: z.boolean().optional().default(false),
  actorName: z.string().trim().max(80).optional().default("ฝ่ายวิชาการ ก.น."),
  actorRole: adminRoleEnum.optional().default("editor"),
});

export const createAdminMemberSchema = z.object({
  entityType: z.literal("member"),
  fullName: z.string().trim().min(3, "กรุณากรอกชื่อและนามสกุล").max(120),
  position: z.string().trim().min(2, "กรุณากรอกตำแหน่ง").max(120),
  department: z.string().trim().min(2, "กรุณากรอกฝ่ายงาน").max(120),
  tier: z.enum(["advisor", "executive", "secretary", "division_head", "committee"]),
  sortOrder: z.coerce.number().int().min(1).max(999).optional(),
  submitForReview: z.boolean().optional().default(false),
  actorName: z.string().trim().max(80).optional().default("ฝ่ายเลขานุการ ก.น."),
  actorRole: adminRoleEnum.optional().default("editor"),
});

export const createAdminBorrowItemSchema = z.object({
  entityType: z.literal("borrow_item"),
  itemCode: z.string().trim().min(3, "กรุณาระบุรหัสอุปกรณ์ เช่น UMB-003").max(24),
  category: z.enum(["umbrella", "sport", "equipment"]),
  name: z.string().trim().min(2, "กรุณากรอกชื่ออุปกรณ์").max(100),
  condition: z.string().trim().max(60).optional().default("ปกติ"),
  locationNote: z.string().trim().max(100).optional().default("หน้าห้องสภานักเรียน"),
  actorName: z.string().trim().max(80).optional().default("ฝ่ายพัสดุ ก.น."),
  actorRole: adminRoleEnum.optional().default("editor"),
});

export const createAdminCampusRoomSchema = z.object({
  entityType: z.literal("campus_room"),
  buildingId: z.string().min(1, "กรุณาเลือกอาคาร"),
  floor: z.string().trim().min(1, "กรุณาระบุชั้น").max(40),
  roomCode: z.string().trim().min(1, "กรุณาระบุเลขห้อง").max(24),
  roomName: z.string().trim().min(2, "กรุณาระบุชื่อห้อง").max(100),
  roomType: z.string().trim().max(40).optional().default("ห้องเรียน"),
  keywords: z.array(z.string().trim().min(1).max(40)).optional().default([]),
  actorName: z.string().trim().max(80).optional().default("ฝ่ายสถานที่ ก.น."),
  actorRole: adminRoleEnum.optional().default("approver"),
});

export const adminStatusTransitionSchema = z.object({
  entityType: z.enum([
    "news",
    "event",
    "poll",
    "camp",
    "portfolio",
    "member",
    "borrow_item",
  ]),
  status: z
    .enum(["draft", "pending_review", "published", "rejected", "archived"])
    .optional(),
  borrowStatus: z.enum(["available", "borrowed", "maintenance", "lost"]).optional(),
  condition: z.string().trim().max(60).optional(),
  locationNote: z.string().trim().max(100).optional(),
  reviewNote: z.string().trim().max(300).optional(),
  title: z.string().trim().min(3).max(140).optional(),
  summary: z.string().trim().min(5).max(400).optional(),
  contentMd: z.string().trim().max(5000).optional(),
  description: z.string().trim().max(1000).optional(),
  category: z.string().trim().min(1).max(40).optional(),
  location: z.string().trim().max(100).optional(),
  dateIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  timeLabel: z.string().trim().min(1).max(40).optional(),
  actorName: z.string().trim().max(80).optional().default("ประธานนักเรียน"),
  actorRole: adminRoleEnum.optional().default("approver"),
});

export const adminFeedbackUpdateSchema = z.object({
  status: z.enum(["new", "in_progress", "resolved", "closed"]),
  councilReply: z.string().trim().max(1000).optional(),
  actorName: z.string().trim().max(80).optional().default("ประธานนักเรียน"),
  actorRole: adminRoleEnum.optional().default("approver"),
});

export const adminSiteSettingsSchema = z.object({
  heroPillText: z.string().trim().min(2).max(80).optional(),
  heroTitle: z.string().trim().min(2).max(80).optional(),
  heroSubtitle: z.string().trim().min(5).max(260).optional(),
  heroPrimaryCtaLabel: z.string().trim().min(2).max(60).optional(),
  heroPrimaryCtaHref: z.string().trim().min(1).max(200).optional(),
  heroPortraitUrl: z.string().trim().max(1_500_000).optional(),
  urgentBannerEnabled: z.boolean().optional(),
  urgentBannerText: z.string().trim().max(220).optional(),
  urgentBannerHref: z.string().trim().max(200).optional(),
  timelineTitle: z.string().trim().max(120).optional(),
  instagramFeedUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => v === "" || /^https:\/\/feeds\.behold\.so\/[A-Za-z0-9_-]+$/i.test(v),
      {
        message: "ลิงก์ฟีดต้องขึ้นต้นด้วย https://feeds.behold.so/ เท่านั้น",
      }
    )
    .optional(),
  instagramPostLimit: z.coerce.number().int().min(4).max(12).optional(),
  instagramAutoCalendar: z.boolean().optional(),
  instagramAutoPublishEvents: z.boolean().optional(),
  timelineSteps: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().trim().min(1).max(60),
        dateLabel: z.string().trim().min(1).max(60),
        icon: z.enum(["calendar", "clipboard", "megaphone"]),
      })
    )
    .optional(),
  actorName: z.string().trim().max(80).optional().default("ประธานนักเรียน"),
  actorRole: adminRoleEnum.optional().default("approver"),
});

export const importStudentsCsvSchema = z.object({
  csvText: z.string().min(5, "กรุณาวางข้อมูล CSV อย่างน้อย 1 รายชื่อ").max(500_000),
  enforceStrictRoster: z.boolean().optional().default(true),
  actorName: z.string().trim().max(80).optional().default("ผู้ดูแลระบบสภา"),
  actorRole: adminRoleEnum.optional().default("super_admin"),
});
