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
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-[28px] font-semibold text-[#0A0D16]">
            ข่าวและประกาศจากสภา
          </h1>
          <p className="text-[15px] text-[#4B5565]">
            รวมประกาศทางการและฟีดภาพล่าสุดจากสภานักเรียนจำนวน {totalCount} รายการ
          </p>
        </div>
        <Link
          href="/"
          className="text-[14px] font-medium text-[#0B2499] hover:underline"
        >
          กลับหน้าแรก
        </Link>
      </div>

      {totalCount === 0 ? (
        <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-10 text-center space-y-3">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ยังไม่มีโพสต์ข่าวหรือประกาศในขณะนี้
          </p>
          <p className="text-[14px] text-[#4B5565] max-w-lg mx-auto">
            เชื่อมต่อฟีด Instagram @{instagramUsername} ผ่าน Behold.so ในหน้าหลังบ้าน หรือเพิ่มประกาศใหม่ด้วยตัวเองได้ทันที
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
              สร้างประกาศใหม่
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {news.length > 0 && (
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1 max-w-md">
                  <MagnifyingGlass
                    size={18}
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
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
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                  />
                </div>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`h-10 px-4 rounded-xl text-[14px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        cat === category
                          ? "bg-[#0B2499] text-white font-semibold"
                          : "bg-white border border-[#D8DEE9] text-[#273046] hover:bg-[#F5F7FA]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-10 text-center space-y-3">
                  <p className="text-[16px] font-semibold text-[#0A0D16]">
                    ไม่พบข่าวประกาศที่ตรงกับคำค้นหา
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setCategory("ทั้งหมด");
                    }}
                    className="h-10 px-5 rounded-xl bg-[#0B2499] text-white text-[14px] font-semibold cursor-pointer"
                  >
                    แสดงข่าวทั้งหมด
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {filtered.map((item) => (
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
                          <span className="text-[12px] font-semibold text-[#0B2499]">
                            {item.category}
                          </span>
                          <h2 className="text-[16px] font-semibold text-[#0A0D16] leading-snug group-hover:text-[#0B2499] transition-colors">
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[20px] font-semibold text-[#0A0D16]">
                  อัปเดตล่าสุดจาก Instagram @{instagramUsername}
                </h2>
                <a
                  href={`https://www.instagram.com/${instagramUsername}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[14px] font-medium text-[#0B2499] hover:underline"
                >
                  เปิดหน้า Instagram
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
                        <span className="text-[12px] font-semibold text-[#0B2499]">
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
