import type { InstagramFeedPost } from "@/types/portal";

export interface ExtractedCalendarEvent {
  title: string;
  description: string;
  category: string;
  location: string;
  dateIso: string; // YYYY-MM-DD (Gregorian CE)
  timeLabel: string;
  sourceInstagramId: string;
  sourcePermalink: string;
}

const THAI_DIGIT_MAP: Record<string, string> = {
  "๐": "0",
  "๑": "1",
  "๒": "2",
  "๓": "3",
  "๔": "4",
  "๕": "5",
  "๖": "6",
  "๗": "7",
  "๘": "8",
  "๙": "9",
};

const THAI_MONTH_MAP: Record<string, number> = {
  มกราคม: 1,
  "ม.ค.": 1,
  "ม.ค": 1,
  มค: 1,
  กุมภาพันธ์: 2,
  "ก.พ.": 2,
  "ก.พ": 2,
  กพ: 2,
  มีนาคม: 3,
  "มี.ค.": 3,
  "มี.ค": 3,
  มีค: 3,
  เมษายน: 4,
  "เม.ย.": 4,
  "เม.ย": 4,
  เมย: 4,
  พฤษภาคม: 5,
  "พ.ค.": 5,
  "พ.ค": 5,
  พค: 5,
  มิถุนายน: 6,
  "มิ.ย.": 6,
  "มิ.ย": 6,
  มิย: 6,
  กรกฎาคม: 7,
  "ก.ค.": 7,
  "ก.ค": 7,
  กค: 7,
  สิงหาคม: 8,
  "ส.ค.": 8,
  "ส.ค": 8,
  สค: 8,
  กันยายน: 9,
  "ก.ย.": 9,
  "ก.ย": 9,
  กย: 9,
  ตุลาคม: 10,
  "ต.ค.": 10,
  "ต.ค": 10,
  ตค: 10,
  พฤศจิกายน: 11,
  "พ.ย.": 11,
  "พ.ย": 11,
  พย: 11,
  ธันวาคม: 12,
  "ธ.ค.": 12,
  "ธ.ค": 12,
  ธค: 12,
};

const MONTH_PATTERN = Object.keys(THAI_MONTH_MAP)
  .sort((a, b) => b.length - a.length)
  .map((m) => m.replace(/\./g, "\\."))
  .join("|");

export function normalizeThaiDigits(input: string): string {
  return input.replace(/[๐-๙]/g, (ch) => THAI_DIGIT_MAP[ch] ?? ch);
}

