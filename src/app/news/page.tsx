import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSnapshot } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ข่าวและประกาศทั้งหมด",
  description: "รวมข่าวสาร โปสเตอร์ประชาสัมพันธ์ และประกาศจากสภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
};

export default function NewsListPage() {
  const { news } = getPublicSnapshot();

  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-[28px] font-semibold text-[#0A0D16]">
            ข่าวและประกาศจากสภา
          </h1>
          <p className="text-[15px] text-[#4B5565]">
            ประกาศที่ผ่านการตรวจสอบและอนุมัติแล้วจำนวน {news.length} รายการ
          </p>
        </div>
        <Link
          href="/"
          className="text-[14px] font-medium text-[#0B2499] hover:underline"
        >
          กลับหน้าแรก
        </Link>
      </div>

      {news.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-10 text-center">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ยังไม่มีข่าวประกาศที่เผยแพร่ในขณะนี้
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {news.map((item) => (
            <Link
              key={item.id}
              href={`/news/${item.slug}`}
              className="group bg-white rounded-2xl border border-[#0A0D16]/8 hover:border-[#0B2499]/35 overflow-hidden flex flex-col transition-colors duration-200"
            >
              <div className="aspect-[4/5] w-full bg-[#EBEEF5] overflow-hidden">
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <span className="text-[12px] font-semibold text-[#0B2499]">
                    {item.category}
                  </span>
                  <h2 className="text-[16px] font-semibold text-[#0A0D16] leading-snug group-hover:text-[#0B2499] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-[13px] text-[#4B5565] line-clamp-3 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
                <p className="text-[12px] font-mono text-[#667085] tabular-nums pt-2 border-t border-[#0A0D16]/6">
                  {item.specDate}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
