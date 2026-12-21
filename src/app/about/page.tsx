import type { Metadata } from "next";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import { AboutClient } from "@/components/modules/AboutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ข้อมูลสภานักเรียน",
  description:
    "ความเป็นมา บทบาทหน้าที่ คณะผู้บริหาร ครูที่ปรึกษา ธรรมนูญสภานักเรียน และช่องทางติดต่อสภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
};

export default async function AboutPage() {
  const snapshot = await fetchPublicSnapshot();
  const advisors = snapshot.members
    .filter((m) => m.tier === "advisor")
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return <AboutClient advisors={advisors} identity={snapshot.identity} />;
}
