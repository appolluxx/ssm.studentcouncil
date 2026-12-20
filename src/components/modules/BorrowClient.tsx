"use client";

import { useState } from "react";
import {
  Basketball,
  CheckCircle,
  QrCode,
  Umbrella,
  WarningCircle,
} from "@phosphor-icons/react";
import type { BorrowItem } from "@/types/portal";

export function BorrowClient({ initialItems }: { initialItems: BorrowItem[] }) {
  const [items, setItems] = useState<BorrowItem[]>(initialItems);
  const [selectedCode, setSelectedCode] = useState<string>(
    initialItems[0]?.itemCode || "UMB-001"
  );
  const [studentCode, setStudentCode] = useState("");
  const [loadingCode, setLoadingCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const selectedItem = items.find((i) => i.itemCode === selectedCode);

  async function executeAction(itemCode: string, action: "checkout" | "return") {
    setFeedback(null);
    setLoadingCode(itemCode);

    try {
      const res = await fetch("/api/borrow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemCode,
          action,
          studentCode: action === "checkout" ? studentCode : "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.message || "ดำเนินการไม่สำเร็จ กรุณาลองใหม่",
        });
        return;
      }

      setItems((prev) =>
        prev.map((item) => (item.itemCode === data.item.itemCode ? data.item : item))
      );
      setFeedback({ type: "ok", text: data.message });
      if (action === "checkout") {
        setStudentCode("");
      }
    } catch {
      setFeedback({
        type: "error",
        text: "ไม่สามารถเชื่อมต่อระบบได้ กรุณาลองใหม่อีกครั้ง",
      });
    } finally {
      setLoadingCode(null);
    }
  }

  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-[28px] font-semibold text-[#0A0D16]">
          ระบบยืมคืนอุปกรณ์ QR สภานักเรียน
        </h1>
        <p className="text-[15px] text-[#4B5565]">
          ตรวจสอบสถานะร่มและอุปกรณ์กีฬาแบบเรียลไทม์ พร้อมลงบันทึกยืมหรือคืนด้วยรหัสประจำตัวนักเรียน 5 หลัก
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`p-4 rounded-2xl text-[14px] flex items-start gap-2.5 ${
            feedback.type === "error"
              ? "bg-[#FDECEC] border border-[#E11D2E]/25 text-[#B51220]"
              : "bg-[#E6F6EE] border border-[#0F633A]/20 text-[#0F633A]"
          }`}
        >
          {feedback.type === "error" ? (
            <WarningCircle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <CheckCircle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Action Panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E2E8FB] text-[#0B2499] flex items-center justify-center shrink-0">
              <QrCode size={20} weight="regular" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[18px] font-semibold text-[#0A0D16]">
                ทำรายการยืมหรือคืน
              </h2>
              <p className="text-[13px] text-[#4B5565]">
                เลือกรหัสอุปกรณ์จากการ์ดด้านขวาหรือระบุรหัส QR
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="borrow-item-code"
              className="block text-[14px] font-semibold text-[#0A0D16]"
            >
              รหัสอุปกรณ์
            </label>
            <select
              id="borrow-item-code"
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] font-mono text-[14px] text-[#0A0D16]"
            >
              {items.map((item) => (
                <option key={item.id} value={item.itemCode}>
                  {item.itemCode} {item.name} ({item.status === "available" ? "พร้อมยืม" : "ถูกยืมอยู่"})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="borrow-student-code"
              className="block text-[14px] font-semibold text-[#0A0D16]"
            >
              เลขประจำตัวนักเรียน 5 หลัก (สำหรับกดยืม)
            </label>
            <input
              id="borrow-student-code"
              type="text"
              inputMode="numeric"
              maxLength={8}
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              placeholder="ตัวอย่าง 54321"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] font-mono text-[15px] tabular-nums text-[#0A0D16] placeholder:text-[#667085]"
            />
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              disabled={loadingCode !== null || selectedItem?.status !== "available"}
              onClick={() => executeAction(selectedCode, "checkout")}
              className="flex-1 h-11 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-45 text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              {loadingCode === selectedCode ? "กำลังบันทึก..." : "ยืนยันยืมอุปกรณ์"}
            </button>
            <button
              type="button"
              disabled={loadingCode !== null || selectedItem?.status !== "borrowed"}
              onClick={() => executeAction(selectedCode, "return")}
              className="flex-1 h-11 px-5 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] disabled:opacity-45 text-[#0A0D16] border border-[#D8DEE9] text-[14px] font-semibold transition-colors cursor-pointer"
            >
              บันทึกคืนอุปกรณ์
            </button>
          </div>
        </div>

        {/* Right: Live Inventory Grid */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map((item) => {
            const available = item.status === "available";
            const isSelected = item.itemCode === selectedCode;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedCode(item.itemCode)}
                className={`bg-white rounded-2xl border p-5 space-y-3 cursor-pointer transition-colors duration-200 ${
                  isSelected
                    ? "border-[#0B2499]"
                    : "border-[#0A0D16]/8 hover:border-[#0B2499]/35"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 font-mono text-[13px] font-semibold text-[#0B2499] tabular-nums">
                    {item.category === "umbrella" ? (
                      <Umbrella size={17} aria-hidden="true" />
                    ) : (
                      <Basketball size={17} aria-hidden="true" />
                    )}
                    <span>{item.itemCode}</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-[12px] font-semibold ${
                      available
                        ? "bg-[#E6F6EE] text-[#0F633A]"
                        : "bg-[#FEF5DB] text-[#946200]"
                    }`}
                  >
                    {available ? "พร้อมยืม" : "กำลังถูกยืม"}
                  </span>
                </div>

                <div>
                  <h3 className="text-[16px] font-semibold text-[#0A0D16]">
                    {item.name}
                  </h3>
                  <p className="text-[13px] text-[#4B5565]">
                    จุดรับคืน {item.locationNote}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#0A0D16]/6 text-[12px] text-[#667085] flex items-center justify-between">
                  <span>สภาพ {item.condition}</span>
                  {item.borrowedByMasked && (
                    <span className="font-mono text-[#946200] tabular-nums">
                      ผู้ยืม {item.borrowedByMasked}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
