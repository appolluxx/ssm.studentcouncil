"use client";

import { useMemo, useState } from "react";
import { Flag, InstagramLogo, MagnifyingGlass } from "@phosphor-icons/react";

interface HouseProfile {
  id: string;
  name: string;
  englishName: string;
  colorName: string;
  hex: string;
  softBg: string;
  motto: string;
  instagram: string;
  presidentName: string;
  presidentPhoto: string;
  advisorName: string;
  advisorRole: string;
  classroomsByGrade: Record<string, string[]>;
}

const HOUSES_2569: HouseProfile[] = [
  {
    id: "surasee",
    name: "คณะสุรสีห์",
    englishName: "SURASRI",
    colorName: "สีม่วง",
    hex: "#6D28D9",
    softBg: "#F3EEFD",
    motto: "ผู้กล้าหาญ ดุจพญาราชสีห์",
    instagram: "Kana_surasee",
    presidentName: "นางสาวภัทรนันท์ สุขนุ่ม",
    presidentPhoto: "/images/members/m-vp1.webp",
    advisorName: "นายอนพันธ์ เขียวฤกษ์",
    advisorRole: "หัวหน้าคณะสุรสีห์",
    classroomsByGrade: {
      "ม.1": ["ม.1/8", "ม.1/13"],
      "ม.2": ["ม.2/1", "ม.2/6", "ม.2/11"],
      "ม.3": ["ม.3/2", "ม.3/7", "ม.3/12"],
      "ม.4": ["ม.4/1", "ม.4/5", "ม.4/9"],
      "ม.5": ["ม.5/2", "ม.5/7"],
      "ม.6": ["ม.6/3", "ม.6/8", "ม.6/13"],
    },
  },
  {
    id: "rapeepat",
    name: "คณะรพีพัฒน์",
    englishName: "KANA RAPEEPAT",
    colorName: "สีชมพู",
    hex: "#DB2777",
    softBg: "#FDF0F6",
    motto: "ผู้มีความงาม ดุจพระอาทิตย์",
    instagram: "rapeepat_ssm",
    presidentName: "นางสาวกรรวี ศรีสวัสดิ์",
    presidentPhoto: "/images/members/m-vp2.webp",
    advisorName: "นายนภวัต โฉมเกิด",
    advisorRole: "หัวหน้าคณะรพีพัฒน์",
    classroomsByGrade: {
      "ม.1": ["ม.1/4", "ม.1/9", "ม.1/14"],
      "ม.2": ["ม.2/2", "ม.2/7", "ม.2/12"],
      "ม.3": ["ม.3/3", "ม.3/8", "ม.3/13"],
      "ม.4": ["ม.4/6", "ม.4/10", "ม.4/14"],
      "ม.5": ["ม.5/3", "ม.5/8", "ม.5/12"],
      "ม.6": ["ม.6/4", "ม.6/9"],
    },
  },
  {
    id: "sakthamrong",
    name: "คณะศักดิ์ธำรง",
    englishName: "SAKTHAMRONG",
    colorName: "สีเขียว",
    hex: "#15803D",
    softBg: "#ECFDF3",
    motto: "ผู้ธำรงรักษาไว้ ซึ่งอำนาจ",
    instagram: "Kana_sakthamrong",
    presidentName: "นางสาวแพงพาขวัญ สิงหาสิน",
    presidentPhoto: "/images/members/m-vp3.webp",
    advisorName: "นางสุปราณี ศรีมุล",
    advisorRole: "หัวหน้าคณะศักดิ์ธำรง",
    classroomsByGrade: {
      "ม.1": ["ม.1/1", "ม.1/5", "ม.1/10"],
      "ม.2": ["ม.2/3", "ม.2/8", "ม.2/13"],
      "ม.3": ["ม.3/4", "ม.3/9"],
      "ม.4": ["ม.4/2", "ม.4/7", "ม.4/11"],
      "ม.5": ["ม.5/4", "ม.5/9", "ม.5/13"],
      "ม.6": ["ม.6/5", "ม.6/10"],
    },
  },
  {
    id: "monpakdee",
    name: "คณะมนภักดี",
    englishName: "MON PAKDEE",
    colorName: "สีแสด",
    hex: "#EA580C",
    softBg: "#FFF3EC",
    motto: "ผู้ซึ่งมีหัวใจ ซื่อสัตย์ อดทน",
    instagram: "Monpakdee_69",
    presidentName: "นางสาวกันตนา เนตรไธสง",
    presidentPhoto: "/images/members/m-vp4.webp",
    advisorName: "นางธรรศธฤต ตนสกุลเดช",
    advisorRole: "หัวหน้าคณะมนภักดี",
    classroomsByGrade: {
      "ม.1": ["ม.1/3", "ม.1/6", "ม.1/11"],
      "ม.2": ["ม.2/4", "ม.2/9"],
      "ม.3": ["ม.3/5", "ม.3/10"],
      "ม.4": ["ม.4/3", "ม.4/8", "ม.4/12"],
      "ม.5": ["ม.5/5", "ม.5/10"],
      "ม.6": ["ม.6/1", "ม.6/6", "ม.6/11"],
    },
  },
  {
    id: "treejongrak",
    name: "คณะตรีจงรักษ์",
    englishName: "TREEJONGRAK",
    colorName: "สีฟ้า",
    hex: "#0284C7",
    softBg: "#EEF8FD",
    motto: "ผู้จงรักภักดีในสถาบันหลักของชาติ",
    instagram: "Treejongrak.official",
    presidentName: "นางสาวธนัญญา ปานเงิน",
    presidentPhoto: "/images/members/m-vp5.webp",
    advisorName: "นายพงษ์ศักดิ์ ผิวรักษา",
    advisorRole: "หัวหน้าคณะตรีจงรักษ์",
    classroomsByGrade: {
      "ม.1": ["ม.1/2", "ม.1/7", "ม.1/12"],
      "ม.2": ["ม.2/5", "ม.2/10"],
      "ม.3": ["ม.3/1", "ม.3/6", "ม.3/11"],
      "ม.4": ["ม.4/4", "ม.4/13"],
      "ม.5": ["ม.5/1", "ม.5/6", "ม.5/11"],
      "ม.6": ["ม.6/2", "ม.6/7", "ม.6/12"],
    },
  },
];

