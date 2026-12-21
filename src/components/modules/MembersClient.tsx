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
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 py-5 md:py-8 space-y-5 md:space-y-6">
      {/* Education Hub Header Shell + Search & Tier Filter */}
      <section
        aria-label="ทำเนียบคณะกรรมการสภานักเรียน"
        className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-4 sm:space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4">
          <img
            src="/images/logo-council.png"
            alt="ตราสภานักเรียน"
            width={52}
            height={52}
            className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0"
          />
          <div className="space-y-1">
            <h1 className="text-[22px] sm:text-[26px] md:text-[28px] font-semibold text-[#0A0D16] leading-tight">
              ทำเนียบคณะกรรมการสภานักเรียน รุ่นที่ {identity.generation}
            </h1>
            <p className="text-[14px] md:text-[15px] text-[#4B5565]">
              {identity.thaiName} ประจำปีการศึกษา{" "}
              <span className="tabular-nums">{identity.academicYearBe}</span> จำนวนทั้งหมด{" "}
              <span className="font-mono font-semibold text-[#0B2499] tabular-nums">
                {members.length}
              </span>{" "}
              รายชื่อ
            </p>
          </div>
        </div>

        {/* Instant Search & Single-Row Scrollable Tier Filter */}
        <div className="pt-4 border-t border-[#0A0D16]/6 space-y-3">
          <div className="relative max-w-md">
            <MagnifyingGlass
              size={18}
              aria-hidden="true"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#667085]"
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
              className="w-full h-11 pl-11 pr-4 rounded-full bg-[#F8F9FC] focus:bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16] placeholder:text-[#667085] transition-colors"
            />
          </div>
          <div
            role="tablist"
            aria-label="กรองตามระดับตำแหน่ง"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedTier === "all"}
              onClick={() => setSelectedTier("all")}
              className={`h-9 sm:h-10 px-4 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedTier === "all"
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "bg-[#F8F9FC] border border-[#0A0D16]/8 text-[#273046] hover:bg-[#E2E8FB]"
              }`}
            >
              ทุกตำแหน่ง
            </button>
            {TIER_SECTIONS.map((sec) => {
              const active = selectedTier === sec.tier;
              return (
                <button
                  key={sec.tier}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedTier(sec.tier)}
                  className={`h-9 sm:h-10 px-4 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? "bg-[#0B2499] text-white font-semibold"
                      : "bg-[#F8F9FC] border border-[#0A0D16]/8 text-[#273046] hover:bg-[#E2E8FB]"
                  }`}
                >
                  {sec.title}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {filteredMembers.length === 0 ? (
        <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-8 sm:p-10 text-center space-y-3">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ไม่พบรายชื่อที่ตรงกับคำค้นหา
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedTier("all");
            }}
            className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors cursor-pointer"
          >
            แสดงรายชื่อทั้งหมด
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {TIER_SECTIONS.map((sec) => {
            const list = filteredMembers.filter((m) => m.tier === sec.tier);
            if (list.length === 0) return null;
            return (
              <section
                key={sec.tier}
                className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#0A0D16]/8">
                  <div className="space-y-0.5">
                    <h2 className="text-[18px] sm:text-[19px] font-semibold text-[#0A0D16]">
                      {sec.title}
                    </h2>
                    <p className="text-[13px] sm:text-[14px] text-[#4B5565]">
                      {sec.subtitle}
                    </p>
                  </div>
                  <span className="font-mono text-[12px] font-semibold px-3 py-1 rounded-full bg-[#F8F9FC] border border-[#0A0D16]/6 text-[#4B5565] tabular-nums shrink-0">
                    {list.length} คน
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                  {list.map((m) => {
                    const isPresident = m.id === "m-pres";
                    const houseAccentMap: Record<string, { border: string; label: string; color: string }> = {
                      "m-vp1": { border: "#6D28D9", label: "ประธานคณะสุรสีห์ (สีม่วง)", color: "#6D28D9" },
                      "m-vp2": { border: "#DB2777", label: "ประธานคณะรพีพัฒน์ (สีชมพู)", color: "#DB2777" },
                      "m-vp3": { border: "#15803D", label: "ประธานคณะศักดิ์ธำรง (สีเขียว)", color: "#15803D" },
                      "m-vp4": { border: "#EA580C", label: "ประธานคณะมนภักดี (สีแสด)", color: "#EA580C" },
                      "m-vp5": { border: "#0284C7", label: "ประธานคณะตรีจงรักษ์ (สีฟ้า)", color: "#0284C7" },
                    };
                    const houseAccent = houseAccentMap[m.id];
                    return (
                      <div
                        key={m.id}
                        className={`p-3.5 sm:p-4 rounded-2xl flex items-center gap-3.5 sm:gap-4 ${
                          isPresident
                            ? "bg-[#FEF5CC]/45 border border-[#D4A900]/65"
                            : "bg-[#F8F9FC] border border-[#0A0D16]/6"
                        }`}
                        style={
                          houseAccent
                            ? { borderColor: `${houseAccent.border}55` }
                            : undefined
                        }
                      >
                        <div className="w-[64px] h-[82px] sm:w-[68px] sm:h-[88px] rounded-xl overflow-hidden bg-[#EBEEF5] border border-[#0A0D16]/10 shrink-0 flex items-center justify-center">
                          {m.photoUrl ? (
                            <img
                              src={m.photoUrl}
                              alt={m.fullName}
                              loading="lazy"
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <span className="text-[18px] font-semibold text-[#0B2499]">
                              {m.fullName.slice(0, 2)}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <p className="text-[15px] font-semibold text-[#0A0D16] leading-snug">
                            {m.fullName}
                          </p>
                          <p
                            className="text-[13px] font-medium leading-snug"
                            style={{ color: houseAccent ? houseAccent.color : "#0B2499" }}
                          >
                            {houseAccent ? houseAccent.label : m.position}
                          </p>
                          <p className="text-[12px] text-[#667085] leading-snug">
                            {m.department}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
