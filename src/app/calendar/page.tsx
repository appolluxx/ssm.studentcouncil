import type { Metadata } from "next";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import { CalendarClient } from "@/components/modules/CalendarClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ปฏิทินกิจกรรม",
  description: "ตารางกิจกรรม มุมมองปฏิทินรายเดือน และส่งออกปฏิทิน .ics ของสภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
};

export default async function CalendarPage() {
  const { events } = await fetchPublicSnapshot();
  return <CalendarClient events={events} />;
}
