import type { Metadata } from "next";
import Link from "next/link";
import {
  CreditCard,
  Globe,
  GraduationCap,
  Users,
} from "@phosphor-icons/react/dist/ssr";
import { fetchPublicSnapshot } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ศูนย์รวมลิงก์โรงเรียนและช่องทางสภา",
  description: "รวมลิงก์เช็กผลการเรียน เลือกชุมนุม ชำระค่าบำรุงการศึกษา เว็บไซต์โรงเรียน และโซเชียลสภานักเรียนสุรศักดิ์มนตรี",
};

export default async function LinksPage() {
  const { schoolLinks, identity } = await fetchPublicSnapshot();

  return (
    <div className="max-w-[960px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 flex items-center gap-4">
        <img
          src="/images/logo-school.png"
          alt="ตราโรงเรียนสุรศักดิ์มนตรี"
          width={48}
          height={48}
          className="w-12 h-12 object-contain shrink-0"
        />
        <div className="space-y-1">
          <h1 className="text-[26px] font-semibold text-[#0A0D16] leading-tight">
            ศูนย์รวมลิงก์โรงเรียนสุรศักดิ์มนตรี
          </h1>
          <p className="text-[14px] text-[#4B5565]">
            เข้าถึงระบบเดิมของโรงเรียนและช่องทางสื่อสารทางการของสภานักเรียนได้จากจุดเดียว
          </p>
        </div>
      </div>

      <section className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-4">
        <h2 className="text-[18px] font-semibold text-[#0A0D16]">
          ระบบบริการออนไลน์ของโรงเรียน
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {schoolLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB]/60 transition-colors flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-lg bg-white border border-[#0A0D16]/8 text-[#0B2499] flex items-center justify-center shrink-0">
                {link.icon === "graduation" && <GraduationCap size={20} aria-hidden="true" />}
                {link.icon === "users" && <Users size={20} aria-hidden="true" />}
                {link.icon === "card" && <CreditCard size={20} aria-hidden="true" />}
                {link.icon === "globe" && <Globe size={20} aria-hidden="true" />}
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-[16px] font-semibold text-[#0A0D16]">
                  {link.title}
                </p>
                <p className="text-[13px] text-[#4B5565]">{link.subtitle}</p>
                <p className="font-mono text-[12px] text-[#0B2499] truncate pt-1">
                  {link.href.replace(/^https?:\/\//, "")}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-4">
        <h2 className="text-[18px] font-semibold text-[#0A0D16]">
          ช่องทางทางการของสภานักเรียน รุ่นที่ {identity.generation}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-[14px]">
          <div className="p-4 rounded-xl bg-[#F5F7FA] space-y-1">
            <p className="text-[12px] font-semibold text-[#0B2499]">Instagram</p>
            <p className="font-semibold text-[#0A0D16]">{identity.instagram}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#F5F7FA] space-y-1">
            <p className="text-[12px] font-semibold text-[#0B2499]">TikTok</p>
            <p className="font-semibold text-[#0A0D16]">{identity.tiktok}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#F5F7FA] space-y-1">
            <p className="text-[12px] font-semibold text-[#0B2499]">Facebook</p>
            <p className="font-semibold text-[#0A0D16]">{identity.facebook}</p>
          </div>
        </div>
        <div className="pt-2">
          <Link
            href="/feedback"
            className="inline-flex items-center justify-center h-11 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors"
          >
            ส่งข้อเสนอแนะถึงสภานักเรียน
          </Link>
        </div>
      </section>
    </div>
  );
}
