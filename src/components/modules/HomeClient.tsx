"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CalendarBlank,
  CaretRight,
  ClipboardText,
  CreditCard,
  Globe,
  GraduationCap,
  LinkSimple,
  MagnifyingGlass,
  MapPin,
  MegaphoneSimple,
  QrCode,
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
  availableBorrowCount: number;
}

const SERVICE_LINKS = [
  {
    href: "/borrow",
    title: "ยืมคืนอุปกรณ์ QR",
    subtitle: "ร่มและอุปกรณ์กีฬา",
    icon: QrCode,
  },
  {
    href: "/map",
    title: "แผนที่อาคารเรียน",
    subtitle: "ค้นหาห้องและอาคาร",
    icon: MapPin,
  },
  {
    href: "/portfolios",
    title: "คลังพอร์ตรุ่นพี่",
    subtitle: "ตัวอย่างยื่นมหาวิทยาลัย",
    icon: Briefcase,
  },
  {
    href: "/camps",
    title: "ค่ายและกิจกรรม",
    subtitle: "ค่ายภายในและแข่งขัน",
    icon: Tent,
  },
  {
    href: "/members",
    title: "ทำเนียบ ก.น. รุ่นที่ 55",
    subtitle: "โครงสร้างคณะกรรมการ",
    icon: UsersThree,
  },
  {
    href: "/links",
    title: "ศูนย์รวมลิงก์โรงเรียน",
    subtitle: "รวมทุกระบบและโซเชียล",
    icon: LinkSimple,
  },
] as const;

