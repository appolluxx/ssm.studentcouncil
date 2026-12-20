"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowCounterClockwise,
  CheckCircle,
  ClockCounterClockwise,
  PencilSimple,
  PlusCircle,
  Trash,
  UploadSimple,
  WarningCircle,
} from "@phosphor-icons/react";
import { compressImageToWebP } from "@/lib/image/compress";
import type {
  AdminRole,
  AuditLogEntry,
  BorrowItem,
  ContentStatus,
  EventItem,
  FeedbackTicket,
  NewsItem,
  PollItem,
  TicketStatus,
} from "@/types/portal";

interface AdminSnapshotData {
  news: NewsItem[];
  events: EventItem[];
  feedback: FeedbackTicket[];
  polls: PollItem[];
  borrowItems: BorrowItem[];
  auditLogs: AuditLogEntry[];
}

type AdminTab = "queue" | "create" | "feedback" | "audit";
type QueueFilter = "pending_review" | "published" | "draft_or_rejected" | "all";

const ROLE_META: Record<AdminRole, { label: string; actorName: string }> = {
  editor: { label: "Editor ฝ่ายประชาสัมพันธ์", actorName: "ฝ่ายประชาสัมพันธ์ ก.น." },
  approver: { label: "Approver ประธานนักเรียน", actorName: "นายณัฐภัทร มีอำนาจ" },
  super_admin: { label: "Super Admin ผู้ดูแลระบบ", actorName: "ผู้ดูแลระบบสภา" },
};

const CONTENT_STATUS_BADGE: Record<ContentStatus, { label: string; classes: string }> = {
  draft: { label: "ร่าง", classes: "bg-[#EBEEF5] text-[#4B5565]" },
  pending_review: { label: "รออนุมัติ", classes: "bg-[#FEF5DB] text-[#946200]" },
  published: { label: "เผยแพร่แล้ว", classes: "bg-[#E6F6EE] text-[#0F633A]" },
  rejected: { label: "ส่งกลับแก้ไข", classes: "bg-[#FDECEC] text-[#B51220]" },
  archived: { label: "เก็บถาวร", classes: "bg-[#EBEEF5] text-[#667085]" },
};

const PRESET_POSTERS = [
  { label: "โปสเตอร์ PRE KOR NOR", url: "/images/poster-prekornor.webp" },
  { label: "โปสเตอร์โหวตเสื้อกีฬา", url: "/images/poster-vote.webp" },
  { label: "โปสเตอร์ราชพฤกษ์เกมส์", url: "/images/hero-sports.webp" },
  { label: "โปสเตอร์คณะสี 2569", url: "/images/poster-houses.webp" },
];

