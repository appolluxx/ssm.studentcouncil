import type { Metadata } from "next";
import Link from "next/link";
import { Tent } from "@phosphor-icons/react/dist/ssr";
import { getPublicSnapshot } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ค่ายและกิจกรรมพัฒนาศักยภาพ",
  description: "รวมค่ายวิชาการ ค่ายภาวะผู้นำ และการแข่งขันสำหรับนักเรียนโรงเรียนสุรศักดิ์มนตรี",
};

export default function CampsPage() {
  const { camps } = getPublicSnapshot();

  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="text-[28px] font-semibold text-[#0A0D16]">
          ค่ายและกิจกรรมพัฒนาศักยภาพ
        </h1>
        <p className="text-[15px] text-[#4B5565]">
          รวบรวมค่ายภายในโรงเรียน โครงการพัฒนาผู้นำ และการแข่งขันที่น่าสนใจ
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {camps.map((camp) => (
          <article
            key={camp.id}
            className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E2E8FB] text-[#0B2499] flex items-center justify-center shrink-0">
                  <Tent size={20} weight="regular" aria-hidden="true" />
                </div>
                <p className="text-[13px] font-medium text-[#4B5565]">
                  {camp.organizer}
                </p>
              </div>
              <h2 className="text-[19px] font-semibold text-[#0A0D16]">
                {camp.title}
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[14px] pt-1">
                <div>
                  <dt className="text-[12px] text-[#667085]">กลุ่มเป้าหมาย</dt>
                  <dd className="font-medium text-[#0A0D16]">{camp.targetGrades}</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-[#667085]">กำหนดการ</dt>
                  <dd className="font-medium text-[#0A0D16]">{camp.deadlineLabel}</dd>
                </div>
              </dl>
              <div className="flex flex-wrap gap-2 pt-1">
                {camp.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg bg-[#F5F7FA] text-[12px] font-medium text-[#273046]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#0A0D16]/8">
              <Link
                href={camp.applyUrl}
                className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] text-white text-[14px] font-semibold transition-colors"
              >
                ดูรายละเอียดกิจกรรม
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
