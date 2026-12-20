import { z } from "zod";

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
  actorRole: z.enum(["editor", "approver", "super_admin"]).optional().default("editor"),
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
  actorRole: z.enum(["editor", "approver", "super_admin"]).optional().default("editor"),
});

export const adminStatusTransitionSchema = z.object({
  entityType: z.enum(["news", "event"]),
  status: z.enum(["draft", "pending_review", "published", "rejected", "archived"]).optional(),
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
  actorRole: z.enum(["editor", "approver", "super_admin"]),
});

export const adminFeedbackUpdateSchema = z.object({
  status: z.enum(["new", "in_progress", "resolved", "closed"]),
  councilReply: z.string().trim().max(1000).optional(),
  actorName: z.string().trim().max(80).optional().default("ประธานนักเรียน"),
  actorRole: z.enum(["editor", "approver", "super_admin"]),
});
