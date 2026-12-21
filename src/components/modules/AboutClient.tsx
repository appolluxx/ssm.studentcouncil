"use client";

import Link from "next/link";
import {
  BookOpenText,
  EnvelopeSimple,
  FilePdf,
  GraduationCap,
  InstagramLogo,
  MapPin,
  Quotes,
  UsersThree,
} from "@phosphor-icons/react";
import type { MemberItem, SiteIdentity } from "@/types/portal";

interface AboutClientProps {
  advisors: MemberItem[];
  identity: SiteIdentity;
}

const COUNCIL_DUTIES = [
  "ผลักดันและสนับสนุนกิจกรรมต่าง ๆ ของนักเรียน",
  "จัดโครงการและกิจกรรมที่สอดคล้องกับนโยบายโรงเรียน",
  "ส่งเสริมคุณธรรม จริยธรรม และคุณลักษณะอันพึงประสงค์ของนักเรียน",
  "เป็นกระบอกเสียงและตัวแทนของนักเรียนในการแสดงความคิดเห็น",
  "ประสานงานและร่วมมือกับหน่วยงานทั้งภายในและภายนอกโรงเรียน",
  "เพื่อพัฒนาโรงเรียนและนักเรียนให้ก้าวทันสังคมในยุคปัจจุบัน",
] as const;

