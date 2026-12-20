"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Portal error boundary:", error);
  }, [error]);

  return (
    <div className="max-w-[640px] mx-auto px-4 py-20 text-center space-y-5">
      <h1 className="text-[24px] font-semibold text-[#0A0D16]">
        เกิดข้อผิดพลาดระหว่างโหลดหน้านี้
      </h1>
      <p className="text-[15px] text-[#4B5565]">
        ระบบไม่สามารถแสดงข้อมูลได้ชั่วคราว กรุณาลองโหลดใหม่อีกครั้งหรือกลับไปหน้าแรก
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center justify-center h-11 px-6 rounded-xl bg-[#0B2499] text-white text-[14px] font-semibold hover:bg-[#091D7D] transition-colors cursor-pointer"
        >
          ลองโหลดใหม่
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center h-11 px-6 rounded-xl bg-white border border-[#D8DEE9] text-[#0A0D16] text-[14px] font-medium hover:bg-[#F5F7FA] transition-colors"
        >
          กลับหน้าแรก
        </Link>
      </div>
    </div>
  );
}
