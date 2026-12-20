import type { Metadata } from "next";
import { getPublicSnapshot } from "@/lib/data/store";
import { BorrowClient } from "@/components/modules/BorrowClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ยืมคืนอุปกรณ์ QR",
  description: "ระบบยืมและคืนร่ม อุปกรณ์กีฬา และอุปกรณ์สวัสดิการสภานักเรียนด้วยรหัส QR",
};

export default function BorrowPage() {
  const { borrowItems } = getPublicSnapshot();
  return <BorrowClient initialItems={borrowItems} />;
}
