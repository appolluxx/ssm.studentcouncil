import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  checkRateLimit,
  createStudentSessionToken,
  hashValue,
  verifyStudentSessionToken,
} from "@/lib/auth/student-session";
import { studentVerifySchema } from "@/lib/validation/schemas";
import { verifyStudentCode } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

const COOKIE_NAME = "ssm_student_session";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ ok: true, verified: false });
  }
  const payload = verifyStudentSessionToken(token);
  if (!payload) {
    return NextResponse.json({ ok: true, verified: false });
  }
  return NextResponse.json({
    ok: true,
    verified: true,
    expiresAt: new Date(payload.exp * 1000).toISOString(),
  });
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(`stu-verify:${hashValue(ip)}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: "ลองยืนยันตัวตนบ่อยเกินไป กรุณารอ 1 นาทีแล้วลองใหม่" },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "รูปแบบข้อมูลไม่ถูกต้อง" },
      { status: 400 }
    );
  }

  const parsed = studentVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "รหัสนักเรียนไม่ถูกต้อง",
      },
      { status: 400 }
    );
  }

  const result = await verifyStudentCode(parsed.data.studentCode);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.status }
    );
  }

  const token = createStudentSessionToken(result.studentId, result.studentCode, 3600);
  const response = NextResponse.json({
    ok: true,
    verified: true,
    maskedCode: result.maskedCode,
    gradeLevel: result.gradeLevel,
    message: "ยืนยันตัวตนนักเรียนเรียบร้อยแล้ว (มีอายุ 60 นาที)",
  });

  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 3600,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true, verified: false });
  response.cookies.delete(COOKIE_NAME);
  return response;
}