export function AboutClient({ advisors, identity }: AboutClientProps) {
  return (
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 py-5 md:py-8 space-y-5 md:space-y-6">
      {/* Card 1: Council Identity Header & History */}
      <section
        aria-labelledby="about-history-heading"
        className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-5 sm:p-6 md:p-7 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#0A0D16]/6">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <img
                src="/images/logo-council.png"
                alt="ตราสภานักเรียนโรงเรียนสุรศักดิ์มนตรี"
                width={48}
                height={48}
                className="w-11 h-11 sm:w-12 sm:h-12 object-contain"
              />
              <img
                src="/images/logo-school.png"
                alt="ตราโรงเรียนสุรศักดิ์มนตรี"
                width={44}
                height={44}
                className="w-10 h-10 sm:w-11 sm:h-11 object-contain"
              />
            </div>
            <div className="min-w-0 space-y-0.5">
              <h1 className="text-[24px] md:text-[28px] font-semibold text-[#0A0D16] leading-tight">
                ข้อมูลสภานักเรียน
              </h1>
              <p className="text-[13px] sm:text-[14px] text-[#4B5565] leading-snug">
                {identity.thaiName} ({identity.englishName})
              </p>
            </div>
          </div>

          <span className="inline-flex items-center self-start sm:self-center h-8 px-3.5 rounded-full bg-[#EEF3FF] text-[#0B2499] text-[12px] font-semibold font-mono tabular-nums shrink-0">
            รุ่นที่ {identity.generation} ปีการศึกษา {identity.academicYearBe}
          </span>
        </div>

        <div className="space-y-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#EEF3FF] text-[#0B2499] flex items-center justify-center shrink-0">
              <BookOpenText size={18} weight="regular" aria-hidden="true" />
            </div>
            <h2
              id="about-history-heading"
              className="text-[18px] md:text-[20px] font-semibold text-[#0A0D16]"
            >
              ความเป็นมาสภานักเรียน
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            <div className="bg-[#F8F9FC] rounded-2xl border border-[#0A0D16]/6 p-4 sm:p-5">
              <p className="text-[14px] sm:text-[15px] text-[#273046] leading-relaxed">
                สภานักเรียนโรงเรียนสุรศักดิ์มนตรี
                จัดตั้งขึ้นเพื่อส่งเสริมให้นักเรียนได้มีส่วนร่วมในการพัฒนากิจกรรมต่าง ๆ
                ของโรงเรียน ฝึกฝนภาวะผู้นำ ความรับผิดชอบ เสริมสร้างประชาธิปไตย
                และเป็นตัวแทนของนักเรียนในการเสนอความคิดเห็นและแก้ไขปัญหาร่วมกับโรงเรียน
              </p>
            </div>
            <div className="bg-[#F8F9FC] rounded-2xl border border-[#0A0D16]/6 p-4 sm:p-5">
              <p className="text-[14px] sm:text-[15px] text-[#273046] leading-relaxed">
                สภานักเรียนถือกำเนิดขึ้นจากเจตนารมณ์ของคณะผู้บริหาร ครู และนักเรียน
                ที่ต้องการสร้างองค์กรนักเรียนที่เข้มแข็ง โดยยึดหลักความซื่อสัตย์
                มีวินัย และเสียสละ เพื่อประโยชน์ของเพื่อนนักเรียนและโรงเรียนเป็นสำคัญ
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Card 2: Student Council Committee (ก.น.), 6 Duties & School Identity */}
      <section
        aria-labelledby="about-kn-heading"
        className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-5 sm:p-6 md:p-7 space-y-5"
      >
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#EEF3FF] text-[#0B2499] flex items-center justify-center shrink-0">
              <UsersThree size={18} weight="regular" aria-hidden="true" />
            </div>
            <h2
              id="about-kn-heading"
              className="text-[18px] md:text-[20px] font-semibold text-[#0A0D16] leading-snug"
            >
              คณะกรรมการสภานักเรียนโรงเรียนสุรศักดิ์มนตรี (ก.น.)
            </h2>
          </div>
          <p className="text-[14px] sm:text-[15px] text-[#273046] leading-relaxed">
            คณะกรรมการนักเรียนโรงเรียนสุรศักดิ์มนตรี หรือ ก.น. (KN)
            เป็นองค์กรนักเรียนที่ทำหน้าที่เป็นผู้นำและผู้แทนของนักเรียนสุรศักดิ์มนตรีทุกคน
            โดยมาจากการเลือกตั้งอย่างเป็นธรรมและโปร่งใส
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COUNCIL_DUTIES.map((duty, index) => (
            <li
              key={duty}
              className="bg-[#F8F9FC] rounded-2xl border border-[#0A0D16]/6 p-4 flex items-start gap-3"
            >
              <span className="w-7 h-7 rounded-full bg-[#EEF3FF] text-[#0B2499] font-mono text-[13px] font-semibold tabular-nums flex items-center justify-center shrink-0">
                {index + 1}
              </span>
              <p className="text-[14px] text-[#0A0D16] leading-relaxed">
                {duty}
              </p>
            </li>
          ))}
        </ol>

        <div className="rounded-2xl bg-[#FEF9E7] border border-[#D4A900]/35 p-4 sm:p-5 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-full bg-[#F5C400] text-[#0A0D16] flex items-center justify-center shrink-0">
            <Quotes size={18} weight="regular" aria-hidden="true" />
          </div>
          <div className="space-y-1 min-w-0">
            <p className="text-[12px] font-semibold text-[#7A5000]">
              อัตลักษณ์ลูกสุรศักดิ์มนตรี
            </p>
            <p className="text-[15px] sm:text-[16px] font-semibold text-[#0A0D16] leading-relaxed">
              “ลูกสุรศักดิ์มนตรี เป็นลูกที่ดีของพ่อแม่ เป็นศิษย์ที่ดีของครูอาจารย์
              และเป็นคนดีของสังคม”
            </p>
          </div>
        </div>
      </section>

      {/* Card 3: School Executives & Council Advisors */}
      <section
        aria-labelledby="about-advisors-heading"
        className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-5 sm:p-6 md:p-7 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#0A0D16]/6">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#EEF3FF] text-[#0B2499] flex items-center justify-center shrink-0 mt-0.5">
              <GraduationCap size={18} weight="regular" aria-hidden="true" />
            </div>
            <div className="space-y-0.5">
              <h2
                id="about-advisors-heading"
                className="text-[18px] md:text-[20px] font-semibold text-[#0A0D16]"
              >
                คณะผู้บริหารและครูที่ปรึกษาสภานักเรียน
              </h2>
              <p className="text-[13px] sm:text-[14px] text-[#4B5565]">
                ผู้กำกับดูแลและให้คำปรึกษาการดำเนินงานสภานักเรียน รุ่นที่{" "}
                <span className="font-mono tabular-nums">{identity.generation}</span>
              </p>
            </div>
          </div>

          <span className="inline-flex items-center self-start sm:self-center h-8 px-3.5 rounded-full bg-[#F8F9FC] border border-[#0A0D16]/8 text-[#4B5565] text-[12px] font-semibold font-mono tabular-nums shrink-0">
            {advisors.length} ท่าน
          </span>
        </div>

        {advisors.length === 0 ? (
          <div className="bg-[#F8F9FC] rounded-2xl p-6 text-center text-[14px] text-[#4B5565]">
            ยังไม่มีข้อมูลคณะผู้บริหารและครูที่ปรึกษาในระบบ
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 md:gap-4">
            {advisors.map((advisor) => {
              const isDirector = advisor.id === "m-dir";
              return (
                <article
                  key={advisor.id}
                  className={`rounded-2xl p-4 flex items-center gap-4 border ${
                    isDirector
                      ? "bg-[#FEF9E7]/70 border-[#D4A900]/45"
                      : "bg-[#F8F9FC] border-[#0A0D16]/6"
                  }`}
                >
                  <div className="w-[68px] h-[88px] rounded-xl overflow-hidden bg-[#EBEEF5] border border-[#0A0D16]/10 shrink-0 flex items-center justify-center">
                    {advisor.photoUrl ? (
                      <img
                        src={advisor.photoUrl}
                        alt={advisor.fullName}
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span className="text-[18px] font-semibold text-[#0B2499]">
                        {advisor.fullName.slice(0, 2)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-[15px] font-semibold text-[#0A0D16] leading-snug">
                      {advisor.fullName}
                    </h3>
                    <p className="text-[13px] font-medium text-[#0B2499] leading-snug">
                      {advisor.position}
                    </p>
                    <p className="text-[12px] text-[#667085] leading-snug">
                      {advisor.department}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Card 4: Constitution Document + Official Contact (2-Column Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6">
        {/* Left: Council Constitution (2568 Revision) */}
        <section
          aria-labelledby="about-charter-heading"
          className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="w-10 h-10 rounded-full bg-[#EEF3FF] text-[#0B2499] flex items-center justify-center shrink-0">
                <FilePdf size={20} weight="regular" aria-hidden="true" />
              </div>
              <span className="inline-flex items-center h-7 px-3 rounded-full bg-[#FEF5CC] text-[#7A5000] text-[12px] font-semibold tabular-nums">
                เอกสาร PDF ฉบับปรับปรุง 2568
              </span>
            </div>

            <div className="space-y-2">
              <h2
                id="about-charter-heading"
                className="text-[18px] md:text-[19px] font-semibold text-[#0A0D16] leading-snug"
              >
                ธรรมนูญสภานักเรียนโรงเรียนสุรศักดิ์มนตรี (ฉบับปรับปรุง 2568)
              </h2>
              <p className="text-[14px] text-[#4B5565] leading-relaxed">
                ระเบียบข้อบังคับ โครงสร้างอำนาจหน้าที่ และหลักการดำเนินงานของสภานักเรียน
                สำหรับนักเรียน ครู และผู้ที่ต้องการขอรับเอกสารอ้างอิงฉบับทางการ
              </p>
            </div>

            <div className="bg-[#F8F9FC] rounded-2xl border border-[#0A0D16]/6 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[13px] font-semibold text-[#0A0D16] truncate">
                  ธรรมนูญสภานักเรียนโรงเรียนสุรศักดิ์มนตรี
                </p>
                <p className="font-mono text-[12px] text-[#667085] tabular-nums">
                  เอกสาร PDF ฉบับปรับปรุง 2568
                </p>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#EEF3FF] text-[#0B2499] shrink-0">
                PDF
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href="/feedback"
              className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] text-white text-[13px] font-semibold transition-colors"
            >
              ติดต่อขอรับเอกสารผ่านสภานักเรียน
            </Link>
            <Link
              href="/members"
              className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#F3F5F9] hover:bg-[#E2E8FB] text-[#0B2499] text-[13px] font-semibold transition-colors"
            >
              ดูทำเนียบ ก.น. รุ่นที่ 55
            </Link>
          </div>
        </section>

        {/* Right: Official Contact Card */}
        <section
          aria-labelledby="about-contact-heading"
          className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="space-y-1">
              <h2
                id="about-contact-heading"
                className="text-[18px] md:text-[19px] font-semibold text-[#0A0D16]"
              >
                ช่องทางติดต่อสภานักเรียน
              </h2>
              <p className="text-[14px] text-[#4B5565]">
                สถานที่ตั้งและช่องทางสื่อสารอย่างเป็นทางการของสภานักเรียน
              </p>
            </div>

            <ul className="space-y-2.5">
              <li className="bg-[#F8F9FC] rounded-2xl border border-[#0A0D16]/6 p-3.5 flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-white border border-[#0A0D16]/8 text-[#0B2499] flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin size={16} weight="regular" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12px] font-medium text-[#667085]">
                    ที่อยู่โรงเรียนสุรศักดิ์มนตรี
                  </p>
                  <p className="text-[14px] text-[#0A0D16] leading-relaxed">
                    54 ถนน วิภาวดีรังสิต แขวงรัชดาภิเษก เขตดินแดง กรุงเทพมหานคร 10400
                  </p>
                </div>
              </li>

              <li className="bg-[#F8F9FC] rounded-2xl border border-[#0A0D16]/6 p-3.5 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white border border-[#0A0D16]/8 text-[#0B2499] flex items-center justify-center shrink-0">
                  <EnvelopeSimple size={16} weight="regular" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12px] font-medium text-[#667085]">อีเมลทางการ</p>
                  <a
                    href="mailto:ssm.studencouncil@gmail.com"
                    className="block font-mono text-[13px] font-medium text-[#0B2499] hover:underline break-all"
                  >
                    ssm.studencouncil@gmail.com
                  </a>
                </div>
              </li>

              <li className="bg-[#F8F9FC] rounded-2xl border border-[#0A0D16]/6 p-3.5 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white border border-[#0A0D16]/8 text-[#0B2499] flex items-center justify-center shrink-0">
                  <InstagramLogo size={16} weight="regular" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[12px] font-medium text-[#667085]">Instagram</p>
                  <a
                    href="https://www.instagram.com/ssm.studentcouncil/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block font-mono text-[13px] font-medium text-[#0B2499] hover:underline"
                  >
                    {identity.instagram}
                  </a>
                </div>
              </li>
            </ul>
          </div>

          <div className="pt-3.5 border-t border-[#0A0D16]/6 flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <span className="text-[#667085]">
              สำหรับคณะกรรมการและเจ้าหน้าที่สภานักเรียน
            </span>
            <Link
              href="/admin"
              className="text-[13px] font-medium text-[#4B5565] hover:text-[#0B2499] transition-colors"
            >
              เข้าสู่ระบบจัดการหลังบ้าน
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
