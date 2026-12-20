import type { InstagramFeedPost } from "@/types/portal";

const THAI_MONTHS = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

const BEHOLD_URL_REGEX = /^https:\/\/feeds\.behold\.so\/[A-Za-z0-9_-]+$/i;

interface BeholdSizeEntry {
  mediaUrl?: string;
  width?: number;
  height?: number;
}

interface BeholdRawPost {
  id?: string;
  permalink?: string;
  mediaUrl?: string | null;
  thumbnailUrl?: string | null;
  mediaType?: string;
  caption?: string;
  prunedCaption?: string;
  timestamp?: string;
  sizes?: {
    small?: BeholdSizeEntry;
    medium?: BeholdSizeEntry;
    large?: BeholdSizeEntry;
    full?: BeholdSizeEntry;
  };
}

interface BeholdFeedResponse {
  username?: string;
  posts?: BeholdRawPost[];
}

export function isValidBeholdFeedUrl(url: string): boolean {
  return BEHOLD_URL_REGEX.test(url.trim());
}

export function formatThaiInstagramDate(iso?: string): string {
  if (!iso) return "ล่าสุดจาก IG";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "ล่าสุดจาก IG";
  const day = date.getDate();
  const month = THAI_MONTHS[date.getMonth()] || "";
  const yearBeShort = String(date.getFullYear() + 543).slice(-2);
  return `${day} ${month} ${yearBeShort}`;
}

export function parseBeholdPayload(
  raw: unknown,
  limit = 8
): { username: string; posts: InstagramFeedPost[] } {
  const safeLimit = Math.max(1, Math.min(12, limit));

  let rawPosts: BeholdRawPost[] = [];
  let username = "ssm.studentcouncil";

  if (Array.isArray(raw)) {
    rawPosts = raw as BeholdRawPost[];
  } else if (raw && typeof raw === "object") {
    const obj = raw as BeholdFeedResponse;
    if (typeof obj.username === "string" && obj.username.trim()) {
      username = obj.username.trim().replace(/^@/, "");
    }
    if (Array.isArray(obj.posts)) {
      rawPosts = obj.posts;
    }
  }

  const posts: InstagramFeedPost[] = [];
  for (const item of rawPosts) {
    if (posts.length >= safeLimit) break;

    const mediaType: InstagramFeedPost["mediaType"] =
      item.mediaType === "VIDEO"
        ? "VIDEO"
        : item.mediaType === "CAROUSEL_ALBUM"
          ? "CAROUSEL_ALBUM"
          : "IMAGE";

    // Prefer Behold's optimized WebP sizes (700px medium / 1000px large) — also works cleanly for VIDEO thumbnails
    const imageUrl =
      item.sizes?.medium?.mediaUrl ||
      item.sizes?.large?.mediaUrl ||
      item.sizes?.small?.mediaUrl ||
      item.thumbnailUrl ||
      (mediaType !== "VIDEO" ? item.mediaUrl : null) ||
      "";

    if (!imageUrl || !imageUrl.startsWith("https://")) continue;

    const permalink =
      item.permalink && item.permalink.startsWith("https://")
        ? item.permalink
        : `https://www.instagram.com/${username}/`;

    // Strip Thai & Latin hashtags cleanly from full caption (Behold's built-in prunedCaption truncates Thai UTF-8 tags)
    const sourceCaption = (item.caption || item.prunedCaption || "").trim();
    const cleanedCaption = sourceCaption
      .replace(/#[\p{L}\p{N}\p{M}_]+/gu, "")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    posts.push({
      id: String(item.id || `ig-${posts.length + 1}`),
      permalink,
      imageUrl,
      caption: cleanedCaption || "ประกาศล่าสุดจากสภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
      mediaType,
      timestamp: item.timestamp || new Date().toISOString(),
      dateLabel: formatThaiInstagramDate(item.timestamp),
    });
  }

  return { username, posts };
}

interface CacheEntry {
  url: string;
  fetchedAt: number;
  username: string;
  posts: InstagramFeedPost[];
}

let feedCache: CacheEntry | null = null;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export function resolveInstagramFeedUrl(settingsFeedUrl?: string): string {
  const fromSettings = (settingsFeedUrl || "").trim();
  if (isValidBeholdFeedUrl(fromSettings)) return fromSettings;
  const fromEnv = (process.env.BEHOLD_FEED_URL || "").trim();
  if (isValidBeholdFeedUrl(fromEnv)) return fromEnv;
  return "";
}

export async function fetchInstagramFeed(
  feedUrl: string,
  limit = 8,
  options?: { bypassCache?: boolean }
): Promise<{
  ok: boolean;
  configured: boolean;
  username: string;
  posts: InstagramFeedPost[];
  error?: string;
}> {
  const cleanUrl = feedUrl.trim();
  if (!cleanUrl) {
    return {
      ok: true,
      configured: false,
      username: "ssm.studentcouncil",
      posts: [],
    };
  }

  if (!isValidBeholdFeedUrl(cleanUrl)) {
    return {
      ok: false,
      configured: true,
      username: "ssm.studentcouncil",
      posts: [],
      error: "ลิงก์ฟีดไม่ถูกต้อง ต้องขึ้นต้นด้วย https://feeds.behold.so/ เท่านั้น",
    };
  }

  const now = Date.now();
  if (
    !options?.bypassCache &&
    feedCache &&
    feedCache.url === cleanUrl &&
    now - feedCache.fetchedAt < CACHE_TTL_MS
  ) {
    return {
      ok: true,
      configured: true,
      username: feedCache.username,
      posts: feedCache.posts.slice(0, limit),
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(cleanUrl, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const raw = await res.json();
    const parsed = parseBeholdPayload(raw, 12);
    feedCache = {
      url: cleanUrl,
      fetchedAt: now,
      username: parsed.username,
      posts: parsed.posts,
    };

    return {
      ok: true,
      configured: true,
      username: parsed.username,
      posts: parsed.posts.slice(0, limit),
    };
  } catch {
    // Graceful fallback to last healthy cache if Behold briefly hiccups
    if (feedCache && feedCache.url === cleanUrl) {
      return {
        ok: true,
        configured: true,
        username: feedCache.username,
        posts: feedCache.posts.slice(0, limit),
      };
    }
    return {
      ok: false,
      configured: true,
      username: "ssm.studentcouncil",
      posts: [],
      error: "ไม่สามารถดึงข้อมูลจากลิงก์ Behold.so ได้ในขณะนี้ กรุณาตรวจสอบว่าฟีดเปิดใช้งานอยู่",
    };
  }
}
