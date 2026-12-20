import { NextResponse } from "next/server";
import { getPublicSnapshot } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getPublicSnapshot());
}
