import type { Metadata } from "next";
import { fetchPublicSnapshot } from "@/lib/data/repository";
import { BorrowClient } from "@/components/modules/BorrowClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ยืมคืนอุปกรณ์ QR",
  description: "ระบบยืมและคืนร่ม อุปกรณ์กีฬา และอุปกรณ์สวัสดิการสภานักเรียนด้วยรหัส QR",
};

export default async function BorrowPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const [{ borrowItems }, sp] = await Promise.all([
    fetchPublicSnapshot(),
    searchParams,
  ]);
  return (
    <BorrowClient
      initialItems={borrowItems}
      initialItemCode={sp.code?.toUpperCase()}
    />
  );
}
