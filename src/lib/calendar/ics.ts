import type { EventItem } from "@/types/portal";

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function parseStartEnd(dateIso: string, timeLabel: string): { dtStart: string; dtEnd: string } {
  const cleanDate = dateIso.replace(/-/g, "");
  const match = timeLabel.match(/(\d{1,2}):(\d{2})/);
  if (!match) {
    return {
      dtStart: `${cleanDate}T083000`,
      dtEnd: `${cleanDate}T163000`,
    };
  }
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  const pad = (n: number) => String(n).padStart(2, "0");
  const endHh = Math.min(23, hh + 1);
  return {
    dtStart: `${cleanDate}T${pad(hh)}${pad(mm)}00`,
    dtEnd: `${cleanDate}T${pad(endHh)}${pad(mm)}00`,
  };
}

/**
 * Generates an RFC 5545 .ics calendar payload (Asia/Bangkok) for one or more council events.
 */
export function buildEventsIcs(events: EventItem[]): string {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SSM Student Council//Portal Gen 55//TH",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:ปฏิทินกิจกรรม สภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
    "X-WR-TIMEZONE:Asia/Bangkok",
  ];

  for (const ev of events) {
    const { dtStart, dtEnd } = parseStartEnd(ev.dateIso, ev.timeLabel);
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${ev.id}@ssm.studentcouncil`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART;TZID=Asia/Bangkok:${dtStart}`);
    lines.push(`DTEND;TZID=Asia/Bangkok:${dtEnd}`);
    lines.push(`SUMMARY:${escapeIcsText(ev.title)}`);
    if (ev.description) {
      lines.push(`DESCRIPTION:${escapeIcsText(ev.description)}`);
    }
    if (ev.location) {
      lines.push(`LOCATION:${escapeIcsText(ev.location)}`);
    }
    lines.push(`CATEGORIES:${escapeIcsText(ev.category)}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
