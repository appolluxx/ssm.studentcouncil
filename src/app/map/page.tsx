import type { Metadata } from "next";
import { getPublicSnapshot } from "@/lib/data/store";
import { MapClient } from "@/components/modules/MapClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "แผนที่อาคารและห้องเรียน",
  description: "ค้นหาอาคารเรียน ห้องสำนักงาน ห้องสภานักเรียน และจุดบริการในโรงเรียนสุรศักดิ์มนตรี",
};

export default function MapPage() {
  const { buildings } = getPublicSnapshot();
  return <MapClient buildings={buildings} />;
}
