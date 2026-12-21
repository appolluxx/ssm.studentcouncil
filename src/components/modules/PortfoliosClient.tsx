"use client";

import { useMemo, useState } from "react";
import {
  Briefcase,
  CheckCircle,
  FilePdf,
  MagnifyingGlass,
  Plus,
  ShieldCheck,
  WarningCircle,
} from "@phosphor-icons/react";
import type { PortfolioItem } from "@/types/portal";

export function PortfoliosClient({ portfolios }: { portfolios: PortfolioItem[] }) {
  const [query, setQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [showSubmitForm, setShowSubmitForm] = useState(false);

  const [ownerDisplayName, setOwnerDisplayName] = useState("");
  const [graduationYearBe, setGraduationYearBe] = useState("2569");
  const [university, setUniversity] = useState("");
  const [faculty, setFaculty] = useState("");
  const [admissionRound, setAdmissionRound] = useState("รอบที่ 1 Portfolio");
  const [fileUrl, setFileUrl] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitBanner, setSubmitBanner] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const years = useMemo(() => {
    const unique = Array.from(
      new Set(portfolios.map((p) => String(p.graduationYearBe)))
    ).sort((a, b) => Number(b) - Number(a));
    return ["all", ...unique];
  }, [portfolios]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return portfolios.filter((pf) => {
      const yrOk =
        selectedYear === "all" || String(pf.graduationYearBe) === selectedYear;
      const qOk =
        !q ||
        pf.faculty.toLowerCase().includes(q) ||
        pf.university.toLowerCase().includes(q) ||
        pf.ownerDisplayName.toLowerCase().includes(q) ||
        pf.admissionRound.toLowerCase().includes(q);
      return yrOk && qOk;
    });
  }, [portfolios, query, selectedYear]);

  async function handleSubmitPortfolio(e: React.FormEvent) {
    e.preventDefault();
    setSubmitBanner(null);

    if (!pdfFile && !fileUrl.trim()) {
      setSubmitBanner({
        type: "error",
        text: "กรุณาเลือกไฟล์ PDF หรือวางลิงก์ Google Drive / PDF ของพอร์ตโฟลิโอ",
      });
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("ownerDisplayName", ownerDisplayName.trim());
      formData.append("graduationYearBe", graduationYearBe.trim());
      formData.append("university", university.trim());
      formData.append("faculty", faculty.trim());
      formData.append("admissionRound", admissionRound.trim());
      formData.append("fileUrl", fileUrl.trim());
      formData.append("consentConfirmed", String(consentConfirmed));
      if (pdfFile) {
        formData.append("file", pdfFile);
      }

      const res = await fetch("/api/portfolios/submit", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setSubmitBanner({
          type: "error",
          text: json.message || "ไม่สามารถส่งพอร์ตโฟลิโอได้",
        });
        return;
      }

      setSubmitBanner({
        type: "ok",
        text:
          json.message ||
          "ส่งพอร์ตโฟลิโอเข้าคิวอนุมัติของสภานักเรียนเรียบร้อยแล้ว",
      });
      setOwnerDisplayName("");
      setUniversity("");
      setFaculty("");
      setFileUrl("");
      setPdfFile(null);
      setConsentConfirmed(false);
    } catch {
      setSubmitBanner({
        type: "error",
        text: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 py-5 md:py-8 space-y-5 md:space-y-6">
      {/* Education Hub Header Shell + PDPA Notice + Filters */}
      <section
        aria-label="คลังพอร์ตโฟลิโอรุ่นพี่"
        className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-4 sm:space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="space-y-1">
            <h1 className="text-[24px] md:text-[28px] font-semibold text-[#0A0D16] leading-tight">
              คลังพอร์ตโฟลิโอรุ่นพี่ ส.ศ.ม.
            </h1>
            <p className="text-[14px] md:text-[15px] text-[#4B5565] leading-relaxed">
              ตัวอย่างแฟ้มสะสมผลงานสำหรับแนะแนวรุ่นน้อง เผยแพร่เฉพาะผลงานที่เจ้าของให้ความยินยอมแล้วเท่านั้น
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowSubmitForm((prev) => !prev);
              setSubmitBanner(null);
            }}
            className="inline-flex items-center justify-center gap-2 h-10 sm:h-11 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Plus size={17} aria-hidden="true" />
            <span>{showSubmitForm ? "ปิดฟอร์มส่งพอร์ต" : "ส่งพอร์ตโฟลิโอรุ่นพี่ (PDF)"}</span>
          </button>
        </div>

        <div className="rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 p-3.5 sm:p-4 flex items-start gap-3">
          <ShieldCheck
            size={20}
            weight="regular"
            className="text-[#0F633A] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-[13px] sm:text-[14px] text-[#273046] leading-relaxed">
            ทุกผลงานในคลังต้องได้รับการยืนยันความยินยอมจากรุ่นพี่เจ้าของพอร์ตและตรวจสอบข้อมูลส่วนบุคคลก่อนเผยแพร่ รุ่นพี่สามารถกดปุ่มด้านบนเพื่อส่งไฟล์ PDF เข้าคิวอนุมัติได้ทันที
          </p>
        </div>

        <div className="pt-3 border-t border-[#0A0D16]/6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlass
              size={18}
              aria-hidden="true"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#667085]"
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
              className="w-full h-11 pl-11 pr-4 rounded-full bg-[#F8F9FC] focus:bg-white border border-[#D8DEE9] text-[14px] text-[#0A0D16] placeholder:text-[#667085] transition-colors"
            />
          </div>
          <div
            role="tablist"
            aria-label="กรองตามรุ่นปี"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap"
          >
            {years.map((yr) => {
              const selected = yr === selectedYear;
              return (
                <button
                  key={yr}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedYear(yr)}
                  className={`h-9 sm:h-10 px-4 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 tabular-nums cursor-pointer transition-colors ${
                    selected
                      ? "bg-[#0B2499] text-white font-semibold"
                      : "bg-[#F8F9FC] border border-[#0A0D16]/8 text-[#273046] hover:bg-[#E2E8FB]"
                  }`}
                >
                  {yr === "all" ? "ทุกรุ่นปี" : `รุ่นปี ${yr}`}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Public Senior Portfolio Submission Form -> Admin Approval Queue */}
      {showSubmitForm && (
        <section
          aria-label="แบบฟอร์มส่งพอร์ตโฟลิโอรุ่นพี่"
          className="bg-white rounded-[24px] border border-[#0B2499]/25 p-4 sm:p-6 space-y-5"
        >
          <div className="space-y-1 pb-3 border-b border-[#0A0D16]/8">
            <h2 className="text-[18px] font-semibold text-[#0A0D16]">
              แบ่งปันพอร์ตโฟลิโอให้น้องๆ ส.ศ.ม.
            </h2>
            <p className="text-[14px] text-[#4B5565]">
              ผลงานที่ส่งเข้ามาจะเข้าสู่คิวตรวจสอบของสภานักเรียนก่อนเผยแพร่บนหน้าเว็บสาธารณะ
            </p>
          </div>

          {submitBanner && (
            <div
              role={submitBanner.type === "error" ? "alert" : "status"}
              className={`p-4 rounded-2xl text-[14px] flex items-start gap-2.5 ${
                submitBanner.type === "error"
                  ? "bg-[#FDECEC] border border-[#E11D2E]/25 text-[#B51220]"
                  : "bg-[#E6F6EE] border border-[#0F633A]/20 text-[#0F633A]"
              }`}
            >
              {submitBanner.type === "error" ? (
                <WarningCircle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <CheckCircle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span>{submitBanner.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmitPortfolio} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="pf-owner"
                  className="block text-[13px] font-semibold text-[#0A0D16]"
                >
                  ชื่อหรือนามแฝงรุ่นพี่ *
                </label>
                <input
                  id="pf-owner"
                  type="text"
                  required
                  value={ownerDisplayName}
                  onChange={(e) => setOwnerDisplayName(e.target.value)}
                  placeholder="เช่น พี่ต้นกล้า รุ่น 54"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pf-year"
                  className="block text-[13px] font-semibold text-[#0A0D16]"
                >
                  ปีที่จบการศึกษา (พ.ศ.) *
                </label>
                <input
                  id="pf-year"
                  type="number"
                  required
                  min={2555}
                  max={2580}
                  value={graduationYearBe}
                  onChange={(e) => setGraduationYearBe(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px] font-mono tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pf-uni"
                  className="block text-[13px] font-semibold text-[#0A0D16]"
                >
                  มหาวิทยาลัย *
                </label>
                <input
                  id="pf-uni"
                  type="text"
                  required
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  placeholder="เช่น จุฬาลงกรณ์มหาวิทยาลัย / มหาวิทยาลัยเกษตรศาสตร์"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pf-faculty"
                  className="block text-[13px] font-semibold text-[#0A0D16]"
                >
                  คณะ / สาขาวิชา *
                </label>
                <input
                  id="pf-faculty"
                  type="text"
                  required
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  placeholder="เช่น คณะวิศวกรรมศาสตร์ สาขาวิศวกรรมคอมพิวเตอร์"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pf-round"
                  className="block text-[13px] font-semibold text-[#0A0D16]"
                >
                  รอบที่สอบติด (TCAS)
                </label>
                <select
                  id="pf-round"
                  value={admissionRound}
                  onChange={(e) => setAdmissionRound(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                >
                  <option value="รอบที่ 1 Portfolio">รอบที่ 1 Portfolio</option>
                  <option value="รอบที่ 2 Quota">รอบที่ 2 Quota</option>
                  <option value="รอบที่ 3 Admission">รอบที่ 3 Admission</option>
                  <option value="รอบที่ 4 Direct Admission">รอบที่ 4 Direct Admission</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pf-file"
                  className="block text-[13px] font-semibold text-[#0A0D16]"
                >
                  อัปโหลดไฟล์ PDF (ไม่เกิน 15 MB)
                </label>
                <input
                  id="pf-file"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                  className="w-full h-11 px-3 py-2 rounded-xl bg-[#F8F9FC] border border-[#D8DEE9] text-[13px] text-[#273046]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="pf-url"
                className="block text-[13px] font-semibold text-[#0A0D16]"
              >
                หรือวางลิงก์ไฟล์ PDF / Google Drive (กรณีไม่ได้อัปโหลดไฟล์ด้านบน)
              </label>
              <input
                id="pf-url"
                type="url"
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/..."
                className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
              />
            </div>

            <label className="flex items-start gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={consentConfirmed}
                onChange={(e) => setConsentConfirmed(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#0B2499]"
              />
              <span className="text-[13px] text-[#273046] leading-relaxed">
                ข้าพเจ้ายืนยันว่าเป็นเจ้าของผลงานหรือได้รับความยินยอมอย่างชัดเจน และยินยอมให้สภานักเรียนโรงเรียนสุรศักดิ์มนตรีเผยแพร่พอร์ตโฟลิโอนี้เพื่อเป็นแนวทางแก่นักเรียนรุ่นน้อง (กรุณาปิดบังเลขบัตรประชาชน เบอร์โทร และที่อยู่ส่วนตัวในไฟล์ก่อนส่ง)
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-50 text-white text-[14px] font-semibold cursor-pointer transition-colors"
              >
                <FilePdf size={18} aria-hidden="true" />
                <span>{submitting ? "กำลังส่งข้อมูล..." : "ส่งพอร์ตเข้าคิวอนุมัติ"}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSubmitForm(false)}
                className="h-11 px-5 rounded-full bg-[#F8F9FC] border border-[#0A0D16]/8 hover:bg-[#E2E8FB] text-[#273046] text-[14px] font-medium transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
            </div>
          </form>
        </section>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-8 sm:p-10 text-center space-y-3">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            {portfolios.length === 0
              ? "ยังไม่มีพอร์ตโฟลิโอที่เผยแพร่ในคลัง"
              : "ไม่พบพอร์ตโฟลิโอที่ตรงกับคำค้นหา"}
          </p>
          {portfolios.length === 0 ? (
            <button
              type="button"
              onClick={() => setShowSubmitForm(true)}
              className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              <Plus size={16} aria-hidden="true" />
              <span>เป็นคนแรกที่ส่งพอร์ตโฟลิโอรุ่นพี่</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedYear("all");
              }}
              className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              แสดงพอร์ตโฟลิโอทั้งหมด
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filtered.map((pf) => (
            <article
              key={pf.id}
              className="bg-white rounded-[24px] border border-[#0A0D16]/8 hover:border-[#0B2499]/30 transition-colors p-4 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#0B2499] flex items-center justify-center shrink-0">
                    <Briefcase size={20} weight="regular" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-[12px] font-semibold text-[#0B2499] bg-[#EEF3FF] px-3 py-1 rounded-full tabular-nums">
                    รุ่นปี {pf.graduationYearBe}
                  </span>
                </div>

                <div className="space-y-1">
                  <h2 className="text-[17px] sm:text-[18px] font-semibold text-[#0A0D16] leading-snug">
                    {pf.faculty}
                  </h2>
                  <p className="text-[14px] text-[#273046]">{pf.university}</p>
                  <p className="text-[13px] text-[#4B5565]">{pf.ownerDisplayName}</p>
                </div>
              </div>

              <div className="pt-3.5 border-t border-[#0A0D16]/8 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[13px] text-[#667085]">{pf.admissionRound}</span>
                <a
                  href={pf.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[13px] font-semibold transition-colors"
                >
                  เปิดดูไฟล์ PDF
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
