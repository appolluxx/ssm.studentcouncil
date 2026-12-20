"use client";

import { useState } from "react";
import { Plus, Trash, UploadSimple } from "@phosphor-icons/react";
import { compressImageToWebP } from "@/lib/image/compress";
import type { AdminRole, MemberTier, PollResultVisibility } from "@/types/portal";

type CreateKind = "news" | "event" | "poll" | "camp" | "portfolio" | "member";

const PRESET_POSTERS = [
  { label: "โปสเตอร์ PRE KOR NOR", url: "/images/poster-prekornor.webp" },
  { label: "โปสเตอร์โหวตเสื้อกีฬา", url: "/images/poster-vote.webp" },
  { label: "โปสเตอร์ราชพฤกษ์เกมส์", url: "/images/hero-sports.webp" },
  { label: "โปสเตอร์คณะสี 2569", url: "/images/poster-houses.webp" },
];

export function AdminCreatorTab({
  role,
  actorName,
  onCreated,
  onError,
}: {
  role: AdminRole;
  actorName: string;
  onCreated: (message: string, submittedForReview: boolean) => Promise<void>;
  onError: (message: string) => void;
}) {
  const [kind, setKind] = useState<CreateKind>("news");
  const [saving, setSaving] = useState(false);

  // News fields
  const [newsTitle, setNewsTitle] = useState("");
  const [newsSummary, setNewsSummary] = useState("");
  const [newsContent, setNewsContent] = useState("");
  const [newsCategory, setNewsCategory] = useState("กิจกรรม");
  const [newsCover, setNewsCover] = useState("/images/poster-prekornor.webp");
  const [newsSpecDate, setNewsSpecDate] = useState("ตามกำหนดการ");
  const [newsSpecTime, setNewsSpecTime] = useState("15:30 น.");
  const [newsSpecLocation, setNewsSpecLocation] = useState("โรงเรียนสุรศักดิ์มนตรี");
  const [newsSpecAudience, setNewsSpecAudience] = useState("นักเรียนทุกคน");
  const [uploadInfo, setUploadInfo] = useState<string | null>(null);

  // Event fields
  const [evTitle, setEvTitle] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [evCategory, setEvCategory] = useState("กิจกรรม");
  const [evLocation, setEvLocation] = useState("โดมอเนกประสงค์");
  const [evDate, setEvDate] = useState("2026-06-20");
  const [evTime, setEvTime] = useState("15:30");

  // Poll fields
  const [pollTitle, setPollTitle] = useState("");
  const [pollDesc, setPollDesc] = useState("");
  const [pollEndsDate, setPollEndsDate] = useState("2026-12-31");
  const [pollVisibility, setPollVisibility] = useState<PollResultVisibility>("always");
  const [pollOptions, setPollOptions] = useState([
    { label: "", description: "" },
    { label: "", description: "" },
  ]);

  // Camp fields
  const [campTitle, setCampTitle] = useState("");
  const [campOrg, setCampOrg] = useState("สภานักเรียนโรงเรียนสุรศักดิ์มนตรี");
  const [campDesc, setCampDesc] = useState("");
  const [campGrades, setCampGrades] = useState("ม.1 ถึง ม.6");
  const [campDeadline, setCampDeadline] = useState("เปิดรับสมัครตามรอบภาคเรียน");
  const [campUrl, setCampUrl] = useState("/calendar");
  const [campTags, setCampTags] = useState("ภาวะผู้นำ, กิจกรรม");

  // Portfolio fields
  const [pfName, setPfName] = useState("");
  const [pfYear, setPfYear] = useState("2569");
  const [pfUniv, setPfUniv] = useState("");
  const [pfFaculty, setPfFaculty] = useState("");
  const [pfRound, setPfRound] = useState("TCAS รอบ 1 Portfolio");
  const [pfUrl, setPfUrl] = useState("");
  const [pfConsent, setPfConsent] = useState(false);

  // Member fields
  const [memName, setMemName] = useState("");
  const [memPosition, setMemPosition] = useState("");
  const [memDept, setMemDept] = useState("ฝ่ายสื่อสารองค์กร");
  const [memTier, setMemTier] = useState<MemberTier>("committee");

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToWebP(file);
      const fd = new FormData();
      fd.append("file", compressed.blob, "poster.webp");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (res.ok && json.ok && json.url) {
        setNewsCover(json.url);
        const kb = Math.max(1, Math.round(compressed.sizeBytes / 1024));
        setUploadInfo(
          `อัปโหลดและบีบอัด WebP สำเร็จ ${kb} KB (${json.storage === "supabase" ? "Supabase Storage" : "Local Preview"})`
        );
      } else {
        setNewsCover(compressed.dataUrl);
        const kb = Math.max(1, Math.round(compressed.sizeBytes / 1024));
        setUploadInfo(`บีบอัดเป็น WebP แล้วขนาด ${kb} KB`);
      }
    } catch {
      setUploadInfo("ไม่สามารถบีบอัดภาพนี้ได้ กรุณาเลือกไฟล์ภาพใหม่");
    }
  }

  async function submitContent(submitForReview: boolean) {
    setSaving(true);
    try {
      let payload: Record<string, unknown> = {};
      if (kind === "news") {
        payload = {
          entityType: "news",
          title: newsTitle,
          summary: newsSummary,
          contentMd: newsContent || newsSummary,
          category: newsCategory,
          coverImage: newsCover,
          specDate: newsSpecDate,
          specTime: newsSpecTime,
          specLocation: newsSpecLocation,
          specAudience: newsSpecAudience,
          submitForReview,
          actorName,
          actorRole: role,
        };
      } else if (kind === "event") {
        payload = {
          entityType: "event",
          title: evTitle,
          description: evDesc,
          category: evCategory,
          location: evLocation,
          dateIso: evDate,
          timeLabel: evTime,
          submitForReview,
          actorName,
          actorRole: role,
        };
      } else if (kind === "poll") {
        payload = {
          entityType: "poll",
          title: pollTitle,
          description: pollDesc,
          endsAt: `${pollEndsDate}T23:59:59+07:00`,
          resultVisibility: pollVisibility,
          options: pollOptions.filter((o) => o.label.trim().length > 0),
          submitForReview,
          actorName,
          actorRole: role,
        };
      } else if (kind === "camp") {
        payload = {
          entityType: "camp",
          title: campTitle,
          organizer: campOrg,
          description: campDesc,
          targetGrades: campGrades,
          deadlineLabel: campDeadline,
          applyUrl: campUrl,
          tags: campTags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          submitForReview,
          actorName,
          actorRole: role,
        };
      } else if (kind === "portfolio") {
        payload = {
          entityType: "portfolio",
          ownerDisplayName: pfName,
          graduationYearBe: Number(pfYear) || 2569,
          university: pfUniv,
          faculty: pfFaculty,
          admissionRound: pfRound,
          fileUrl: pfUrl,
          consentConfirmed: pfConsent,
          submitForReview,
          actorName,
          actorRole: role,
        };
      } else {
        payload = {
          entityType: "member",
          fullName: memName,
          position: memPosition,
          department: memDept,
          tier: memTier,
          submitForReview,
          actorName,
          actorRole: role,
        };
      }

      const res = await fetch("/api/admin/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.message || "กรุณากรอกข้อมูลให้ครบถ้วน");
        return;
      }

      // Reset current form
      setNewsTitle("");
      setNewsSummary("");
      setNewsContent("");
      setUploadInfo(null);
      setEvTitle("");
      setEvDesc("");
      setPollTitle("");
      setPollDesc("");
      setPollOptions([
        { label: "", description: "" },
        { label: "", description: "" },
      ]);
      setCampTitle("");
      setCampDesc("");
      setPfName("");
      setPfUniv("");
      setPfFaculty("");
      setPfUrl("");
      setPfConsent(false);
      setMemName("");
      setMemPosition("");

      await onCreated(json.message || "บันทึกเนื้อหาเรียบร้อยแล้ว", submitForReview);
    } catch {
      onError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ในขณะนี้");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-5">
      <div className="space-y-3 pb-4 border-b border-[#0A0D16]/8">
        <h2 className="text-[18px] font-semibold text-[#0A0D16]">
          สร้างเนื้อหาใหม่โดยไม่ต้องเขียนโค้ด
        </h2>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "news", label: "ข่าวและโปสเตอร์" },
              { id: "event", label: "กิจกรรมปฏิทิน" },
              { id: "poll", label: "โหวตออนไลน์" },
              { id: "camp", label: "ค่ายและแข่งขัน" },
              { id: "portfolio", label: "พอร์ตรุ่นพี่" },
              { id: "member", label: "ทำเนียบ ก.น." },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setKind(m.id)}
              className={`h-9 px-4 rounded-xl text-[13px] font-semibold cursor-pointer transition-colors ${
                kind === m.id
                  ? "bg-[#0B2499] text-white"
                  : "bg-[#F5F7FA] text-[#273046] hover:bg-[#E2E8FB]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. NEWS CREATOR + LIVE CARD PREVIEW */}
      {kind === "news" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="cms-news-title" className="block text-[14px] font-semibold text-[#0A0D16]">
                หัวข้อข่าวหรือประกาศ
              </label>
              <input
                id="cms-news-title"
                type="text"
                value={newsTitle}
                onChange={(e) => setNewsTitle(e.target.value)}
                placeholder="เช่น เปิดรับสมัครอาสาสมัครวันสถาปนาโรงเรียน"
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="cms-news-cat" className="block text-[14px] font-semibold text-[#0A0D16]">
                  หมวดหมู่
                </label>
                <select
                  id="cms-news-cat"
                  value={newsCategory}
                  onChange={(e) => setNewsCategory(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                >
                  <option value="กิจกรรม">กิจกรรม</option>
                  <option value="รับสมัคร">รับสมัคร</option>
                  <option value="กีฬาสี">กีฬาสี</option>
                  <option value="โหวต">โหวต</option>
                  <option value="ประกาศทั่วไป">ประกาศทั่วไป</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="cms-news-date" className="block text-[14px] font-semibold text-[#0A0D16]">
                  วันที่แสดงบนการ์ด
                </label>
                <input
                  id="cms-news-date"
                  type="text"
                  value={newsSpecDate}
                  onChange={(e) => setNewsSpecDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cms-news-summary" className="block text-[14px] font-semibold text-[#0A0D16]">
                คำอธิบายสั้น (แสดงบนการ์ดหน้าแรก)
              </label>
              <input
                id="cms-news-summary"
                type="text"
                value={newsSummary}
                onChange={(e) => setNewsSummary(e.target.value)}
                placeholder="สรุปใจความสำคัญ 1 ถึง 2 บรรทัด"
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cms-news-body" className="block text-[14px] font-semibold text-[#0A0D16]">
                เนื้อหาฉบับเต็ม
              </label>
              <textarea
                id="cms-news-body"
                rows={4}
                value={newsContent}
                onChange={(e) => setNewsContent(e.target.value)}
                placeholder="กรอกรายละเอียด เงื่อนไข เวลา และช่องทางติดต่อเพิ่มเติม"
                className="w-full p-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px] leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                aria-label="เวลา"
                value={newsSpecTime}
                onChange={(e) => setNewsSpecTime(e.target.value)}
                placeholder="เวลา"
                className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
              />
              <input
                type="text"
                aria-label="สถานที่"
                value={newsSpecLocation}
                onChange={(e) => setNewsSpecLocation(e.target.value)}
                placeholder="สถานที่"
                className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
              />
              <input
                type="text"
                aria-label="กลุ่มเป้าหมาย"
                value={newsSpecAudience}
                onChange={(e) => setNewsSpecAudience(e.target.value)}
                placeholder="กลุ่มเป้าหมาย"
                className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
              />
            </div>
          </div>

          {/* Live Card Preview & WebP Upload */}
          <div className="lg:col-span-4 space-y-3">
            <p className="text-[14px] font-semibold text-[#0A0D16]">
              ตัวอย่างการ์ดหน้าแรกก่อนส่งตรวจ
            </p>
            <div className="rounded-2xl border border-[#0A0D16]/10 overflow-hidden bg-white">
              <div className="aspect-[4/5] bg-[#EBEEF5]">
                <img
                  src={newsCover}
                  alt="ตัวอย่างโปสเตอร์"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 space-y-1">
                <span className="text-[12px] font-semibold text-[#0B2499]">
                  {newsCategory}
                </span>
                <p className="text-[14px] font-semibold text-[#0A0D16] line-clamp-2">
                  {newsTitle || "หัวข้อข่าวประกาศจะแสดงตรงนี้"}
                </p>
                <p className="text-[12px] text-[#4B5565] line-clamp-2">
                  {newsSummary || "คำอธิบายสั้นจะแสดงใต้หัวข้อข่าว"}
                </p>
                <p className="text-[11px] font-mono text-[#667085] pt-1">
                  {newsSpecDate}
                </p>
              </div>
            </div>

            <label className="flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0B2499] text-[13px] font-semibold cursor-pointer transition-colors">
              <UploadSimple size={16} aria-hidden="true" />
              <span>อัปโหลดภาพ (บีบอัด WebP อัตโนมัติ)</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
            {uploadInfo && (
              <p className="text-[12px] text-[#0F633A] font-medium">{uploadInfo}</p>
            )}
            <select
              aria-label="เลือกโปสเตอร์มาตรฐาน"
              value={PRESET_POSTERS.some((p) => p.url === newsCover) ? newsCover : ""}
              onChange={(e) => {
                if (e.target.value) setNewsCover(e.target.value);
              }}
              className="w-full h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
            >
              <option value="">หรือเลือกโปสเตอร์มาตรฐาน</option>
              {PRESET_POSTERS.map((p) => (
                <option key={p.url} value={p.url}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* 2. EVENT CREATOR */}
      {kind === "event" && (
        <div className="max-w-2xl space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="cms-ev-title" className="block text-[14px] font-semibold text-[#0A0D16]">
              ชื่อกิจกรรม
            </label>
            <input
              id="cms-ev-title"
              type="text"
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="เช่น ประชุมตัวแทนหัวหน้าห้องเรียน"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="cms-ev-date" className="block text-[14px] font-semibold text-[#0A0D16]">
                วันที่จัดกิจกรรม
              </label>
              <input
                id="cms-ev-date"
                type="date"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] font-mono text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cms-ev-time" className="block text-[14px] font-semibold text-[#0A0D16]">
                เวลา
              </label>
              <input
                id="cms-ev-time"
                type="text"
                value={evTime}
                onChange={(e) => setEvTime(e.target.value)}
                placeholder="15:30"
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] font-mono text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cms-ev-cat" className="block text-[14px] font-semibold text-[#0A0D16]">
                หมวดหมู่
              </label>
              <select
                id="cms-ev-cat"
                value={evCategory}
                onChange={(e) => setEvCategory(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
              >
                <option value="กิจกรรม">กิจกรรม</option>
                <option value="รับสมัคร">รับสมัคร</option>
                <option value="สภา">สภา</option>
                <option value="กีฬาสี">กีฬาสี</option>
                <option value="ประชาธิปไตย">ประชาธิปไตย</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cms-ev-loc" className="block text-[14px] font-semibold text-[#0A0D16]">
              สถานที่
            </label>
            <input
              id="cms-ev-loc"
              type="text"
              value={evLocation}
              onChange={(e) => setEvLocation(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cms-ev-desc" className="block text-[14px] font-semibold text-[#0A0D16]">
              รายละเอียดเพิ่มเติม
            </label>
            <textarea
              id="cms-ev-desc"
              rows={3}
              value={evDesc}
              onChange={(e) => setEvDesc(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
        </div>
      )}

      {/* 3. POLL CREATOR (SECRET BALLOT) */}
      {kind === "poll" && (
        <div className="max-w-2xl space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="cms-poll-title" className="block text-[14px] font-semibold text-[#0A0D16]">
              หัวข้อโหวตออนไลน์
            </label>
            <input
              id="cms-poll-title"
              type="text"
              value={pollTitle}
              onChange={(e) => setPollTitle(e.target.value)}
              placeholder="เช่น โหวตธีมงานกีฬาสีราชพฤกษ์เกมส์ 2569"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cms-poll-desc" className="block text-[14px] font-semibold text-[#0A0D16]">
              คำอธิบายกติกา
            </label>
            <textarea
              id="cms-poll-desc"
              rows={2}
              value={pollDesc}
              onChange={(e) => setPollDesc(e.target.value)}
              placeholder="อธิบายรายละเอียดการโหวตและเงื่อนไข"
              className="w-full p-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="cms-poll-end" className="block text-[14px] font-semibold text-[#0A0D16]">
                วันปิดรับลงคะแนน
              </label>
              <input
                id="cms-poll-end"
                type="date"
                value={pollEndsDate}
                onChange={(e) => setPollEndsDate(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] font-mono text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cms-poll-vis" className="block text-[14px] font-semibold text-[#0A0D16]">
                การแสดงผลคะแนน
              </label>
              <select
                id="cms-poll-vis"
                value={pollVisibility}
                onChange={(e) => setPollVisibility(e.target.value as PollResultVisibility)}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
              >
                <option value="always">แสดงผลคะแนนทันที</option>
                <option value="after_vote">แสดงหลังผู้โหวตลงคะแนนแล้ว</option>
                <option value="after_close">ซ่อนจนกว่าจะปิดโหวต</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-semibold text-[#0A0D16]">
                ตัวเลือกโหวต (อย่างน้อย 2 ตัวเลือก)
              </p>
              {pollOptions.length < 6 && (
                <button
                  type="button"
                  onClick={() =>
                    setPollOptions([...pollOptions, { label: "", description: "" }])
                  }
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0B2499] cursor-pointer"
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>เพิ่มตัวเลือก</span>
                </button>
              )}
            </div>
            {pollOptions.map((opt, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  placeholder={`ชื่อตัวเลือกที่ ${idx + 1}`}
                  value={opt.label}
                  onChange={(e) => {
                    const next = [...pollOptions];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setPollOptions(next);
                  }}
                  className="sm:col-span-5 h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                />
                <input
                  type="text"
                  placeholder="คำอธิบายสั้น (ไม่บังคับ)"
                  value={opt.description}
                  onChange={(e) => {
                    const next = [...pollOptions];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setPollOptions(next);
                  }}
                  className="sm:col-span-6 h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                />
                {pollOptions.length > 2 && (
                  <button
                    type="button"
                    aria-label="ลบตัวเลือก"
                    onClick={() =>
                      setPollOptions(pollOptions.filter((_, i) => i !== idx))
                    }
                    className="sm:col-span-1 h-10 rounded-xl bg-[#FDECEC] text-[#B51220] flex items-center justify-center cursor-pointer"
                  >
                    <Trash size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. CAMP CREATOR */}
      {kind === "camp" && (
        <div className="max-w-2xl space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="cms-camp-title" className="block text-[14px] font-semibold text-[#0A0D16]">
              ชื่อค่ายหรือการแข่งขัน
            </label>
            <input
              id="cms-camp-title"
              type="text"
              value={campTitle}
              onChange={(e) => setCampTitle(e.target.value)}
              placeholder="เช่น ค่ายอบรมเยาวชนผู้นำด้านวิทยาศาสตร์"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              aria-label="ผู้จัดค่าย"
              value={campOrg}
              onChange={(e) => setCampOrg(e.target.value)}
              placeholder="ผู้จัดงาน"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
            <input
              type="text"
              aria-label="กลุ่มเป้าหมาย"
              value={campGrades}
              onChange={(e) => setCampGrades(e.target.value)}
              placeholder="ระดับชั้นที่รับสมัคร"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              aria-label="กำหนดปิดรับสมัคร"
              value={campDeadline}
              onChange={(e) => setCampDeadline(e.target.value)}
              placeholder="วันปิดรับสมัคร"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
            <input
              type="text"
              aria-label="ลิงก์สมัคร"
              value={campUrl}
              onChange={(e) => setCampUrl(e.target.value)}
              placeholder="https://... หรือ /calendar"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <input
            type="text"
            aria-label="แท็กคั่นด้วยจุลภาค"
            value={campTags}
            onChange={(e) => setCampTags(e.target.value)}
            placeholder="แท็กคั่นด้วยจุลภาค เช่น วิชาการ, ภาวะผู้นำ"
            className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
          />
          <textarea
            rows={2}
            aria-label="รายละเอียดค่าย"
            value={campDesc}
            onChange={(e) => setCampDesc(e.target.value)}
            placeholder="รายละเอียดเพิ่มเติม (ไม่บังคับ)"
            className="w-full p-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
          />
        </div>
      )}

      {/* 5. PORTFOLIO CREATOR (WITH MANDATORY PDPA CONSENT) */}
      {kind === "portfolio" && (
        <div className="max-w-2xl space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              aria-label="ชื่อรุ่นพี่หรือนามแฝง"
              value={pfName}
              onChange={(e) => setPfName(e.target.value)}
              placeholder="ชื่อรุ่นพี่หรือนามแฝงที่อนุญาตให้แสดง"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
            <input
              type="number"
              aria-label="ปีที่จบการศึกษา พ.ศ."
              value={pfYear}
              onChange={(e) => setPfYear(e.target.value)}
              placeholder="ปี พ.ศ. เช่น 2569"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] font-mono text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              aria-label="มหาวิทยาลัย"
              value={pfUniv}
              onChange={(e) => setPfUniv(e.target.value)}
              placeholder="มหาวิทยาลัย เช่น จุฬาลงกรณ์มหาวิทยาลัย"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
            <input
              type="text"
              aria-label="คณะและสาขา"
              value={pfFaculty}
              onChange={(e) => setPfFaculty(e.target.value)}
              placeholder="คณะ เช่น คณะวิศวกรรมศาสตร์"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              aria-label="รอบการรับเข้า"
              value={pfRound}
              onChange={(e) => setPfRound(e.target.value)}
              placeholder="TCAS รอบ 1 Portfolio"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
            <input
              type="text"
              aria-label="ลิงก์ไฟล์พอร์ตโฟลิโอ"
              value={pfUrl}
              onChange={(e) => setPfUrl(e.target.value)}
              placeholder="ลิงก์ Google Drive หรือ Canva"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F5F7FA] text-[14px] text-[#0A0D16] cursor-pointer">
            <input
              type="checkbox"
              checked={pfConsent}
              onChange={(e) => setPfConsent(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#0B2499]"
            />
            <span>
              ยืนยันว่าได้รับความยินยอมจากรุ่นพี่เจ้าของพอร์ตโฟลิโอให้เผยแพร่บนเว็บไซต์สภานักเรียนตามหลัก PDPA แล้ว
            </span>
          </label>
        </div>
      )}

      {/* 6. MEMBER CREATOR */}
      {kind === "member" && (
        <div className="max-w-2xl space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              aria-label="ชื่อและนามสกุล"
              value={memName}
              onChange={(e) => setMemName(e.target.value)}
              placeholder="ชื่อและนามสกุล"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
            <input
              type="text"
              aria-label="ตำแหน่ง"
              value={memPosition}
              onChange={(e) => setMemPosition(e.target.value)}
              placeholder="ตำแหน่ง เช่น ฝ่ายประชาสัมพันธ์"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              aria-label="สังกัดฝ่าย"
              value={memDept}
              onChange={(e) => setMemDept(e.target.value)}
              placeholder="สังกัดฝ่าย"
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            />
            <select
              aria-label="ระดับตำแหน่ง"
              value={memTier}
              onChange={(e) => setMemTier(e.target.value as MemberTier)}
              className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
            >
              <option value="executive">คณะผู้บริหารสภานักเรียน</option>
              <option value="secretary">ฝ่ายเลขานุการสภานักเรียน</option>
              <option value="division_head">ประธานฝ่ายหลัก</option>
              <option value="committee">คณะกรรมการประจำฝ่าย</option>
              <option value="advisor">ผู้อำนวยการและครูที่ปรึกษา</option>
            </select>
          </div>
        </div>
      )}

      <div className="pt-4 border-t border-[#0A0D16]/8 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={() => submitContent(true)}
          className="h-11 px-6 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-50 text-white text-[14px] font-semibold cursor-pointer"
        >
          {saving ? "กำลังบันทึก..." : "บันทึกและส่งตรวจขออนุมัติ"}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => submitContent(false)}
          className="h-11 px-5 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0A0D16] border border-[#D8DEE9] text-[14px] font-medium cursor-pointer"
        >
          บันทึกร่างไว้ก่อน
        </button>
      </div>
    </section>
  );
}