function normalizeRoomQuery(input: string): string {
  return input
    .trim()
    .replace(/^ม\.?\s*/i, "")
    .replace(/\s+/g, "");
}

export function HousesClient() {
  const [roomQuery, setRoomQuery] = useState("");
  const [selectedHouseId, setSelectedHouseId] = useState<string>("all");

  const matchedHouseByRoom = useMemo(() => {
    const q = normalizeRoomQuery(roomQuery);
    if (!q || !q.includes("/")) return null;
    for (const house of HOUSES_2569) {
      for (const rooms of Object.values(house.classroomsByGrade)) {
        for (const room of rooms) {
          if (normalizeRoomQuery(room) === q) {
            return { house, room };
          }
        }
      }
    }
    return null;
  }, [roomQuery]);

  const visibleHouses = useMemo(() => {
    const q = roomQuery.trim().toLowerCase();
    const normQ = normalizeRoomQuery(roomQuery);
    return HOUSES_2569.filter((house) => {
      if (selectedHouseId !== "all" && house.id !== selectedHouseId) return false;
      if (!q) return true;
      if (
        house.name.toLowerCase().includes(q) ||
        house.colorName.toLowerCase().includes(q) ||
        house.presidentName.toLowerCase().includes(q) ||
        house.advisorName.toLowerCase().includes(q)
      ) {
        return true;
      }
      return Object.values(house.classroomsByGrade)
        .flat()
        .some((room) => normalizeRoomQuery(room).includes(normQ));
    });
  }, [roomQuery, selectedHouseId]);

  return (
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 py-5 md:py-8 space-y-5 md:space-y-6">
      {/* Education Hub White Header Shell + Instant Classroom Finder */}
      <section
        aria-label="คณะสีโรงเรียนสุรศักดิ์มนตรีและค้นหาห้องเรียน"
        className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-4 sm:space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-[#0B2499] text-white text-[12px] font-semibold">
              <Flag size={14} weight="fill" className="text-[#F5C400]" aria-hidden="true" />
              <span>คณะนักเรียน 5 คณะสี ปีการศึกษา 2569</span>
            </span>
            <h1 className="text-[24px] md:text-[30px] font-semibold text-[#0A0D16] leading-tight">
              คณะสีโรงเรียนสุรศักดิ์มนตรี
            </h1>
            <p className="text-[14px] md:text-[15px] text-[#4B5565] max-w-2xl leading-relaxed">
              เช็กสังกัดคณะสีจากห้องเรียน (ม.1–ม.6) ประธานคณะ ครูที่ปรึกษา และช่องทางติดตาม Instagram ของทั้ง 5 คณะ
            </p>
          </div>

          <div
            aria-hidden="true"
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#F8F9FC] border border-[#0A0D16]/6 shrink-0"
          >
            {HOUSES_2569.map((h) => (
              <span
                key={h.id}
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: h.hex }}
              />
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[#0A0D16]/6 space-y-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1 lg:max-w-md">
              <MagnifyingGlass
                size={18}
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#667085]"
              />
              <label htmlFor="house-room-search" className="sr-only">
                ค้นหาห้องเรียนหรือชื่อคณะสี
              </label>
              <input
                id="house-room-search"
                type="search"
                value={roomQuery}
                onChange={(e) => setRoomQuery(e.target.value)}
                placeholder="พิมพ์ห้องเรียนเพื่อเช็กคณะสี เช่น ม.4/5 หรือ 1/12"
                className="w-full h-11 pl-11 pr-4 rounded-full bg-[#F8F9FC] focus:bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16] placeholder:text-[#667085] transition-colors"
              />
            </div>

            <div
              role="tablist"
              aria-label="เลือกดูตามคณะสี"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedHouseId === "all"}
                onClick={() => setSelectedHouseId("all")}
                className={`h-9 sm:h-10 px-4 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  selectedHouseId === "all"
                    ? "bg-[#0B2499] text-white font-semibold"
                    : "bg-[#F8F9FC] border border-[#0A0D16]/8 text-[#273046] hover:bg-[#E2E8FB]"
                }`}
              >
                ทั้ง 5 คณะ
              </button>
              {HOUSES_2569.map((h) => {
                const selected = selectedHouseId === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setSelectedHouseId(h.id)}
                    className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-4 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors border"
                    style={{
                      backgroundColor: selected ? h.hex : "#FFFFFF",
                      color: selected ? "#FFFFFF" : h.hex,
                      borderColor: selected ? h.hex : `${h.hex}40`,
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: selected ? "#FFFFFF" : h.hex }}
                      aria-hidden="true"
                    />
                    <span>
                      {h.name} ({h.colorName})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {matchedHouseByRoom && (
            <div
              className="rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 border"
              style={{
                backgroundColor: matchedHouseByRoom.house.softBg,
                borderColor: `${matchedHouseByRoom.house.hex}40`,
              }}
            >
              <div className="space-y-1">
                <p className="text-[13px] font-semibold text-[#4B5565] tabular-nums">
                  ผลการค้นหาห้องเรียน {matchedHouseByRoom.room}
                </p>
                <p
                  className="text-[19px] sm:text-[20px] font-semibold"
                  style={{ color: matchedHouseByRoom.house.hex }}
                >
                  สังกัด{matchedHouseByRoom.house.name} ({matchedHouseByRoom.house.colorName})
                </p>
                <p className="text-[14px] text-[#273046]">
                  คำขวัญคณะ: {matchedHouseByRoom.house.motto}
                </p>
              </div>
              <a
                href={`https://www.instagram.com/${matchedHouseByRoom.house.instagram}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full text-white text-[13px] font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: matchedHouseByRoom.house.hex }}
              >
                <InstagramLogo size={17} aria-hidden="true" />
                <span>@{matchedHouseByRoom.house.instagram}</span>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* 5 House Detailed Cards */}
      {visibleHouses.length === 0 ? (
        <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-8 sm:p-10 text-center space-y-3">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ไม่พบคณะสีหรือห้องเรียนที่ตรงกับคำค้นหา
          </p>
          <button
            type="button"
            onClick={() => {
              setRoomQuery("");
              setSelectedHouseId("all");
            }}
            className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors cursor-pointer"
          >
            แสดงทั้ง 5 คณะสี
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleHouses.map((house) => {
            const totalRooms = Object.values(house.classroomsByGrade).reduce(
              (sum, list) => sum + list.length,
              0
            );
            const normQ = normalizeRoomQuery(roomQuery);
            return (
              <section
                key={house.id}
                className="bg-white rounded-[24px] border overflow-hidden"
                style={{ borderColor: `${house.hex}35` }}
              >
                <div
                  className="px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3"
                  style={{ backgroundColor: house.softBg }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: house.hex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <h2
                        className="text-[19px] sm:text-[20px] font-semibold leading-tight"
                        style={{ color: house.hex }}
                      >
                        {house.name} ({house.colorName})
                      </h2>
                      <p className="text-[13px] text-[#273046]">
                        {house.motto}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12px] font-semibold px-3 py-1 rounded-full bg-white text-[#273046] border border-[#0A0D16]/8 tabular-nums">
                      {totalRooms} ห้องเรียน
                    </span>
                    <a
                      href={`https://www.instagram.com/${house.instagram}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-white text-[13px] font-semibold transition-opacity hover:opacity-90"
                      style={{ backgroundColor: house.hex }}
                    >
                      <InstagramLogo size={16} aria-hidden="true" />
                      <span>@{house.instagram}</span>
                    </a>
                  </div>
                </div>

                <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
                  {/* Leadership */}
                  <div className="lg:col-span-4 space-y-3">
                    <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6">
                      <img
                        src={house.presidentPhoto}
                        alt={house.presidentName}
                        loading="lazy"
                        className="w-14 h-[72px] rounded-xl object-cover object-top bg-[#EBEEF5] shrink-0"
                      />
                      <div className="min-w-0">
                        <p
                          className="text-[12px] font-semibold"
                          style={{ color: house.hex }}
                        >
                          ประธาน{house.name}
                        </p>
                        <p className="text-[14px] font-semibold text-[#0A0D16] leading-snug">
                          {house.presidentName}
                        </p>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 space-y-0.5">
                      <p className="text-[12px] font-semibold text-[#667085]">
                        ครูที่ปรึกษาคณะสี ({house.advisorRole})
                      </p>
                      <p className="text-[14px] font-semibold text-[#0A0D16]">
                        {house.advisorName}
                      </p>
                    </div>
                  </div>

                  {/* 2569 Classroom Matrix */}
                  <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {Object.entries(house.classroomsByGrade).map(([grade, rooms]) => (
                      <div
                        key={grade}
                        className="p-3.5 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 space-y-2"
                      >
                        <p
                          className="text-[13px] font-semibold"
                          style={{ color: house.hex }}
                        >
                          ระดับชั้น {grade}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {rooms.map((room) => {
                            const isHit =
                              normQ.length > 0 &&
                              normalizeRoomQuery(room) === normQ;
                            return (
                              <span
                                key={room}
                                className="font-mono text-[12px] font-semibold px-2.5 py-0.5 rounded-full tabular-nums border"
                                style={{
                                  backgroundColor: isHit ? house.hex : "#FFFFFF",
                                  color: isHit ? "#FFFFFF" : "#0A0D16",
                                  borderColor: isHit ? house.hex : "rgba(10,13,22,0.1)",
                                }}
                              >
                                {room}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