export function AdminDashboardClient({
  initialData,
  initialRole,
  supabaseReady,
}: {
  initialData: AdminSnapshotData;
  initialRole: AdminRole;
  supabaseReady: boolean;
}) {
  const [data, setData] = useState<AdminSnapshotData>(initialData);
  const [role, setRole] = useState<AdminRole>(initialRole);
  const [activeTab, setActiveTab] = useState<AdminTab>("queue");
  const [queueFilter, setQueueFilter] = useState<QueueFilter>("pending_review");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [alertBanner, setAlertBanner] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  // Undo toast for reversible approval/status actions
  const [undoAction, setUndoAction] = useState<{
    id: string;
    entityType: "news" | "event";
    previousStatus: ContentStatus;
    title: string;
  } | null>(null);

  // Inline Reject & Delete & Edit states
  const [rejectingKey, setRejectingKey] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<{
    id: string;
    entityType: "news" | "event";
    title: string;
    summaryOrDesc: string;
    category: string;
  } | null>(null);

  // Create Form state
  const [createMode, setCreateMode] = useState<"news" | "event">("news");
  const [newsTitle, setNewsTitle] = useState("");
  const [newsSummary, setNewsSummary] = useState("");
  const [newsContent, setNewsContent] = useState("");
  const [newsCategory, setNewsCategory] = useState("กิจกรรม");
  const [newsCover, setNewsCover] = useState("/images/poster-prekornor.webp");
  const [newsSpecDate, setNewsSpecDate] = useState("ตามกำหนดการ");
  const [newsSpecTime, setNewsSpecTime] = useState("15:30 น.");
  const [newsSpecLocation, setNewsSpecLocation] = useState("โรงเรียนสุรศักดิ์มนตรี");
  const [newsSpecAudience, setNewsSpecAudience] = useState("นักเรียนทุกคน");
  const [uploadInfo, setUploadInfo] = useState<string | null>(null);

  const [evTitle, setEvTitle] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [evCategory, setEvCategory] = useState("กิจกรรม");
  const [evLocation, setEvLocation] = useState("โดมอเนกประสงค์");
  const [evDate, setEvDate] = useState("2026-06-20");
  const [evTime, setEvTime] = useState("15:30");
  const [creating, setCreating] = useState(false);

  // Feedback reply drafts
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
        news: json.news,
        events: json.events,
        feedback: json.feedback,
        polls: json.polls,
        borrowItems: json.borrowItems,
        auditLogs: json.auditLogs,
      });
    }
  }

  // Real live counts (zero made-up numbers!)
  const liveStats = useMemo(() => {
    const pendingCount =
      data.news.filter((n) => n.status === "pending_review").length +
      data.events.filter((e) => e.status === "pending_review").length;
    const publishedCount =
      data.news.filter((n) => n.status === "published").length +
      data.events.filter((e) => e.status === "published").length;
    const totalVotes = data.polls.reduce((acc, p) => acc + p.totalVotes, 0);
    return {
      pendingCount,
      publishedCount,
      feedbackCount: data.feedback.length,
      totalVotes,
    };
  }, [data]);

  const combinedQueue = useMemo(() => {
    const items = [
      ...data.news.map((n) => ({
        key: `news:${n.id}`,
        id: n.id,
        entityType: "news" as const,
        title: n.title,
        subtitle: n.summary,
        category: n.category,
        status: n.status,
        createdByName: n.createdByName,
        reviewNote: n.reviewNote,
        meta: n.specDate,
        slug: n.slug,
      })),
      ...data.events.map((e) => ({
        key: `event:${e.id}`,
        id: e.id,
        entityType: "event" as const,
        title: e.title,
        subtitle: e.description || e.location,
        category: e.category,
        status: e.status,
        createdByName: e.createdByName,
        reviewNote: e.reviewNote,
        meta: `${e.dateIso} ${e.timeLabel}`,
        slug: undefined,
      })),
    ];

    return items.filter((item) => {
      if (queueFilter === "all") return true;
      if (queueFilter === "pending_review") return item.status === "pending_review";
      if (queueFilter === "published") return item.status === "published";
      return item.status === "draft" || item.status === "rejected";
    });
  }, [data.news, data.events, queueFilter]);

  async function handleTransition(
    id: string,
    entityType: "news" | "event",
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

      setRejectingKey(null);
      setRejectNote("");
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

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    setAlertBanner(null);
    setBusyId(`${editingItem.entityType}:${editingItem.id}`);

    try {
      const payload =
        editingItem.entityType === "news"
          ? {
              entityType: "news",
              title: editingItem.title,
              summary: editingItem.summaryOrDesc,
              category: editingItem.category,
              actorName,
              actorRole: role,
            }
          : {
              entityType: "event",
              title: editingItem.title,
              description: editingItem.summaryOrDesc,
              category: editingItem.category,
              actorName,
              actorRole: role,
            };

      const res = await fetch(`/api/admin/items/${editingItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setAlertBanner({ type: "error", text: json.message || "แก้ไขไม่สำเร็จ" });
        return;
      }
      setEditingItem(null);
      await refreshSnapshot();
      setAlertBanner({ type: "ok", text: "บันทึกการแก้ไขเรียบร้อยแล้ว" });
    } catch {
      setAlertBanner({ type: "error", text: "ไม่สามารถเชื่อมต่อระบบได้" });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string, entityType: "news" | "event", title: string) {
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
      setConfirmDeleteKey(null);
      setUndoAction(null);
      await refreshSnapshot();
      setAlertBanner({ type: "ok", text: `ลบ "${title}" ออกจากระบบเรียบร้อยแล้ว` });
    } catch {
      setAlertBanner({ type: "error", text: "เกิดข้อผิดพลาดระหว่างลบรายการ" });
    } finally {
      setBusyId(null);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToWebP(file);
      setNewsCover(compressed.dataUrl);
      const kb = Math.max(1, Math.round(compressed.sizeBytes / 1024));
      setUploadInfo(`บีบอัดเป็น WebP แล้วขนาด ${kb} KB`);
    } catch {
      setUploadInfo("ไม่สามารถบีบอัดภาพนี้ได้ กรุณาเลือกไฟล์ภาพใหม่");
    }
  }

  async function handleCreateContent(submitForReview: boolean) {
    setAlertBanner(null);
    setCreating(true);
    try {
      const payload =
        createMode === "news"
          ? {
              entityType: "news",
              title: newsTitle,
              summary: newsSummary,
              contentMd: newsContent || newsSummary,
              category: newsCategory,
              coverImage: newsCover,
              specDate: newsSpecDate,
              specTime: newsSpecTime,
              specLocation: newsSpecLocation,
              specAudience: newsSpecAudience,
              submitForReview,
              actorName,
              actorRole: role,
            }
          : {
              entityType: "event",
              title: evTitle,
              description: evDesc,
              category: evCategory,
              location: evLocation,
              dateIso: evDate,
              timeLabel: evTime,
              submitForReview,
              actorName,
              actorRole: role,
            };

      const res = await fetch("/api/admin/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setAlertBanner({
          type: "error",
          text: json.message || "กรุณากรอกข้อมูลให้ครบถ้วน",
        });
        return;
      }

      if (createMode === "news") {
        setNewsTitle("");
        setNewsSummary("");
        setNewsContent("");
        setUploadInfo(null);
      } else {
        setEvTitle("");
        setEvDesc("");
      }

      await refreshSnapshot();
      setActiveTab("queue");
      setQueueFilter(submitForReview ? "pending_review" : "draft_or_rejected");
      setAlertBanner({ type: "ok", text: json.message });
    } catch {
      setAlertBanner({ type: "error", text: "ไม่สามารถบันทึกเนื้อหาได้ในขณะนี้" });
    } finally {
      setCreating(false);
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
    <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 space-y-6">
      {/* Top Admin Header */}
      <div className="bg-white rounded-2xl border border-[#0A0D16]/8 p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-3.5">
          <img
            src="/images/logo-council.png"
            alt="ตราสภานักเรียน"
            width={44}
            height={44}
            className="w-11 h-11 object-contain shrink-0"
          />
          <div>
            <h1 className="text-[22px] md:text-[24px] font-semibold text-[#0A0D16] leading-tight">
              ระบบจัดการหลังบ้านสภานักเรียน
            </h1>
            <p className="text-[13px] text-[#4B5565]">
              เพิ่ม แก้ไข อนุมัติข่าว ปฏิทิน และตอบเรื่องร้องเรียนโดยไม่ต้องเขียนโค้ด
            </p>
          </div>
        </div>

        {/* Role Selector (Local Preview Mode) + Login Link */}
        <div className="flex flex-wrap items-center gap-2.5">
          {!supabaseReady && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="admin-role-switcher"
                className="text-[13px] font-medium text-[#4B5565]"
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
                className="h-10 px-3 rounded-xl bg-[#F5F7FA] border border-[#D8DEE9] text-[13px] font-semibold text-[#0A0D16]"
              >
                <option value="approver">{ROLE_META.approver.label}</option>
                <option value="editor">{ROLE_META.editor.label}</option>
                <option value="super_admin">{ROLE_META.super_admin.label}</option>
              </select>
            </div>
          )}
          <Link
            href="/admin/login"
            className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-white border border-[#D8DEE9] hover:bg-[#F5F7FA] text-[13px] font-medium text-[#273046]"
          >
            สลับบัญชีเข้าสู่ระบบ
          </Link>
        </div>
      </div>

      {/* Open Typographic Live Counters (Zero card-itis, strictly real counts from store!) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white rounded-2xl border border-[#0A0D16]/8 px-6 py-5">
        <div className="space-y-0.5">
          <p className="text-[13px] text-[#4B5565]">รออนุมัติในคิว</p>
          <p className="font-mono text-[28px] font-semibold text-[#946200] tabular-nums">
            {liveStats.pendingCount}
          </p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[13px] text-[#4B5565]">เผยแพร่แล้ว</p>
          <p className="font-mono text-[28px] font-semibold text-[#0B2499] tabular-nums">
            {liveStats.publishedCount}
          </p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[13px] text-[#4B5565]">เรื่องร้องเรียน</p>
          <p className="font-mono text-[28px] font-semibold text-[#0A0D16] tabular-nums">
            {liveStats.feedbackCount}
          </p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[13px] text-[#4B5565]">คะแนนโหวตทั้งหมด</p>
          <p className="font-mono text-[28px] font-semibold text-[#0F633A] tabular-nums">
            {liveStats.totalVotes}
          </p>
        </div>
      </div>

      {/* Feedback & Undo Toast Banner */}
      {alertBanner && (
        <div
          role={alertBanner.type === "error" ? "alert" : "status"}
          className={`p-4 rounded-2xl text-[14px] flex flex-wrap items-center justify-between gap-3 ${
            alertBanner.type === "error"
              ? "bg-[#FDECEC] border border-[#E11D2E]/25 text-[#B51220]"
              : "bg-[#E6F6EE] border border-[#0F633A]/20 text-[#0F633A]"
          }`}
        >
          <div className="flex items-start gap-2.5">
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
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white text-[#0A0D16] border border-[#0F633A]/25 text-[13px] font-semibold hover:bg-[#F5F7FA] cursor-pointer"
            >
              <ArrowCounterClockwise size={15} aria-hidden="true" />
              <span>เลิกทำ</span>
            </button>
          )}
        </div>
      )}

      {/* Main Workspace Tabs */}
      <div
        role="tablist"
        aria-label="หมวดงานระบบหลังบ้าน"
        className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2"
      >
        {(
          [
            { id: "queue", label: `คิวอนุมัติ (${liveStats.pendingCount})` },
            { id: "create", label: "สร้างเนื้อหาใหม่" },
            { id: "feedback", label: `เรื่องร้องเรียน (${data.feedback.length})` },
            { id: "audit", label: "ประวัติการทำงาน" },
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
              className={`h-11 px-4 rounded-xl text-[14px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? "bg-[#0B2499] text-white font-semibold"
                  : "bg-white border border-[#D8DEE9] text-[#273046] hover:bg-[#F5F7FA]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ================================================================
          TAB 1: APPROVAL QUEUE & CONTENT MANAGEMENT
         ================================================================ */}
      {activeTab === "queue" && (
        <section className="bg-white rounded-2xl border border-[#0A0D16]/8 overflow-hidden">
          <div className="p-5 border-b border-[#0A0D16]/8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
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
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("create")}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#0B2499] text-white text-[13px] font-semibold hover:bg-[#091D7D] cursor-pointer"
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
                ทุกเรื่องในคิวได้รับการจัดการแล้ว หรือกดสร้างเนื้อหาใหม่เพื่อเพิ่มข่าวและกิจกรรม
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
                            {item.entityType === "news" ? "ข่าวประกาศ" : "ปฏิทินกิจกรรม"}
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

                      {/* Contextual Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {item.status === "pending_review" && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleTransition(
                                  item.id,
                                  item.entityType,
                                  item.title,
                                  "published"
                                )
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
                              handleTransition(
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

                        {item.status === "published" && item.slug && (
                          <Link
                            href={`/news/${item.slug}`}
                            className="inline-flex items-center h-9 px-3.5 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0B2499] text-[13px] font-semibold"
                          >
                            เปิดดูหน้าจริง
                          </Link>
                        )}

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

                    {/* Inline Reject Comment Form */}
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
                            onClick={() =>
                              handleTransition(
                                item.id,
                                item.entityType,
                                item.title,
                                "rejected",
                                rejectNote || "กรุณาตรวจสอบรายละเอียดเพิ่มเติม"
                              )
                            }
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
                        onSubmit={handleSaveEdit}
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
                              setEditingItem({
                                ...editingItem,
                                category: e.target.value,
                              })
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
                            onClick={() =>
                              handleDelete(item.id, item.entityType, item.title)
                            }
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
      )}

      {/* ================================================================
          TAB 2: NO-CODE CONTENT CREATOR (NEWS + EVENTS)
         ================================================================ */}
      {activeTab === "create" && (
        <section className="bg-white rounded-2xl border border-[#0A0D16]/8 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A0D16]/8">
            <h2 className="text-[18px] font-semibold text-[#0A0D16]">
              สร้างเนื้อหาใหม่โดยไม่ต้องเขียนโค้ด
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCreateMode("news")}
                className={`h-9 px-4 rounded-xl text-[13px] font-semibold cursor-pointer ${
                  createMode === "news"
                    ? "bg-[#0B2499] text-white"
                    : "bg-[#F5F7FA] text-[#273046]"
                }`}
              >
                ข่าวและโปสเตอร์
              </button>
              <button
                type="button"
                onClick={() => setCreateMode("event")}
                className={`h-9 px-4 rounded-xl text-[13px] font-semibold cursor-pointer ${
                  createMode === "event"
                    ? "bg-[#0B2499] text-white"
                    : "bg-[#F5F7FA] text-[#273046]"
                }`}
              >
                กิจกรรมปฏิทิน
              </button>
            </div>
          </div>

          {createMode === "news" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="cms-news-title"
                    className="block text-[14px] font-semibold text-[#0A0D16]"
                  >
                    หัวข้อข่าวหรือประกาศ
                  </label>
                  <input
                    id="cms-news-title"
                    type="text"
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="เช่น เปิดรับสมัครอาสาสมัครวันสถาปนาโรงเรียน"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="cms-news-cat"
                      className="block text-[14px] font-semibold text-[#0A0D16]"
                    >
                      หมวดหมู่
                    </label>
                    <select
                      id="cms-news-cat"
                      value={newsCategory}
                      onChange={(e) => setNewsCategory(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                    >
                      <option value="กิจกรรม">กิจกรรม</option>
                      <option value="รับสมัคร">รับสมัคร</option>
                      <option value="กีฬาสี">กีฬาสี</option>
                      <option value="โหวต">โหวต</option>
                      <option value="ประกาศทั่วไป">ประกาศทั่วไป</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="cms-news-date"
                      className="block text-[14px] font-semibold text-[#0A0D16]"
                    >
                      วันที่แสดงบนการ์ด
                    </label>
                    <input
                      id="cms-news-date"
                      type="text"
                      value={newsSpecDate}
                      onChange={(e) => setNewsSpecDate(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cms-news-summary"
                    className="block text-[14px] font-semibold text-[#0A0D16]"
                  >
                    คำอธิบายสั้น (แสดงบนการ์ดหน้าแรก)
                  </label>
                  <input
                    id="cms-news-summary"
                    type="text"
                    value={newsSummary}
                    onChange={(e) => setNewsSummary(e.target.value)}
                    placeholder="สรุปใจความสำคัญ 1 ถึง 2 บรรทัด"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cms-news-body"
                    className="block text-[14px] font-semibold text-[#0A0D16]"
                  >
                    เนื้อหาฉบับเต็ม
                  </label>
                  <textarea
                    id="cms-news-body"
                    rows={4}
                    value={newsContent}
                    onChange={(e) => setNewsContent(e.target.value)}
                    placeholder="กรอกรายละเอียด เงื่อนไข เวลา และช่องทางติดต่อเพิ่มเติม"
                    className="w-full p-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px] leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    aria-label="เวลา"
                    value={newsSpecTime}
                    onChange={(e) => setNewsSpecTime(e.target.value)}
                    placeholder="เวลา"
                    className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
                  />
                  <input
                    type="text"
                    aria-label="สถานที่"
                    value={newsSpecLocation}
                    onChange={(e) => setNewsSpecLocation(e.target.value)}
                    placeholder="สถานที่"
                    className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
                  />
                  <input
                    type="text"
                    aria-label="กลุ่มเป้าหมาย"
                    value={newsSpecAudience}
                    onChange={(e) => setNewsSpecAudience(e.target.value)}
                    placeholder="กลุ่มเป้าหมาย"
                    className="h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
                  />
                </div>
              </div>

              {/* Poster Upload with Client-Side WebP Compression */}
              <div className="lg:col-span-4 space-y-3">
                <p className="text-[14px] font-semibold text-[#0A0D16]">
                  ภาพโปสเตอร์ประกอบ (สัดส่วน 4:5)
                </p>
                <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#EBEEF5] border border-[#0A0D16]/8">
                  <img
                    src={newsCover}
                    alt="ตัวอย่างโปสเตอร์"
                    className="w-full h-full object-cover"
                  />
                </div>
                <label className="flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0B2499] text-[13px] font-semibold cursor-pointer transition-colors">
                  <UploadSimple size={16} aria-hidden="true" />
                  <span>อัปโหลดภาพ (บีบอัด WebP อัตโนมัติ)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
                {uploadInfo && (
                  <p className="text-[12px] text-[#0F633A] font-medium">
                    {uploadInfo}
                  </p>
                )}
                <select
                  aria-label="เลือกโปสเตอร์มาตรฐาน"
                  value={
                    PRESET_POSTERS.some((p) => p.url === newsCover)
                      ? newsCover
                      : ""
                  }
                  onChange={(e) => {
                    if (e.target.value) setNewsCover(e.target.value);
                  }}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#D8DEE9] text-[13px]"
                >
                  <option value="">หรือเลือกโปสเตอร์มาตรฐาน</option>
                  {PRESET_POSTERS.map((p) => (
                    <option key={p.url} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="cms-ev-title"
                  className="block text-[14px] font-semibold text-[#0A0D16]"
                >
                  ชื่อกิจกรรม
                </label>
                <input
                  id="cms-ev-title"
                  type="text"
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="เช่น ประชุมตัวแทนหัวหน้าห้องเรียน"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="cms-ev-date"
                    className="block text-[14px] font-semibold text-[#0A0D16]"
                  >
                    วันที่จัดกิจกรรม
                  </label>
                  <input
                    id="cms-ev-date"
                    type="date"
                    value={evDate}
                    onChange={(e) => setEvDate(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] font-mono text-[14px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="cms-ev-time"
                    className="block text-[14px] font-semibold text-[#0A0D16]"
                  >
                    เวลา
                  </label>
                  <input
                    id="cms-ev-time"
                    type="text"
                    value={evTime}
                    onChange={(e) => setEvTime(e.target.value)}
                    placeholder="15:30"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] font-mono text-[14px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="cms-ev-cat"
                    className="block text-[14px] font-semibold text-[#0A0D16]"
                  >
                    หมวดหมู่
                  </label>
                  <select
                    id="cms-ev-cat"
                    value={evCategory}
                    onChange={(e) => setEvCategory(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                  >
                    <option value="กิจกรรม">กิจกรรม</option>
                    <option value="รับสมัคร">รับสมัคร</option>
                    <option value="สภา">สภา</option>
                    <option value="กีฬาสี">กีฬาสี</option>
                    <option value="ประชาธิปไตย">ประชาธิปไตย</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cms-ev-loc"
                  className="block text-[14px] font-semibold text-[#0A0D16]"
                >
                  สถานที่
                </label>
                <input
                  id="cms-ev-loc"
                  type="text"
                  value={evLocation}
                  onChange={(e) => setEvLocation(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cms-ev-desc"
                  className="block text-[14px] font-semibold text-[#0A0D16]"
                >
                  รายละเอียดเพิ่มเติม
                </label>
                <textarea
                  id="cms-ev-desc"
                  rows={3}
                  value={evDesc}
                  onChange={(e) => setEvDesc(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-white border border-[#D8DEE9] text-[14px]"
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#0A0D16]/8 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={creating}
              onClick={() => handleCreateContent(true)}
              className="h-11 px-6 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-50 text-white text-[14px] font-semibold cursor-pointer"
            >
              {creating ? "กำลังบันทึก..." : "บันทึกและส่งตรวจขออนุมัติ"}
            </button>
            <button
              type="button"
              disabled={creating}
              onClick={() => handleCreateContent(false)}
              className="h-11 px-5 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0A0D16] border border-[#D8DEE9] text-[14px] font-medium cursor-pointer"
            >
              บันทึกร่างไว้ก่อน
            </button>
          </div>
        </section>
      )}

      {/* ================================================================
          TAB 3: FEEDBACK TICKET MANAGER
         ================================================================ */}
      {activeTab === "feedback" && (
        <section className="space-y-4">
          {data.feedback.map((ticket) => (
            <div
              key={ticket.id}
              className="bg-white rounded-2xl border border-[#0A0D16]/8 p-5 md:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[14px] font-semibold text-[#0B2499] tabular-nums">
                    {ticket.ticketCode}
                  </span>
                  <span className="text-[12px] px-2.5 py-0.5 rounded-md bg-[#F5F7FA] text-[#273046] font-medium">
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
                  className="h-9 px-3 rounded-xl bg-[#F5F7FA] border border-[#D8DEE9] text-[13px] font-semibold text-[#0A0D16]"
                >
                  <option value="new">รับเรื่องใหม่</option>
                  <option value="in_progress">กำลังดำเนินการ</option>
                  <option value="resolved">ดำเนินการแล้วเสร็จ</option>
                  <option value="closed">ปิดเรื่องแล้ว</option>
                </select>
              </div>

              <div className="space-y-1">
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
              </div>

              <div className="space-y-2 pt-2 border-t border-[#0A0D16]/8">
                <label
                  htmlFor={`reply-${ticket.id}`}
                  className="block text-[13px] font-semibold text-[#0A0D16]"
                >
                  คำตอบจากสภานักเรียน (นักเรียนตรวจดูได้ด้วยรหัส {ticket.ticketCode})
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
                    className="h-10 px-4 rounded-xl bg-[#0B2499] hover:bg-[#091D7D] disabled:opacity-50 text-white text-[13px] font-semibold shrink-0 cursor-pointer"
                  >
                    บันทึกคำตอบและสถานะ
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* ================================================================
          TAB 4: AUDIT LOG
         ================================================================ */}
      {activeTab === "audit" && (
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
                {data.auditLogs.map((log) => (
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
      )}
    </div>
  );
}
