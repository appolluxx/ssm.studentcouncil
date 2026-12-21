"use client";

import { useMemo, useState } from "react";
import {
  CalendarBlank,
  CaretLeft,
  CaretRight,
  Clock,
  Columns,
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
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const todayFormatted = formatThaiDateBadge(todayIso);
  const fallbackIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const latestEventIso =
    events.length > 0 ? events[events.length - 1].dateIso : fallbackIso;
  const [initYear, initMonth] = latestEventIso.split("-").map(Number);

  const [viewMode, setViewMode] = useState<"month" | "week" | "list">("month");
  const [viewYear, setViewYear] = useState(initYear || now.getFullYear());
  const [viewMonth, setViewMonth] = useState((initMonth || now.getMonth() + 1) - 1); // 0-indexed
  const [weekAnchorIso, setWeekAnchorIso] = useState(latestEventIso || todayIso);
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

  const weekDays = useMemo(() => {
    const [ty, tm, td] = todayIso.split("-").map(Number);
    const [y, m, d] = weekAnchorIso.split("-").map(Number);
    const anchor = new Date(y || ty, (m || tm) - 1, d || td);
    const dow = anchor.getDay();
    const start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - dow);
    return Array.from({ length: 7 }, (_, i) => {
      const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const iso = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, "0")}-${String(cur.getDate()).padStart(2, "0")}`;
      return {
        iso,
        day: cur.getDate(),
        weekdayLabel: THAI_WEEKDAYS[i] || "",
        monthShort: THAI_MONTHS_SHORT[cur.getMonth()] || "",
      };
    });
  }, [weekAnchorIso, todayIso]);

  function shiftWeek(deltaDays: number) {
    const [ty, tm, td] = todayIso.split("-").map(Number);
    const [y, m, d] = weekAnchorIso.split("-").map(Number);
    const next = new Date(y || ty, (m || tm) - 1, (d || td) + deltaDays);
    setWeekAnchorIso(
      `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`
    );
    setSelectedDate("all");
  }

  function shiftMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDate("all");
  }

  return (
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 py-5 md:py-8 space-y-5">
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
          <div className="inline-flex bg-white border border-[#D8DEE9] rounded-full p-1">
            <button
              type="button"
              onClick={() => setViewMode("month")}
              className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[13px] font-medium cursor-pointer transition-colors ${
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
              onClick={() => setViewMode("week")}
              className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[13px] font-medium cursor-pointer transition-colors ${
                viewMode === "week"
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "text-[#4B5565]"
              }`}
            >
              <Columns size={15} aria-hidden="true" />
              <span>รายสัปดาห์</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[13px] font-medium cursor-pointer transition-colors ${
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
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-white border border-[#D8DEE9] hover:bg-[#F5F7FA] text-[#0A0D16] text-[13px] font-semibold transition-colors"
          >
            <DownloadSimple size={16} className="text-[#0B2499]" aria-hidden="true" />
            <span>บันทึกปฏิทินทั้งหมด (.ics)</span>
          </a>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`h-9 px-4 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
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
        <section className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-5 md:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-[18px] font-semibold text-[#0A0D16] tabular-nums">
                {THAI_MONTHS_FULL[viewMonth]} {viewYear + 543}
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF5CC] text-[#7A5000] text-[12px] font-semibold tabular-nums">
                วันนี้ {todayFormatted.full}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setViewYear(now.getFullYear());
                  setViewMonth(now.getMonth());
                  setSelectedDate("all");
                }}
                className="h-9 px-3.5 rounded-full bg-[#F3F5F9] hover:bg-[#E2E8FB] text-[13px] font-medium text-[#0B2499] cursor-pointer"
              >
                ไปที่วันนี้
              </button>
              {selectedDate !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedDate("all")}
                  className="h-9 px-3.5 rounded-full bg-[#F3F5F9] text-[13px] font-medium text-[#0B2499] cursor-pointer"
                >
                  แสดงทุกวัน
                </button>
              )}
              <button
                type="button"
                aria-label="เดือนก่อนหน้า"
                onClick={() => shiftMonth(-1)}
                className="w-9 h-9 rounded-full bg-[#F3F5F9] hover:bg-[#E2E8FB] flex items-center justify-center text-[#0A0D16] cursor-pointer"
              >
                <CaretLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="เดือนถัดไป"
                onClick={() => shiftMonth(1)}
                className="w-9 h-9 rounded-full bg-[#F3F5F9] hover:bg-[#E2E8FB] flex items-center justify-center text-[#0A0D16] cursor-pointer"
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
                return <div key={`empty-${idx}`} className="min-h-[68px] md:min-h-[96px]" />;
              }
              const dayEvents = eventsByDate.get(cell.iso) ?? [];
              const hasEvents = dayEvents.length > 0;
              const isSelected = selectedDate === cell.iso;
              const isToday = cell.iso === todayIso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() =>
                    setSelectedDate(isSelected ? "all" : cell.iso)
                  }
                  className={`min-h-[68px] md:min-h-[96px] p-1.5 md:p-2 rounded-xl flex flex-col items-start justify-start gap-1 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#0B2499] text-white"
                      : isToday
                        ? "bg-[#FEF5CC]/80 border-2 border-[#D4A900] text-[#0A0D16] hover:bg-[#FEF5CC]"
                        : hasEvents
                          ? "bg-[#E2E8FB]/55 border border-[#0B2499]/20 text-[#0A0D16] hover:bg-[#E2E8FB]"
                          : "bg-[#F5F7FA]/70 border border-transparent text-[#273046] hover:bg-[#F5F7FA]"
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-1">
                    <span
                      className={`font-mono text-[13px] md:text-[14px] font-semibold leading-none tabular-nums ${
                        isSelected
                          ? "text-white"
                          : isToday
                            ? "text-[#7A5000]"
                            : hasEvents
                              ? "text-[#0B2499]"
                              : "text-[#273046]"
                      }`}
                    >
                      {cell.day}
                    </span>
                    {isToday && (
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded leading-none ${
                          isSelected
                            ? "bg-[#F5C400] text-[#0A0D16]"
                            : "bg-[#F5C400] text-[#0A0D16]"
                        }`}
                      >
                        วันนี้
                      </span>
                    )}
                  </div>

                  {hasEvents && (
                    <div className="w-full space-y-0.5 mt-0.5">
                      <span
                        className={`sm:hidden inline-block text-[10px] font-mono tabular-nums ${
                          isSelected ? "text-[#F5C400]" : "text-[#0B2499]"
                        }`}
                      >
                        {dayEvents.length} งาน
                      </span>
                      <div className="hidden sm:block space-y-0.5">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <p
                            key={ev.id}
                            title={ev.title}
                            className={`text-[11px] leading-tight line-clamp-2 rounded px-1 py-0.5 font-medium ${
                              isSelected
                                ? "bg-white/15 text-white"
                                : "bg-white/90 text-[#0B2499]"
                            }`}
                          >
                            {ev.title}
                          </p>
                        ))}
                        {dayEvents.length > 2 && (
                          <p
                            className={`text-[10px] font-mono px-1 ${
                              isSelected ? "text-[#F5C400]" : "text-[#4B5565]"
                            }`}
                          >
                            +{dayEvents.length - 2} รายการ
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Week Calendar Columns (Education Hub Style when viewMode === "week") */}
      {viewMode === "week" && (
        <section className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-5 md:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-[18px] font-semibold text-[#0A0D16] tabular-nums">
                {weekDays[0]?.day} {weekDays[0]?.monthShort} – {weekDays[6]?.day} {weekDays[6]?.monthShort}
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF5CC] text-[#7A5000] text-[12px] font-semibold tabular-nums">
                วันนี้ {todayFormatted.full}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setWeekAnchorIso(todayIso);
                  setSelectedDate("all");
                }}
                className="h-9 px-3.5 rounded-full bg-[#F3F5F9] hover:bg-[#E2E8FB] text-[13px] font-medium text-[#0B2499] cursor-pointer"
              >
                สัปดาห์นี้
              </button>
              <button
                type="button"
                aria-label="สัปดาห์ก่อนหน้า"
                onClick={() => shiftWeek(-7)}
                className="w-9 h-9 rounded-full bg-[#F3F5F9] hover:bg-[#E2E8FB] flex items-center justify-center text-[#0A0D16] cursor-pointer"
              >
                <CaretLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="สัปดาห์ถัดไป"
                onClick={() => shiftWeek(7)}
                className="w-9 h-9 rounded-full bg-[#F3F5F9] hover:bg-[#E2E8FB] flex items-center justify-center text-[#0A0D16] cursor-pointer"
              >
                <CaretRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-7 gap-2.5">
            {weekDays.map((wd) => {
              const dayEvents = eventsByDate.get(wd.iso) ?? [];
              const isToday = wd.iso === todayIso;
              const isSelected = selectedDate === wd.iso;
              return (
                <div
                  key={wd.iso}
                  onClick={() => setSelectedDate(isSelected ? "all" : wd.iso)}
                  className={`rounded-2xl p-3 min-h-[148px] flex flex-col gap-2 cursor-pointer transition-colors border ${
                    isSelected
                      ? "bg-[#0B2499] text-white border-[#0B2499]"
                      : isToday
                        ? "bg-[#FEF9E7] border-[#D4A900]"
                        : "bg-[#F8F9FC] border-[#0A0D16]/6 hover:bg-[#F1F4FA]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[12px] font-semibold ${
                        isSelected ? "text-white/80" : "text-[#667085]"
                      }`}
                    >
                      {wd.weekdayLabel}
                    </span>
                    <span
                      className={`font-mono text-[14px] font-semibold tabular-nums ${
                        isSelected
                          ? "text-white"
                          : isToday
                            ? "text-[#7A5000]"
                            : "text-[#0A0D16]"
                      }`}
                    >
                      {wd.day}
                    </span>
                  </div>

                  {dayEvents.length === 0 ? (
                    <p
                      className={`text-[11px] mt-auto ${
                        isSelected ? "text-white/60" : "text-[#98A2B3]"
                      }`}
                    >
                      ไม่มีกำหนดการ
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {dayEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className={`rounded-xl p-2 text-[11px] leading-snug space-y-0.5 ${
                            isSelected
                              ? "bg-white/15 text-white"
                              : ev.category.includes("สอบ")
                                ? "bg-[#FEF2F4] text-[#9F1239]"
                                : ev.category.includes("หยุด")
                                  ? "bg-[#FEF5CC] text-[#7A5000]"
                                  : "bg-[#E2E8FB] text-[#0B2499]"
                          }`}
                        >
                          <p className="font-mono text-[10px] opacity-80 tabular-nums">
                            {ev.timeLabel}
                          </p>
                          <p className="font-semibold line-clamp-2">{ev.title}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Clean Time-Aligned Agenda List (Zero Colored Left Borders!) */}
      <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 overflow-hidden">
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
              className="h-10 px-5 rounded-full bg-[#0B2499] text-white text-[14px] font-semibold cursor-pointer"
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
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F3F5F9] text-[12px] font-semibold text-[#273046]">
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
                        className="inline-flex items-center h-9 px-3.5 rounded-full bg-white border border-[#D8DEE9] hover:bg-[#F5F7FA] text-[#273046] text-[13px] font-medium transition-colors"
                      >
                        ดูโพสต์บน IG
                      </a>
                    )}
                    <a
                      href={`/api/calendar/ics?id=${encodeURIComponent(ev.id)}`}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#F3F5F9] hover:bg-[#E2E8FB] text-[#0B2499] text-[13px] font-semibold transition-colors"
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
