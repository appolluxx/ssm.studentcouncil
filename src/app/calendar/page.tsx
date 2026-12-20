import type { Metadata } from "next";
import {
  fetchPublicSnapshot,
  runInstagramCalendarAiSync,
} from "@/lib/data/repository";
import { CalendarClient } from "@/components/modules/CalendarClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ปฏิทินกิจกรรม",
  description: "ตารางกิจกรรม วันสอบ วันหยุด มุมมองปฏิทินรายเดือน และซิงก์กำหนดการอัตโนมัติจากโพสต์สภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
};

export default async function CalendarPage() {
  await runInstagramCalendarAiSync().catch(() => {});
  const { events } = await fetchPublicSnapshot();
  return <CalendarClient events={events} />;
}
