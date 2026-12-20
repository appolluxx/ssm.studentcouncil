import type { Metadata } from "next";
import { getPublicSnapshot } from "@/lib/data/store";
import type { MemberItem, MemberTier } from "@/types/portal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ทำเนียบคณะกรรมการสภานักเรียน รุ่นที่ 55",
  description: "โครงสร้างและรายชื่อคณะกรรมการสภานักเรียนโรงเรียนสุรศักดิ์มนตรี รุ่นที่ 55 ปีการศึกษา 2569",
};

const TIER_SECTIONS: { tier: MemberTier; title: string; subtitle: string }[] = [
  {
    tier: "executive",
    title: "คณะผู้บริหารสภานักเรียน",
    subtitle: "ประธานนักเรียน ที่ปรึกษาประธาน และรองประธานทั้ง 5 คน",
  },
  {
    tier: "secretary",
    title: "ฝ่ายเลขานุการสภานักเรียน",
    subtitle: "ประสานงานเอกสาร ระเบียบการประชุม และติดตามงานระหว่างฝ่าย",
  },
  {
    tier: "division_head",
    title: "ประธาน 4 ฝ่ายหลัก",
    subtitle: "สื่อสารองค์กร สวัสดิการ งบประมาณ และยุทธศาสตร์และแผนงาน",
  },
  {
    tier: "committee",
    title: "คณะกรรมการประจำฝ่าย",
    subtitle: "โสตทัศนศึกษา ประชาสัมพันธ์ สถานที่ สันทนาการ วิชาการ พัสดุ ปฏิคม และยุทธศาสตร์",
  },
  {
    tier: "advisor",
    title: "ผู้อำนวยการและครูที่ปรึกษาสภานักเรียน",
    subtitle: "ผู้กำกับดูแลและให้คำปรึกษาการดำเนินงานสภานักเรียน",
  },
];

function MemberGroup({
  title,
  subtitle,
  members,
}: {
  title: string;
  subtitle: string;
  members: MemberItem[];
}) {
  if (members.length === 0) return null;

  return (
    <section className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-4">
      <div className="space-y-0.5 pb-3 border-b border-[#0A0D16]/8">
        <h2 className="text-[19px] font-semibold text-[#0A0D16]">{title}</h2>
        <p className="text-[14px] text-[#4B5565]">{subtitle}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {members.map((m) => (
          <div
            key={m.id}
            className="p-4 rounded-xl bg-[#F5F7FA] space-y-1"
          >
            <p className="text-[15px] font-semibold text-[#0A0D16]">
              {m.fullName}
            </p>
            <p className="text-[13px] font-medium text-[#0B2499]">
              {m.position}
            </p>
            <p className="text-[12px] text-[#667085]">{m.department}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function MembersPage() {
  const { members, identity } = getPublicSnapshot();

  return (
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <img
          src="/images/logo-council.png"
          alt="ตราสภานักเรียน"
          width={56}
          height={56}
          className="w-14 h-14 object-contain shrink-0"
        />
        <div className="space-y-1">
          <h1 className="text-[26px] md:text-[28px] font-semibold text-[#0A0D16]">
            ทำเนียบคณะกรรมการสภานักเรียน รุ่นที่ {identity.generation}
          </h1>
          <p className="text-[15px] text-[#4B5565]">
            {identity.thaiName} ประจำปีการศึกษา {identity.academicYearBe} จำนวนทั้งหมด{" "}
            <span className="font-mono font-semibold text-[#0A0D16] tabular-nums">
              {members.length}
            </span>{" "}
            รายชื่อ
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {TIER_SECTIONS.map((sec) => (
          <MemberGroup
            key={sec.tier}
            title={sec.title}
            subtitle={sec.subtitle}
            members={members.filter((m) => m.tier === sec.tier)}
          />
        ))}
      </div>
    </div>
  );
}
