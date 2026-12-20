"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarBlank,
  CheckSquareOffset,
  House,
  SlidersHorizontal,
} from "@phosphor-icons/react";

export const PRIMARY_NAV_ITEMS = [
  { href: "/", label: "หน้าแรก", icon: House },
  { href: "/calendar", label: "ปฏิทิน", icon: CalendarBlank },
  { href: "/votes", label: "โหวต", icon: CheckSquareOffset },
  { href: "/admin", label: "หลังบ้าน", icon: SlidersHorizontal },
] as const;

export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#0A0D16]/8">
      <div className="max-w-[1120px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Official Student Council Crest + Consistent Brand Title (Identical Mobile & Desktop) */}
        <Link
          href="/"
          className="flex items-center gap-3 min-w-0 group"
          aria-label="กลับหน้าแรก สภานักเรียนโรงเรียนสุรศักดิ์มนตรี"
        >
          <img
            src="/images/logo-council.png"
            alt="ตราสภานักเรียนโรงเรียนสุรศักดิ์มนตรี"
            width={40}
            height={40}
            className="w-10 h-10 object-contain shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <p className="text-[15px] font-semibold text-[#0A0D16] truncate">
              สภานักเรียนโรงเรียนสุรศักดิ์มนตรี
            </p>
            <p className="text-[12px] text-[#4B5565] truncate">
              รุ่นที่ 55 ปีการศึกษา 2569
            </p>
          </div>
        </Link>

        {/* Center: Unified 4-Tab Desktop Navigation (matches Mobile bottom dock 1:1) */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-1"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[14px] font-medium transition-colors duration-200 ${
                  active
                    ? "bg-[#E2E8FB] text-[#0B2499] font-semibold"
                    : "text-[#273046] hover:bg-[#F5F7FA] hover:text-[#0A0D16]"
                }`}
              >
                <Icon
                  size={18}
                  weight={active ? "fill" : "regular"}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Official School Crest linking to surasak.ac.th */}
        <a
          href="https://www.surasak.ac.th/"
          target="_blank"
          rel="noopener noreferrer"
          title="เว็บไซต์โรงเรียนสุรศักดิ์มนตรี"
          aria-label="เปิดเว็บไซต์โรงเรียนสุรศักดิ์มนตรี"
          className="inline-flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-[#F5F7FA] transition-colors duration-200 shrink-0"
        >
          <span className="hidden lg:inline text-[12px] font-medium text-[#4B5565]">
            โรงเรียนสุรศักดิ์มนตรี
          </span>
          <img
            src="/images/logo-school.png"
            alt="ตราโรงเรียนสุรศักดิ์มนตรี"
            width={34}
            height={34}
            className="w-8 h-8 md:w-9 md:h-9 object-contain shrink-0"
          />
        </a>
      </div>
    </header>
  );
}
