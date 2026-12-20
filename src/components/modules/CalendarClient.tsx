"use client";

import { useMemo, useState } from "react";
import {
  CalendarBlank,
  CaretLeft,
  CaretRight,
  Clock,
  DownloadSimple,
  ListBullets,
  MapPin,
  SquaresFour,
} from "@phosphor-icons/react";
import type { EventItem } from "@/types/portal";

const THAI_MONTHS_SHORT = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค.",
];

const THAI_MONTHS_FULL = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];

const THAI_WEEKDAYS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

function formatThaiDateBadge(dateIso: string): { day: string; month: string; full: string } {
  const [yearStr, monthStr, dayStr] = dateIso.split("-");
  const monthIdx = Math.max(0, Math.min(11, Number(monthStr) - 1));
  const yearBe = Number(yearStr) + 543;
  const day = String(Number(dayStr));
  const month = THAI_MONTHS_SHORT[monthIdx] || "";
  return {
    day,
    month,
    full: `${day} ${month} ${yearBe}`,
  };
}

export function CalendarClient({ events }: { events: EventItem[] }) {
  const now = new Date();
  const fallbackIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const latestEventIso =
    events.length > 0 ? events[events.length - 1].dateIso : fallbackIso;
  const [initYear, initMonth] = latestEventIso.split("-").map(Number);

  const [viewMode, setViewMode] = useState<"month" | "list">("month");
  const [viewYear, setViewYear] = useState(initYear || now.getFullYear());
  const [viewMonth, setViewMonth] = useState((initMonth || now.getMonth() + 1) - 1); // 0-indexed
  const [selectedCategory, setSelectedCategory] = useState("ทั้งหมด");
  const [selectedDate, setSelectedDate] = useState<string>("all");

  const categories = useMemo(
    () => ["ทั้งหมด", ...Array.from(new Set(events.map((e) => e.category)))],
    [events]
  );

  const eventsByDate = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const ev of events) {
      if (selectedCategory !== "ทั้งหมด" && ev.category !== selectedCategory) continue;
      const list = map.get(ev.dateIso) ?? [];
      list.push(ev);
      map.set(ev.dateIso, list);
    }
    return map;
  }, [events, selectedCategory]);

  const monthCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: ({ day: number; iso: string } | null)[] = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) {
      const mm = String(viewMonth + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      cells.push({ day: d, iso: `${viewYear}-${mm}-${dd}` });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const catOk = selectedCategory === "ทั้งหมด" || ev.category === selectedCategory;
      const dateOk = selectedDate === "all" || ev.dateIso === selectedDate;
      return catOk && dateOk;
    });
  }, [events, selectedCategory, selectedDate]);

  function shiftMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDate("all");
  }

  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] font-semibold text-[#0A0D16]">
            ปฏิทินกิจกรรมสภานักเรียน
          </h1>
          <p className="text-[15px] text-[#4B5565]">
            กำหนดการและกิจกรรมที่อนุมัติแล้วจำนวน {events.length} รายการ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-white border border-[#D8DEE9] rounded-xl p-1">
            <button
              type="button"
              onClick={() => setViewMode("month")}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
                viewMode === "month"
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "text-[#4B5565]"
              }`}
            >
              <SquaresFour size={15} aria-hidden="true" />
              <span>รายเดือน</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
                viewMode === "list"
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "text-[#4B5565]"
              }`}
            >
              <ListBullets size={15} aria-hidden="true" />
              <span>รายการ</span>
            </button>
          </div>

          <a
            href="/api/calendar/ics"
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white border border-[#D8DEE9] hover:bg-[#F5F7FA] text-[#0A0D16] text-[13px] font-semibold transition-colors"
          >
            <DownloadSimple size={16} className="text-[#0B2499]" aria-hidden="true" />
            <span>บันทึกปฏิทินทั้งหมด (.ics)</span>
          </a>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`h-9 px-4 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "bg-white border border-[#D8DEE9] text-[#273046] hover:bg-[#F5F7FA]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Month Calendar Grid (when viewMode === "month") */}
      {viewMode === "month" && (
        <section className="bg-white rounded-2xl border border-[#0A0D16]/8 p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[18px] font-semibold text-[#0A0D16] tabular-nums">
              {THAI_MONTHS_FULL[viewMonth]} {viewYear + 543}
            </h2>
            <div className="flex items-center gap-2">
              {selectedDate !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedDate("all")}
                  className="h-9 px-3 rounded-xl bg-[#F5F7FA] text-[13px] font-medium text-[#0B2499] cursor-pointer"
                >
                  แสดงทุกวัน
                </button>
              )}
              <button
                type="button"
                aria-label="เดือนก่อนหน้า"
                onClick={() => shiftMonth(-1)}
                className="w-9 h-9 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] flex items-center justify-center text-[#0A0D16] cursor-pointer"
              >
                <CaretLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="เดือนถัดไป"
                onClick={() => shiftMonth(1)}
                className="w-9 h-9 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] flex items-center justify-center text-[#0A0D16] cursor-pointer"
              >
                <CaretRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[12px] font-semibold text-[#667085]">
            {THAI_WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-12 md:h-14" />;
              }
              const dayEvents = eventsByDate.get(cell.iso) ?? [];
              const hasEvents = dayEvents.length > 0;
              const isSelected = selectedDate === cell.iso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() =>
                    setSelectedDate(isSelected ? "all" : cell.iso)
                  }
                  className={`h-12 md:h-14 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#0B2499] text-white font-semibold"
                      : hasEvents
                        ? "bg-[#E2E8FB]/70 text-[#0B2499] font-semibold hover:bg-[#E2E8FB]"
                        : "bg-[#F5F7FA]/70 text-[#273046] hover:bg-[#F5F7FA]"
                  }`}
                >
                  <span className="font-mono text-[14px] leading-none tabular-nums">
                    {cell.day}
                  </span>
                  {hasEvents && (
                    <span
                      className={`text-[10px] font-mono leading-none tabular-nums ${
                        isSelected ? "text-[#F5C400]" : "text-[#0B2499]"
                      }`}
                    >
                      {dayEvents.length} งาน
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Clean Time-Aligned Agenda List (Zero Colored Left Borders!) */}
      <div className="bg-white rounded-2xl border border-[#0A0D16]/8 overflow-hidden">
        {filteredEvents.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-[16px] font-semibold text-[#0A0D16]">
              ไม่มีกิจกรรมในเงื่อนไขที่เลือก
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedDate("all");
                setSelectedCategory("ทั้งหมด");
              }}
              className="h-10 px-5 rounded-xl bg-[#0B2499] text-white text-[14px] font-semibold cursor-pointer"
            >
              แสดงกิจกรรมทั้งหมด
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#0A0D16]/8">
            {filteredEvents.map((ev) => {
              const d = formatThaiDateBadge(ev.dateIso);
              return (
                <li
                  key={ev.id}
                  className="p-5 md:px-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#F5F7FA]/60 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4 flex-1 min-w-0">
                    {/* Time & Date Column */}
                    <div className="sm:w-44 shrink-0 space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0B2499] tabular-nums">
                        <CalendarBlank size={16} weight="regular" aria-hidden="true" />
                        <span>{d.full}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[13px] font-mono text-[#4B5565] tabular-nums">
                        <Clock size={15} weight="regular" aria-hidden="true" />
                        <span>
                          {ev.timeLabel === "ตลอดวัน"
                            ? "ตลอดวัน"
                            : `${ev.timeLabel} น.`}
                        </span>
                      </div>
                    </div>

                    {/* Event Details */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#F5F7FA] text-[12px] font-semibold text-[#273046]">
                        {ev.category}
                      </span>
                      <h3 className="text-[17px] font-semibold text-[#0A0D16]">
                        {ev.title}
                      </h3>
                      {ev.description && (
                        <p className="text-[14px] text-[#4B5565] leading-relaxed">
                          {ev.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1.5 text-[13px] text-[#667085] pt-1">
                        <MapPin size={15} weight="regular" aria-hidden="true" />
                        <span>{ev.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
                    {ev.sourcePermalink && (
                      <a
                        href={ev.sourcePermalink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center h-9 px-3.5 rounded-xl bg-white border border-[#D8DEE9] hover:bg-[#F5F7FA] text-[#273046] text-[13px] font-medium transition-colors"
                      >
                        ดูโพสต์บน IG
                      </a>
                    )}
                    <a
                      href={`/api/calendar/ics?id=${encodeURIComponent(ev.id)}`}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0B2499] text-[13px] font-semibold transition-colors"
                    >
                      <DownloadSimple size={15} aria-hidden="true" />
                      <span>เพิ่มลงปฏิทิน</span>
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
