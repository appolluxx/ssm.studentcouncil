"use client";

import { useState } from "react";
import {
  ClockCounterClockwise,
  DownloadSimple,
  ShieldCheck,
  UploadSimple,
} from "@phosphor-icons/react";
import type {
  AdminRole,
  AuditLogEntry,
  StudentRosterSummary,
} from "@/types/portal";

export function AdminSystemTab({
  studentSummary,
  auditLogs,
  role,
  actorName,
  onImported,
  onError,
}: {
  studentSummary: StudentRosterSummary;
  auditLogs: AuditLogEntry[];
  role: AdminRole;
  actorName: string;
  onImported: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [csvText, setCsvText] = useState("");
  const [enforceStrict, setEnforceStrict] = useState(
    studentSummary.enforceStrictRoster
  );
  const [importing, setImporting] = useState(false);

  async function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
  }

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    setImporting(true);
    try {
      const res = await fetch("/api/admin/students/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          csvText,
          enforceStrictRoster: enforceStrict,
          actorName,
          actorRole: role,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.message || "นำเข้าข้อมูลไม่สำเร็จ");
        return;
      }
      setCsvText("");
      await onImported(json.message);
    } catch {
      onError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Super Admin: Student CSV Verification Roster Import */}
      <form
        onSubmit={handleImport}
        className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#0B2499]" aria-hidden="true" />
              <h2 className="text-[18px] font-semibold text-[#0A0D16]">
                นำเข้าฐานข้อมูลรหัสนักเรียน CSV (Super Admin เท่านั้น)
              </h2>
            </div>
            <p className="text-[13px] text-[#4B5565]">
              ระบบเก็บเฉพาะรหัสยืนยันฝั่งเซิร์ฟเวอร์ ไม่แสดงรายชื่อนักเรียนออกหน้าเว็บและไม่รวมในไฟล์สำรองสาธารณะ
            </p>
          </div>
          <div className="bg-[#F5F7FA] rounded-xl px-4 py-2 text-right">
            <p className="text-[11px] text-[#667085]">รหัสที่นำเข้าแล้ว</p>
            <p className="font-mono text-[20px] font-semibold text-[#0B2499] tabular-nums">
              {studentSummary.totalStudents} คน
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="csv-students-input"
              className="text-[13px] font-semibold text-[#0A0D16]"
            >
              วางข้อมูล CSV รูปแบบ: รหัส 5 หลัก, ระดับชั้น, ห้องเรียน
            </label>
            <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0B2499] text-[12px] font-semibold cursor-pointer">
              <UploadSimple size={15} aria-hidden="true" />
              <span>เลือกไฟล์ .csv</span>
              <input
                type="file"
                accept=".csv,text/csv,text/plain"
                onChange={handleCsvFile}
                className="sr-only"
              />
            </label>
          </div>
          <textarea
            id="csv-students-input"
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={"student_code,grade_level,classroom\n55101,ม.5,5/1\n55102,ม.5,5/2"}
            className="w-full p-3.5 rounded-xl bg-white border border-[#D8DEE9] font-mono text-[13px]"
          />
        </div>

        <label className="flex items-center gap-2.5 text-[14px] text-[#273046] cursor-pointer">
          <input
            type="checkbox"
            checked={enforceStrict}
            onChange={(e) => setEnforceStrict(e.target.checked)}
            className="w-4 h-4 accent-[#0B2499]"
          />
          <span>
            เปิดโหมดตรวจสอบเข้มงวด (อนุญาตโหวตและยืมของเฉพาะรหัสที่มีในรายชื่อที่นำเข้าเท่านั้น)
          </span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#0A0D16]/8">
          <button
            type="submit"
            disabled={importing}
            className="h-10 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-50 text-white text-[14px] font-semibold cursor-pointer"
          >
            {importing ? "กำลังนำเข้า..." : "นำเข้ารายชื่อนักเรียน"}
          </button>

          <a
            href={`/api/admin/backup?actorRole=${encodeURIComponent(role)}`}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0A0D16] text-[13px] font-semibold transition-colors"
          >
            <DownloadSimple size={16} className="text-[#0B2499]" aria-hidden="true" />
            <span>ส่งออกไฟล์สำรองส่งต่อรุ่น (.json)</span>
          </a>
        </div>
      </form>

      {/* Audit Log */}
      <section className="bg-white rounded-2xl border border-[#0A0D16]/8 overflow-hidden">
        <div className="p-5 border-b border-[#0A0D16]/8 flex items-center gap-2">
          <ClockCounterClockwise size={18} className="text-[#0B2499]" aria-hidden="true" />
          <h2 className="text-[16px] font-semibold text-[#0A0D16]">
            ประวัติการทำงานล่าสุด (Audit Log)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#F5F7FA] text-[#4B5565] text-[12px]">
              <tr>
                <th className="py-3 px-4 font-semibold">เวลา</th>
                <th className="py-3 px-4 font-semibold">ผู้ดำเนินการ</th>
                <th className="py-3 px-4 font-semibold">บทบาท</th>
                <th className="py-3 px-4 font-semibold">รายละเอียด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A0D16]/8">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 px-4 font-mono text-[12px] text-[#667085] whitespace-nowrap tabular-nums">
                    {new Date(log.createdAt).toLocaleString("th-TH", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#0A0D16] whitespace-nowrap">
                    {log.actorName}
                  </td>
                  <td className="py-3 px-4 font-mono text-[12px] text-[#0B2499] whitespace-nowrap">
                    {log.actorRole}
                  </td>
                  <td className="py-3 px-4 text-[#273046]">{log.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
