import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { AdminLoginClient } from "@/components/modules/AdminLoginClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "เข้าสู่ระบบหลังบ้านสภานักเรียน",
  description: "ลงชื่อเข้าใช้สำหรับคณะกรรมการสภานักเรียน ประธานนักเรียน และครูที่ปรึกษา",
};

export default function AdminLoginPage() {
  return <AdminLoginClient supabaseReady={isSupabaseConfigured()} />;
}
