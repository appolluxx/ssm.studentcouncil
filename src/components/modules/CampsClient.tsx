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
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-[28px] font-semibold text-[#0A0D16]">
          ค่ายและกิจกรรมพัฒนาศักยภาพ
        </h1>
        <p className="text-[15px] text-[#4B5565]">
          รวบรวมค่ายภายในโรงเรียน โครงการพัฒนาผู้นำ และการแข่งขันที่น่าสนใจจำนวน {camps.length} รายการ
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass
            size={18}
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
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
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`h-10 px-4 rounded-xl text-[13px] font-medium cursor-pointer transition-colors ${
                tag === selectedTag
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "bg-white border border-[#D8DEE9] text-[#273046] hover:bg-[#F5F7FA]"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-10 text-center space-y-2">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ไม่พบค่ายที่ตรงกับคำค้นหา
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((camp) => (
            <article
              key={camp.id}
              className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E2E8FB] text-[#0B2499] flex items-center justify-center shrink-0">
                    <Tent size={20} weight="regular" aria-hidden="true" />
                  </div>
                  <p className="text-[13px] font-medium text-[#4B5565]">
                    {camp.organizer}
                  </p>
                </div>
                <h2 className="text-[19px] font-semibold text-[#0A0D16]">
                  {camp.title}
                </h2>
                {camp.description && (
                  <p className="text-[14px] text-[#4B5565] leading-relaxed">
                    {camp.description}
                  </p>
                )}
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[14px] pt-1">
                  <div>
                    <dt className="text-[12px] text-[#667085]">กลุ่มเป้าหมาย</dt>
                    <dd className="font-medium text-[#0A0D16]">{camp.targetGrades}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#667085]">กำหนดการ</dt>
                    <dd className="font-medium text-[#0A0D16]">{camp.deadlineLabel}</dd>
                  </div>
                </dl>
                <div className="flex flex-wrap gap-2 pt-1">
                  {camp.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-lg bg-[#F5F7FA] text-[12px] font-medium text-[#273046]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#0A0D16]/8">
                {camp.applyUrl.startsWith("http") ? (
                  <a
                    href={camp.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors"
                  >
                    เปิดลิงก์สมัครค่าย
                  </a>
                ) : (
                  <Link
                    href={camp.applyUrl}
                    className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors"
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
