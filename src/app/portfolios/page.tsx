import type { Metadata } from "next";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import { PortfoliosClient } from "@/components/modules/PortfoliosClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "คลังพอร์ตโฟลิโอรุ่นพี่",
  description: "รวมตัวอย่างพอร์ตโฟลิโอศึกษาต่อมหาวิทยาลัยจากรุ่นพี่โรงเรียนสุรศักดิ์มนตรีที่ยินยอมเผยแพร่",
};

export default async function PortfoliosPage() {
  const { portfolios } = await fetchPublicSnapshot();
  return <PortfoliosClient portfolios={portfolios} />;
}
