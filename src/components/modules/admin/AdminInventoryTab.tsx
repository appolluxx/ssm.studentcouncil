"use client";

import { useState } from "react";
import { Printer, QrCode, Trash } from "@phosphor-icons/react";
import type {
  AdminRole,
  BorrowItem,
  BorrowStatus,
  BorrowTransactionRecord,
} from "@/types/portal";

export function AdminInventoryTab({
  items,
  transactions,
  role,
  actorName,
  onChanged,
  onError,
}: {
  items: BorrowItem[];
  transactions: BorrowTransactionRecord[];
  role: AdminRole;
  actorName: string;
  onChanged: (msg: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [itemCode, setItemCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<"umbrella" | "sport" | "equipment">("umbrella");
  const [locationNote, setLocationNote] = useState("หน้าห้องสภานักเรียน");
  const [busy, setBusy] = useState(false);

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: "borrow_item",
          itemCode,
          name,
          category,
          condition: "ปกติ",
          locationNote,
          actorName,
          actorRole: role,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.message || "เพิ่มอุปกรณ์ไม่สำเร็จ");
        return;
      }
      setItemCode("");
      setName("");
      await onChanged(json.message);
    } catch {
      onError("ไม่สามารถเชื่อมต่อระบบได้");
    } finally {
      setBusy(false);
    }
  }

  async function handleStatusChange(item: BorrowItem, nextStatus: BorrowStatus) {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType: "borrow_item",
          borrowStatus: nextStatus,
          actorName,
          actorRole: role,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.message || "อัปเดตสถานะอุปกรณ์ไม่สำเร็จ");
        return;
      }
      await onChanged(`อัปเดตสถานะ ${item.itemCode} เรียบร้อยแล้ว`);
    } catch {
      onError("ไม่สามารถเชื่อมต่อระบบได้");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteItem(item: BorrowItem) {
    setBusy(true);
    try {
      const params = new URLSearchParams({
        entityType: "borrow_item",
        actorRole: role,
        actorName,
      });
      const res = await fetch(`/api/admin/items/${item.id}?${params.toString()}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.message || "ไม่สามารถลบอุปกรณ์ได้");
        return;
      }
      await onChanged(`ลบอุปกรณ์ ${item.itemCode} ออกจากคลังแล้ว`);
    } catch {
      onError("ไม่สามารถเชื่อมต่อระบบได้");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Add New Borrow Item Form */}
      <form
        onSubmit={handleAddItem}
        className="no-print bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[#0A0D16]">
              เพิ่มอุปกรณ์ยืมคืนและสร้าง QR อัตโนมัติ
            </h2>
            <p className="text-[13px] text-[#4B5565]">
              ระบบสร้างรหัส QR ชี้ตรงไปหน้า /borrow?code=รหัสอุปกรณ์ พร้อมพิมพ์ติดร่มหรืออุปกรณ์กีฬาได้ทันที
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0B2499] text-[13px] font-semibold cursor-pointer transition-colors"
          >
            <Printer size={16} aria-hidden="true" />
            <span>พิมพ์แผ่นสติกเกอร์ QR</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={itemCode}
            onChange={(e) => setItemCode(e.target.value)}
            placeholder="รหัส เช่น UMB-003"
            className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] font-mono text-[14px] uppercase placeholder:normal-case placeholder:font-sans"
          />
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ชื่ออุปกรณ์ เช่น ร่มสภานักเรียน คันที่ 03"
            className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
          />
          <select
            aria-label="ประเภทอุปกรณ์"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as "umbrella" | "sport" | "equipment")
            }
            className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
          >
            <option value="umbrella">ร่มสภานักเรียน</option>
            <option value="sport">อุปกรณ์กีฬา</option>
            <option value="equipment">อุปกรณ์ทั่วไป</option>
          </select>
          <input
            type="text"
            value={locationNote}
            onChange={(e) => setLocationNote(e.target.value)}
            placeholder="จุดรับคืน"
            className="h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="h-10 px-5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-50 text-white text-[14px] font-semibold cursor-pointer"
        >
          เพิ่มอุปกรณ์เข้าคลัง QR
        </button>
      </form>

      {/* Printable QR Sticker Cards */}
      <section className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <QrCode size={18} className="text-[#0B2499]" aria-hidden="true" />
          <h3 className="text-[16px] font-semibold text-[#0A0D16]">
            คลังอุปกรณ์และสติกเกอร์ QR ({items.length} รายการ)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#D8DEE9] p-4 flex items-start gap-3.5 break-inside-avoid"
            >
              <img
                src={`/api/qr?code=${encodeURIComponent(item.itemCode)}`}
                alt={`QR ${item.itemCode}`}
                width={84}
                height={84}
                className="w-[84px] h-[84px] rounded-lg border border-[#0A0D16]/10 bg-white p-1 shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-1.5">
                <p className="font-mono text-[14px] font-semibold text-[#0B2499] tabular-nums">
                  {item.itemCode}
                </p>
                <p className="text-[14px] font-semibold text-[#0A0D16] leading-snug">
                  {item.name}
                </p>
                <p className="text-[12px] text-[#667085]">{item.locationNote}</p>

                <div className="no-print flex items-center gap-2 pt-1.5">
                  <select
                    aria-label={`สถานะ ${item.itemCode}`}
                    value={item.status}
                    disabled={busy}
                    onChange={(e) =>
                      handleStatusChange(item, e.target.value as BorrowStatus)
                    }
                    className="h-8 px-2 rounded-lg bg-[#F5F7FA] border border-[#D8DEE9] text-[12px] font-medium"
                  >
                    <option value="available">พร้อมยืม</option>
                    <option value="borrowed">ถูกยืมอยู่</option>
                    <option value="maintenance">ส่งซ่อม</option>
                    <option value="lost">สูญหาย</option>
                  </select>
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`ลบ ${item.itemCode}`}
                    onClick={() => handleDeleteItem(item)}
                    className="h-8 w-8 rounded-lg bg-white border border-[#D8DEE9] hover:border-[#E11D2E] hover:text-[#B51220] flex items-center justify-center cursor-pointer"
                  >
                    <Trash size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Loan Transaction History */}
      {transactions.length > 0 && (
        <section className="no-print bg-white rounded-2xl border border-[#0A0D16]/8 overflow-hidden">
          <div className="p-5 border-b border-[#0A0D16]/8">
            <h3 className="text-[16px] font-semibold text-[#0A0D16]">
              ประวัติการยืมคืนล่าสุด ({transactions.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-[#F5F7FA] text-[#4B5565]">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">รหัส</th>
                  <th className="py-2.5 px-4 font-semibold">อุปกรณ์</th>
                  <th className="py-2.5 px-4 font-semibold">ผู้ยืม</th>
                  <th className="py-2.5 px-4 font-semibold">เวลายืม</th>
                  <th className="py-2.5 px-4 font-semibold">สถานะคืน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A0D16]/8">
                {transactions.slice(0, 20).map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-2.5 px-4 font-mono font-semibold text-[#0B2499]">
                      {tx.itemCode}
                    </td>
                    <td className="py-2.5 px-4 text-[#0A0D16]">{tx.itemName}</td>
                    <td className="py-2.5 px-4 font-mono text-[#4B5565]">
                      {tx.studentCodeMasked}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[#667085] tabular-nums">
                      {new Date(tx.borrowedAt).toLocaleString("th-TH", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="py-2.5 px-4">
                      {tx.returnedAt ? (
                        <span className="text-[#0F633A] font-semibold">คืนแล้ว</span>
                      ) : (
                        <span className="text-[#946200] font-semibold">ยังไม่คืน</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
