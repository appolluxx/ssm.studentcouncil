import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization");
  const isKeepalive =
    Boolean(cronSecret) && authHeader === `Bearer ${cronSecret}`;

  if (isSupabaseConfigured()) {
    const admin = createAdminSupabase();
    if (admin) {
      const { error } = await admin
        .from("academic_years")
        .select("id")
        .limit(1);
      return NextResponse.json(
        {
          ok: !error,
          mode: "supabase",
          database: error ? "error" : "connected",
          keepalive: isKeepalive,
          timestamp: new Date().toISOString(),
        },
        { status: error ? 503 : 200 }
      );
    }
  }

  return NextResponse.json({
    ok: true,
    mode: "local-preview",
    database: "local-store",
    keepalive: isKeepalive,
    timestamp: new Date().toISOString(),
  });
}
