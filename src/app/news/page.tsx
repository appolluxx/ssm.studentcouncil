import type { Metadata } from "next";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import { NewsListClient } from "@/components/modules/NewsListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ข่าวและประกาศทั้งหมด",
  description: "รวมข่าวสาร โปสเตอร์ประชาสัมพันธ์ และประกาศจากสภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
};

export default async function NewsListPage() {
  const { news } = await fetchPublicSnapshot();
  return <NewsListClient news={news} />;
}
