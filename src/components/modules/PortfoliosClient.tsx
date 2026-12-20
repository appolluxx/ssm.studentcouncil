"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Briefcase, MagnifyingGlass, ShieldCheck } from "@phosphor-icons/react";
import type { PortfolioItem } from "@/types/portal";

export function PortfoliosClient({ portfolios }: { portfolios: PortfolioItem[] }) {
  const [query, setQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("all");

  const years = useMemo(() => {
    const unique = Array.from(new Set(portfolios.map((p) => String(p.graduationYearBe)))).sort(
      (a, b) => Number(b) - Number(a)
    );
    return ["all", ...unique];
  }, [portfolios]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return portfolios.filter((pf) => {
      const yrOk = selectedYear === "all" || String(pf.graduationYearBe) === selectedYear;
      const qOk =
        !q ||
        pf.faculty.toLowerCase().includes(q) ||
        pf.university.toLowerCase().includes(q) ||
        pf.ownerDisplayName.toLowerCase().includes(q) ||
        pf.admissionRound.toLowerCase().includes(q);
      return yrOk && qOk;
    });
  }, [portfolios, query, selectedYear]);

  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-[28px] font-semibold text-[#0A0D16]">
          คลังพอร์ตโฟลิโอรุ่นพี่ ส.ศ.ม.
        </h1>
        <p className="text-[15px] text-[#4B5565]">
          ตัวอย่างแฟ้มสะสมผลงานสำหรับแนะแนวรุ่นน้อง เผยแพร่เฉพาะผลงานที่เจ้าของให้ความยินยอมแล้วเท่านั้น
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-5 flex items-start gap-3">
        <ShieldCheck
          size={20}
          weight="regular"
          className="text-[#0F633A] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="text-[14px] text-[#273046] leading-relaxed">
          ทุกผลงานในคลังต้องได้รับการยืนยันความยินยอมจากรุ่นพี่เจ้าของพอร์ตและตรวจสอบข้อมูลส่วนบุคคลก่อนเผยแพร่ รุ่นพี่ที่ต้องการแบ่งปันผลงานสามารถติดต่อส่งลิงก์ให้สภานักเรียนได้ทางหน้าแจ้งข้อเสนอแนะ
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass
            size={18}
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
          />
          <label htmlFor="portfolios-search" className="sr-only">
            ค้นหาคณะหรือมหาวิทยาลัย
          </label>
          <input
            id="portfolios-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อคณะ มหาวิทยาลัย หรือรอบ TCAS"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {years.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setSelectedYear(yr)}
              className={`h-10 px-4 rounded-xl text-[13px] font-medium cursor-pointer transition-colors ${
                yr === selectedYear
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "bg-white border border-[#D8DEE9] text-[#273046] hover:bg-[#F5F7FA]"
              }`}
            >
              {yr === "all" ? "ทุกรุ่นปี" : `รุ่นปี ${yr}`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-10 text-center">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ไม่พบพอร์ตโฟลิโอที่ตรงกับคำค้นหา
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((pf) => (
            <article
              key={pf.id}
              className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E2E8FB] text-[#0B2499] flex items-center justify-center shrink-0">
                  <Briefcase size={20} weight="regular" aria-hidden="true" />
                </div>
                <span className="font-mono text-[12px] font-semibold text-[#0B2499] bg-[#F5F7FA] px-2.5 py-1 rounded-lg tabular-nums">
                  รุ่นปี {pf.graduationYearBe}
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="text-[18px] font-semibold text-[#0A0D16]">
                  {pf.faculty}
                </h2>
                <p className="text-[14px] text-[#273046]">{pf.university}</p>
                <p className="text-[13px] text-[#4B5565]">{pf.ownerDisplayName}</p>
              </div>

              <div className="pt-3 border-t border-[#0A0D16]/8 flex items-center justify-between gap-3">
                <span className="text-[13px] text-[#667085]">{pf.admissionRound}</span>
                {pf.fileUrl.startsWith("http") ? (
                  <a
                    href={pf.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center h-9 px-4 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] text-white text-[13px] font-semibold transition-colors"
                  >
                    เปิดดูพอร์ตโฟลิโอ
                  </a>
                ) : (
                  <Link
                    href={pf.fileUrl}
                    className="inline-flex items-center justify-center h-9 px-4 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] text-white text-[13px] font-semibold transition-colors"
                  >
                    เสนอแบ่งปันพอร์ต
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
