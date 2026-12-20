"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PencilSimple, PlusCircle, Trash } from "@phosphor-icons/react";
import type {
  AdminSnapshot,
  ContentStatus,
} from "@/types/portal";
import type { WorkflowEntityType } from "@/lib/data/store";

export type QueueFilter = "pending_review" | "published" | "draft_or_rejected" | "all";

export const CONTENT_STATUS_BADGE: Record<
  ContentStatus,
  { label: string; classes: string }
> = {
  draft: { label: "ร่าง", classes: "bg-[#EBEEF5] text-[#4B5565]" },
  pending_review: { label: "รออนุมัติ", classes: "bg-[#FEF5DB] text-[#946200]" },
  published: { label: "เผยแพร่แล้ว", classes: "bg-[#E6F6EE] text-[#0F633A]" },
  rejected: { label: "ส่งกลับแก้ไข", classes: "bg-[#FDECEC] text-[#B51220]" },
  archived: { label: "เก็บถาวร", classes: "bg-[#EBEEF5] text-[#667085]" },
};

const ENTITY_LABEL: Record<WorkflowEntityType, string> = {
  news: "ข่าวประกาศ",
  event: "ปฏิทินกิจกรรม",
  poll: "โหวตออนไลน์",
  camp: "ค่ายและกิจกรรม",
  portfolio: "พอร์ตรุ่นพี่",
  member: "ทำเนียบ ก.น.",
};

interface AdminQueueTabProps {
  data: AdminSnapshot;
  queueFilter: QueueFilter;
  setQueueFilter: (f: QueueFilter) => void;
  busyId: string | null;
  onOpenCreate: () => void;
  onTransition: (
    id: string,
    entityType: WorkflowEntityType,
    title: string,
    nextStatus: ContentStatus,
    reviewNote?: string
  ) => Promise<void>;
  onSaveEdit: (payload: {
    id: string;
    entityType: WorkflowEntityType;
    title: string;
    summaryOrDesc: string;
    category: string;
  }) => Promise<void>;
  onDelete: (
    id: string,
    entityType: WorkflowEntityType,
    title: string
  ) => Promise<void>;
}

