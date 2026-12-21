import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createAdminPortfolio } from "@/lib/data/repository";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB

function isPdfBuffer(buf: Buffer): boolean {
  return buf.length >= 5 && buf.subarray(0, 5).toString("ascii") === "%PDF-";
}

function isSafeHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let ownerDisplayName = "";
    let graduationYearBe = 2569;
    let university = "";
    let faculty = "";
    let admissionRound = "รอบที่ 1 Portfolio";
    let fileUrl = "";
    let consentConfirmed = false;
    let uploadedFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      ownerDisplayName = String(formData.get("ownerDisplayName") || "").trim();
      graduationYearBe = Number(formData.get("graduationYearBe") || 2569);
      university = String(formData.get("university") || "").trim();
      faculty = String(formData.get("faculty") || "").trim();
      admissionRound = String(formData.get("admissionRound") || "รอบที่ 1 Portfolio").trim();
      fileUrl = String(formData.get("fileUrl") || "").trim();
      consentConfirmed =
        formData.get("consentConfirmed") === "true" ||
        formData.get("consentConfirmed") === "on";
      const fileEntry = formData.get("file");
      if (fileEntry && fileEntry instanceof File && fileEntry.size > 0) {
        uploadedFile = fileEntry;
      }
    } else {
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") {
        return NextResponse.json(
          { ok: false, message: "รูปแบบข้อมูลไม่ถูกต้อง" },
          { status: 400 }
        );
      }
      ownerDisplayName = String(body.ownerDisplayName || "").trim();
      graduationYearBe = Number(body.graduationYearBe || 2569);
      university = String(body.university || "").trim();
      faculty = String(body.faculty || "").trim();
      admissionRound = String(body.admissionRound || "รอบที่ 1 Portfolio").trim();
      fileUrl = String(body.fileUrl || "").trim();
      consentConfirmed = Boolean(body.consentConfirmed);
    }

    if (ownerDisplayName.length < 2 || ownerDisplayName.length > 100) {
      return NextResponse.json(
        { ok: false, message: "กรุณาระบุชื่อหรือนามแฝงเจ้าของพอร์ต (2–100 ตัวอักษร)" },
        { status: 400 }
      );
    }
    if (university.length < 2 || faculty.length < 2) {
      return NextResponse.json(
        { ok: false, message: "กรุณาระบุชื่อมหาวิทยาลัยและคณะที่สอบติด" },
        { status: 400 }
      );
    }
    if (
      !Number.isInteger(graduationYearBe) ||
      graduationYearBe < 2555 ||
      graduationYearBe > 2580
    ) {
      return NextResponse.json(
        { ok: false, message: "กรุณาระบุปีการศึกษา พ.ศ. ที่ถูกต้อง (เช่น 2568 หรือ 2569)" },
        { status: 400 }
      );
    }
    if (!consentConfirmed) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "กรุณาติ๊กยืนยันความยินยอมตามนโยบายความเป็นส่วนตัว (PDPA) ก่อนส่งผลงาน",
        },
        { status: 400 }
      );
    }

    let resolvedFileUrl = fileUrl;

    if (uploadedFile) {
      if (uploadedFile.size > MAX_PDF_BYTES) {
        return NextResponse.json(
          { ok: false, message: "ไฟล์ PDF ต้องมีขนาดไม่เกิน 15 MB" },
          { status: 400 }
        );
      }
      const buffer = Buffer.from(await uploadedFile.arrayBuffer());
      if (!isPdfBuffer(buffer)) {
        return NextResponse.json(
          { ok: false, message: "รองรับเฉพาะไฟล์ PDF ที่ถูกต้องเท่านั้น" },
          { status: 400 }
        );
      }

      const fileName = `pf-${Date.now()}-${crypto.randomBytes(5).toString("hex")}.pdf`;

      if (isSupabaseAdminConfigured()) {
        const supabase = createAdminSupabase();
        if (!supabase) {
          return NextResponse.json(
            { ok: false, message: "ไม่สามารถเชื่อมต่อพื้นที่จัดเก็บไฟล์ได้" },
            { status: 500 }
          );
        }
        const storagePath = `portfolios/${fileName}`;
        const { error: uploadErr } = await supabase.storage
          .from("portal-media")
          .upload(storagePath, buffer, {
            contentType: "application/pdf",
            upsert: false,
          });
        if (uploadErr) {
          return NextResponse.json(
            { ok: false, message: "ไม่สามารถอัปโหลดไฟล์ PDF ได้ในขณะนี้" },
            { status: 500 }
          );
        }
        const { data: pub } = supabase.storage
          .from("portal-media")
          .getPublicUrl(storagePath);
        resolvedFileUrl = pub.publicUrl;
      } else {
        const dir = path.join(process.cwd(), "public", "uploads", "portfolios");
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, fileName), buffer);
        resolvedFileUrl = `/uploads/portfolios/${fileName}`;
      }
    } else if (!resolvedFileUrl || !isSafeHttpsUrl(resolvedFileUrl)) {
      return NextResponse.json(
        {
          ok: false,
          message: "กรุณาอัปโหลดไฟล์ PDF หรือวางลิงก์พอร์ตโฟลิโอ (https://...)",
        },
        { status: 400 }
      );
    }

    const created = await createAdminPortfolio({
      ownerDisplayName,
      graduationYearBe,
      university,
      faculty,
      admissionRound: admissionRound || "รอบที่ 1 Portfolio",
      fileUrl: resolvedFileUrl,
      consentConfirmed: true,
      submitForReview: true,
      actorName: `รุ่นพี่ (${ownerDisplayName})`,
      actorRole: "editor",
    });

    return NextResponse.json(
      {
        ok: true,
        portfolioId: created.id,
        message:
          "ส่งพอร์ตโฟลิโอเรียบร้อยแล้ว ข้อมูลถูกส่งเข้าคิวอนุมัติของสภานักเรียนเพื่อตรวจสอบก่อนเผยแพร่สาธารณะ",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "เกิดข้อผิดพลาดระหว่างส่งพอร์ตโฟลิโอ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