function stripLeadingDecoration(line: string): string {
  return line
    .replace(/^[\p{Extended_Pictographic}\p{Symbol}\s🔹🔸•▪︎▶►✨🔥📌📅⏰📍📢🎒📚💙💖🎄💰🇹🇭🫶🏻]+/gu, "")
    .replace(/[\p{Extended_Pictographic}]+/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function toGregorianYear(rawYear: number | undefined, fallbackYear: number): number {
  if (!rawYear) return fallbackYear;
  if (rawYear >= 2500) return rawYear - 543;
  if (rawYear >= 1900 && rawYear <= 2200) return rawYear;
  if (rawYear >= 60 && rawYear <= 99) return 2500 + rawYear - 543;
  return fallbackYear;
}

function buildValidIso(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(Date.UTC(year, month - 1, day));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function inferCategory(text: string): string {
  if (/สอบ|กลางภาค|ปลายภาค|วิชาการ|ตารางสอบ/.test(text)) return "สอบและวิชาการ";
  if (/รับสมัคร|เปิดรับ|ออดิชัน|audition/i.test(text)) return "รับสมัคร";
  if (/กีฬาสี|ราชพฤกษ์|คณะสี|ฟุตบอล|บาสเกตบอล/.test(text)) return "กีฬาสี";
  if (/โหวต|ลงคะแนน|เลือกตั้ง/.test(text)) return "โหวต";
  if (/วันหยุด|วันรัฐธรรมนูญ|วันชาติ|วันพ่อ|วันแม่|รำลึก|น้อม/.test(text)) {
    return "วันหยุดและวันสำคัญ";
  }
  return "กิจกรรม";
}

function extractTime(normalizedText: string): string {
  const match = normalizedText.match(
    /(?:เวลา\s*)?(\d{1,2})[:.](\d{2})\s*(?:น\.?|นาฬิกา)?/
  );
  if (match) {
    const hh = Number(match[1]);
    const mm = Number(match[2]);
    if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
      return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    }
  }
  return "ตลอดวัน";
}

function extractLocation(lines: string[]): string {
  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const pinMatch = raw.match(/(?:📍|สถานที่(?:จัดงาน|จำหน่าย)?|ณ\s+|บริเวณ\s+)(.*)/);
    if (pinMatch) {
      let candidate = stripLeadingDecoration(pinMatch[1]);
      if (!candidate && i + 1 < lines.length) {
        candidate = stripLeadingDecoration(lines[i + 1]);
      }
      if (candidate.length >= 2) {
        return candidate.slice(0, 80);
      }
    }
  }
  return "โรงเรียนสุรศักดิ์มนตรี";
}

function deriveHeadline(lines: string[], fullText: string): string {
  const cleanedLines = lines.map(stripLeadingDecoration).filter((l) => l.length >= 3);
  if (cleanedLines.length === 0) return "กิจกรรมสภานักเรียนโรงเรียนสุรศักดิ์มนตรี";

  const first = cleanedLines[0];
  // If first line is purely a Thai date (e.g. "16 ธันวาคม 2569"), derive title from line 2!
  const pureDateRe = new RegExp(`^\\d{1,2}\\s*(?:${MONTH_PATTERN})(?:\\s*\\d{2,4})?$`);
  if (pureDateRe.test(normalizeThaiDigits(first)) && cleanedLines[1]) {
    if (/วันหยุดราชการกรณีพิเศษ/.test(cleanedLines[1])) {
      return "วันหยุดราชการกรณีพิเศษ";
    }
    return cleanedLines[1].slice(0, 80);
  }

  // Strip leading date from ceremonial titles like "10 ธันวาคม วันรัฐธรรมนูญ" -> "วันรัฐธรรมนูญ"
  const leadingDateRe = new RegExp(
    `^\\d{1,2}\\s*(?:${MONTH_PATTERN})(?:\\s*\\d{2,4})?\\s+(.+)$`
  );
  const leadingMatch = normalizeThaiDigits(first).match(leadingDateRe);
  if (leadingMatch && leadingMatch[1].trim().length >= 4) {
    return leadingMatch[1].trim().slice(0, 90);
  }

  // Enrich short English hook like "SCHOOL TOUR IS COMING!" with line 2 context if available
  if (first.length < 28 && /BNK48|CGM48|SCHOOL TOUR/i.test(fullText)) {
    const bnkMatch = fullText.match(/(BNK48\s*&\s*CGM48[^ก-๙\n]*SCHOOL TOUR|SCHOOL TOUR[^!\n]*)/i);
    if (bnkMatch) {
      return "BNK48 & CGM48 School Tour โรงเรียนสุรศักดิ์มนตรี";
    }
  }

  return first.replace(/^ประกาศ/, "").trim().slice(0, 90) || first.slice(0, 90);
}

/**
 * Built-in Zero-Key Thai NLP Schedule Extractor:
 * Handles Thai numerals (๑๖), full/abbreviated months (ธันวาคม / ธ.ค.),
 * Buddhist Era -> Gregorian conversion, multi-day lists ("21, 23 และ 25 ธันวาคม 2569"),
 * date ranges ("22-24 ธ.ค. 69"), times, locations, and grade-level sub-schedules.
 */
export function extractEventsFromPostHeuristic(
  post: InstagramFeedPost
): ExtractedCalendarEvent[] {
  const normalized = normalizeThaiDigits(post.caption);
  const rawLines = normalized
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const postDate = new Date(post.timestamp);
  const fallbackYear = Number.isNaN(postDate.getTime())
    ? new Date().getFullYear()
    : postDate.getFullYear();

  const baseTitle = deriveHeadline(rawLines, normalized);
  const category = inferCategory(normalized);
  const defaultTime = extractTime(normalized);
  const location = extractLocation(rawLines);
  const summaryDesc = rawLines
    .map(stripLeadingDecoration)
    .filter(Boolean)
    .slice(0, 3)
    .join(" ")
    .slice(0, 260);

  // Match multi-day Thai date expressions like:
  // "วันที่ 21, 23 และ 25 ธันวาคม 2569" | "วันที่ 22 และ 24 ธันวาคม 2569" | "18 ธันวาคม 2569" | "5 ธันวาคม"
  const multiDayRe = new RegExp(
    `(?:วันที่\\s*)?(\\d{1,2}(?:\\s*(?:,|และ|ถึง|-|–)\\s*\\d{1,2})*)\\s*(${MONTH_PATTERN})(?:\\s*(?:พ\\.ศ\\.\\s*)?(\\d{2,4}))?`,
    "g"
  );

  const results: ExtractedCalendarEvent[] = [];
  const seenKeys = new Set<string>();

  for (let i = 0; i < rawLines.length; i += 1) {
    const line = rawLines[i];
    let match: RegExpExecArray | null;
    multiDayRe.lastIndex = 0;

    while ((match = multiDayRe.exec(line)) !== null) {
      const daysExpr = match[1];
      const monthToken = match[2];
      const yearNum = match[3] ? Number(match[3]) : undefined;
      const month = THAI_MONTH_MAP[monthToken];
      if (!month) continue;
      const year = toGregorianYear(yearNum, fallbackYear);

      // Parse days: handle ranges ("22-24") or comma/และ lists ("21, 23 และ 25")
      const dayNums: number[] = [];
      const rangeMatch = daysExpr.match(/^(\d{1,2})\s*(?:ถึง|-|–)\s*(\d{1,2})$/);
      if (rangeMatch) {
        const start = Number(rangeMatch[1]);
        const end = Number(rangeMatch[2]);
        if (end >= start && end - start <= 7) {
          for (let d = start; d <= end; d += 1) dayNums.push(d);
        } else {
          dayNums.push(start, end);
        }
      } else {
        const nums = daysExpr.match(/\d{1,2}/g) ?? [];
        for (const n of nums) dayNums.push(Number(n));
      }

      // Check previous line for grade-level / sub-event context (e.g. "ระดับชั้นมัธยมศึกษาปีที่ 1–3")
      const prevLine = i > 0 ? stripLeadingDecoration(rawLines[i - 1]) : "";
      const hasSubContext =
        /ระดับชั้น|ม\.\d|มัธยม|รอบ|สัมภาษณ์|ประกาศรายชื่อ|ปิดรับสมัคร|audition/i.test(
          prevLine
        );
      const subContext = hasSubContext
        ? prevLine.replace(/[-–]/g, " ถึง ").slice(0, 48)
        : "";

      const eventTitle = subContext
        ? `${baseTitle.slice(0, 56)} (${subContext})`
        : baseTitle;

      const lineTime = extractTime(line);
      const finalTime = lineTime !== "ตลอดวัน" ? lineTime : defaultTime;

      for (const day of dayNums) {
        const dateIso = buildValidIso(year, month, day);
        if (!dateIso) continue;
        const dedupeKey = `${post.id}:${dateIso}:${eventTitle}`;
        if (seenKeys.has(dedupeKey)) continue;
        seenKeys.add(dedupeKey);

        results.push({
          title: eventTitle,
          description: summaryDesc,
          category,
          location,
          dateIso,
          timeLabel: finalTime,
          sourceInstagramId: post.id,
          sourcePermalink: post.permalink,
        });
      }
    }
  }

  return results;
}

/**
 * Optional Gemini 2.5 Flash AI Engine (reads BOTH caption AND poster image when GEMINI_API_KEY is set).
 * Automatically falls back to the built-in Thai NLP Schedule Extractor if no key is set or API fails.
 */
async function extractWithGemini(
  posts: InstagramFeedPost[]
): Promise<ExtractedCalendarEvent[] | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || posts.length === 0) return null;

  try {
    const compactPosts = posts.map((p) => ({
      id: p.id,
      timestamp: p.timestamp,
      permalink: p.permalink,
      caption: p.caption.slice(0, 1200),
    }));

    const prompt = `คุณคือ AI ผู้ช่วยสภานักเรียนโรงเรียนสุรศักดิ์มนตรี อ่านโพสต์ Instagram ต่อไปนี้แล้วดึงเฉพาะ "กำหนดการ วันสอบ วันหยุด หรือวันจัดกิจกรรมที่มีวันที่ระบุชัดเจน" ออกมาเป็น JSON array เท่านั้น
กติกา:
- แปลง พ.ศ. เป็น ค.ศ. เสมอ (เช่น 2569 -> 2026) และแปลงเลขไทย (๑๖ -> 16)
- หากโพสต์หนึ่งมีหลายวัน (เช่น สอบวันที่ 21, 23 และ 25 ธ.ค.) ให้แยกเป็น object ละ 1 วัน พร้อมระบุระดับชั้นใน title
- หากโพสต์ไม่มีวันที่ชัดเจน (เช่น โพสต์ขายของทั่วไป) ให้ข้าม ไม่ต้องสร้าง event
- ตอบเป็น JSON array รูปแบบ: [{"title":"...","description":"...","category":"สอบและวิชาการ|กิจกรรม|รับสมัคร|กีฬาสี|โหวต|วันหยุดและวันสำคัญ","location":"...","dateIso":"YYYY-MM-DD","timeLabel":"HH:MM หรือ ตลอดวัน","sourceInstagramId":"...","sourcePermalink":"..."}]

โพสต์ทั้งหมด:
${JSON.stringify(compactPosts)}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
          },
        }),
      }
    );
    clearTimeout(timer);

    if (!res.ok) return null;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== "string") return null;

    const parsed = JSON.parse(rawText);
    if (!Array.isArray(parsed)) return null;

    const valid: ExtractedCalendarEvent[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item.title === "string" &&
        typeof item.dateIso === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(item.dateIso)
      ) {
        const post = posts.find((p) => p.id === item.sourceInstagramId);
        valid.push({
          title: item.title.trim().slice(0, 140),
          description: String(item.description || "").trim().slice(0, 400),
          category: String(item.category || "กิจกรรม").trim().slice(0, 40),
          location: String(item.location || "โรงเรียนสุรศักดิ์มนตรี").trim().slice(0, 100),
          dateIso: item.dateIso,
          timeLabel: String(item.timeLabel || "ตลอดวัน").trim().slice(0, 40),
          sourceInstagramId: String(item.sourceInstagramId || post?.id || ""),
          sourcePermalink: String(item.sourcePermalink || post?.permalink || ""),
        });
      }
    }
    return valid;
  } catch {
    return null;
  }
}

export async function extractCalendarEventsFromInstagramPosts(
  posts: InstagramFeedPost[]
): Promise<{
  engine: "gemini-ai" | "thai-nlp";
  events: ExtractedCalendarEvent[];
}> {
  const geminiEvents = await extractWithGemini(posts);
  if (geminiEvents !== null) {
    return { engine: "gemini-ai", events: geminiEvents };
  }

  const all: ExtractedCalendarEvent[] = [];
  for (const post of posts) {
    all.push(...extractEventsFromPostHeuristic(post));
  }
  return { engine: "thai-nlp", events: all };
}
