"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LockSimple, ShieldCheck, WarningCircle } from "@phosphor-icons/react";
import { createBrowserSupabase } from "@/lib/supabase/client";
import type { AdminRole } from "@/types/portal";

const PREVIEW_ROLES: {
  role: AdminRole;
  actorName: string;
  title: string;
  description: string;
}[] = [
  {
    role: "approver",
    actorName: "นายณัฐภัทร มีอำนาจ (ประธานนักเรียน)",
    title: "Approver ประธานนักเรียน / ครูที่ปรึกษา",
    description: "สร้าง แก้ไข อนุมัติเผยแพร่ ส่งกลับแก้ไข ลบรายการ และตอบเรื่องร้องเรียนได้ครบทุกขั้นตอน",
  },
  {
    role: "editor",
    actorName: "ฝ่ายประชาสัมพันธ์ ก.น.",
    title: "Editor คณะกรรมการฝ่าย",
    description: "สร้างและแก้ไขร่างข่าวหรือกิจกรรมแล้วส่งเข้าคิวอนุมัติ (ไม่สามารถอนุมัติเผยแพร่เองได้)",
  },
  {
    role: "super_admin",
    actorName: "ผู้ดูแลระบบสภานักเรียน",
    title: "Super Admin ผู้ดูแลระบบ",
    description: "สิทธิ์จัดการระดับสูงสุด ตรวจสอบ Audit Log และกำกับดูแลทั้งระบบ",
  },
];

export function AdminLoginClient({ supabaseReady }: { supabaseReady: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSupabaseLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const supabase = createBrowserSupabase();
      if (!supabase) {
        setErrorMsg("ยังไม่ได้ตั้งค่า Supabase ในไฟล์ .env.local");
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setErrorMsg("อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMsg("ไม่สามารถเชื่อมต่อระบบยืนยันตัวตนได้");
    } finally {
      setLoading(false);
    }
  }

  function handlePreviewEnter(role: AdminRole, actorName: string) {
    try {
      sessionStorage.setItem("ssm_preview_role", role);
      sessionStorage.setItem("ssm_preview_actor", actorName);
    } catch {
      // Ignore storage restriction
    }
    router.push(`/admin?role=${role}`);
  }

  return (
    <div className="max-w-[540px] mx-auto px-4 py-10 md:py-14 space-y-6">
      <div className="bg-white rounded-3xl border border-[#0A0D16]/8 p-6 md:p-8 space-y-6">
        <div className="flex items-center gap-3.5">
          <img
            src="/images/logo-council.png"
            alt="ตราสภานักเรียน"
            width={44}
            height={44}
            className="w-11 h-11 object-contain shrink-0"
          />
          <div>
            <h1 className="text-[22px] font-semibold text-[#0A0D16] leading-tight">
              เข้าสู่ระบบหลังบ้านสภานักเรียน
            </h1>
            <p className="text-[13px] text-[#4B5565]">
              สำหรับคณะกรรมการสภานักเรียน รุ่นที่ 55 และครูที่ปรึกษา
            </p>
          </div>
        </div>

        {supabaseReady ? (
          <form onSubmit={handleSupabaseLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-[14px] font-semibold text-[#0A0D16]"
              >
                อีเมลกรรมการสภา
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="council@surasak.ac.th"
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-[14px] font-semibold text-[#0A0D16]"
              >
                รหัสผ่าน
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16]"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FDECEC] text-[#B51220] text-[14px] flex items-start gap-2"
              >
                <WarningCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-60 text-white text-[15px] font-semibold transition-colors cursor-pointer"
            >
              {loading ? "กำลังตรวจสอบสิทธิ์..." : "เข้าสู่ระบบจัดการหลังบ้าน"}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#F5F7FA] border border-[#0A0D16]/8 flex items-start gap-2.5 text-[13px] text-[#273046]">
              <ShieldCheck size={18} className="text-[#0B2499] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                โหมดทดสอบภายในเครื่อง (Local Preview) ข้อมูลบันทึกถาวรในเครื่องและสลับสิทธิ์ได้ทันที เมื่อใส่ค่า Supabase ในไฟล์ <code className="font-mono">.env.local</code> หน้านี้จะเปลี่ยนเป็นฟอร์มล็อกอิน Supabase Auth อัตโนมัติ
              </p>
            </div>

            <div className="space-y-3">
              {PREVIEW_ROLES.map((item) => (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => handlePreviewEnter(item.role, item.actorName)}
                  className="w-full text-left p-4 rounded-2xl border border-[#D8DEE9] hover:border-[#0B2499] hover:bg-[#E2E8FB]/25 transition-colors cursor-pointer space-y-1"
                >
                  <p className="text-[15px] font-semibold text-[#0A0D16]">
                    {item.title}
                  </p>
                  <p className="text-[13px] text-[#4B5565] leading-relaxed">
                    {item.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#0A0D16]/8 flex items-center justify-between text-[13px] text-[#667085]">
          <span className="inline-flex items-center gap-1.5">
            <LockSimple size={15} aria-hidden="true" />
            <span>บันทึกประวัติการทำงานทุกครั้ง</span>
          </span>
          <Link href="/" className="text-[#0B2499] font-medium hover:underline">
            กลับหน้าแรก
          </Link>
        </div>
      </div>
    </div>
  );
}
