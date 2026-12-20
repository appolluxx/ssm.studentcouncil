import type { Metadata } from "next";
import { getPublicSnapshot } from "@/lib/data/store";
import { VotesClient } from "@/components/modules/VotesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ระบบโหวตออนไลน์",
  description: "ลงคะแนนโหวตลับกิจกรรมสภานักเรียน ตรวจสอบสิทธิ์ด้วยรหัสนักเรียน 5 หลัก 1 คน 1 สิทธิ์",
};

export default function VotesPage() {
  const { polls } = getPublicSnapshot();
  return <VotesClient initialPolls={polls} />;
}
