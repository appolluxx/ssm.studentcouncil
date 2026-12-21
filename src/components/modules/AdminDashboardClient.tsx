"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowCounterClockwise,
  CheckCircle,
  WarningCircle,
} from "@phosphor-icons/react";
import {
  AdminQueueTab,
  CONTENT_STATUS_BADGE,
  type QueueFilter,
} from "./admin/AdminQueueTab";
import { AdminCreatorTab } from "./admin/AdminCreatorTab";
import { AdminSettingsTab } from "./admin/AdminSettingsTab";
import { AdminSystemTab } from "./admin/AdminSystemTab";
import type {
  AdminRole,
  AdminSnapshot,
  ContentStatus,
  FeedbackTicket,
  TicketStatus,
} from "@/types/portal";
import type { WorkflowEntityType } from "@/lib/data/store";

type AdminTab = "queue" | "create" | "feedback" | "settings" | "system";

const ROLE_META: Record<AdminRole, { label: string; actorName: string }> = {
  editor: { label: "Editor ฝ่ายประชาสัมพันธ์", actorName: "ฝ่ายประชาสัมพันธ์ ก.น." },
  approver: { label: "Approver ประธานนักเรียน", actorName: "นายณัฐภัทร มีอำนาจ" },
  super_admin: { label: "Super Admin ผู้ดูแลระบบ", actorName: "ผู้ดูแลระบบสภา" },
};

