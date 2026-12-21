import Link from "next/link";
import { SITE_IDENTITY } from "@/lib/data/seed-data";

export function SiteFooter() {
  return (
    <footer className="bg-white border-t border-[#0A0D16]/8 mt-auto mb-16 md:mb-0">
      <div className="max-w-[1160px] mx-auto px-4 md:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#0A0D16]/8">
          {/* Brand Column with both official emblems */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/images/logo-council.png"
                alt="ตราสภานักเรียนโรงเรียนสุรศักดิ์มนตรี"
                width={40}
                height={40}
                className="w-10 h-10 object-contain"
              />
              <img
                src="/images/logo-school.png"
                alt="ตราโรงเรียนสุรศักดิ์มนตรี"
                width={36}
                height={36}
                className="w-9 h-9 object-contain"
              />
              <div className="leading-tight">
                <p className="text-[15px] font-semibold text-[#0A0D16]">
                  {SITE_IDENTITY.thaiName}
                </p>
                <p className="text-[12px] text-[#4B5565]">
                  {SITE_IDENTITY.englishName}
                </p>
              </div>
            </div>
            <p className="text-[14px] text-[#4B5565] leading-relaxed max-w-md">
              รุ่นที่ {SITE_IDENTITY.generation} ปีการศึกษา{" "}
              {SITE_IDENTITY.academicYearBe} สื่อกลางรับฟังความคิดเห็นและบริการนักเรียน
            </p>
            <p className="text-[12px] text-[#667085] leading-relaxed max-w-md">
              54 ถนน วิภาวดีรังสิต แขวงรัชดาภิเษก เขตดินแดง กรุงเทพมหานคร 10400
            </p>
          </div>

          {/* Portal Links */}
          <div className="md:col-span-4 space-y-2.5">
            <h2 className="text-[14px] font-semibold text-[#0A0D16]">
              บริการนักเรียน
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-[14px] text-[#4B5565]">
              <li>
                <Link href="/news" className="hover:text-[#0B2499] transition-colors">
                  ข่าวและประกาศ
                </Link>
              </li>
              <li>
                <Link href="/calendar" className="hover:text-[#0B2499] transition-colors">
                  ปฏิทินกิจกรรม
                </Link>
              </li>
              <li>
                <Link href="/votes" className="hover:text-[#0B2499] transition-colors">
                  ระบบโหวตออนไลน์
                </Link>
              </li>
              <li>
                <Link href="/feedback" className="hover:text-[#0B2499] transition-colors">
                  แจ้งปัญหาและข้อเสนอ
                </Link>
              </li>
              <li>
                <Link href="/houses" className="hover:text-[#0B2499] transition-colors">
                  คณะสีทั้ง 5 คณะ
                </Link>
              </li>
              <li>
                <Link href="/portfolios" className="hover:text-[#0B2499] transition-colors">
                  คลังพอร์ตรุ่นพี่
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-[#0B2499] transition-colors">
                  แผนที่อาคารเรียน
                </Link>
              </li>
              <li>
                <Link href="/camps" className="hover:text-[#0B2499] transition-colors">
                  ค่ายและกิจกรรม
                </Link>
              </li>
              <li>
                <Link href="/members" className="hover:text-[#0B2499] transition-colors">
                  ทำเนียบ ก.น. รุ่นที่ 55
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#0B2499] transition-colors">
                  ข้อมูลสภานักเรียน
                </Link>
              </li>
            </ul>
          </div>

          {/* Official Channels */}
          <div className="md:col-span-3 space-y-2.5">
            <h2 className="text-[14px] font-semibold text-[#0A0D16]">
              ช่องทางทางการ
            </h2>
            <ul className="space-y-2 text-[14px] text-[#4B5565]">
              <li>Instagram {SITE_IDENTITY.instagram}</li>
              <li>TikTok {SITE_IDENTITY.tiktok}</li>
              <li>Facebook {SITE_IDENTITY.facebook}</li>
              <li className="font-mono text-[13px]">ssm.studencouncil@gmail.com</li>
              <li className="pt-1">
                <Link
                  href="/privacy"
                  className="text-[#0B2499] font-medium hover:underline"
                >
                  นโยบายความเป็นส่วนตัว (PDPA)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px] text-[#667085]">
          <p>
            สภานักเรียนโรงเรียนสุรศักดิ์มนตรี รุ่นที่ 55 ปีการศึกษา 2569
          </p>
          <Link
            href="/admin"
            className="text-[#4B5565] hover:text-[#0B2499] font-medium transition-colors"
          >
            ระบบจัดการหลังบ้านสำหรับคณะกรรมการสภา
          </Link>
        </div>
      </div>
    </footer>
  );
}
