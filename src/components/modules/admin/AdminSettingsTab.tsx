"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  Camera,
  CheckCircle,
  MapPin,
  SlidersHorizontal,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import type {
  AdminRole,
  CampusBuilding,
  InstagramFeedPost,
  SiteSettings,
} from "@/types/portal";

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
  // Instagram Behold.so Feed fields
  const [instagramFeedUrl, setInstagramFeedUrl] = useState(
    settings.instagramFeedUrl || ""
  );
  const [instagramPostLimit, setInstagramPostLimit] = useState<number>(
    settings.instagramPostLimit || 8
  );
  const [instagramAutoCalendar, setInstagramAutoCalendar] = useState<boolean>(
    settings.instagramAutoCalendar !== false
  );
  const [instagramAutoPublishEvents, setInstagramAutoPublishEvents] =
    useState<boolean>(settings.instagramAutoPublishEvents !== false);
  const [testingIg, setTestingIg] = useState(false);
  const [extractingIg, setExtractingIg] = useState(false);
  const [savingIg, setSavingIg] = useState(false);
  const [igAiResult, setIgAiResult] = useState<{
    ok: boolean;
    message: string;
    events: { title: string; dateIso: string; timeLabel: string; category: string }[];
  } | null>(null);
  const [igTestResult, setIgTestResult] = useState<{
    ok: boolean;
    message: string;
    posts: InstagramFeedPost[];
  } | null>(null);

  // Hero & Urgent Banner fields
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

  async function handleTestInstagramFeed() {
    setIgTestResult(null);
    setTestingIg(true);
    try {
      const res = await fetch("/api/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feedUrl: instagramFeedUrl.trim(),
          limit: instagramPostLimit,
          actorName,
          actorRole: role,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setIgTestResult({
          ok: false,
          message: json.message || "ไม่สามารถดึงข้อมูลจากลิงก์นี้ได้",
          posts: [],
        });
        return;
      }
      setIgTestResult({
        ok: true,
        message: json.message,
        posts: json.posts || [],
      });
    } catch {
      setIgTestResult({
        ok: false,
        message: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ทดสอบฟีดได้",
        posts: [],
      });
    } finally {
      setTestingIg(false);
    }
  }

  async function handleRunAiCalendarExtract() {
    setIgAiResult(null);
    setExtractingIg(true);
    try {
      const res = await fetch("/api/admin/instagram/extract-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actorName,
          actorRole: role,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setIgAiResult({
          ok: false,
          message: json.message || "ไม่สามารถสแกนกำหนดการจากโพสต์ IG ได้",
          events: [],
        });
        return;
      }
      setIgAiResult({
        ok: true,
        message: json.message,
        events: json.extractedEvents || [],
      });
      await onSaved(json.message);
    } catch {
      setIgAiResult({
        ok: false,
        message: "ไม่สามารถเชื่อมต่อระบบ AI สแกนปฏิทินได้",
        events: [],
      });
    } finally {
      setExtractingIg(false);
    }
  }

  async function handleSaveInstagramSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingIg(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instagramFeedUrl: instagramFeedUrl.trim(),
          instagramPostLimit,
          instagramAutoCalendar,
          instagramAutoPublishEvents,
          actorName,
          actorRole: role,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.message || "บันทึกลิงก์ฟีด Instagram ไม่สำเร็จ");
        return;
      }
      await onSaved(
        instagramFeedUrl.trim()
          ? "บันทึกการเชื่อมต่อฟีด Instagram อัตโนมัติเรียบร้อยแล้ว"
          : "ยกเลิกการเชื่อมต่อฟีด Instagram เรียบร้อยแล้ว"
      );
    } catch {
      onError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setSavingIg(false);
    }
  }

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
      {/* 1. Automatic Instagram Feed Sync via Behold.so (Free Tier) */}
      <form
        onSubmit={handleSaveInstagramSettings}
        className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Camera size={18} className="text-[#0B2499]" aria-hidden="true" />
              <h2 className="text-[18px] font-semibold text-[#0A0D16]">
                ดึงรูปและโพสต์จาก Instagram อัตโนมัติ (Behold.so ฟรี)
              </h2>
            </div>
            <p className="text-[13px] text-[#4B5565]">
              เมื่อวางลิงก์ JSON Feed จาก Behold.so เว็บจะดึงโพสต์ล่าสุดจาก @ssm.studentcouncil มาแสดงบนหน้าแรกและหน้าข่าวโดยอัตโนมัติ
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-lg text-[12px] font-semibold ${
              settings.instagramFeedUrl
                ? "bg-[#E6F6EE] text-[#0F633A]"
                : "bg-[#EBEEF5] text-[#4B5565]"
            }`}
          >
            {settings.instagramFeedUrl ? "เชื่อมต่อแล้ว" : "ยังไม่เชื่อมต่อ"}
          </span>
        </div>

        {/* 3-Step Plain-Thai Setup Guide */}
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[13px] text-[#273046]">
          <li className="p-3.5 rounded-xl bg-[#F5F7FA] space-y-1">
            <p className="font-semibold text-[#0B2499]">ขั้นที่ 1 เชื่อมบัญชี IG</p>
            <p className="text-[#4B5565] leading-relaxed">
              เข้า{" "}
              <a
                href="https://behold.so"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0B2499] font-medium hover:underline"
              >
                behold.so
              </a>{" "}
              สมัครฟรีแล้วเชื่อมบัญชี @ssm.studentcouncil
            </p>
          </li>
          <li className="p-3.5 rounded-xl bg-[#F5F7FA] space-y-1">
            <p className="font-semibold text-[#0B2499]">ขั้นที่ 2 สร้าง JSON Feed</p>
            <p className="text-[#4B5565] leading-relaxed">
              กด Create Feed เลือกแบบ JSON Feed แล้วคัดลอกลิงก์ https://feeds.behold.so/...
            </p>
          </li>
          <li className="p-3.5 rounded-xl bg-[#F5F7FA] space-y-1">
            <p className="font-semibold text-[#0B2499]">ขั้นที่ 3 วางลิงก์และบันทึก</p>
            <p className="text-[#4B5565] leading-relaxed">
              วางลิงก์ด้านล่าง กดทดสอบดึงรูป แล้วกดบันทึก เว็บจะอัปเดตภาพเองทุกครั้งที่ลง IG
            </p>
          </li>
        </ol>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-9 space-y-1.5">
            <label
              htmlFor="set-ig-feed-url"
              className="block text-[13px] font-semibold text-[#0A0D16]"
            >
              ลิงก์ Behold.so JSON Feed URL
            </label>
            <input
              id="set-ig-feed-url"
              type="url"
              value={instagramFeedUrl}
              onChange={(e) => setInstagramFeedUrl(e.target.value)}
              placeholder="https://feeds.behold.so/xxxxxxxxxxxxxx"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] font-mono text-[13px]"
            />
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="set-ig-limit"
              className="block text-[13px] font-semibold text-[#0A0D16]"
            >
              จำนวนโพสต์ที่แสดง
            </label>
            <select
              id="set-ig-limit"
              value={instagramPostLimit}
              onChange={(e) => setInstagramPostLimit(Number(e.target.value))}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            >
              <option value={4}>4 โพสต์ล่าสุด</option>
              <option value={8}>8 โพสต์ล่าสุด</option>
              <option value={12}>12 โพสต์ล่าสุด</option>
            </select>
          </div>
        </div>

        {igTestResult && (
          <div
            role={igTestResult.ok ? "status" : "alert"}
            className={`p-4 rounded-2xl text-[13px] space-y-3 ${
              igTestResult.ok
                ? "bg-[#E6F6EE] text-[#0F633A] border border-[#0F633A]/20"
                : "bg-[#FDECEC] text-[#B51220] border border-[#E11D2E]/25"
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {igTestResult.ok ? (
                <CheckCircle size={18} aria-hidden="true" />
              ) : (
                <WarningCircle size={18} aria-hidden="true" />
              )}
              <span>{igTestResult.message}</span>
            </div>
            {igTestResult.posts.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {igTestResult.posts.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl overflow-hidden bg-white border border-[#0A0D16]/8"
                  >
                    <img
                      src={p.imageUrl}
                      alt={p.caption.slice(0, 40)}
                      className="w-full aspect-[4/5] object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* AI Automatic Calendar Extraction Controls */}
        <div className="p-4 rounded-2xl bg-[#F5F7FA] space-y-2.5">
          <label className="flex items-center gap-2.5 text-[14px] font-semibold text-[#0A0D16] cursor-pointer">
            <input
              type="checkbox"
              checked={instagramAutoCalendar}
              onChange={(e) => setInstagramAutoCalendar(e.target.checked)}
              className="w-4 h-4 accent-[#0B2499]"
            />
            <span>เปิดให้ AI อ่านโพสต์ IG แล้วมาร์กกำหนดการและวันสำคัญลงปฏิทินให้อัตโนมัติ</span>
          </label>
          <label className="flex items-center gap-2.5 text-[13px] text-[#4B5565] cursor-pointer pl-6">
            <input
              type="checkbox"
              checked={instagramAutoPublishEvents}
              disabled={!instagramAutoCalendar}
              onChange={(e) => setInstagramAutoPublishEvents(e.target.checked)}
              className="w-4 h-4 accent-[#0B2499]"
            />
            <span>มาร์กลงปฏิทินสาธารณะทันที (หากไม่ติ๊ก จะส่งเข้าคิวรออนุมัติก่อนเผยแพร่)</span>
          </label>
          <p className="pl-6 text-[12px] leading-relaxed text-[#697386]">
            เมื่อกำหนด GEMINI_API_KEY แคปชันและภาพจากฟีดจะถูกส่งไปให้ Google Gemini อ่าน หากไม่กำหนด ระบบจะอ่านแคปชันในตัวและไม่อ่านข้อความบนภาพ
          </p>
        </div>

        {igAiResult && (
          <div
            role={igAiResult.ok ? "status" : "alert"}
            className={`p-4 rounded-2xl text-[13px] space-y-2.5 ${
              igAiResult.ok
                ? "bg-[#E6F6EE] text-[#0F633A] border border-[#0F633A]/20"
                : "bg-[#FDECEC] text-[#B51220] border border-[#E11D2E]/25"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold">
                {igAiResult.ok ? (
                  <CheckCircle size={18} aria-hidden="true" />
                ) : (
                  <WarningCircle size={18} aria-hidden="true" />
                )}
                <span>{igAiResult.message}</span>
              </div>
              {igAiResult.ok && (
                <Link
                  href="/calendar"
                  className="text-[13px] font-semibold text-[#0B2499] hover:underline"
                >
                  เปิดดูบนปฏิทิน
                </Link>
              )}
            </div>
            {igAiResult.events.length > 0 && (
              <ul className="divide-y divide-[#0F633A]/15 bg-white/80 rounded-xl px-3.5 py-1 text-[#0A0D16]">
                {igAiResult.events.map((ev, idx) => (
                  <li
                    key={`${ev.dateIso}-${idx}`}
                    className="py-1.5 flex items-baseline justify-between gap-3 text-[13px]"
                  >
                    <span className="font-medium truncate">{ev.title}</span>
                    <span className="font-mono text-[12px] text-[#0B2499] shrink-0 tabular-nums">
                      {ev.dateIso} ({ev.timeLabel})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="submit"
            disabled={savingIg}
            className="h-10 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-50 text-white text-[14px] font-semibold cursor-pointer"
          >
            {savingIg ? "กำลังบันทึก..." : "บันทึกการตั้งค่า IG และ AI"}
          </button>
          <button
            type="button"
            disabled={extractingIg || !settings.instagramFeedUrl}
            onClick={handleRunAiCalendarExtract}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#F5C400] hover:bg-[#D4A900] disabled:opacity-45 text-[#0A0D16] text-[13px] font-semibold cursor-pointer transition-colors"
          >
            <CalendarPlus size={16} aria-hidden="true" />
            <span>
              {extractingIg
                ? "AI กำลังอ่านโพสต์ IG..."
                : "ให้ AI อ่านโพสต์ IG ลงปฏิทินทันที"}
            </span>
          </button>
          <button
            type="button"
            disabled={testingIg || !instagramFeedUrl.trim()}
            onClick={handleTestInstagramFeed}
            className="h-10 px-4 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] disabled:opacity-50 text-[#0A0D16] border border-[#D8DEE9] text-[13px] font-semibold cursor-pointer"
          >
            {testingIg ? "กำลังทดสอบดึงข้อมูล..." : "ทดสอบดึงรูปจาก IG"}
          </button>
        </div>
      </form>

      {/* 2. Hero & Urgent Banner Settings */}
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

      {/* 3. Campus Map Room Management */}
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
