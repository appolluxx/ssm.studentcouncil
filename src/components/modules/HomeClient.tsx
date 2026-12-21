"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckSquareOffset,
  CreditCard,
  Globe,
  GraduationCap,
  LinkSimple,
  MagnifyingGlass,
  MapPin,
  MegaphoneSimple,
  Tent,
  Users,
  UsersThree,
} from "@phosphor-icons/react";
import type {
  CouncilProject,
  EventItem,
  InstagramFeedPost,
  NewsItem,
  SchoolQuickLink,
  SiteIdentity,
  SiteSettings,
  TimelineStep,
} from "@/types/portal";

interface HomeClientProps {
  identity: SiteIdentity;
  settings: SiteSettings;
  timeline: TimelineStep[];
  schoolLinks: SchoolQuickLink[];
  projects: CouncilProject[];
  news: NewsItem[];
  instagramPosts: InstagramFeedPost[];
  instagramUsername: string;
  upcomingEvents: EventItem[];
  activePollCount: number;
}

const THAI_MONTHS_SHORT = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

const HOUSE_TILES = [
  {
    id: "surasee",
    name: "คณะสุรสีห์",
    colorName: "สีม่วง",
    rooms: "16 ห้อง",
    bg: "#EDE7FE",
    ink: "#4C1D95",
    badge: "#DDD2FD",
  },
  {
    id: "rapeepat",
    name: "คณะรพีพัฒน์",
    colorName: "สีชมพู",
    rooms: "17 ห้อง",
    bg: "#FCE4F0",
    ink: "#9D174D",
    badge: "#F9CBE2",
  },
  {
    id: "sakthamrong",
    name: "คณะศักดิ์ธำรง",
    colorName: "สีเขียว",
    rooms: "16 ห้อง",
    bg: "#E3F9EC",
    ink: "#14532D",
    badge: "#C5F1D8",
  },
  {
    id: "monpakdee",
    name: "คณะมนภักดี",
    colorName: "สีแสด",
    rooms: "15 ห้อง",
    bg: "#FFEBD9",
    ink: "#9A3412",
    badge: "#FFD8B6",
  },
  {
    id: "treejongrak",
    name: "คณะตรีจงรักษ์",
    colorName: "สีฟ้า",
    rooms: "16 ห้อง",
    bg: "#E0F2FE",
    ink: "#075985",
    badge: "#BAE6FD",
  },
] as const;

const SERVICE_SHORTCUTS = [
  { href: "/map", title: "แผนที่อาคาร", icon: MapPin },
  { href: "/portfolios", title: "พอร์ตรุ่นพี่", icon: Briefcase },
  { href: "/camps", title: "ค่ายและกิจกรรม", icon: Tent },
  { href: "/members", title: "ทำเนียบ ก.น. 55", icon: UsersThree },
  { href: "/votes", title: "ระบบโหวต", icon: CheckSquareOffset },
  { href: "/links", title: "ลิงก์โรงเรียน", icon: LinkSimple },
] as const;

function formatThaiShortDate(dateIso: string): string {
  const [y, m, d] = dateIso.split("-").map(Number);
  if (!y || !m || !d) return dateIso;
  return `${d} ${THAI_MONTHS_SHORT[m - 1] || ""} ${y + 543}`;
}

function getEventSurface(category: string): { bg: string; badgeBg: string; badgeInk: string } {
  if (category.includes("สอบ") || category.includes("วิชาการ")) {
    return { bg: "#FEF2F4", badgeBg: "#FCE2E7", badgeInk: "#9F1239" };
  }
  if (category.includes("หยุด") || category.includes("สำคัญ")) {
    return { bg: "#FEF9E7", badgeBg: "#FDEFB8", badgeInk: "#854D0E" };
  }
  return { bg: "#EEF3FF", badgeBg: "#DCE6FF", badgeInk: "#0B2499" };
}

function renderSchoolIcon(icon: SchoolQuickLink["icon"]) {
  if (icon === "graduation") return <GraduationCap size={18} weight="regular" aria-hidden="true" />;
  if (icon === "users") return <Users size={18} weight="regular" aria-hidden="true" />;
  if (icon === "card") return <CreditCard size={18} weight="regular" aria-hidden="true" />;
  return <Globe size={18} weight="regular" aria-hidden="true" />;
}

