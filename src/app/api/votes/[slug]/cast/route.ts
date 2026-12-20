import { NextResponse } from "next/server";
import { castVoteSchema } from "@/lib/validation/schemas";
import { checkRateLimit, hashValue } from "@/lib/auth/student-session";
import { castSecretBallot } from "@/lib/data/repository";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(`vote:${hashValue(ip)}`, 12, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, message: "ส่งคำขอบ่อยเกินกำหนด กรุณารอสักครู่แล้วลองใหม่" },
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

  const parsed = castVoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง",
      },
      { status: 400 }
    );
  }

  const result = await castSecretBallot(
    slug,
    parsed.data.studentCode,
    parsed.data.optionId
  );

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, code: result.code, message: result.message },
      { status: result.status }
    );
  }

  return NextResponse.json({
    ok: true,
    message: result.message,
    poll: result.poll,
  });
}
