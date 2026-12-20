import { NextResponse } from "next/server";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import { resolveAdminActor } from "@/lib/auth/admin-guard";
import {
  fetchInstagramFeed,
  isValidBeholdFeedUrl,
  resolveInstagramFeedUrl,
} from "@/lib/instagram/behold";
import type { AdminRole } from "@/types/portal";

export const dynamic = "force-dynamic";

export async function GET() {
  const { settings } = await fetchPublicSnapshot();
  const feedUrl = resolveInstagramFeedUrl(settings.instagramFeedUrl);
  const result = await fetchInstagramFeed(
    feedUrl,
    settings.instagramPostLimit || 8
  );

  return NextResponse.json({
    ok: result.ok,
    configured: result.configured,
    username: result.username,
    posts: result.posts,
    error: result.error,
  });
}

export async function POST(request: Request) {
  let body: { feedUrl?: string; limit?: number; actorRole?: AdminRole; actorName?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "รูปแบบข้อมูลไม่ถูกต้อง" },
      { status: 400 }
    );
  }

  const actor = await resolveAdminActor({
    actorRole: body.actorRole,
    actorName: body.actorName,
  });
  if (!actor.ok) {
    return NextResponse.json(
      { ok: false, message: actor.message },
      { status: actor.status }
    );
  }

  const feedUrl = (body.feedUrl || "").trim();
  if (!isValidBeholdFeedUrl(feedUrl)) {
    return NextResponse.json(
      {
        ok: false,
        message: "ลิงก์ไม่ถูกต้อง กรุณาวางลิงก์ JSON Feed ที่ขึ้นต้นด้วย https://feeds.behold.so/",
      },
      { status: 400 }
    );
  }

  const result = await fetchInstagramFeed(feedUrl, body.limit || 8, {
    bypassCache: true,
  });

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: result.error || "ดึงข้อมูลจาก Behold.so ไม่สำเร็จ",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    username: result.username,
    posts: result.posts,
    message: `เชื่อมต่อสำเร็จ ดึงโพสต์จาก @${result.username} ได้ ${result.posts.length} โพสต์`,
  });
}
