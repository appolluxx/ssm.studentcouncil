import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-[640px] mx-auto px-4 py-20 text-center space-y-5">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white border border-[#0A0D16]/10 mx-auto">
        <img
          src="/images/logo-council.png"
          alt="ตราสภานักเรียน"
          width={44}
          height={44}
          className="w-11 h-11 object-contain"
        />
      </div>
      <div className="space-y-2">
        <p className="font-mono text-[14px] text-[#0B2499] font-medium tabular-nums">
          404
        </p>
        <h1 className="text-[28px] font-semibold text-[#0A0D16] leading-snug">
          ไม่พบหน้าที่คุณต้องการ
        </h1>
        <p className="text-[15px] text-[#4B5565] leading-relaxed">
          ลิงก์นี้อาจถูกย้ายหรือยังไม่ได้เผยแพร่อย่างเป็นทางการ คุณสามารถกลับไปหน้าแรกเพื่อเลือกบริการที่ต้องการได้ทันที
        </p>
      </div>
      <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center justify-center h-11 px-6 rounded-xl bg-[#0B2499] text-white text-[14px] font-semibold hover:bg-[#091D7D] transition-colors"
        >
          กลับหน้าแรก
        </Link>
        <Link
          href="/news"
          className="inline-flex items-center justify-center h-11 px-6 rounded-xl bg-white border border-[#D8DEE9] text-[#0A0D16] text-[14px] font-medium hover:bg-[#F5F7FA] transition-colors"
        >
          ดูข่าวและประกาศทั้งหมด
        </Link>
      </div>
    </div>
  );
}
