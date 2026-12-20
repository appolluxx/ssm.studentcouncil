import type { Metadata } from "next";
import { getPublicSnapshot } from "@/lib/data/store";
import { CalendarClient } from "@/components/modules/CalendarClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ปฏิทินกิจกรรม",
  description: "ตารางกิจกรรม กำหนดการรับสมัคร และวันสำคัญของสภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
};

export default function CalendarPage() {
  const { events } = getPublicSnapshot();
  return <CalendarClient events={events} />;
}