export function HomeClient({
  identity,
  settings,
  schoolLinks,
  projects,
  news,
  instagramPosts,
  instagramUsername,
  upcomingEvents,
  activePollCount,
}: HomeClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("ทั้งหมด");

  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const todayLabel = formatThaiShortDate(todayIso);

  const nextEvent = useMemo(() => {
    const future = upcomingEvents.find((ev) => ev.dateIso >= todayIso);
    return future || upcomingEvents[0] || null;
  }, [upcomingEvents, todayIso]);

  const daysUntilNext = useMemo(() => {
    if (!nextEvent) return null;
    const t0 = new Date(`${todayIso}T00:00:00Z`).getTime();
    const t1 = new Date(`${nextEvent.dateIso}T00:00:00Z`).getTime();
    return Math.round((t1 - t0) / (1000 * 60 * 60 * 24));
  }, [nextEvent, todayIso]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(news.map((item) => item.category)));
    return ["ทั้งหมด", ...unique];
  }, [news]);

  const filteredNews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return news.filter((item) => {
      const matchesCat =
        activeCategory === "ทั้งหมด" || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [news, searchQuery, activeCategory]);

  return (
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 pt-4 md:pt-7 space-y-5 md:space-y-8">
      {/* Optional Urgent Banner */}
      {settings.urgentBannerEnabled && settings.urgentBannerText.trim() && (
        <div
          role="region"
          aria-label="ประกาศด่วนจากสภานักเรียน"
          className="bg-[#FEF5CC] border border-[#D4A900]/35 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[14px] text-[#0A0D16]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <MegaphoneSimple
              size={18}
              weight="regular"
              className="text-[#946200] shrink-0"
              aria-hidden="true"
            />
            <p className="font-medium leading-snug">{settings.urgentBannerText}</p>
          </div>
          {settings.urgentBannerHref && (
            <Link
              href={settings.urgentBannerHref}
              className="text-[13px] font-semibold text-[#0B2499] hover:underline shrink-0"
            >
              ดูรายละเอียด
            </Link>
          )}
        </div>
      )}

      {/* ================================================================
          EDUCATION HUB APP SURFACE (WHITE APP SHELL — INSPIRED BY REF 1-2)
         ================================================================ */}
      <section
        aria-label="ภาพรวมสภานักเรียนโรงเรียนสุรศักดิ์มนตรี"
        className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 md:p-7 space-y-4 md:space-y-6"
      >
        {/* Top Overview Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#0A0D16]/6">
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-[26px] md:text-[30px] font-semibold text-[#0A0D16] leading-tight">
              ภาพรวมสภานักเรียน
            </h1>
            <span className="text-[16px] md:text-[18px] font-medium text-[#667085] tabular-nums">
              {todayLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {nextEvent && (
              <Link
                href="/calendar"
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full bg-[#FEF2F4] text-[#9F1239] text-[12px] font-semibold hover:bg-[#FCE2E7] transition-colors"
              >
                <span className="truncate max-w-[210px]">{nextEvent.title}</span>
                <span className="font-mono tabular-nums shrink-0">
                  {daysUntilNext === 0
                    ? "วันนี้"
                    : daysUntilNext !== null && daysUntilNext > 0
                      ? `อีก ${daysUntilNext} วัน`
                      : formatThaiShortDate(nextEvent.dateIso)}
                </span>
              </Link>
            )}
            <Link
              href="/feedback"
              className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[13px] font-semibold transition-colors"
            >
              แจ้งปัญหาถึงสภา
            </Link>
          </div>
        </div>

        {/* Main 2-Column Education Hub Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (5 cols): Live Campus Schedule Timeline */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#0A0D16]">
                กำหนดการโรงเรียนล่าสุด
              </h2>
              <Link
                href="/calendar"
                className="text-[13px] font-medium text-[#0B2499] hover:underline"
              >
                เปิดปฏิทินทั้งหมด
              </Link>
            </div>

            {/* Today Time Indicator Line (Education Hub Signature) */}
            <div className="flex items-center gap-2.5 py-1">
              <span className="font-mono text-[12px] font-semibold text-[#0B2499] tabular-nums shrink-0">
                วันนี้
              </span>
              <span className="w-2 h-2 rounded-full bg-[#0B2499] shrink-0" />
              <span className="h-[1.5px] flex-1 bg-[#0B2499]" />
              <span className="font-mono text-[11px] text-[#667085] tabular-nums shrink-0">
                {todayLabel}
              </span>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="rounded-2xl bg-[#F8F9FC] p-6 text-center space-y-2">
                <p className="text-[14px] font-semibold text-[#0A0D16]">
                  ยังไม่มีกำหนดการใหม่ในช่วงนี้
                </p>
                <p className="text-[13px] text-[#667085]">
                  ระบบ AI จะอัปเดตกำหนดการจาก Instagram ให้อัตโนมัติเมื่อมีโพสต์ใหม่
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingEvents.map((ev) => {
                  const style = getEventSurface(ev.category);
                  const isToday = ev.dateIso === todayIso;
                  return (
                    <Link
                      key={ev.id}
                      href="/calendar"
                      className="block rounded-2xl p-3.5 sm:p-4 transition-opacity hover:opacity-90"
                      style={{ backgroundColor: style.bg }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <p className="font-mono text-[12px] text-[#4B5565] tabular-nums">
                            {formatThaiShortDate(ev.dateIso)} {ev.timeLabel !== "ตลอดวัน" ? `${ev.timeLabel} น.` : "ตลอดวัน"}
                          </p>
                          <p className="text-[15px] font-semibold text-[#0A0D16] leading-snug">
                            {ev.title}
                          </p>
                          <p className="text-[12px] text-[#4B5565] truncate">
                            {ev.location}
                          </p>
                        </div>
                        <span
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0"
                          style={{
                            backgroundColor: isToday ? "#F5C400" : style.badgeBg,
                            color: isToday ? "#0A0D16" : style.badgeInk,
                          }}
                        >
                          {isToday ? "วันนี้" : ev.category}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (7 cols): 5 Houses Bento Tiles + Next Event Countdown + Services */}
          <div className="lg:col-span-7 space-y-5">
            {/* Top 3x2 Tactile Bento Tiles (5 Student Houses + All Services) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {HOUSE_TILES.map((house) => (
                <Link
                  key={house.id}
                  href="/houses"
                  className="rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between min-h-[84px] sm:min-h-[108px] transition-opacity hover:opacity-90"
                  style={{ backgroundColor: house.bg, color: house.ink }}
                >
                  <span className="text-[11px] font-semibold opacity-80">
                    {house.colorName}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-[16px] font-semibold leading-tight">
                      {house.name}
                    </p>
                    <p className="font-mono text-[12px] opacity-80 tabular-nums">
                      {house.rooms}
                    </p>
                  </div>
                </Link>
              ))}

              <Link
                href="/houses"
                className="rounded-2xl p-3.5 sm:p-4 bg-[#F3F5F9] hover:bg-[#E8ECF4] text-[#0A0D16] flex flex-col justify-between min-h-[84px] sm:min-h-[108px] transition-colors"
              >
                <span className="font-mono text-[12px] font-semibold text-[#0B2499]">
                  ปี 2569
                </span>
                <div className="space-y-0.5">
                  <p className="text-[15px] font-semibold leading-tight">
                    เช็กคณะสีตามห้อง
                  </p>
                  <p className="text-[12px] text-[#4B5565]">
                    ค้นหา ม.1 ถึง ม.6
                  </p>
                </div>
              </Link>
            </div>

            {/* Middle 2-Column Utility Row (Countdown Widget + Quick Services) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Countdown & Progress Card (like Image 1 "Exam 4 Oct") */}
              <div className="rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[12px] font-medium text-[#667085]">
                      กำหนดการถัดไป
                    </p>
                    <p className="text-[16px] font-semibold text-[#0A0D16] leading-snug line-clamp-2">
                      {nextEvent ? nextEvent.title : settings.heroTitle}
                    </p>
                  </div>
                  <Link
                    href="/calendar"
                    className="h-7 px-3 rounded-full bg-[#0A0D16] text-white text-[11px] font-semibold inline-flex items-center shrink-0 hover:bg-[#0B2499] transition-colors"
                  >
                    ดูตาราง
                  </Link>
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[12px] text-[#4B5565]">
                      {nextEvent ? formatThaiShortDate(nextEvent.dateIso) : `รุ่นที่ ${identity.generation}`}
                    </span>
                    <span className="font-mono text-[18px] font-semibold text-[#0B2499] tabular-nums">
                      {upcomingEvents.length} กิจกรรม
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-[#E6EAF2] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0B2499]"
                      style={{
                        width: `${Math.min(100, Math.max(25, upcomingEvents.length * 15))}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Quick Services Tile Grid (like Image 1 right card) */}
              <div className="rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[14px] font-semibold text-[#0A0D16]">
                    บริการนักเรียนทั้งหมด
                  </h2>
                  {activePollCount > 0 && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E3F9EC] text-[#14532D] tabular-nums">
                      โหวตเปิดอยู่ {activePollCount}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {SERVICE_SHORTCUTS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#0A0D16]/6 hover:border-[#0B2499]/35 text-[#0A0D16] text-[13px] font-medium transition-colors"
                      >
                        <Icon size={16} weight="regular" className="text-[#0B2499] shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.title}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Strip inside Dashboard: Existing Surasakmontree School Links */}
            <div className="rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 p-4 md:p-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/logo-school.png"
                  alt="ตราโรงเรียนสุรศักดิ์มนตรี"
                  width={22}
                  height={22}
                  className="w-[22px] h-[22px] object-contain shrink-0"
                />
                <h2 className="text-[14px] font-semibold text-[#0A0D16]">
                  ระบบเดิมของโรงเรียนสุรศักดิ์มนตรี
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {schoolLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#0A0D16]/6 hover:border-[#0B2499]/35 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#F3F5F9] text-[#0B2499] flex items-center justify-center shrink-0">
                      {renderSchoolIcon(link.icon)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#0A0D16] truncate">
                        {link.title}
                      </p>
                      <p className="text-[12px] text-[#667085] truncate">
                        {link.subtitle}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          LIVE INSTAGRAM FEED & OFFICIAL ANNOUNCEMENTS
         ================================================================ */}
      <section aria-label="ข่าวและประกาศจากสภานักเรียน" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[22px] font-semibold text-[#0A0D16]">
              ข่าวและประกาศจากสภา
            </h2>
            <p className="text-[14px] text-[#4B5565]">
              อัปเดตอัตโนมัติจาก Instagram @{instagramUsername} และประกาศทางการของสภานักเรียน
            </p>
          </div>
          <Link
            href="/news"
            className="text-[14px] font-medium text-[#0B2499] hover:underline self-start md:self-auto"
          >
            ดูข่าวทั้งหมด ({news.length + instagramPosts.length})
          </Link>
        </div>

        {news.length === 0 && instagramPosts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-10 text-center space-y-3">
            <p className="text-[16px] font-semibold text-[#0A0D16]">
              ยังไม่มีโพสต์ข่าวหรือประกาศในขณะนี้
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/admin?tab=settings"
                className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors"
              >
                เชื่อมต่อฟีด Instagram
              </Link>
              <Link
                href="/admin?tab=create"
                className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#F3F5F9] hover:bg-[#E2E8FB] text-[#0A0D16] text-[14px] font-medium transition-colors"
              >
                เพิ่มประกาศเองในหลังบ้าน
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {news.length > 0 && (
              <>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative flex-1 max-w-md">
                    <MagnifyingGlass
                      size={18}
                      weight="regular"
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
                    />
                    <label htmlFor="home-news-search" className="sr-only">
                      ค้นหาข่าวและประกาศ
                    </label>
                    <input
                      id="home-news-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ค้นหาชื่อกิจกรรม กีฬาสี หรือประกาศ"
                      className="w-full h-11 pl-10 pr-4 rounded-full bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16] placeholder:text-[#667085]"
                    />
                  </div>

                  <div
                    role="tablist"
                    aria-label="กรองตามหมวดหมู่"
                    className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0"
                  >
                    {categories.map((cat) => {
                      const selected = cat === activeCategory;
                      return (
                        <button
                          key={cat}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => setActiveCategory(cat)}
                          className={`h-10 px-4 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                            selected
                              ? "bg-[#0B2499] text-white font-semibold"
                              : "bg-white border border-[#D8DEE9] text-[#273046] hover:bg-[#F3F5F9]"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {filteredNews.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {filteredNews.map((item) => (
                      <Link
                        key={item.id}
                        href={`/news/${item.slug}`}
                        className="group bg-white rounded-2xl border border-[#0A0D16]/8 hover:border-[#0B2499]/35 overflow-hidden flex flex-col transition-colors duration-200"
                      >
                        <div className="aspect-[4/5] w-full bg-[#EBEEF5] overflow-hidden">
                          <img
                            src={item.coverImage}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div className="space-y-1.5">
                            <span className="inline-block text-[12px] font-semibold text-[#0B2499]">
                              {item.category}
                            </span>
                            <h3 className="text-[15px] font-semibold text-[#0A0D16] leading-snug line-clamp-2 group-hover:text-[#0B2499] transition-colors">
                              {item.title}
                            </h3>
                          </div>
                          <p className="text-[12px] font-mono text-[#667085] tabular-nums pt-2 border-t border-[#0A0D16]/6">
                            {item.specDate}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}

            {instagramPosts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {instagramPosts.map((post) => (
                  <a
                    key={post.id}
                    href={post.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-white rounded-2xl border border-[#0A0D16]/8 hover:border-[#0B2499]/35 overflow-hidden flex flex-col transition-colors duration-200"
                  >
                    <div className="aspect-[4/5] w-full bg-[#EBEEF5] overflow-hidden">
                      <img
                        src={post.imageUrl}
                        alt={post.caption.slice(0, 80)}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <span className="inline-block text-[12px] font-semibold text-[#0B2499]">
                          {post.mediaType === "VIDEO"
                            ? "วิดีโอ IG"
                            : post.mediaType === "CAROUSEL_ALBUM"
                              ? "อัลบั้ม IG"
                              : "Instagram"}
                        </span>
                        <p className="text-[14px] font-medium text-[#0A0D16] leading-relaxed line-clamp-3 group-hover:text-[#0B2499] transition-colors">
                          {post.caption}
                        </p>
                      </div>
                      <p className="text-[12px] font-mono text-[#667085] tabular-nums pt-2 border-t border-[#0A0D16]/6">
                        {post.dateLabel}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ================================================================
          OFFICIAL PROJECTS + COUNCIL VISION
         ================================================================ */}
      <section
        aria-label="โครงการเด่นและวิสัยทัศน์สภานักเรียน"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-7 bg-white rounded-[24px] border border-[#0A0D16]/8 p-5 sm:p-6 space-y-4 sm:space-y-5">
          <div className="space-y-1">
            <h2 className="text-[20px] font-semibold text-[#0A0D16]">
              โครงการเด่นของสภานักเรียน
            </h2>
            <p className="text-[14px] text-[#4B5565]">
              กิจกรรมและสวัสดิการที่ขับเคลื่อนเพื่อนักเรียนโรงเรียนสุรศักดิ์มนตรี
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/5 space-y-1.5"
              >
                <p className="text-[12px] font-semibold text-[#0B2499]">
                  {proj.category}
                </p>
                <h3 className="text-[15px] font-semibold text-[#0A0D16]">
                  {proj.title}
                </h3>
                <p className="text-[13px] text-[#4B5565] leading-relaxed">
                  {proj.summary}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-[24px] border border-[#0A0D16]/8 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo-council.png"
              alt="ตราสภานักเรียน"
              width={40}
              height={40}
              className="w-10 h-10 object-contain shrink-0"
            />
            <div>
              <h2 className="text-[18px] font-semibold text-[#0A0D16]">
                วิสัยทัศน์และพันธกิจ
              </h2>
              <p className="text-[13px] text-[#4B5565]">
                {identity.thaiName}
              </p>
            </div>
          </div>

          <p className="text-[14px] text-[#273046] leading-relaxed">
            {identity.vision}
          </p>

          <ul className="space-y-2 pt-2 border-t border-[#0A0D16]/8 text-[14px] text-[#4B5565]">
            {identity.missions.map((mission) => (
              <li key={mission} className="leading-relaxed">
                {mission}
              </li>
            ))}
          </ul>

          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <Link
              href="/members"
              className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#F3F5F9] hover:bg-[#E2E8FB] text-[#0B2499] text-[14px] font-semibold transition-colors"
            >
              ดูรายชื่อคณะกรรมการรุ่นที่ 55
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-white border border-[#D8DEE9] hover:bg-[#F3F5F9] text-[#273046] text-[14px] font-medium transition-colors"
            >
              ข้อมูลสภานักเรียน
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
