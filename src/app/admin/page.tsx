import type { Metadata } from "next";
import { getAdminSnapshot } from "@/lib/data/store";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { AdminDashboardClient } from "@/components/modules/AdminDashboardClient";
import type { AdminRole } from "@/types/portal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ระบบหลังบ้านสภานักเรียน",
  description: "เพิ่ม แก้ไข อนุมัติข่าวประกาศ ปฏิทินกิจกรรม และตอบเรื่องร้องเรียนโดยไม่ต้องเขียนโค้ด",
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const sp = await searchParams;
  const snapshot = getAdminSnapshot();
  const initialRole: AdminRole =
    sp.role === "editor" || sp.role === "approver" || sp.role === "super_admin"
      ? sp.role
      : "approver";

  return (
    <AdminDashboardClient
      initialData={snapshot}
      initialRole={initialRole}
      supabaseReady={isSupabaseConfigured()}
    />
  );
}
