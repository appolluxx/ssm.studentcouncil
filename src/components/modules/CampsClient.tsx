"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MagnifyingGlass, Tent } from "@phosphor-icons/react";
import type { CampItem } from "@/types/portal";

export function CampsClient({ camps }: { camps: CampItem[] }) {
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("ทั้งหมด");

  const tags = useMemo(() => {
    const all = camps.flatMap((c) => c.tags);
    return ["ทั้งหมด", ...Array.from(new Set(all))];
  }, [camps]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return camps.filter((camp) => {
      const tagOk = selectedTag === "ทั้งหมด" || camp.tags.includes(selectedTag);
      const qOk =
        !q ||
        camp.title.toLowerCase().includes(q) ||
        camp.organizer.toLowerCase().includes(q) ||
        camp.targetGrades.toLowerCase().includes(q);
      return tagOk && qOk;
    });
  }, [camps, query, selectedTag]);

  return (
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 py-5 md:py-8 space-y-5 md:space-y-6">
      {/* Education Hub Header Shell + Search & Single-Row Scrollable Tag Filter */}
      <section
        aria-label="ค่ายและกิจกรรมพัฒนาศักยภาพ"
        className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-4"
      >
        <div className="space-y-1">
          <h1 className="text-[24px] md:text-[28px] font-semibold text-[#0A0D16] leading-tight">
            ค่ายและกิจกรรมพัฒนาศักยภาพ
          </h1>
          <p className="text-[14px] md:text-[15px] text-[#4B5565] leading-relaxed">
            รวบรวมค่ายภายในโรงเรียน โครงการพัฒนาผู้นำ และการแข่งขันที่น่าสนใจจำนวน{" "}
            <span className="font-mono font-semibold text-[#0B2499] tabular-nums">
              {camps.length}
            </span>{" "}
            รายการ
          </p>
        </div>

        <div className="pt-3.5 border-t border-[#0A0D16]/6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlass
              size={18}
              aria-hidden="true"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#667085]"
            />
            <label htmlFor="camps-search" className="sr-only">
              ค้นหาค่ายหรือการแข่งขัน
            </label>
            <input
              id="camps-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อค่าย ผู้จัด หรือระดับชั้น"
              className="w-full h-11 pl-11 pr-4 rounded-full bg-[#F8F9FC] focus:bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16] placeholder:text-[#667085] transition-colors"
            />
          </div>
          <div
            role="tablist"
            aria-label="กรองตามประเภทค่าย"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap"
          >
            {tags.map((tag) => {
              const selected = tag === selectedTag;
              return (
                <button
                  key={tag}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedTag(tag)}
                  className={`h-9 sm:h-10 px-4 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    selected
                      ? "bg-[#0B2499] text-white font-semibold"
                      : "bg-[#F8F9FC] border border-[#0A0D16]/8 text-[#273046] hover:bg-[#E2E8FB]"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-8 sm:p-10 text-center space-y-3">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ไม่พบค่ายที่ตรงกับคำค้นหา
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedTag("ทั้งหมด");
            }}
            className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors cursor-pointer"
          >
            แสดงค่ายทั้งหมด
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filtered.map((camp) => (
            <article
              key={camp.id}
              className="bg-white rounded-[24px] border border-[#0A0D16]/8 hover:border-[#0B2499]/30 transition-colors p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5"
            >
              <div className="space-y-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#0B2499] flex items-center justify-center shrink-0">
                    <Tent size={20} weight="regular" aria-hidden="true" />
                  </div>
                  <p className="text-[13px] font-medium text-[#4B5565]">
                    {camp.organizer}
                  </p>
                </div>
                <h2 className="text-[18px] sm:text-[19px] font-semibold text-[#0A0D16] leading-snug">
                  {camp.title}
                </h2>
                {camp.description && (
                  <p className="text-[14px] text-[#4B5565] leading-relaxed">
                    {camp.description}
                  </p>
                )}
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[14px] p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6">
                  <div>
                    <dt className="text-[12px] text-[#667085]">กลุ่มเป้าหมาย</dt>
                    <dd className="font-medium text-[#0A0D16]">{camp.targetGrades}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#667085]">กำหนดการ</dt>
                    <dd className="font-medium text-[#0A0D16] tabular-nums">
                      {camp.deadlineLabel}
                    </dd>
                  </div>
                </dl>
                <div className="flex flex-wrap gap-1.5">
                  {camp.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-[#F8F9FC] border border-[#0A0D16]/6 text-[12px] font-medium text-[#273046]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3.5 border-t border-[#0A0D16]/8">
                {camp.applyUrl.startsWith("http") ? (
                  <a
                    href={camp.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors"
                  >
                    เปิดลิงก์สมัครค่าย
                  </a>
                ) : (
                  <Link
                    href={camp.applyUrl}
                    className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors"
                  >
                    ดูรายละเอียดกิจกรรม
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
