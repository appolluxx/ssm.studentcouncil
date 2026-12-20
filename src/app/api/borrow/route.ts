import { NextResponse } from "next/server";
import { borrowActionSchema } from "@/lib/validation/schemas";
import { performBorrowAction } from "@/lib/data/repository";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "รูปแบบข้อมูลไม่ถูกต้อง" },
      { status: 400 }
    );
  }

  const parsed = borrowActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง",
      },
      { status: 400 }
    );
  }

  const result = await performBorrowAction(parsed.data);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.status }
    );
  }

  return NextResponse.json({
    ok: true,
    item: result.item,
    message: result.message,
  });
}
