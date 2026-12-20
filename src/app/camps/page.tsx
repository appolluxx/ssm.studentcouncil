import type { Metadata } from "next";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import { CampsClient } from "@/components/modules/CampsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ค่ายและกิจกรรมพัฒนาศักยภาพ",
  description: "รวมค่ายวิชาการ ค่ายภาวะผู้นำ และการแข่งขันสำหรับนักเรียนโรงเรียนสุรศักดิ์มนตรี",
};

export default async function CampsPage() {
  const { camps } = await fetchPublicSnapshot();
  return <CampsClient camps={camps} />;
}
