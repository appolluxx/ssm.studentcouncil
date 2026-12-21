"use client";

import { useState } from "react";
import {
  CheckCircle,
  Copy,
  Image as ImageIcon,
  MagnifyingGlass,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { compressImageToWebP } from "@/lib/image/compress";
import type { FeedbackTicket, TicketStatus } from "@/types/portal";

const FEEDBACK_CATEGORIES = [
  "สถานที่และอุปกรณ์",
  "สวัสดิการและโรงอาหาร",
  "กิจกรรมและกีฬาสี",
  "ความสะอาดและสุขอนามัย",
  "ข้อเสนอแนะทั่วไป",
];

const STATUS_LABEL: Record<TicketStatus, { text: string; classes: string }> = {
  new: { text: "รับเรื่องใหม่", classes: "bg-[#E2E8FB] text-[#0B2499]" },
  in_progress: { text: "กำลังดำเนินการ", classes: "bg-[#FEF5DB] text-[#946200]" },
  resolved: { text: "ดำเนินการแล้วเสร็จ", classes: "bg-[#E6F6EE] text-[#0F633A]" },
  closed: { text: "ปิดเรื่องแล้ว", classes: "bg-[#EBEEF5] text-[#4B5565]" },
};

export function FeedbackClient() {
  const [category, setCategory] = useState(FEEDBACK_CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [location, setLocation] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState<string>("");
  const [attachmentMeta, setAttachmentMeta] = useState<string | null>(null);
  const [isAnonymousPublic, setIsAnonymousPublic] = useState(true);
  const [studentCode, setStudentCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<FeedbackTicket | null>(null);
  const [copied, setCopied] = useState(false);

  // Lookup state
  const [lookupCode, setLookupCode] = useState("");
  const [searching, setSearching] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [foundTicket, setFoundTicket] = useState<FeedbackTicket | null>(null);

  async function handleAttachPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToWebP(file, 1000, 0.78);
      setAttachmentUrl(compressed.dataUrl);
      const kb = Math.max(1, Math.round(compressed.sizeBytes / 1024));
      setAttachmentMeta(`แนบภาพแล้ว (บีบอัด WebP ${kb} KB)`);
    } catch {
      setAttachmentMeta("ไม่สามารถอ่านภาพที่เลือกได้ กรุณาลองไฟล์อื่น");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setCreatedTicket(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          title,
          detail,
          location,
          attachmentUrl: attachmentUrl || undefined,
          isAnonymousPublic,
          studentCode,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setSubmitError(data.message || "ส่งเรื่องไม่สำเร็จ กรุณาตรวจสอบข้อมูลอีกครั้ง");
        return;
      }
      setCreatedTicket(data.ticket);
      setLookupCode(data.ticket.ticketCode);
      setTitle("");
      setDetail("");
      setLocation("");
      setAttachmentUrl("");
      setAttachmentMeta(null);
      setStudentCode("");
    } catch {
      setSubmitError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่");
    } finally {
      setSubmitting(false);
    }
  }

  async function runLookup(codeToFind: string) {
    const clean = codeToFind.trim();
    if (!clean) {
      setLookupError("กรุณากรอกรหัสติดตามเรื่อง เช่น SSM1001");
      return;
    }
    setSearching(true);
    setLookupError(null);
    setFoundTicket(null);

    try {
      const res = await fetch(
        `/api/feedback?ticketCode=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLookupError(data.message || "ไม่พบรหัสติดตามเรื่องนี้ในระบบ");
        return;
      }
      setFoundTicket(data.ticket);
    } catch {
      setLookupError("ไม่สามารถตรวจสอบสถานะได้ในขณะนี้");
    } finally {
      setSearching(false);
    }
  }

  function handleCopyCode(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 py-5 md:py-8 space-y-5 md:space-y-6">
      <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-1.5">
        <h1 className="text-[24px] md:text-[28px] font-semibold text-[#0A0D16] leading-tight">
          แจ้งปัญหาและข้อเสนอแนะถึงสภา
        </h1>
        <p className="text-[14px] md:text-[15px] text-[#4B5565] leading-relaxed">
          ส่งข้อเสนอแนะหรือแจ้งจุดชำรุดในโรงเรียนได้โดยไม่ต้องเปิดเผยชื่อ พร้อมแนบภาพและรับรหัสติดตามสถานะ
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-start">
        {/* Left: Submit New Ticket */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-4"
        >
          <h2 className="text-[18px] font-semibold text-[#0A0D16]">
            ส่งเรื่องใหม่ถึงคณะกรรมการสภานักเรียน
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="fb-category"
                className="block text-[14px] font-semibold text-[#0A0D16]"
              >
                หมวดหมู่เรื่อง
              </label>
              <select
                id="fb-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16]"
              >
                {FEEDBACK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="fb-location"
                className="block text-[14px] font-semibold text-[#0A0D16]"
              >
                สถานที่หรือบริเวณ (ไม่บังคับ)
              </label>
              <input
                id="fb-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="เช่น อาคาร 3 ชั้น 2 หรือ โดมอเนกประสงค์"
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16] placeholder:text-[#667085]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="fb-title"
              className="block text-[14px] font-semibold text-[#0A0D16]"
            >
              หัวข้อเรื่อง
            </label>
            <input
              id="fb-title"
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="สรุปประเด็นสั้นกระชับ เช่น พัดลมห้องเรียนชำรุด"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16] placeholder:text-[#667085]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="fb-detail"
              className="block text-[14px] font-semibold text-[#0A0D16]"
            >
              รายละเอียดเพิ่มเติม
            </label>
            <textarea
              id="fb-detail"
              required
              minLength={5}
              rows={4}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="อธิบายปัญหาหรือข้อเสนอแนะเพื่อให้สภาประสานงานกับฝ่ายที่เกี่ยวข้องได้ตรงจุด"
              className="w-full p-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16] placeholder:text-[#667085] leading-relaxed"
            />
          </div>

          {/* Optional WebP Photo Attachment */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-[#F8F9FC] hover:bg-[#E2E8FB] border border-[#0A0D16]/8 text-[#0B2499] text-[13px] font-semibold cursor-pointer transition-colors">
                <ImageIcon size={16} aria-hidden="true" />
                <span>แนบภาพประกอบ (ไม่บังคับ)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAttachPhoto}
                  className="sr-only"
                />
              </label>
              {attachmentMeta && (
                <span className="text-[12px] text-[#0F633A] font-medium tabular-nums">
                  {attachmentMeta}
                </span>
              )}
              {attachmentUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setAttachmentUrl("");
                    setAttachmentMeta(null);
                  }}
                  className="inline-flex items-center gap-1 text-[12px] text-[#B51220] hover:underline cursor-pointer"
                >
                  <X size={14} aria-hidden="true" />
                  <span>ลบภาพ</span>
                </button>
              )}
            </div>
            {attachmentUrl && (
              <img
                src={attachmentUrl}
                alt="ภาพประกอบที่แนบ"
                className="w-36 h-24 object-cover rounded-2xl border border-[#0A0D16]/10"
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="space-y-1.5">
              <label
                htmlFor="fb-student-code"
                className="block text-[14px] font-semibold text-[#0A0D16]"
              >
                รหัสนักเรียน 5 หลัก (ไม่บังคับ)
              </label>
              <input
                id="fb-student-code"
                type="text"
                inputMode="numeric"
                maxLength={8}
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value)}
                placeholder="เว้นว่างได้หากไม่ประสงค์ระบุ"
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px] font-mono tabular-nums text-[#0A0D16] placeholder:text-[#667085]"
              />
            </div>

            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2.5 text-[14px] text-[#273046] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymousPublic}
                  onChange={(e) => setIsAnonymousPublic(e.target.checked)}
                  className="w-4 h-4 accent-[#0B2499]"
                />
                <span>ไม่เปิดเผยชื่อผู้แจ้งต่อสาธารณะ</span>
              </label>
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-[#FDECEC] border border-[#E11D2E]/25 text-[#B51220] text-[14px] flex items-start gap-2"
            >
              <WarningCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          {createdTicket && (
            <div
              role="status"
              className="p-4 rounded-2xl bg-[#E6F6EE] border border-[#0F633A]/20 text-[#0F633A] space-y-3"
            >
              <div className="flex items-start gap-2">
                <CheckCircle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-[14px] font-semibold">
                    ส่งเรื่องถึงสภานักเรียนเรียบร้อยแล้ว
                  </p>
                  <p className="text-[13px]">
                    จดรหัสติดตามเรื่องนี้ไว้เพื่อตรวจสอบคำตอบจากสภาได้ทุกเวลา
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-mono text-[16px] sm:text-[18px] font-semibold px-4 py-1.5 rounded-full bg-white text-[#0A0D16] tabular-nums">
                  {createdTicket.ticketCode}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(createdTicket.ticketCode)}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-white text-[#0A0D16] text-[13px] font-medium border border-[#0F633A]/20 hover:bg-[#F8F9FC] transition-colors cursor-pointer"
                >
                  <Copy size={15} aria-hidden="true" />
                  <span>{copied ? "คัดลอกแล้ว" : "คัดลอกรหัส"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => runLookup(createdTicket.ticketCode)}
                  className="h-9 px-4 rounded-full bg-[#0F633A] hover:bg-[#0B4F2E] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  ตรวจสอบสถานะรหัสนี้
                </button>
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto h-11 sm:h-12 px-6 rounded-full bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-60 text-white text-[15px] font-semibold transition-colors cursor-pointer"
            >
              {submitting ? "กำลังส่งเรื่อง..." : "ส่งเรื่องถึงสภานักเรียน"}
            </button>
          </div>
        </form>

        {/* Right: Ticket Status Lookup */}
        <div className="lg:col-span-5 bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="space-y-1">
            <h2 className="text-[18px] font-semibold text-[#0A0D16]">
              ติดตามสถานะเรื่อง
            </h2>
            <p className="text-[14px] text-[#4B5565] leading-relaxed">
              กรอกรหัสติดตามที่ได้รับหลังส่งเรื่องเพื่อดูความคืบหน้าและคำตอบจากสภา
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runLookup(lookupCode);
            }}
            className="flex items-center gap-2"
          >
            <div className="relative flex-1">
              <MagnifyingGlass
                size={18}
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#667085]"
              />
              <label htmlFor="lookup-ticket-code" className="sr-only">
                รหัสติดตามเรื่อง
              </label>
              <input
                id="lookup-ticket-code"
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="กรอกรหัส เช่น SSM1001"
                className="w-full h-11 pl-11 pr-4 rounded-full bg-[#F8F9FC] focus:bg-white border border-[#D8DEE9] font-mono tabular-nums text-[14px] text-[#0A0D16] uppercase placeholder:normal-case placeholder:font-sans placeholder:text-[#667085] transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="h-11 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold shrink-0 transition-colors cursor-pointer"
            >
              {searching ? "ค้นหา..." : "ตรวจสอบ"}
            </button>
          </form>

          <p className="text-[12px] text-[#667085]">
            ตัวอย่างรหัสในระบบ{" "}
            <button
              type="button"
              onClick={() => {
                setLookupCode("SSM1001");
                runLookup("SSM1001");
              }}
              className="font-mono tabular-nums text-[#0B2499] font-semibold hover:underline cursor-pointer"
            >
              SSM1001
            </button>
          </p>

          {lookupError && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-[#FDECEC] border border-[#E11D2E]/25 text-[#B51220] text-[14px]"
            >
              {lookupError}
            </div>
          )}

          {foundTicket && (
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[14px] font-semibold text-[#0A0D16] tabular-nums">
                  {foundTicket.ticketCode}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-[12px] font-semibold ${
                    STATUS_LABEL[foundTicket.status].classes
                  }`}
                >
                  {STATUS_LABEL[foundTicket.status].text}
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-[12px] font-semibold text-[#0B2499]">
                  {foundTicket.category}
                </p>
                <h3 className="text-[16px] font-semibold text-[#0A0D16]">
                  {foundTicket.title}
                </h3>
                <p className="text-[14px] text-[#4B5565] leading-relaxed">
                  {foundTicket.detail}
                </p>
                {foundTicket.location && (
                  <p className="text-[13px] text-[#667085]">
                    บริเวณ {foundTicket.location}
                  </p>
                )}
                {foundTicket.attachmentUrl && (
                  <img
                    src={foundTicket.attachmentUrl}
                    alt="ภาพประกอบเรื่องที่แจ้ง"
                    className="mt-2 w-40 h-28 object-cover rounded-2xl border border-[#0A0D16]/10"
                  />
                )}
              </div>

              <div className="pt-3 border-t border-[#0A0D16]/8 space-y-1">
                <p className="text-[12px] font-semibold text-[#273046]">
                  การตอบกลับจากสภานักเรียน
                </p>
                <p className="text-[14px] text-[#0A0D16] leading-relaxed">
                  {foundTicket.councilReply ||
                    "รับเรื่องเข้าสู่ระบบแล้ว คณะกรรมการสภาจะอัปเดตความคืบหน้าในรหัสนี้"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
