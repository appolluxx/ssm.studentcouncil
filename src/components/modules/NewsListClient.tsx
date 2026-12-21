"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react";
import type { InstagramFeedPost, NewsItem } from "@/types/portal";

export function NewsListClient({
  news,
  instagramPosts,
  instagramUsername,
}: {
  news: NewsItem[];
  instagramPosts: InstagramFeedPost[];
  instagramUsername: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ทั้งหมด");

  const categories = useMemo(
    () => ["ทั้งหมด", ...Array.from(new Set(news.map((n) => n.category)))],
    [news]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return news.filter((item) => {
      const catOk = category === "ทั้งหมด" || item.category === category;
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [news, query, category]);

  const totalCount = news.length + instagramPosts.length;

  return (
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 py-5 md:py-8 space-y-5 md:space-y-6">
      {/* Education Hub Header Shell + Search & Scrollable Category Pills */}
      <section
        aria-label="ข่าวและประกาศจากสภานักเรียน"
        className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-[24px] md:text-[28px] font-semibold text-[#0A0D16] leading-tight">
              ข่าวและประกาศจากสภา
            </h1>
            <p className="text-[14px] md:text-[15px] text-[#4B5565] leading-relaxed">
              รวมประกาศทางการและฟีดภาพล่าสุดจากสภานักเรียนจำนวน{" "}
              <span className="font-mono font-semibold text-[#0B2499] tabular-nums">
                {totalCount}
              </span>{" "}
              รายการ
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-[#F8F9FC] hover:bg-[#E2E8FB] border border-[#0A0D16]/8 text-[13px] font-semibold text-[#0B2499] transition-colors self-start sm:self-auto shrink-0"
          >
            กลับหน้าแรก
          </Link>
        </div>

        {news.length > 0 && (
          <div className="pt-3.5 border-t border-[#0A0D16]/6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <MagnifyingGlass
                size={18}
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#667085]"
              />
              <label htmlFor="news-page-search" className="sr-only">
                ค้นหาข่าวและประกาศ
              </label>
              <input
                id="news-page-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาชื่อข่าว โปสเตอร์ หรือหมวดหมู่"
                className="w-full h-11 pl-11 pr-4 rounded-full bg-[#F8F9FC] focus:bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16] placeholder:text-[#667085] transition-colors"
              />
            </div>
            <div
              role="tablist"
              aria-label="กรองตามหมวดหมู่ข่าว"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap"
            >
              {categories.map((cat) => {
                const selected = cat === category;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setCategory(cat)}
                    className={`h-9 sm:h-10 px-4 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      selected
                        ? "bg-[#0B2499] text-white font-semibold"
                        : "bg-[#F8F9FC] border border-[#0A0D16]/8 text-[#273046] hover:bg-[#E2E8FB]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {totalCount === 0 ? (
        <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-8 sm:p-10 text-center space-y-3">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ยังไม่มีโพสต์ข่าวหรือประกาศในขณะนี้
          </p>
          <p className="text-[14px] text-[#4B5565] max-w-lg mx-auto">
            เชื่อมต่อฟีด Instagram @{instagramUsername} ผ่าน Behold.so ในหน้าหลังบ้าน หรือเพิ่มประกาศใหม่ด้วยตัวเองได้ทันที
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
              className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#F8F9FC] hover:bg-[#E2E8FB] border border-[#0A0D16]/8 text-[#0A0D16] text-[14px] font-medium transition-colors"
            >
              สร้างประกาศใหม่
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {news.length > 0 && (
            <section className="space-y-4">
              {filtered.length === 0 ? (
                <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-8 sm:p-10 text-center space-y-3">
                  <p className="text-[16px] font-semibold text-[#0A0D16]">
                    ไม่พบข่าวประกาศที่ตรงกับคำค้นหา
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setCategory("ทั้งหมด");
                    }}
                    className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors cursor-pointer"
                  >
                    แสดงข่าวทั้งหมด
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  {filtered.map((item) => (
                    <Link
                      key={item.id}
                      href={`/news/${item.slug}`}
                      className="group bg-white rounded-[24px] border border-[#0A0D16]/8 hover:border-[#0B2499]/35 overflow-hidden flex flex-col transition-colors duration-200"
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
                          <h2 className="text-[15px] sm:text-[16px] font-semibold text-[#0A0D16] leading-snug group-hover:text-[#0B2499] transition-colors">
                            {item.title}
                          </h2>
                          <p className="text-[13px] text-[#4B5565] line-clamp-3 leading-relaxed">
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
            </section>
          )}

          {instagramPosts.length > 0 && (
            <section className="space-y-4">
              <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[18px] sm:text-[20px] font-semibold text-[#0A0D16]">
                  อัปเดตล่าสุดจาก Instagram @{instagramUsername}
                </h2>
                <a
                  href={`https://www.instagram.com/${instagramUsername}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-[#F8F9FC] hover:bg-[#E2E8FB] border border-[#0A0D16]/8 text-[13px] font-semibold text-[#0B2499] transition-colors"
                >
                  เปิดหน้า Instagram
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {instagramPosts.map((post) => (
                  <a
                    key={post.id}
                    href={post.permalink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-white rounded-[24px] border border-[#0A0D16]/8 hover:border-[#0B2499]/35 overflow-hidden flex flex-col transition-colors duration-200"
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
            </section>
          )}
        </div>
      )}
    </div>
  );
}
