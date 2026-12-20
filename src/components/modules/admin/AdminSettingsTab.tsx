"use client";

import { useState } from "react";
import { MapPin, SlidersHorizontal, Trash } from "@phosphor-icons/react";
import type { AdminRole, CampusBuilding, SiteSettings } from "@/types/portal";

export function AdminSettingsTab({
  settings,
  buildings,
  role,
  actorName,
  onSaved,
  onError,
}: {
  settings: SiteSettings;
  buildings: CampusBuilding[];
  role: AdminRole;
  actorName: string;
  onSaved: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [heroPillText, setHeroPillText] = useState(settings.heroPillText);
  const [heroTitle, setHeroTitle] = useState(settings.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(settings.heroSubtitle);
  const [heroPrimaryCtaLabel, setHeroPrimaryCtaLabel] = useState(
    settings.heroPrimaryCtaLabel
  );
  const [urgentEnabled, setUrgentEnabled] = useState(settings.urgentBannerEnabled);
  const [urgentText, setUrgentText] = useState(settings.urgentBannerText);
  const [urgentHref, setUrgentHref] = useState(settings.urgentBannerHref || "/news");
  const [timelineTitle, setTimelineTitle] = useState(settings.timelineTitle);
  const [savingSettings, setSavingSettings] = useState(false);

  // Add Campus Room fields
  const [buildingId, setBuildingId] = useState(buildings[0]?.id || "");
  const [floor, setFloor] = useState("ชั้น 1");
  const [roomCode, setRoomCode] = useState("");
  const [roomName, setRoomName] = useState("");
  const [keywords, setKeywords] = useState("");
  const [savingRoom, setSavingRoom] = useState(false);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroPillText,
          heroTitle,
          heroSubtitle,
          heroPrimaryCtaLabel,
          urgentBannerEnabled: urgentEnabled,
          urgentBannerText: urgentText,
          urgentBannerHref: urgentHref,
          timelineTitle,
          actorName,
          actorRole: role,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.message || "บันทึกการตั้งค่าไม่สำเร็จ");
        return;
      }
      await onSaved(json.message);
    } catch {
      onError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleAddRoom(e: React.FormEvent) {
    e.preventDefault();
    setSavingRoom(true);
    try {
      const res = await fetch("/api/admin/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: "campus_room",
          buildingId,
          floor,
          roomCode,
          roomName,
          roomType: "ห้องบริการ",
          keywords: keywords
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean),
          actorName,
          actorRole: role,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.message || "เพิ่มห้องไม่สำเร็จ");
        return;
      }
      setRoomCode("");
      setRoomName("");
      setKeywords("");
      await onSaved(json.message);
    } catch {
      onError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSavingRoom(false);
    }
  }

  async function handleDeleteRoom(roomId: string, label: string) {
    const params = new URLSearchParams({
      entityType: "campus_room",
      actorRole: role,
      actorName,
    });
    const res = await fetch(`/api/admin/items/${roomId}?${params.toString()}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      onError(json.message || "ไม่สามารถลบห้องได้");
      return;
    }
    await onSaved(`ลบห้อง ${label} ออกจากแผนที่แล้ว`);
  }

  return (
    <div className="space-y-6">
      {/* Hero & Urgent Banner Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal size={18} className="text-[#0B2499]" aria-hidden="true" />
          <h2 className="text-[18px] font-semibold text-[#0A0D16]">
            ตั้งค่าหน้าแรก แบนเนอร์ Hero และป้ายประกาศด่วน
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="set-hero-pill" className="block text-[13px] font-semibold text-[#0A0D16]">
              ป้ายแคปซูลรุ่นและปีการศึกษา
            </label>
            <input
              id="set-hero-pill"
              type="text"
              value={heroPillText}
              onChange={(e) => setHeroPillText(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="set-hero-title" className="block text-[13px] font-semibold text-[#0A0D16]">
              พาดหัวหลักในกรอบ Hero
            </label>
            <input
              id="set-hero-title"
              type="text"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="set-hero-sub" className="block text-[13px] font-semibold text-[#0A0D16]">
            คำบรรยายใต้พาดหัวหลัก
          </label>
          <input
            id="set-hero-sub"
            type="text"
            value={heroSubtitle}
            onChange={(e) => setHeroSubtitle(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="set-cta-label" className="block text-[13px] font-semibold text-[#0A0D16]">
              ข้อความปุ่มหลักสีทองบน Hero
            </label>
            <input
              id="set-cta-label"
              type="text"
              value={heroPrimaryCtaLabel}
              onChange={(e) => setHeroPrimaryCtaLabel(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="set-tl-title" className="block text-[13px] font-semibold text-[#0A0D16]">
              หัวข้อแถบไทม์ไลน์ 3 ขั้นตอน
            </label>
            <input
              id="set-tl-title"
              type="text"
              value={timelineTitle}
              onChange={(e) => setTimelineTitle(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
        </div>

        {/* Urgent Banner Toggle */}
        <div className="p-4 rounded-2xl bg-[#F5F7FA] space-y-3">
          <label className="flex items-center gap-2.5 text-[14px] font-semibold text-[#0A0D16] cursor-pointer">
            <input
              type="checkbox"
              checked={urgentEnabled}
              onChange={(e) => setUrgentEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#0B2499]"
            />
            <span>เปิดแสดงป้ายประกาศด่วนบนสุดของหน้าแรก</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              aria-label="ข้อความประกาศด่วน"
              value={urgentText}
              onChange={(e) => setUrgentText(e.target.value)}
              placeholder="เช่น ประกาศเลื่อนเวลาซ้อมกีฬาสีเป็น 16:00 น."
              className="sm:col-span-2 h-10 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
            <input
              type="text"
              aria-label="ลิงก์ประกาศด่วน"
              value={urgentHref}
              onChange={(e) => setUrgentHref(e.target.value)}
              placeholder="/news หรือ /calendar"
              className="h-10 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingSettings}
          className="h-11 px-6 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-50 text-white text-[14px] font-semibold cursor-pointer"
        >
          {savingSettings ? "กำลังบันทึก..." : "บันทึกการตั้งค่าหน้าแรก"}
        </button>
      </form>

      {/* Campus Map Room Management */}
      <section className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <MapPin size={18} className="text-[#0B2499]" aria-hidden="true" />
          <h2 className="text-[18px] font-semibold text-[#0A0D16]">
            จัดการห้องและจุดบริการในแผนที่อาคาร
          </h2>
        </div>

        <form onSubmit={handleAddRoom} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            aria-label="เลือกอาคาร"
            value={buildingId}
            onChange={(e) => setBuildingId(e.target.value)}
            className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
          >
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
            placeholder="เลขห้อง เช่น 132"
            className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
          />
          <input
            type="text"
            required
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            placeholder="ชื่อห้อง เช่น ห้องพยาบาล"
            className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
          />
          <input
            type="text"
            value={floor}
            onChange={(e) => setFloor(e.target.value)}
            placeholder="ชั้น เช่น ชั้น 1"
            className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
          />
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="คำค้นคั่นจุลภาค เช่น ยา, ปฐมพยาบาล"
            className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
          />
          <button
            type="submit"
            disabled={savingRoom}
            className="sm:col-span-2 lg:col-span-5 justify-self-start h-10 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] text-white text-[13px] font-semibold cursor-pointer"
          >
            เพิ่มห้องลงแผนที่โรงเรียน
          </button>
        </form>

        <div className="divide-y divide-[#0A0D16]/8 border-t border-[#0A0D16]/8 pt-2">
          {buildings.flatMap((b) =>
            b.rooms.map((r) => (
              <div
                key={r.id}
                className="py-2.5 flex items-center justify-between gap-3 text-[14px]"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[12px] font-semibold text-[#0B2499] mr-2">
                    {b.code}/{r.roomCode}
                  </span>
                  <span className="font-medium text-[#0A0D16]">{r.roomName}</span>
                  <span className="text-[12px] text-[#667085] ml-2">({r.floor})</span>
                </div>
                <button
                  type="button"
                  aria-label={`ลบห้อง ${r.roomCode}`}
                  onClick={() => handleDeleteRoom(r.id, r.roomCode)}
                  className="h-8 w-8 rounded-lg bg-[#F5F7FA] hover:text-[#B51220] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Trash size={14} aria-hidden="true" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