function renderTimelineIcon(icon: TimelineStep["icon"]) {
  if (icon === "calendar") return <CalendarBlank size={20} weight="regular" aria-hidden="true" />;
  if (icon === "clipboard") return <ClipboardText size={20} weight="regular" aria-hidden="true" />;
  return <MegaphoneSimple size={20} weight="regular" aria-hidden="true" />;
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
  timeline,
  schoolLinks,
  projects,
  news,
  instagramPosts,
  instagramUsername,
  upcomingEvents,
  activePollCount,
  availableBorrowCount,
}: HomeClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("ทั้งหมด");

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
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 pt-5 md:pt-7 space-y-8 md:space-y-10">
      {/* Optional Admin-Controlled Urgent Announcement Strip */}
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
          BAND 1: MODERN VARSITY DUOTONE ROYAL-BLUE HERO
         ================================================================ */}
      <section
        aria-label="แบนเนอร์หลักสภานักเรียน"
        className="relative overflow-hidden rounded-3xl varsity-hero-surface text-white border border-[#071661]"
      >
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-end gap-4 md:gap-6 px-6 pt-7 pb-0 md:px-10 md:pt-9">
          {/* Left Content Column */}
          <div className="md:col-span-7 pb-6 md:pb-9 space-y-5">
            {/* Single Signature White Pill Capsule */}
            <div className="inline-flex items-center gap-2.5 bg-white text-[#0B2499] rounded-full px-4 py-1.5 text-[13px] font-semibold">
              <img
                src="/images/logo-council.png"
                alt=""
                aria-hidden="true"
                width={20}
                height={20}
                className="w-5 h-5 object-contain"
              />
              <span>{settings.heroPillText}</span>
            </div>

            {/* Editorial Headline framed by Dot-Capped White Lines */}
            <div className="max-w-[500px] space-y-3">
              <div className="flex items-center" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-white shrink-0" />
                <span className="h-[1.5px] flex-1 bg-white/85" />
                <span className="w-2 h-2 rounded-full bg-white shrink-0" />
              </div>

              <h1 className="text-[34px] sm:text-[42px] lg:text-[52px] font-bold tracking-tight leading-[1.08] text-white">
                {settings.heroTitle}
              </h1>

              <div className="flex items-center" aria-hidden="true">
                <span className="w-2 h-2 rounded-full bg-white shrink-0" />
                <span className="h-[1.5px] flex-1 bg-white/85" />
                <span className="w-2 h-2 rounded-full bg-white shrink-0" />
              </div>
            </div>

            <p className="text-[15px] md:text-[16px] text-white/90 max-w-[480px] leading-relaxed">
              {settings.heroSubtitle}
            </p>

            {/* Single Dominant Primary CTA (Varsity Gold) + Calm Secondary Action */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={settings.heroPrimaryCtaHref || "/votes"}
                className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-[#F5C400] hover:bg-[#D4A900] text-[#0A0D16] text-[15px] font-semibold transition-colors duration-200"
              >
                {settings.heroPrimaryCtaLabel || "โหวตเสื้อกีฬาคณะสี"}
              </Link>
              <Link
                href="/feedback"
                className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-white/12 hover:bg-white/20 text-white border border-white/25 text-[15px] font-medium transition-colors duration-200"
              >
                แจ้งปัญหาถึงสภา
              </Link>
            </div>
          </div>

          {/* Right Portrait Column — Uncropped 3-Student Blazers Portrait blended seamlessly */}
          <div className="md:col-span-5 flex justify-center md:justify-end self-end">
            <img
              src={settings.heroPortraitUrl || "/images/hero-blazers.webp"}
              alt="คณะกรรมการสภานักเรียนโรงเรียนสุรศักดิ์มนตรี"
              width={360}
              height={420}
              className="w-[260px] sm:w-[290px] md:w-full max-w-[330px] aspect-[4/4.6] object-cover object-top hero-portrait-mask"
            />
          </div>
        </div>
      </section>

      {/* ================================================================
          BAND 2: OPTIONAL 3-STEP HORIZONTAL CHEVRON TIMELINE
         ================================================================ */}
      {timeline.length > 0 && (
        <section
          aria-label="กำหนดการสำคัญของสภานักเรียน"
          className="bg-white rounded-2xl border border-[#0A0D16]/8 px-5 py-5 md:px-7 md:py-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-[#0A0D16]/8">
            <h2 className="text-[18px] font-semibold text-[#0A0D16]">
              {settings.timelineTitle}
            </h2>
            <Link
              href="/calendar"
              className="text-[14px] font-medium text-[#0B2499] hover:underline"
            >
              ดูปฏิทินกิจกรรมทั้งหมด
            </Link>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-4">
            {timeline.map((step, index) => (
              <li key={step.id} className="contents">
                <div className="flex items-center gap-3.5 py-1">
                  <div className="w-11 h-11 rounded-xl bg-[#F5F7FA] border border-[#0A0D16]/8 text-[#0B2499] flex items-center justify-center shrink-0">
                    {renderTimelineIcon(step.icon)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[#0A0D16]">
                      {step.title}
                    </p>
                    <p className="text-[13px] font-mono text-[#4B5565] tabular-nums">
                      {step.dateLabel}
                    </p>
                  </div>
                </div>
                {index < timeline.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden md:flex items-center justify-center text-[#0B2499]/50 px-1"
                  >
                    <CaretRight size={22} weight="regular" />
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* ================================================================
          BAND 3: ASYMMETRIC BENTO — SERVICES (LEFT) + SCHOOL SYSTEMS & SPLIT QR (RIGHT)
         ================================================================ */}
      <section
        aria-label="บริการนักเรียนและระบบโรงเรียน"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        {/* Left: Student Council Services */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#0A0D16]/8 p-5 md:p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-[18px] font-semibold text-[#0A0D16]">
                บริการนักเรียน
              </h2>
              <span className="text-[13px] font-mono text-[#4B5565] tabular-nums">
                พร้อมยืม {availableBorrowCount} รายการ
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICE_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB]/55 transition-colors duration-200 min-h-[64px]"
                  >
                    <div className="w-10 h-10 rounded-lg bg-white border border-[#0A0D16]/8 text-[#0B2499] flex items-center justify-center shrink-0">
                      <Icon size={18} weight="regular" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-[#0A0D16] truncate">
                        {item.title}
                      </p>
                      <p className="text-[13px] text-[#4B5565] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Upcoming Calendar Preview Strip */}
          {upcomingEvents.length > 0 && (
            <div className="pt-4 border-t border-[#0A0D16]/8 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-semibold text-[#273046]">
                  กิจกรรมใกล้ถึง
                </h3>
                <Link
                  href="/calendar"
                  className="text-[13px] font-medium text-[#0B2499] hover:underline"
                >
                  เปิดปฏิทินทั้งหมด
                </Link>
              </div>
              <ul className="divide-y divide-[#0A0D16]/6">
                {upcomingEvents.map((ev) => (
                  <li
                    key={ev.id}
                    className="py-2 flex items-baseline justify-between gap-4 text-[14px]"
                  >
                    <span className="text-[#0A0D16] font-medium truncate">
                      {ev.title}
                    </span>
                    <span className="font-mono text-[12px] text-[#4B5565] shrink-0 tabular-nums">
                      {ev.dateIso} {ev.timeLabel}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right: Existing Surasakmontree School Systems + Real Split QR Access Zone */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#0A0D16]/8 overflow-hidden flex flex-col justify-between">
          <div className="p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/images/logo-school.png"
                  alt="ตราโรงเรียนสุรศักดิ์มนตรี"
                  width={28}
                  height={28}
                  className="w-7 h-7 object-contain shrink-0"
                />
                <div>
                  <h2 className="text-[18px] font-semibold text-[#0A0D16] leading-tight">
                    ระบบโรงเรียนสุรศักดิ์มนตรี
                  </h2>
                  <p className="text-[13px] text-[#4B5565]">
                    ลิงก์ตรงไปยังระบบเดิมของโรงเรียน
                  </p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#0A0D16]/8">
              {schoolLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 py-3 hover:bg-[#F5F7FA] -mx-2 px-2 rounded-xl transition-colors duration-200"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#F5F7FA] text-[#273046] flex items-center justify-center shrink-0">
                    {renderSchoolIcon(link.icon)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-[#0A0D16] truncate">
                      {link.title}
                    </p>
                    <p className="text-[13px] text-[#4B5565] truncate">
                      {link.subtitle}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Signature Split White + Royal-Blue Real Scannable QR Code Strip */}
          <div className="bg-[#0B2499] text-white px-5 py-4 flex items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <p className="text-[14px] font-semibold leading-snug">
                {activePollCount > 0
                  ? "สแกน QR เพื่อยืมอุปกรณ์หรือโหวตกิจกรรม"
                  : "สแกน QR เพื่อยืมคืนร่มและอุปกรณ์กีฬา"}
              </p>
              <p className="text-[12px] text-white/80 font-mono tabular-nums">
                {activePollCount > 0
                  ? `โหวตเปิดอยู่ ${activePollCount} รายการ ใช้รหัสนักเรียน 5 หลัก`
                  : `อุปกรณ์พร้อมยืม ${availableBorrowCount} รายการ ที่ห้องสภานักเรียน`}
              </p>
              <div className="pt-1 flex flex-wrap gap-2">
                {activePollCount > 0 ? (
                  <Link
                    href="/votes"
                    className="inline-flex items-center justify-center h-8 px-3.5 rounded-lg bg-white text-[#0B2499] text-[12px] font-semibold hover:bg-[#E2E8FB] transition-colors"
                  >
                    หน้าโหวต
                  </Link>
                ) : (
                  <Link
                    href="/calendar"
                    className="inline-flex items-center justify-center h-8 px-3.5 rounded-lg bg-white text-[#0B2499] text-[12px] font-semibold hover:bg-[#E2E8FB] transition-colors"
                  >
                    ปฏิทินกิจกรรม
                  </Link>
                )}
                <Link
                  href="/borrow"
                  className="inline-flex items-center justify-center h-8 px-3.5 rounded-lg bg-white/15 text-white text-[12px] font-medium hover:bg-white/25 transition-colors"
                >
                  ยืมคืน QR
                </Link>
              </div>
            </div>
            <div className="bg-white p-1.5 rounded-xl shrink-0">
              <img
                src="/api/qr?path=/borrow"
                alt="QR Code สำหรับเข้าสู่หน้ายืมคืนอุปกรณ์สภานักเรียน"
                width={76}
                height={76}
                className="w-[76px] h-[76px] block"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          BAND 4: REAL POSTER SHOWCASE (SEARCHABLE + FILTERABLE)
         ================================================================ */}
      <section aria-label="ข่าวและประกาศจากสภานักเรียน" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[22px] font-semibold text-[#0A0D16]">
              ข่าวและประกาศจากสภา
            </h2>
            <p className="text-[14px] text-[#4B5565]">
              โปสเตอร์และประกาศทางการทั้งหมดที่ผ่านการอนุมัติแล้ว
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
            <p className="text-[14px] text-[#4B5565] max-w-lg mx-auto leading-relaxed">
              เชื่อมต่อฟีด Instagram {identity.instagram} ผ่าน Behold.so ในหน้าหลังบ้านเพื่อให้รูปโปสเตอร์ใหม่แสดงบนเว็บโดยอัตโนมัติ หรือเพิ่มประกาศเองได้ทันที
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/admin?tab=settings"
                className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors"
              >
                เชื่อมต่อฟีด Instagram
              </Link>
              <Link
                href="/admin?tab=create"
                className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0A0D16] text-[14px] font-medium transition-colors"
              >
                เพิ่มประกาศเองในหลังบ้าน
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Official CMS Announcements (when published via /admin) */}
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
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16] placeholder:text-[#667085]"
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
                          className={`h-10 px-4 rounded-xl text-[14px] font-medium whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                            selected
                              ? "bg-[#0B2499] text-white font-semibold"
                              : "bg-white border border-[#D8DEE9] text-[#273046] hover:bg-[#EBEFF7]"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {filteredNews.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-10 text-center space-y-3">
                    <p className="text-[16px] font-semibold text-[#0A0D16]">
                      ไม่พบข่าวที่ตรงกับคำค้นหา
                    </p>
                    <p className="text-[14px] text-[#4B5565]">
                      ลองล้างตัวกรองหรือพิมพ์คำค้นอื่นเพื่อดูประกาศทั้งหมด
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setActiveCategory("ทั้งหมด");
                      }}
                      className="h-10 px-5 rounded-xl bg-[#0B2499] text-white text-[14px] font-semibold cursor-pointer"
                    >
                      แสดงข่าวทั้งหมด
                    </button>
                  </div>
                ) : (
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
                            <p className="text-[13px] text-[#4B5565] line-clamp-2 leading-relaxed">
                              {item.summary}
                            </p>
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

            {/* Live Instagram Feed Grid via Behold.so */}
            {instagramPosts.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[14px] font-semibold text-[#273046]">
                    อัปเดตอัตโนมัติจาก Instagram @{instagramUsername}
                  </p>
                  <a
                    href={`https://www.instagram.com/${instagramUsername}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] font-medium text-[#0B2499] hover:underline"
                  >
                    เปิดหน้า Instagram ทั้งหมด
                  </a>
                </div>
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
              </div>
            )}
          </div>
        )}
      </section>

      {/* ================================================================
          BAND 5: 4 OFFICIAL FLAGSHIP PROJECTS + COUNCIL VISION
         ================================================================ */}
      <section
        aria-label="โครงการเด่นและวิสัยทัศน์สภานักเรียน"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-[20px] font-semibold text-[#0A0D16]">
              โครงการเด่นของสภานักเรียน
            </h2>
            <p className="text-[14px] text-[#4B5565]">
              กิจกรรมและสวัสดิการที่ขับเคลื่อนเพื่อนักเรียนโรงเรียนสุรศักดิ์มนตรี
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="p-4 rounded-xl bg-[#F5F7FA] space-y-1.5"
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

        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-4">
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

          <div className="pt-2">
            <Link
              href="/members"
              className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB]/60 text-[#0B2499] text-[14px] font-semibold transition-colors"
            >
              ดูรายชื่อคณะกรรมการรุ่นที่ 55
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
