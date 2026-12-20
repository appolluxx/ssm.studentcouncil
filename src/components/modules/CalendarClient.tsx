"use client";

import { useMemo, useState } from "react";
import { CalendarBlank, Clock, MapPin } from "@phosphor-icons/react";
import type { EventItem } from "@/types/portal";

const THAI_MONTHS = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

function formatThaiDateBadge(dateIso: string): { day: string; month: string; full: string } {
  const [yearStr, monthStr, dayStr] = dateIso.split("-");
  const monthIdx = Math.max(0, Math.min(11, Number(monthStr) - 1));
  const yearBe = Number(yearStr) + 543;
  const day = String(Number(dayStr));
  const month = THAI_MONTHS[monthIdx] || "";
  return {
    day,
    month,
    full: `${day} ${month} ${yearBe}`,
  };
}

export function CalendarClient({ events }: { events: EventItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState("ทั้งหมด");
  const [selectedDate, setSelectedDate] = useState<string>("all");

  const categories = useMemo(() => {
    return ["ทั้งหมด", ...Array.from(new Set(events.map((e) => e.category)))];
  }, [events]);

  const uniqueDates = useMemo(() => {
    return Array.from(new Set(events.map((e) => e.dateIso))).sort();
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const catOk =
        selectedCategory === "ทั้งหมด" || ev.category === selectedCategory;
      const dateOk = selectedDate === "all" || ev.dateIso === selectedDate;
      return catOk && dateOk;
    });
  }, [events, selectedCategory, selectedDate]);

  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-[28px] font-semibold text-[#0A0D16]">
          ปฏิทินกิจกรรมสภานักเรียน
        </h1>
        <p className="text-[15px] text-[#4B5565]">
          รวมกำหนดการและกิจกรรมที่ผ่านการอนุมัติแล้วจำนวน {events.length} รายการ
        </p>
      </div>

      {/* Royal-Blue Date Picker Strip */}
      <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[15px] font-semibold text-[#0A0D16]">
            เลือกวันที่กิจกรรม
          </h2>
          {selectedDate !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedDate("all")}
              className="text-[13px] font-medium text-[#0B2499] hover:underline cursor-pointer"
            >
              แสดงทุกวัน
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedDate("all")}
            className={`min-w-[84px] h-16 px-4 rounded-xl flex flex-col items-center justify-center transition-colors duration-200 cursor-pointer shrink-0 ${
              selectedDate === "all"
                ? "bg-[#0B2499] text-white font-semibold"
                : "bg-[#F5F7FA] text-[#273046] hover:bg-[#E2E8FB]/60"
            }`}
          >
            <span className="text-[13px]">ทั้งหมด</span>
            <span className="font-mono text-[12px] opacity-80 tabular-nums">
              {events.length} วัน
            </span>
          </button>

          {uniqueDates.map((iso) => {
            const d = formatThaiDateBadge(iso);
            const active = selectedDate === iso;
            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedDate(iso)}
                className={`min-w-[78px] h-16 px-4 rounded-xl flex flex-col items-center justify-center transition-colors duration-200 cursor-pointer shrink-0 ${
                  active
                    ? "bg-[#0B2499] text-white font-semibold"
                    : "bg-[#F5F7FA] text-[#273046] hover:bg-[#E2E8FB]/60"
                }`}
              >
                <span className="font-mono text-[18px] leading-none tabular-nums">
                  {d.day}
                </span>
                <span className="text-[12px] mt-1 opacity-85">{d.month}</span>
              </button>
            );
          })}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-[#0A0D16]/8">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`h-9 px-3.5 rounded-lg text-[13px] font-medium transition-colors duration-200 cursor-pointer ${
                  active
                    ? "bg-[#E2E8FB] text-[#0B2499] font-semibold"
                    : "bg-white border border-[#D8DEE9] text-[#4B5565] hover:bg-[#F5F7FA]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Time-Aligned Agenda List (Zero Colored Left Borders!) */}
      <div className="bg-white rounded-2xl border border-[#0A0D16]/8 overflow-hidden">
        {filteredEvents.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-[16px] font-semibold text-[#0A0D16]">
              ไม่มีกิจกรรมในเงื่อนไขที่เลือก
            </p>
            <p className="text-[14px] text-[#4B5565]">
              เลือกแสดงทุกวันหรือเปลี่ยนหมวดหมู่เพื่อดูตารางกิจกรรมทั้งหมด
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#0A0D16]/8">
            {filteredEvents.map((ev) => {
              const d = formatThaiDateBadge(ev.dateIso);
              return (
                <li
                  key={ev.id}
                  className="p-5 md:px-6 flex flex-col sm:flex-row sm:items-start gap-4 hover:bg-[#F5F7FA]/60 transition-colors"
                >
                  {/* Time & Date Column */}
                  <div className="sm:w-44 shrink-0 space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0B2499] tabular-nums">
                      <CalendarBlank size={16} weight="regular" aria-hidden="true" />
                      <span>{d.full}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[13px] font-mono text-[#4B5565] tabular-nums">
                      <Clock size={15} weight="regular" aria-hidden="true" />
                      <span>{ev.timeLabel} น.</span>
                    </div>
                  </div>

                  {/* Event Details */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#F5F7FA] text-[12px] font-semibold text-[#273046]">
                        {ev.category}
                      </span>
                    </div>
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
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
