"use client";

import Link from "next/link";
import {
  CalendarBlank,
  Flag,
  SlidersHorizontal,
  SquaresFour,
} from "@phosphor-icons/react";

export const PRIMARY_NAV_ITEMS = [
  { href: "/", label: "ภาพรวม", icon: SquaresFour },
  { href: "/calendar", label: "ปฏิทิน", icon: CalendarBlank },
  { href: "/houses", label: "คณะสี", icon: Flag },
  { href: "/admin", label: "หลังบ้าน", icon: SlidersHorizontal },
] as const;

export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#0A0D16]/6">
      <div className="max-w-[1160px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 min-w-0"
          aria-label="กลับหน้าแรก สภานักเรียนโรงเรียนสุรศักดิ์มนตรี"
        >
          <img
            src="/images/logo-council.png"
            alt="ตราสภานักเรียนโรงเรียนสุรศักดิ์มนตรี"
            width={38}
            height={38}
            className="w-9 h-9 md:w-10 md:h-10 object-contain shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <p className="text-[15px] font-semibold text-[#0A0D16] truncate">
              สภานักเรียนโรงเรียนสุรศักดิ์มนตรี
            </p>
            <p className="text-[12px] text-[#667085] truncate">
              รุ่นที่ 55 ปีการศึกษา 2569
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/feedback"
            className="hidden sm:inline-flex items-center justify-center h-9 px-4 rounded-full bg-[#F3F5F9] hover:bg-[#E2E8FB] text-[#0B2499] text-[13px] font-semibold transition-colors"
          >
            แจ้งปัญหาถึงสภา
          </Link>
          <a
            href="https://www.surasak.ac.th/"
            target="_blank"
            rel="noopener noreferrer"
            title="เว็บไซต์โรงเรียนสุรศักดิ์มนตรี"
            aria-label="เปิดเว็บไซต์โรงเรียนสุรศักดิ์มนตรี"
            className="inline-flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-[#F3F5F9] transition-colors shrink-0"
          >
            <span className="hidden lg:inline text-[12px] font-medium text-[#4B5565]">
              โรงเรียนสุรศักดิ์มนตรี
            </span>
            <img
              src="/images/logo-school.png"
              alt="ตราโรงเรียนสุรศักดิ์มนตรี"
              width={32}
              height={32}
              className="w-8 h-8 object-contain shrink-0"
            />
          </a>
        </div>
      </div>
    </header>
  );
}
