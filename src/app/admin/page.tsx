import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { resolveAdminActor } from "@/lib/auth/admin-guard";
import { fetchAdminSnapshot } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { AdminDashboardClient } from "@/components/modules/AdminDashboardClient";
import type { AdminRole } from "@/types/portal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ระบบหลังบ้านสภานักเรียน",
  description: "เพิ่ม แก้ไข อนุมัติข่าวประกาศ ปฏิทิน โหวต ค่าย พอร์ต ทำเนียบ คลัง QR และตั้งค่าหน้าแรกโดยไม่ต้องเขียนโค้ด",
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; tab?: string }>;
}) {
  const supabaseReady = isSupabaseConfigured();
  const sp = await searchParams;

  let initialRole: AdminRole =
    sp.role === "editor" || sp.role === "approver" || sp.role === "super_admin"
      ? sp.role
      : "approver";

  if (supabaseReady) {
    const actor = await resolveAdminActor();
    if (!actor.ok) {
      redirect("/admin/login");
    }
    initialRole = actor.actorRole;
  }

  const snapshot = await fetchAdminSnapshot();

  return (
    <AdminDashboardClient
      initialData={snapshot}
      initialRole={initialRole}
      initialTab={sp.tab}
      supabaseReady={supabaseReady}
    />
  );
}