export function AdminDashboardClient({
  initialData,
  initialRole,
  initialTab,
  supabaseReady,
}: {
  initialData: AdminSnapshot;
  initialRole: AdminRole;
  initialTab?: string;
  supabaseReady: boolean;
}) {
  const validTabs: AdminTab[] = [
    "queue",
    "create",
    "feedback",
    "settings",
    "system",
  ];
  const resolvedTab: AdminTab =
    initialTab && validTabs.includes(initialTab as AdminTab)
      ? (initialTab as AdminTab)
      : "queue";

  const [data, setData] = useState<AdminSnapshot>(initialData);
  const [role, setRole] = useState<AdminRole>(initialRole);
  const [activeTab, setActiveTab] = useState<AdminTab>(resolvedTab);
  const [queueFilter, setQueueFilter] = useState<QueueFilter>("pending_review");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [alertBanner, setAlertBanner] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const [undoAction, setUndoAction] = useState<{
    id: string;
    entityType: WorkflowEntityType;
    previousStatus: ContentStatus;
    title: string;
  } | null>(null);

  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const f of initialData.feedback) {
      map[f.id] = f.councilReply || "";
    }
    return map;
  });

  const [ticketStatuses, setTicketStatuses] = useState<Record<string, TicketStatus>>(
    () => {
      const map: Record<string, TicketStatus> = {};
      for (const f of initialData.feedback) {
        map[f.id] = f.status;
      }
      return map;
    }
  );

  const actorName = ROLE_META[role].actorName;

  async function refreshSnapshot() {
    const res = await fetch("/api/admin/items", { cache: "no-store" });
    if (!res.ok) return;
    const json = await res.json();
    if (json.ok) {
      setData({
        settings: json.settings,
        news: json.news,
        events: json.events,
        polls: json.polls,
        camps: json.camps,
        portfolios: json.portfolios,
        members: json.members,
        buildings: json.buildings,
        feedback: json.feedback,
        borrowItems: json.borrowItems,
        borrowTransactions: json.borrowTransactions,
        studentSummary: json.studentSummary,
        auditLogs: json.auditLogs,
      });
    }
  }

  const liveStats = useMemo(() => {
    const allWorkflow = [
      ...data.news,
      ...data.events,
      ...data.polls,
      ...data.camps,
      ...data.portfolios,
      ...data.members,
    ];
    const pendingCount = allWorkflow.filter(
      (i) => i.status === "pending_review"
    ).length;
    const publishedContentCount =
      data.news.filter((n) => n.status === "published").length +
      data.events.filter((e) => e.status === "published").length;
    const publishedMembersCount = data.members.filter(
      (m) => m.status === "published"
    ).length;
    return {
      pendingCount,
      publishedContentCount,
      feedbackCount: data.feedback.length,
      publishedMembersCount,
    };
  }, [data]);

  async function handleTransition(
    id: string,
    entityType: WorkflowEntityType,
    title: string,
    nextStatus: ContentStatus,
    reviewNote?: string,
    enableUndo = true
  ) {
    setAlertBanner(null);
    setBusyId(`${entityType}:${id}`);
    try {
      const res = await fetch(`/api/admin/items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityType,
          status: nextStatus,
          reviewNote,
          actorName,
          actorRole: role,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setAlertBanner({
          type: "error",
          text: json.message || "ไม่สามารถปรับสถานะรายการได้",
        });
        return;
      }

      await refreshSnapshot();
      setAlertBanner({
        type: "ok",
        text: `อัปเดตสถานะ "${title}" เป็น ${CONTENT_STATUS_BADGE[nextStatus].label} เรียบร้อยแล้ว`,
      });
      if (enableUndo && json.previousStatus) {
        setUndoAction({
          id,
          entityType,
          previousStatus: json.previousStatus,
          title,
        });
      } else {
        setUndoAction(null);
      }
    } catch {
      setAlertBanner({ type: "error", text: "เกิดข้อผิดพลาดในการเชื่อมต่อ" });
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveEdit(payload: {
    id: string;
    entityType: WorkflowEntityType;
    title: string;
    summaryOrDesc: string;
    category: string;
  }) {
    setAlertBanner(null);
    setBusyId(`${payload.entityType}:${payload.id}`);
    try {
      const body =
        payload.entityType === "news"
          ? {
              entityType: "news",
              title: payload.title,
              summary: payload.summaryOrDesc,
              category: payload.category,
              actorName,
              actorRole: role,
            }
          : {
              entityType: "event",
              title: payload.title,
              description: payload.summaryOrDesc,
              category: payload.category,
              actorName,
              actorRole: role,
            };

      const res = await fetch(`/api/admin/items/${payload.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setAlertBanner({ type: "error", text: json.message || "แก้ไขไม่สำเร็จ" });
        return;
      }
      await refreshSnapshot();
      setAlertBanner({ type: "ok", text: "บันทึกการแก้ไขเรียบร้อยแล้ว" });
    } catch {
      setAlertBanner({ type: "error", text: "ไม่สามารถเชื่อมต่อระบบได้" });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(
    id: string,
    entityType: WorkflowEntityType,
    title: string
  ) {
    setAlertBanner(null);
    setBusyId(`${entityType}:${id}`);
    try {
      const params = new URLSearchParams({
        entityType,
        actorRole: role,
        actorName,
      });
      const res = await fetch(`/api/admin/items/${id}?${params.toString()}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setAlertBanner({ type: "error", text: json.message || "ไม่สามารถลบรายการได้" });
        return;
      }
      setUndoAction(null);
      await refreshSnapshot();
      setAlertBanner({ type: "ok", text: `ลบ "${title}" ออกจากระบบเรียบร้อยแล้ว` });
    } catch {
      setAlertBanner({ type: "error", text: "เกิดข้อผิดพลาดระหว่างลบรายการ" });
    } finally {
      setBusyId(null);
    }
  }

  async function handleUpdateFeedback(ticket: FeedbackTicket) {
    setAlertBanner(null);
    setBusyId(`fb:${ticket.id}`);
    try {
      const res = await fetch(`/api/admin/feedback/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: ticketStatuses[ticket.id] || ticket.status,
          councilReply: ticketReplies[ticket.id] || "",
          actorName,
          actorRole: role,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setAlertBanner({
          type: "error",
          text: json.message || "ไม่สามารถอัปเดตเรื่องร้องเรียนได้",
        });
        return;
      }
      await refreshSnapshot();
      setAlertBanner({
        type: "ok",
        text: `บันทึกคำตอบและสถานะเรื่อง ${ticket.ticketCode} เรียบร้อยแล้ว`,
      });
    } catch {
      setAlertBanner({ type: "error", text: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้" });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="max-w-[1160px] mx-auto px-4 md:px-6 py-5 md:py-8 space-y-5 md:space-y-6">
      {/* Top Admin Header + Live Counters Shell */}
      <section
        aria-label="ส่วนหัวระบบจัดการหลังบ้านสภานักเรียน"
        className="no-print bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-4 sm:space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/images/logo-council.png"
              alt="ตราสภานักเรียน"
              width={44}
              height={44}
              className="w-11 h-11 object-contain shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-[20px] sm:text-[24px] font-semibold text-[#0A0D16] leading-tight">
                ระบบจัดการหลังบ้านสภานักเรียน
              </h1>
              <p className="text-[13px] sm:text-[14px] text-[#4B5565]">
                จัดการข่าว ปฏิทิน โหวต ค่าย พอร์ต ทำเนียบ และตั้งค่าหน้าแรกครบจบโดยไม่ต้องเขียนโค้ด
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!supabaseReady && (
              <div className="flex items-center gap-2 max-w-full">
                <label
                  htmlFor="admin-role-switcher"
                  className="text-[13px] font-medium text-[#4B5565] shrink-0"
                >
                  บทบาททดสอบ
                </label>
                <select
                  id="admin-role-switcher"
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value as AdminRole);
                    setAlertBanner(null);
                  }}
                  className="h-10 px-3 rounded-xl bg-[#F8F9FC] border border-[#D8DEE9] text-[13px] font-semibold text-[#0A0D16] max-w-full"
                >
                  <option value="approver">{ROLE_META.approver.label}</option>
                  <option value="editor">{ROLE_META.editor.label}</option>
                  <option value="super_admin">{ROLE_META.super_admin.label}</option>
                </select>
              </div>
            )}
            <Link
              href="/admin/login"
              className="inline-flex items-center justify-center h-10 px-4 rounded-full bg-[#F8F9FC] border border-[#0A0D16]/8 hover:bg-[#E2E8FB] text-[13px] font-semibold text-[#273046] transition-colors shrink-0"
            >
              สลับบัญชีเข้าสู่ระบบ
            </Link>
          </div>
        </div>

        {/* Open Typographic Live Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 pt-4 border-t border-[#0A0D16]/6">
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 space-y-0.5">
            <p className="text-[12px] sm:text-[13px] text-[#4B5565]">รออนุมัติในคิว</p>
            <p className="font-mono text-[24px] sm:text-[28px] font-semibold text-[#946200] tabular-nums">
              {liveStats.pendingCount}
            </p>
          </div>
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 space-y-0.5">
            <p className="text-[12px] sm:text-[13px] text-[#4B5565]">ข่าวและปฏิทินที่เผยแพร่</p>
            <p className="font-mono text-[24px] sm:text-[28px] font-semibold text-[#0B2499] tabular-nums">
              {liveStats.publishedContentCount}
            </p>
          </div>
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 space-y-0.5">
            <p className="text-[12px] sm:text-[13px] text-[#4B5565]">เรื่องร้องเรียน</p>
            <p className="font-mono text-[24px] sm:text-[28px] font-semibold text-[#0A0D16] tabular-nums">
              {liveStats.feedbackCount}
            </p>
          </div>
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 space-y-0.5">
            <p className="text-[12px] sm:text-[13px] text-[#4B5565]">ทำเนียบ ก.น. รุ่นที่ 55</p>
            <p className="font-mono text-[24px] sm:text-[28px] font-semibold text-[#0F633A] tabular-nums">
              {liveStats.publishedMembersCount}
            </p>
          </div>
        </div>
      </section>

      {/* Feedback & Undo Toast Banner */}
      {alertBanner && (
        <div
          role={alertBanner.type === "error" ? "alert" : "status"}
          className={`no-print p-4 rounded-[24px] text-[14px] flex flex-wrap items-center justify-between gap-3 ${
            alertBanner.type === "error"
              ? "bg-[#FDECEC] border border-[#E11D2E]/25 text-[#B51220]"
              : "bg-[#E6F6EE] border border-[#0F633A]/20 text-[#0F633A]"
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            {alertBanner.type === "error" ? (
              <WarningCircle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{alertBanner.text}</span>
          </div>

          {undoAction && alertBanner.type === "ok" && (
            <button
              type="button"
              onClick={() =>
                handleTransition(
                  undoAction.id,
                  undoAction.entityType,
                  undoAction.title,
                  undoAction.previousStatus,
                  "ย้อนกลับสถานะโดยผู้ดูแล",
                  false
                )
              }
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-white text-[#0A0D16] border border-[#0F633A]/25 text-[13px] font-semibold hover:bg-[#F8F9FC] transition-colors cursor-pointer shrink-0"
            >
              <ArrowCounterClockwise size={15} aria-hidden="true" />
              <span>เลิกทำ</span>
            </button>
          )}
        </div>
      )}

      {/* Main 5 Workspace Tabs — Single-Row Scrollable on Mobile (Zero Horizontal Page Overflow) */}
      <div
        role="tablist"
        aria-label="หมวดงานระบบหลังบ้าน"
        className="no-print flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap"
      >
        {(
          [
            { id: "queue", label: `คิวอนุมัติ (${liveStats.pendingCount})` },
            { id: "create", label: "สร้างเนื้อหาใหม่" },
            { id: "feedback", label: `เรื่องร้องเรียน (${data.feedback.length})` },
            { id: "settings", label: "ตั้งค่าและแผนที่" },
            { id: "system", label: "นักเรียนและระบบ" },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`h-10 sm:h-11 px-4 rounded-full text-[13px] sm:text-[14px] font-medium whitespace-nowrap shrink-0 tabular-nums transition-colors cursor-pointer ${
                active
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "bg-white border border-[#0A0D16]/10 text-[#273046] hover:bg-[#F8F9FC]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: APPROVAL QUEUE */}
      {activeTab === "queue" && (
        <AdminQueueTab
          data={data}
          queueFilter={queueFilter}
          setQueueFilter={setQueueFilter}
          busyId={busyId}
          onOpenCreate={() => setActiveTab("create")}
          onTransition={(id, type, title, status, note) =>
            handleTransition(id, type, title, status, note, true)
          }
          onSaveEdit={handleSaveEdit}
          onDelete={handleDelete}
        />
      )}

      {/* TAB 2: UNIVERSAL NO-CODE CREATOR */}
      {activeTab === "create" && (
        <AdminCreatorTab
          role={role}
          actorName={actorName}
          onCreated={async (msg, submittedForReview) => {
            await refreshSnapshot();
            setActiveTab("queue");
            setQueueFilter(submittedForReview ? "pending_review" : "draft_or_rejected");
            setAlertBanner({ type: "ok", text: msg });
            setUndoAction(null);
          }}
          onError={(msg) => setAlertBanner({ type: "error", text: msg })}
        />
      )}

      {/* TAB 3: FEEDBACK TICKETS */}
      {activeTab === "feedback" && (
        <section className="space-y-4">
          {data.feedback.length === 0 ? (
            <div className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-8 sm:p-10 text-center">
              <p className="text-[16px] font-semibold text-[#0A0D16]">
                ยังไม่มีเรื่องร้องเรียนหรือข้อเสนอแนะในระบบ
              </p>
            </div>
          ) : (
            data.feedback.map((ticket) => (
              <div
                key={ticket.id}
                className="bg-white rounded-[24px] border border-[#0A0D16]/8 p-4 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[14px] font-semibold text-[#0B2499] tabular-nums">
                      {ticket.ticketCode}
                    </span>
                    <span className="text-[12px] px-3 py-0.5 rounded-full bg-[#F8F9FC] border border-[#0A0D16]/6 text-[#273046] font-medium">
                      {ticket.category}
                    </span>
                  </div>
                  <select
                    aria-label={`สถานะเรื่อง ${ticket.ticketCode}`}
                    value={ticketStatuses[ticket.id] || ticket.status}
                    onChange={(e) =>
                      setTicketStatuses((prev) => ({
                        ...prev,
                        [ticket.id]: e.target.value as TicketStatus,
                      }))
                    }
                    className="h-9 px-3 rounded-xl bg-[#F8F9FC] border border-[#D8DEE9] text-[13px] font-semibold text-[#0A0D16]"
                  >
                    <option value="new">รับเรื่องใหม่</option>
                    <option value="in_progress">กำลังดำเนินการ</option>
                    <option value="resolved">ดำเนินการแล้วเสร็จ</option>
                    <option value="closed">ปิดเรื่องแล้ว</option>
                  </select>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F9FC] border border-[#0A0D16]/6 space-y-1.5">
                  <h3 className="text-[16px] font-semibold text-[#0A0D16]">
                    {ticket.title}
                  </h3>
                  <p className="text-[14px] text-[#4B5565] leading-relaxed">
                    {ticket.detail}
                  </p>
                  {ticket.location && (
                    <p className="text-[12px] text-[#667085]">
                      สถานที่ {ticket.location}
                    </p>
                  )}
                  {ticket.attachmentUrl && (
                    <img
                      src={ticket.attachmentUrl}
                      alt={`ภาพประกอบ ${ticket.ticketCode}`}
                      className="w-40 h-28 object-cover rounded-2xl border border-[#0A0D16]/10 mt-2"
                    />
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-[#0A0D16]/8">
                  <label
                    htmlFor={`reply-${ticket.id}`}
                    className="block text-[13px] font-semibold text-[#0A0D16]"
                  >
                    คำตอบจากสภานักเรียน (นักเรียนตรวจดูได้ด้วยรหัส{" "}
                    <span className="font-mono tabular-nums">{ticket.ticketCode}</span>)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      id={`reply-${ticket.id}`}
                      type="text"
                      value={ticketReplies[ticket.id] ?? ""}
                      onChange={(e) =>
                        setTicketReplies((prev) => ({
                          ...prev,
                          [ticket.id]: e.target.value,
                        }))
                      }
                      placeholder="กรอกความคืบหน้าหรือผลการประสานงาน"
                      className="flex-1 h-10 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                    />
                    <button
                      type="button"
                      disabled={busyId === `fb:${ticket.id}`}
                      onClick={() => handleUpdateFeedback(ticket)}
                      className="h-10 px-5 rounded-full bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-50 text-white text-[13px] font-semibold shrink-0 transition-colors cursor-pointer"
                    >
                      บันทึกคำตอบและสถานะ
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB 4: HERO, URGENT BANNER & CAMPUS MAP ROOMS */}
      {activeTab === "settings" && (
        <AdminSettingsTab
          settings={data.settings}
          buildings={data.buildings}
          role={role}
          actorName={actorName}
          onSaved={async (msg) => {
            await refreshSnapshot();
            setAlertBanner({ type: "ok", text: msg });
            setUndoAction(null);
          }}
          onError={(msg) => setAlertBanner({ type: "error", text: msg })}
        />
      )}

      {/* TAB 6: SUPER ADMIN STUDENT CSV IMPORT, BACKUP & AUDIT LOG */}
      {activeTab === "system" && (
        <AdminSystemTab
          studentSummary={data.studentSummary}
          auditLogs={data.auditLogs}
          role={role}
          actorName={actorName}
          onImported={async (msg) => {
            await refreshSnapshot();
            setAlertBanner({ type: "ok", text: msg });
            setUndoAction(null);
          }}
          onError={(msg) => setAlertBanner({ type: "error", text: msg })}
        />
      )}
    </div>
  );
}
