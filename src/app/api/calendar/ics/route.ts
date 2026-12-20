import { NextResponse } from "next/server";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import { buildEventsIcs } from "@/lib/calendar/ics";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("id")?.trim();
  const { events } = await fetchPublicSnapshot();

  const targetEvents = eventId
    ? events.filter((e) => e.id === eventId)
    : events;

  if (targetEvents.length === 0) {
    return NextResponse.json(
      { ok: false, message: "ไม่พบกิจกรรมที่ต้องการส่งออกปฏิทิน" },
      { status: 404 }
    );
  }

  const ics = buildEventsIcs(targetEvents);
  const filename = eventId ? `ssm-event-${eventId}.ics` : "ssm-council-calendar.ics";

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
