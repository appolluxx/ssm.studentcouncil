import type { Metadata } from "next";
import Link from "next/link";
import { LockSimple, ShieldCheck } from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = {
  title: "นโยบายความเป็นส่วนตัว (PDPA)",
  description: "แนวทางการคุ้มครองข้อมูลส่วนบุคคลและระบบโหวตลับของสภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-[840px] mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-[28px] font-semibold text-[#0A0D16]">
          นโยบายความเป็นส่วนตัวและการคุ้มครองข้อมูล (PDPA)
        </h1>
        <p className="text-[15px] text-[#4B5565]">
          สภานักเรียนโรงเรียนสุรศักดิ์มนตรี รุ่นที่ 55 ออกแบบระบบโดยยึดหลักเก็บข้อมูลเท่าที่จำเป็นและปกป้องสิทธิ์ของนักเรียนทุกคน
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 md:p-8 space-y-6 text-[15px] text-[#273046] leading-relaxed">
        <section className="space-y-2">
          <div className="flex items-center gap-2 text-[#0B2499] font-semibold">
            <ShieldCheck size={20} aria-hidden="true" />
            <h2 className="text-[18px] text-[#0A0D16]">
              การตรวจสอบสิทธิ์ด้วยเลขประจำตัวนักเรียน
            </h2>
          </div>
          <p>
            เลขประจำตัวนักเรียน 5 หลักถูกตรวจสอบเฉพาะฝั่งเซิร์ฟเวอร์ (Server Side) เพื่อยืนยันสิทธิ์ 1 คน 1 ครั้งสำหรับการโหวตกิจกรรมและการยืมอุปกรณ์สวัสดิการ ระบบไม่เปิดเผยรายชื่อนักเรียนหรือตารางฐานข้อมูลสู่หน้าเว็บสาธารณะ
          </p>
        </section>

        <section className="space-y-2 pt-4 border-t border-[#0A0D16]/8">
          <div className="flex items-center gap-2 text-[#0B2499] font-semibold">
            <LockSimple size={20} aria-hidden="true" />
            <h2 className="text-[18px] text-[#0A0D16]">
              หลักการโหวตลับ (Secret Ballot)
            </h2>
          </div>
          <p>
            เมื่อนักเรียนลงคะแนนโหวต ระบบจะแยกบันทึกข้อมูลออกเป็น 2 ส่วนโดยสมบูรณ์ ส่วนที่หนึ่งบันทึกเฉพาะรหัสแฮชว่าใช้สิทธิ์แล้วเพื่อป้องกันการโหวตซ้ำ ส่วนที่สองบันทึกเฉพาะคะแนนของตัวเลือกที่เลือก ทำให้ไม่มีผู้ใดรวมถึงผู้ดูแลระบบสามารถย้อนตรวจสอบได้ว่านักเรียนคนใดเลือกตัวเลือกใด
          </p>
        </section>

        <section className="space-y-2 pt-4 border-t border-[#0A0D16]/8">
          <h2 className="text-[18px] font-semibold text-[#0A0D16]">
            การแจ้งปัญหาแบบไม่ระบุตัวตนและคลังพอร์ตรุ่นพี่
          </h2>
          <p>
            นักเรียนสามารถส่งเรื่องร้องเรียนหรือข้อเสนอแนะได้โดยไม่ต้องกรอกชื่อหรือรหัสประจำตัว และใช้รหัสติดตามเรื่องในการตรวจคำตอบจากสภา สำหรับคลังพอร์ตโฟลิโอรุ่นพี่จะเผยแพร่เฉพาะผลงานที่ได้รับความยินยอมอย่างชัดเจนจากเจ้าของผลงานเท่านั้น
          </p>
        </section>

        <div className="pt-4 border-t border-[#0A0D16]/8">
          <Link
            href="/"
            className="inline-flex items-center justify-center h-11 px-5 rounded-xl bg-[#0B2499] text-white text-[14px] font-semibold hover:bg-[#091D7D] transition-colors"
          >
            กลับหน้าแรก
          </Link>
        </div>
      </div>
    </div>
  );
}