export function AdminQueueTab({
  data,
  queueFilter,
  setQueueFilter,
  busyId,
  onOpenCreate,
  onTransition,
  onSaveEdit,
  onDelete,
}: AdminQueueTabProps) {
  const [entityFilter, setEntityFilter] = useState<"all" | WorkflowEntityType>("all");
  const [rejectingKey, setRejectingKey] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<{
    id: string;
    entityType: WorkflowEntityType;
    title: string;
    summaryOrDesc: string;
    category: string;
  } | null>(null);

  const combinedQueue = useMemo(() => {
    const items = [
      ...data.news.map((n) => ({
        key: `news:${n.id}`,
        id: n.id,
        entityType: "news" as WorkflowEntityType,
        title: n.title,
        subtitle: n.summary,
        category: n.category,
        status: n.status,
        createdByName: n.createdByName,
        reviewNote: n.reviewNote,
        meta: n.specDate,
        publicHref: `/news/${n.slug}`,
      })),
      ...data.events.map((e) => ({
        key: `event:${e.id}`,
        id: e.id,
        entityType: "event" as WorkflowEntityType,
        title: e.title,
        subtitle: e.description || e.location,
        category: e.category,
        status: e.status,
        createdByName: e.createdByName,
        reviewNote: e.reviewNote,
        meta: `${e.dateIso} ${e.timeLabel}`,
        publicHref: "/calendar",
      })),
      ...data.polls.map((p) => ({
        key: `poll:${p.id}`,
        id: p.id,
        entityType: "poll" as WorkflowEntityType,
        title: p.title,
        subtitle: `${p.options.length} ตัวเลือก โหวตแล้ว ${p.totalVotes} คน`,
        category: "โหวตลับ",
        status: p.status,
        createdByName: "ฝ่ายกิจกรรม ก.น.",
        reviewNote: undefined,
        meta: p.endsAt.slice(0, 10),
        publicHref: `/votes/${p.slug}`,
      })),
      ...data.camps.map((c) => ({
        key: `camp:${c.id}`,
        id: c.id,
        entityType: "camp" as WorkflowEntityType,
        title: c.title,
        subtitle: `${c.organizer} (${c.targetGrades})`,
        category: c.tags[0] || "ค่าย",
        status: c.status,
        createdByName: "ฝ่ายวิชาการ ก.น.",
        reviewNote: undefined,
        meta: c.deadlineLabel,
        publicHref: "/camps",
      })),
      ...data.portfolios.map((pf) => ({
        key: `portfolio:${pf.id}`,
        id: pf.id,
        entityType: "portfolio" as WorkflowEntityType,
        title: `${pf.faculty} ${pf.university}`,
        subtitle: `${pf.ownerDisplayName} (${pf.consentConfirmed ? "ยืนยัน PDPA แล้ว" : "ยังไม่ยืนยัน PDPA"})`,
        category: `รุ่นปี ${pf.graduationYearBe}`,
        status: pf.status,
        createdByName: "ฝ่ายวิชาการ ก.น.",
        reviewNote: undefined,
        meta: pf.admissionRound,
        publicHref: "/portfolios",
      })),
      ...data.members.map((m) => ({
        key: `member:${m.id}`,
        id: m.id,
        entityType: "member" as WorkflowEntityType,
        title: m.fullName,
        subtitle: `${m.position} ${m.department}`,
        category: m.department,
        status: m.status,
        createdByName: "ฝ่ายเลขานุการ ก.น.",
        reviewNote: undefined,
        meta: `ลำดับ ${m.sortOrder}`,
        publicHref: "/members",
      })),
    ];

    return items.filter((item) => {
      const entityOk = entityFilter === "all" || item.entityType === entityFilter;
      if (!entityOk) return false;
      if (queueFilter === "all") return true;
      if (queueFilter === "pending_review") return item.status === "pending_review";
      if (queueFilter === "published") return item.status === "published";
      return item.status === "draft" || item.status === "rejected";
    });
  }, [data, queueFilter, entityFilter]);

  return (
    <section className="bg-white rounded-2xl border border-[#0A0D16]/8 overflow-hidden">
      <div className="p-5 border-b border-[#0A0D16]/8 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "pending_review", label: "รออนุมัติ" },
              { id: "published", label: "เผยแพร่แล้ว" },
              { id: "draft_or_rejected", label: "ร่างและส่งกลับ" },
              { id: "all", label: "ทั้งหมด" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setQueueFilter(f.id)}
              className={`h-9 px-3.5 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
                queueFilter === f.id
                  ? "bg-[#E2E8FB] text-[#0B2499] font-semibold"
                  : "bg-[#F5F7FA] text-[#4B5565] hover:text-[#0A0D16]"
              }`}
            >
              {f.label}
            </button>
          ))}

          <select
            aria-label="กรองประเภทเนื้อหา"
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value as "all" | WorkflowEntityType)}
            className="h-9 px-3 rounded-lg bg-white border border-[#D8DEE9] text-[13px] text-[#273046]"
          >
            <option value="all">ทุกประเภทเนื้อหา</option>
            <option value="news">ข่าวประกาศ</option>
            <option value="event">ปฏิทินกิจกรรม</option>
            <option value="poll">โหวตออนไลน์</option>
            <option value="camp">ค่ายและกิจกรรม</option>
            <option value="portfolio">พอร์ตรุ่นพี่</option>
            <option value="member">ทำเนียบ ก.น.</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onOpenCreate}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-[#0B2499] text-white text-[13px] font-semibold hover:bg-[#091D7D] cursor-pointer shrink-0"
        >
          <PlusCircle size={16} aria-hidden="true" />
          <span>เพิ่มเนื้อหาใหม่</span>
        </button>
      </div>

      {combinedQueue.length === 0 ? (
        <div className="p-10 text-center space-y-2">
          <p className="text-[16px] font-semibold text-[#0A0D16]">
            ไม่มีรายการในหมวดสถานะนี้
          </p>
          <p className="text-[14px] text-[#4B5565]">
            ทุกเรื่องในคิวได้รับการจัดการแล้ว หรือกดเพิ่มเนื้อหาใหม่ได้ทันที
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#0A0D16]/8">
          {combinedQueue.map((item) => {
            const badge = CONTENT_STATUS_BADGE[item.status];
            const isBusy = busyId === item.key;
            const isEditing =
              editingItem?.id === item.id &&
              editingItem?.entityType === item.entityType;
            const canInlineEdit =
              item.entityType === "news" || item.entityType === "event";

            return (
              <li key={item.key} className="p-5 md:px-6 space-y-3">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[12px] font-semibold ${badge.classes}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-[12px] font-semibold text-[#0B2499]">
                        {ENTITY_LABEL[item.entityType]}
                      </span>
                      <span className="text-[12px] text-[#667085]">
                        {item.category}
                      </span>
                      <span className="font-mono text-[12px] text-[#667085] tabular-nums">
                        {item.meta}
                      </span>
                    </div>

                    <h3 className="text-[16px] font-semibold text-[#0A0D16]">
                      {item.title}
                    </h3>
                    <p className="text-[14px] text-[#4B5565] leading-relaxed">
                      {item.subtitle}
                    </p>
                    <p className="text-[12px] text-[#667085]">
                      ผู้สร้าง {item.createdByName}
                    </p>
                    {item.reviewNote && (
                      <p className="text-[13px] text-[#B51220] bg-[#FDECEC] px-3 py-1.5 rounded-lg inline-block">
                        หมายเหตุผู้ตรวจ {item.reviewNote}
                      </p>
                    )}
                  </div>

                  {/* Contextual Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.status === "pending_review" && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            onTransition(item.id, item.entityType, item.title, "published")
                          }
                          className="h-9 px-3.5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-50 text-white text-[13px] font-semibold cursor-pointer"
                        >
                          อนุมัติเผยแพร่
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setRejectingKey(
                              rejectingKey === item.key ? null : item.key
                            );
                            setRejectNote("");
                          }}
                          className="h-9 px-3.5 rounded-xl bg-[#FDECEC] hover:bg-[#FDECEC]/80 text-[#B51220] text-[13px] font-semibold cursor-pointer"
                        >
                          ส่งกลับแก้ไข
                        </button>
                      </>
                    )}

                    {(item.status === "draft" || item.status === "rejected") && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          onTransition(
                            item.id,
                            item.entityType,
                            item.title,
                            "pending_review"
                          )
                        }
                        className="h-9 px-3.5 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        ส่งตรวจขออนุมัติ
                      </button>
                    )}

                    {item.status === "published" && (
                      <Link
                        href={item.publicHref}
                        className="inline-flex items-center h-9 px-3.5 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0B2499] text-[13px] font-semibold"
                      >
                        เปิดดูหน้าเว็บ
                      </Link>
                    )}

                    {canInlineEdit && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          setEditingItem(
                            isEditing
                              ? null
                              : {
                                  id: item.id,
                                  entityType: item.entityType,
                                  title: item.title,
                                  summaryOrDesc: item.subtitle,
                                  category: item.category,
                                }
                          )
                        }
                        aria-label={`แก้ไข ${item.title}`}
                        className="inline-flex items-center gap-1 h-9 px-3 rounded-xl bg-white border border-[#D8DEE9] hover:bg-[#F5F7FA] text-[#273046] text-[13px] font-medium cursor-pointer"
                      >
                        <PencilSimple size={15} aria-hidden="true" />
                        <span>แก้ไข</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        setConfirmDeleteKey(
                          confirmDeleteKey === item.key ? null : item.key
                        )
                      }
                      aria-label={`ลบ ${item.title}`}
                      className="inline-flex items-center gap-1 h-9 px-3 rounded-xl bg-white border border-[#D8DEE9] hover:border-[#E11D2E] hover:text-[#B51220] text-[#4B5565] text-[13px] font-medium cursor-pointer"
                    >
                      <Trash size={15} aria-hidden="true" />
                      <span>ลบ</span>
                    </button>
                  </div>
                </div>

                {/* Inline Reject Comment */}
                {rejectingKey === item.key && (
                  <div className="p-4 rounded-xl bg-[#F5F7FA] space-y-2.5">
                    <label
                      htmlFor={`reject-note-${item.key}`}
                      className="block text-[13px] font-semibold text-[#0A0D16]"
                    >
                      ระบุสิ่งที่ต้องการให้แก้ไข
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        id={`reject-note-${item.key}`}
                        type="text"
                        value={rejectNote}
                        onChange={(e) => setRejectNote(e.target.value)}
                        placeholder="เช่น กรุณาตรวจสอบวันที่รับสมัครและชื่อสถานที่อีกครั้ง"
                        className="flex-1 h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await onTransition(
                            item.id,
                            item.entityType,
                            item.title,
                            "rejected",
                            rejectNote || "กรุณาตรวจสอบรายละเอียดเพิ่มเติม"
                          );
                          setRejectingKey(null);
                          setRejectNote("");
                        }}
                        className="h-10 px-4 rounded-xl bg-[#B51220] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        ยืนยันส่งกลับแก้ไข
                      </button>
                    </div>
                  </div>
                )}

                {/* Inline Edit Form */}
                {isEditing && editingItem && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await onSaveEdit(editingItem);
                      setEditingItem(null);
                    }}
                    className="p-4 rounded-xl bg-[#F5F7FA] space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        value={editingItem.title}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, title: e.target.value })
                        }
                        className="sm:col-span-2 h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                      />
                      <input
                        type="text"
                        required
                        value={editingItem.category}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, category: e.target.value })
                        }
                        className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={editingItem.summaryOrDesc}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          summaryOrDesc: e.target.value,
                        })
                      }
                      className="w-full p-3 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="h-9 px-4 rounded-xl bg-[#0B2499] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        บันทึกการแก้ไข
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingItem(null)}
                        className="h-9 px-4 rounded-xl bg-white border border-[#D8DEE9] text-[13px] cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  </form>
                )}

                {/* Inline Poka-Yoke Delete Confirmation */}
                {confirmDeleteKey === item.key && (
                  <div className="p-4 rounded-xl bg-[#FDECEC] flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[13px] font-semibold text-[#B51220]">
                      ยืนยันการลบรายการนี้ถาวร (ไม่สามารถกู้คืนได้)
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDelete(item.id, item.entityType, item.title);
                          setConfirmDeleteKey(null);
                        }}
                        className="h-9 px-4 rounded-xl bg-[#B51220] text-white text-[13px] font-semibold cursor-pointer"
                      >
                        ยืนยันลบถาวร
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(null)}
                        className="h-9 px-4 rounded-xl bg-white border border-[#D8DEE9] text-[#0A0D16] text-[13px] cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
