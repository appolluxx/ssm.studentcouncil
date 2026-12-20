import { NextResponse } from "next/server";
import { fetchPublicSnapshot } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await fetchPublicSnapshot();
  return NextResponse.json(snapshot);
}
