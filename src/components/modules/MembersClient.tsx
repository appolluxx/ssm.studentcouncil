"use client";

import { useMemo, useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import type { MemberItem, MemberTier, SiteIdentity } from "@/types/portal";

const TIER_SECTIONS: { tier: MemberTier; title: string; subtitle: string }[] = [
  {
    tier: "executive",
    title: "คณะผู้บริหารสภานักเรียน",
    subtitle: "ประธานนักเรียน ที่ปรึกษาประธาน และรองประธานทั้ง 5 คน",
  },
  {
    tier: "secretary",
    title: "ฝ่ายเลขานุการสภานักเรียน",
    subtitle: "ประสานงานเอกสาร ระเบียบการประชุม และติดตามงานระหว่างฝ่าย",
  },
  {
    tier: "division_head",
    title: "ประธาน 4 ฝ่ายหลัก",
    subtitle: "สื่อสารองค์กร สวัสดิการ งบประมาณ และยุทธศาสตร์และแผนงาน",
  },
  {
    tier: "committee",
    title: "คณะกรรมการประจำฝ่าย",
    subtitle: "โสตทัศนศึกษา ประชาสัมพันธ์ สถานที่ สันทนาการ วิชาการ พัสดุ ปฏิคม และยุทธศาสตร์",
  },
  {
    tier: "advisor",
    title: "ผู้อำนวยการและครูที่ปรึกษาสภานักเรียน",
    subtitle: "ผู้กำกับดูแลและให้คำปรึกษาการดำเนินงานสภานักเรียน",
  },
];

export function MembersClient({
  members,
  identity,
}: {
  members: MemberItem[];
  identity: SiteIdentity;
}) {
  const [query, setQuery] = useState("");
  const [selectedTier, setSelectedTier] = useState<string>("all");

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      const tierOk = selectedTier === "all" || m.tier === selectedTier;
      const qOk =
        !q ||
        m.fullName.toLowerCase().includes(q) ||
        m.position.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q);
      return tierOk && qOk;
    });
  }, [members, query, selectedTier]);

  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <img
          src="/images/logo-council.png"
          alt="ตราสภานักเรียน"
          width={56}
          height={56}
          className="w-14 h-14 object-contain shrink-0"
        />
        <div className="space-y-1">
          <h1 className="text-[26px] md:text-[28px] font-semibold text-[#0A0D16]">
            ทำเนียบคณะกรรมการสภานักเรียน รุ่นที่ {identity.generation}
          </h1>
          <p className="text-[15px] text-[#4B5565]">
            {identity.thaiName} ประจำปีการศึกษา {identity.academicYearBe} จำนวนทั้งหมด{" "}
            <span className="font-mono font-semibold text-[#0A0D16] tabular-nums">
              {members.length}
            </span>{" "}
            รายชื่อ
          </p>
        </div>
      </div>

      {/* Instant Search & Tier Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass
            size={18}
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
          />
          <label htmlFor="members-search" className="sr-only">
            ค้นหาชื่อ ตำแหน่ง หรือฝ่ายงาน
          </label>
          <input
            id="members-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อ ตำแหน่ง หรือฝ่าย เช่น ประชาสัมพันธ์ สวัสดิการ"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedTier("all")}
            className={`h-10 px-3.5 rounded-xl text-[13px] font-medium cursor-pointer transition-colors ${
              selectedTier === "all"
                ? "bg-[#0B2499] text-white font-semibold"
                : "bg-white border border-[#D8DEE9] text-[#273046]"
            }`}
          >
            ทุกตำแหน่ง
          </button>
          {TIER_SECTIONS.map((sec) => (
            <button
              key={sec.tier}
              type="button"
              onClick={() => setSelectedTier(sec.tier)}
              className={`h-10 px-3.5 rounded-xl text-[13px] font-medium cursor-pointer transition-colors ${
                selectedTier === sec.tier
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "bg-white border border-[#D8DEE9] text-[#273046]"
              }`}
            >
              {sec.title}
            </button>
          ))}
        </div>
      </div>

      {filteredMembers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-10 text-center">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ไม่พบรายชื่อที่ตรงกับคำค้นหา
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {TIER_SECTIONS.map((sec) => {
            const list = filteredMembers.filter((m) => m.tier === sec.tier);
            if (list.length === 0) return null;
            return (
              <section
                key={sec.tier}
                className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-4"
              >
                <div className="space-y-0.5 pb-3 border-b border-[#0A0D16]/8">
                  <h2 className="text-[19px] font-semibold text-[#0A0D16]">
                    {sec.title}
                  </h2>
                  <p className="text-[14px] text-[#4B5565]">{sec.subtitle}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {list.map((m) => (
                    <div
                      key={m.id}
                      className="p-4 rounded-xl bg-[#F5F7FA] space-y-1"
                    >
                      <p className="text-[15px] font-semibold text-[#0A0D16]">
                        {m.fullName}
                      </p>
                      <p className="text-[13px] font-medium text-[#0B2499]">
                        {m.position}
                      </p>
                      <p className="text-[12px] text-[#667085]">{m.department}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
