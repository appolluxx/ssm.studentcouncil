import { createAdminSupabase } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabase } from "@/lib/supabase/server";
import type { AdminRole } from "@/types/portal";

export type ResolvedAdminActor =
  | {
      ok: true;
      userId: string | null;
      actorName: string;
      actorRole: AdminRole;
      mode: "supabase" | "local-preview";
    }
  | {
      ok: false;
      status: number;
      message: string;
    };

/**
 * Enforces real Supabase Auth + admin_profiles RBAC whenever Supabase is configured.
 * In Local Preview Mode (before .env.local keys exist), allows preview role switching
 * so the council team and QA tests can verify editor / approver / super_admin flows.
 */
export async function resolveAdminActor(fallback?: {
  actorName?: string;
  actorRole?: AdminRole;
}): Promise<ResolvedAdminActor> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    if (!supabase) {
      return {
        ok: false,
        status: 503,
        message: "ระบบยืนยันตัวตนยังไม่พร้อมใช้งาน",
      };
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        ok: false,
        status: 401,
        message: "กรุณาเข้าสู่ระบบหลังบ้านก่อนดำเนินการ",
      };
    }

    const admin = createAdminSupabase();
    if (!admin) {
      return {
        ok: false,
        status: 503,
        message: "ยังไม่ได้ตั้งค่า SUPABASE_SERVICE_ROLE_KEY",
      };
    }

    const { data: profile, error: profileError } = await admin
      .from("admin_profiles")
      .select("display_name, role, is_active")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profileError || !profile || !profile.is_active) {
      return {
        ok: false,
        status: 403,
        message: "บัญชีนี้ยังไม่ได้รับสิทธิ์ผู้ดูแลหลังบ้านสภานักเรียน",
      };
    }

    return {
      ok: true,
      userId: user.id,
      actorName: profile.display_name || user.email || "กรรมการสภานักเรียน",
      actorRole: profile.role as AdminRole,
      mode: "supabase",
    };
  }

  // Local Preview Mode
  const role: AdminRole =
    fallback?.actorRole === "editor" ||
    fallback?.actorRole === "approver" ||
    fallback?.actorRole === "super_admin"
      ? fallback.actorRole
      : "approver";

  return {
    ok: true,
    userId: null,
    actorName: fallback?.actorName?.trim() || "ประธานนักเรียน",
    actorRole: role,
    mode: "local-preview",
  };
}
