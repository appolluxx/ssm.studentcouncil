"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle,
  LockSimple,
  ShieldCheck,
  WarningCircle,
} from "@phosphor-icons/react";
import type { PollItem } from "@/types/portal";

export function PollCard({
  initialPoll,
  isStandalone = false,
}: {
  initialPoll: PollItem;
  isStandalone?: boolean;
}) {
  const [poll, setPoll] = useState<PollItem>(initialPoll);
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");
  const [studentCode, setStudentCode] = useState<string>("");
  const [touchedCode, setTouchedCode] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [hasVotedThisSession, setHasVotedThisSession] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const digitsOnly = studentCode.replace(/\D/g, "");
  const isCodeValid = /^[0-9]{5}$/.test(digitsOnly);
  const showInlineCodeError = touchedCode && !isCodeValid;

  const selectedOption = poll.options.find((o) => o.id === selectedOptionId);
  const isClosed = Date.now() > Date.parse(poll.endsAt);

  const canShowTallies =
    poll.resultVisibility === "always" ||
    (poll.resultVisibility === "after_vote" && hasVotedThisSession) ||
    (poll.resultVisibility === "after_close" && isClosed);

  function handlePrepareConfirm(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setTouchedCode(true);

    if (!selectedOptionId) {
      setErrorMsg("กรุณาเลือกตัวเลือกที่ต้องการลงคะแนนก่อนยืนยัน");
      return;
    }
    if (!isCodeValid) {
      setErrorMsg("กรุณากรอกเลขประจำตัวนักเรียนเป็นตัวเลขให้ครบ 5 หลัก");
      return;
    }
    setConfirming(true);
  }

  async function handleConfirmVote() {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/votes/${poll.slug}/cast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentCode: digitsOnly,
          optionId: selectedOptionId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.message || "ไม่สามารถบันทึกคะแนนโหวตได้ กรุณาลองใหม่");
        setConfirming(false);
        return;
      }
      setPoll(data.poll);
      setHasVotedThisSession(true);
      setSuccessMsg(data.message || "บันทึกคะแนนโหวตเรียบร้อยแล้ว");
      setConfirming(false);
      setStudentCode("");
      setTouchedCode(false);
    } catch {
      setErrorMsg("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
      setConfirming(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-white rounded-[24px] border border-[#0A0D16]/8 overflow-hidden">
      {/* Header Band with Council Emblem */}
      <div className="p-4 sm:p-6 border-b border-[#0A0D16]/8 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <img
            src="/images/logo-council.png"
            alt="ตราสภานักเรียน"
            width={40}
            height={40}
            className="w-10 h-10 object-contain shrink-0 mt-0.5"
          />
          <div className="space-y-1">
            {isStandalone ? (
              <h1 className="text-[22px] md:text-[26px] font-semibold text-[#0A0D16] leading-tight">
                {poll.title}
              </h1>
            ) : (
              <h2 className="text-[19px] md:text-[22px] font-semibold text-[#0A0D16] leading-tight">
                <Link
                  href={`/votes/${poll.slug}`}
                  className="hover:text-[#0B2499] transition-colors"
                >
                  {poll.title}
                </Link>
              </h2>
            )}
            <p className="text-[14px] text-[#4B5565] leading-relaxed max-w-2xl">
              {poll.description}
            </p>
            {!isStandalone && (
              <Link
                href={`/votes/${poll.slug}`}
                className="inline-block text-[13px] font-medium text-[#0B2499] hover:underline pt-0.5"
              >
                เปิดหน้าเฉพาะรายการนี้เพื่อแชร์ลิงก์
              </Link>
            )}
          </div>
        </div>
        <div className="shrink-0 bg-[#F8F9FC] rounded-2xl border border-[#0A0D16]/6 px-4 py-2.5 text-left sm:text-right">
          <p className="text-[12px] text-[#667085]">ผู้ลงคะแนนแล้ว</p>
          <p className="font-mono text-[20px] font-semibold text-[#0B2499] tabular-nums">
            {poll.totalVotes} คน
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Ballot Form */}
        <form
          onSubmit={handlePrepareConfirm}
          className="lg:col-span-7 p-4 sm:p-6 space-y-5 lg:border-r border-[#0A0D16]/8"
        >
          <fieldset className="space-y-3" disabled={isClosed}>
            <legend className="text-[15px] font-semibold text-[#0A0D16] mb-1">
              {isClosed ? "รายการโหวตนี้ปิดรับลงคะแนนแล้ว" : "เลือกแบบที่ต้องการลงคะแนน"}
            </legend>
            {poll.options.map((opt) => {
              const checked = selectedOptionId === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3.5 p-4 rounded-2xl border cursor-pointer transition-colors duration-200 ${
                    checked
                      ? "border-[#0B2499] bg-[#EEF3FF]/65"
                      : "border-[#0A0D16]/8 bg-[#F8F9FC] hover:bg-[#EEF3FF]/35"
                  }`}
                >
                  <input
                    type="radio"
                    name={`poll-${poll.id}`}
                    value={opt.id}
                    checked={checked}
                    onChange={() => {
                      setSelectedOptionId(opt.id);
                      setConfirming(false);
                      setErrorMsg(null);
                    }}
                    className="mt-1 w-4 h-4 accent-[#0B2499]"
                  />
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[15px] font-semibold text-[#0A0D16]">
                      {opt.label}
                    </p>
                    <p className="text-[13px] text-[#4B5565] leading-relaxed">
                      {opt.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </fieldset>

          {!isClosed && (
            <>
              <div className="space-y-2">
                <label
                  htmlFor={`student-code-${poll.id}`}
                  className="block text-[14px] font-semibold text-[#0A0D16]"
                >
                  เลขประจำตัวนักเรียน 5 หลัก
                </label>
                <input
                  id={`student-code-${poll.id}`}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={8}
                  value={studentCode}
                  onChange={(e) => {
                    setStudentCode(e.target.value);
                    setConfirming(false);
                    setErrorMsg(null);
                  }}
                  onBlur={() => setTouchedCode(true)}
                  placeholder="ตัวอย่าง 54321"
                  aria-invalid={showInlineCodeError}
                  className={`w-full h-12 px-4 rounded-xl bg-white border text-[16px] font-mono tabular-nums text-[#0A0D16] placeholder:text-[#667085] ${
                    showInlineCodeError ? "border-[#E11D2E]" : "border-[#D8DEE9]"
                  }`}
                />
                {showInlineCodeError ? (
                  <p className="text-[13px] text-[#B51220]">
                    กรุณากรอกเลขประจำตัวนักเรียนเป็นตัวเลขครบ 5 หลัก (ระบบตัดช่องว่างและขีดให้อัตโนมัติ)
                  </p>
                ) : (
                  <p className="text-[12px] text-[#667085] flex items-center gap-1.5">
                    <LockSimple size={15} weight="regular" aria-hidden="true" />
                    <span>
                      โหวตลับ 100% ระบบตรวจสอบสิทธิ์เฉพาะการป้องกันโหวตซ้ำ ไม่ผูกชื่อกับตัวเลือกที่กด
                    </span>
                  </p>
                )}
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-4 rounded-2xl bg-[#FDECEC] border border-[#E11D2E]/25 text-[#B51220] text-[14px] flex items-start gap-2.5"
                >
                  <WarningCircle size={20} weight="regular" className="shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="p-4 rounded-2xl bg-[#E6F6EE] border border-[#0F633A]/20 text-[#0F633A] text-[14px] flex items-start gap-2.5"
                >
                  <CheckCircle size={20} weight="regular" className="shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{successMsg}</span>
                </div>
              )}

              {confirming && selectedOption ? (
                <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#0B2499]/25 space-y-3">
                  <p className="text-[14px] font-semibold text-[#0A0D16]">
                    ยืนยันการลงคะแนน (แก้ไขไม่ได้หลังส่ง)
                  </p>
                  <p className="text-[14px] text-[#273046]">
                    คุณกำลังเลือก{" "}
                    <span className="font-semibold text-[#0B2499]">
                      {selectedOption.label}
                    </span>{" "}
                    ด้วยรหัสนักเรียน{" "}
                    <span className="font-mono font-semibold tabular-nums">
                      {digitsOnly}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleConfirmVote}
                      className="h-10 sm:h-11 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-60 text-white text-[14px] font-semibold transition-colors cursor-pointer"
                    >
                      {submitting ? "กำลังบันทึกคะแนน..." : "ยืนยันส่งคะแนนโหวต"}
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setConfirming(false)}
                      className="h-10 sm:h-11 px-5 rounded-full bg-white border border-[#D8DEE9] hover:bg-[#F8F9FC] text-[#273046] text-[14px] font-medium transition-colors cursor-pointer"
                    >
                      กลับไปแก้ไข
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="submit"
                  className="w-full sm:w-auto h-11 sm:h-12 px-6 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[15px] font-semibold transition-colors cursor-pointer"
                >
                  ตรวจสอบและลงคะแนนโหวต
                </button>
              )}
            </>
          )}
        </form>

        {/* Right: Live Result Tally Bars */}
        <div className="lg:col-span-5 p-4 sm:p-6 bg-[#F8F9FC] space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-[#0A0D16]">
              ผลคะแนนปัจจุบัน
            </h3>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E6F6EE] text-[12px] font-semibold text-[#0F633A]">
              <ShieldCheck size={15} weight="regular" aria-hidden="true" />
              <span>โหวตลับ</span>
            </span>
          </div>

          {canShowTallies ? (
            <div className="space-y-4">
              {poll.options.map((opt) => {
                const pct =
                  poll.totalVotes > 0
                    ? Math.round((opt.votes / poll.totalVotes) * 100)
                    : 0;
                return (
                  <div key={opt.id} className="space-y-2">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-[14px] font-semibold text-[#0A0D16]">
                        {opt.label}
                      </p>
                      <p className="font-mono text-[13px] text-[#273046] tabular-nums shrink-0">
                        {opt.votes} คะแนน ({pct}%)
                      </p>
                    </div>
                    <div className="h-3 rounded-full bg-[#E6EAF2] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0B2499]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-white border border-[#0A0D16]/8 text-[14px] text-[#4B5565] leading-relaxed">
              {poll.resultVisibility === "after_vote"
                ? "ผลคะแนนจะแสดงทันทีหลังจากคุณลงคะแนนโหวตเรียบร้อยแล้ว"
                : "สภานักเรียนจะประกาศผลคะแนนอย่างเป็นทางการเมื่อปิดรับโหวต"}
            </div>
          )}

          <p className="text-[13px] text-[#4B5565] leading-relaxed pt-3 border-t border-[#0A0D16]/8">
            ระบบจำกัดสิทธิ์ 1 รหัสนักเรียนต่อ 1 ครั้ง และแยกตารางผู้ใช้สิทธิ์ออกจากบัตรลงคะแนนโดยสมบูรณ์
          </p>
        </div>
      </div>
    </section>
  );
}

export function VotesClient({ initialPolls }: { initialPolls: PollItem[] }) {
  return (
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 py-5 md:py-8 space-y-5 md:space-y-6">
      <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-1.5">
        <h1 className="text-[24px] md:text-[28px] font-semibold text-[#0A0D16] leading-tight">
          ระบบโหวตออนไลน์สภานักเรียน
        </h1>
        <p className="text-[14px] md:text-[15px] text-[#4B5565] leading-relaxed">
          มีส่วนร่วมตัดสินใจกิจกรรมโรงเรียนอย่างโปร่งใส ตรวจสอบสิทธิ์ฝั่งเซิร์ฟเวอร์และเก็บคะแนนแบบโหวตลับ
        </p>
      </div>

      {initialPolls.length === 0 ? (
        <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-8 sm:p-10 text-center space-y-2">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ยังไม่มีรายการโหวตที่เปิดอยู่ขณะนี้
          </p>
          <p className="text-[14px] text-[#4B5565]">
            ติดตามประกาศเปิดโหวตรอบถัดไปได้จากหน้าข่าวและปฏิทินกิจกรรม
          </p>
        </div>
      ) : (
        <div className="space-y-5 md:space-y-6">
          {initialPolls.map((poll) => (
            <PollCard key={poll.id} initialPoll={poll} />
          ))}
        </div>
      )}
    </div>
  );
}
