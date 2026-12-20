import type { Metadata } from "next";
import { FeedbackClient } from "@/components/modules/FeedbackClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "แจ้งปัญหาและข้อเสนอแนะ",
  description: "ส่งเรื่องร้องเรียน ข้อเสนอแนะถึงสภานักเรียน และติดตามสถานะด้วยรหัสติดตามเรื่อง",
};

export default function FeedbackPage() {
  return <FeedbackClient />;
}
