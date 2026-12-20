"use client";

import { useMemo, useState } from "react";
import { Buildings, MagnifyingGlass, MapPin } from "@phosphor-icons/react";
import type { CampusBuilding } from "@/types/portal";

export function MapClient({ buildings }: { buildings: CampusBuilding[] }) {
  const [query, setQuery] = useState("");
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>("all");

  const filteredBuildings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return buildings
      .filter((b) => selectedBuildingId === "all" || b.id === selectedBuildingId)
      .map((b) => {
        if (!q) return b;
        const buildingMatch =
          b.name.toLowerCase().includes(q) ||
          b.code.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q);
        const matchingRooms = b.rooms.filter(
          (r) =>
            r.roomName.toLowerCase().includes(q) ||
            r.roomCode.toLowerCase().includes(q) ||
            r.roomType.toLowerCase().includes(q) ||
            r.keywords.some((k) => k.toLowerCase().includes(q))
        );
        if (buildingMatch) return b;
        if (matchingRooms.length > 0) return { ...b, rooms: matchingRooms };
        return null;
      })
      .filter((b): b is CampusBuilding => b !== null);
  }, [buildings, query, selectedBuildingId]);

  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-[28px] font-semibold text-[#0A0D16]">
          แผนที่อาคารและค้นหาห้องเรียน
        </h1>
        <p className="text-[15px] text-[#4B5565]">
          พิมพ์ชื่อห้อง เลขห้อง หรือบริการที่ต้องการ เช่น ยืมร่ม RED Day ทะเบียน หรือ โดม
        </p>
      </div>

      {/* Search & Building Filter */}
      <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-5 space-y-4">
        <div className="relative max-w-lg">
          <MagnifyingGlass
            size={18}
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#667085]"
          />
          <label htmlFor="campus-map-search" className="sr-only">
            ค้นหาอาคารหรือห้อง
          </label>
          <input
            id="campus-map-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาเช่น ห้องสภา ปพ.1 ยืมร่ม หรือ เลขห้อง 121"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16] placeholder:text-[#667085]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedBuildingId("all")}
            className={`h-9 px-4 rounded-xl text-[13px] font-medium cursor-pointer transition-colors ${
              selectedBuildingId === "all"
                ? "bg-[#0B2499] text-white font-semibold"
                : "bg-[#F5F7FA] text-[#273046] hover:bg-[#E2E8FB]"
            }`}
          >
            ทุกอาคาร ({buildings.length})
          </button>
          {buildings.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedBuildingId(b.id)}
              className={`h-9 px-4 rounded-xl text-[13px] font-medium cursor-pointer transition-colors ${
                selectedBuildingId === b.id
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "bg-[#F5F7FA] text-[#273046] hover:bg-[#E2E8FB]"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filteredBuildings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-10 text-center space-y-2">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ไม่พบอาคารหรือห้องที่ตรงกับคำค้นหา
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedBuildingId("all");
            }}
            className="h-10 px-5 rounded-xl bg-[#0B2499] text-white text-[14px] font-semibold cursor-pointer"
          >
            แสดงอาคารทั้งหมด
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredBuildings.map((b) => (
            <section
              key={b.id}
              className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#E2E8FB] text-[#0B2499] flex items-center justify-center shrink-0">
                  <Buildings size={20} weight="regular" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12px] font-semibold text-[#0B2499] bg-[#F5F7FA] px-2 py-0.5 rounded-md">
                      {b.code}
                    </span>
                    <h2 className="text-[19px] font-semibold text-[#0A0D16]">
                      {b.name}
                    </h2>
                  </div>
                  <p className="text-[14px] text-[#4B5565] leading-relaxed">
                    {b.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#0A0D16]/8">
                {b.rooms.map((room) => (
                  <div
                    key={room.id}
                    className="p-4 rounded-xl bg-[#F5F7FA] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[13px] font-semibold text-[#0B2499] tabular-nums">
                        <MapPin size={15} aria-hidden="true" />
                        <span>ห้อง {room.roomCode}</span>
                      </span>
                      <span className="text-[12px] text-[#4B5565]">
                        {room.floor}
                      </span>
                    </div>
                    <p className="text-[15px] font-semibold text-[#0A0D16]">
                      {room.roomName}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {room.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="text-[12px] px-2 py-0.5 rounded-md bg-white border border-[#0A0D16]/8 text-[#4B5565]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
