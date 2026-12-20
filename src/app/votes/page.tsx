import type { Metadata } from "next";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import { VotesClient } from "@/components/modules/VotesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ระบบโหวตออนไลน์",
  description: "ลงคะแนนโหวตลับกิจกรรมสภานักเรียน ตรวจสอบสิทธิ์ด้วยรหัสนักเรียน 5 หลัก 1 คน 1 สิทธิ์",
};

export default async function VotesPage() {
  const { polls } = await fetchPublicSnapshot();
  return <VotesClient initialPolls={polls} />;
}
