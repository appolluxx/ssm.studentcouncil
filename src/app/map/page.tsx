import type { Metadata } from "next";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import { MapClient } from "@/components/modules/MapClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "แผนที่อาคารและห้องเรียน",
  description: "แผนผังจุดสำคัญและระบบค้นหาอาคารเรียน ห้องสำนักงาน ห้องสภานักเรียนในโรงเรียนสุรศักดิ์มนตรี",
};

export default async function MapPage() {
  const { buildings } = await fetchPublicSnapshot();
  return <MapClient buildings={buildings} />;
}
