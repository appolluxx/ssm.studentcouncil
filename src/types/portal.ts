export type AdminRole = "editor" | "approver" | "super_admin";

export type ContentStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "rejected"
  | "archived";

export type TicketStatus = "new" | "in_progress" | "resolved" | "closed";
export type BorrowStatus = "available" | "borrowed" | "maintenance" | "lost";
export type PollResultVisibility =
  | "always"
  | "after_vote"
  | "after_close"
  | "admin_only";

export type MemberTier =
  | "advisor"
  | "executive"
  | "secretary"
  | "division_head"
  | "committee";

export interface SiteIdentity {
  thaiName: string;
  englishName: string;
  shortName: string;
  acronym: string;
  generation: number;
  academicYearBe: number;
  instagram: string;
  tiktok: string;
  facebook: string;
  about: string;
  vision: string;
  missions: string[];
  objectives: string[];
}

export interface SiteSettings {
  heroPillText: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaHref: string;
  heroPortraitUrl: string;
  urgentBannerEnabled: boolean;
  urgentBannerText: string;
  urgentBannerHref: string;
  timelineTitle: string;
  timelineSteps: TimelineStep[];
  instagramFeedUrl: string;
  instagramPostLimit: number;
  instagramAutoCalendar: boolean;
  instagramAutoPublishEvents: boolean;
}

export interface InstagramFeedPost {
  id: string;
  permalink: string;
  imageUrl: string;
  caption: string;
  mediaType: "IMAGE" | "CAROUSEL_ALBUM" | "VIDEO";
  timestamp: string;
  dateLabel: string;
}

export interface TimelineStep {
  id: string;
  title: string;
  dateLabel: string;
  icon: "calendar" | "clipboard" | "megaphone";
}

export interface CouncilProject {
  id: string;
  title: string;
  summary: string;
  category: string;
}

export interface SchoolQuickLink {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  icon: "graduation" | "users" | "card" | "globe";
}

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  contentMd: string;
  category: string;
  coverImage: string;
  isPinned: boolean;
  status: ContentStatus;
  specDate: string;
  specTime: string;
  specLocation: string;
  specAudience: string;
  createdByName: string;
  reviewNote?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  dateIso: string; // YYYY-MM-DD
  timeLabel: string;
  status: ContentStatus;
  createdByName: string;
  reviewNote?: string;
  sourceInstagramId?: string;
  sourcePermalink?: string;
  createdAt: string;
}

export interface PollOption {
  id: string;
  label: string;
  description: string;
  votes: number;
}

export interface PollItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  requiresVerification: boolean;
  isSecretBallot: boolean;
  resultVisibility: PollResultVisibility;
  status: ContentStatus;
  options: PollOption[];
  totalVotes: number;
}

export interface FeedbackTicket {
  id: string;
  ticketCode: string;
  category: string;
  title: string;
  detail: string;
  location: string;
  attachmentUrl?: string;
  isAnonymousPublic: boolean;
  status: TicketStatus;
  councilReply?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BorrowItem {
  id: string;
  itemCode: string;
  category: "umbrella" | "sport" | "equipment";
  name: string;
  condition: string;
  status: BorrowStatus;
  locationNote: string;
  borrowedByMasked?: string;
  dueAt?: string;
}

export interface BorrowTransactionRecord {
  id: string;
  itemCode: string;
  itemName: string;
  studentCodeMasked: string;
  borrowedAt: string;
  dueAt: string;
  returnedAt?: string;
}

export interface CampusRoom {
  id: string;
  floor: string;
  roomCode: string;
  roomName: string;
  roomType: string;
  keywords: string[];
}

export interface CampusBuilding {
  id: string;
  code: string;
  name: string;
  description: string;
  mapXPct: number;
  mapYPct: number;
  rooms: CampusRoom[];
}

export interface CampItem {
  id: string;
  slug: string;
  title: string;
  organizer: string;
  description?: string;
  targetGrades: string;
  deadlineLabel: string;
  applyUrl: string;
  tags: string[];
  status: ContentStatus;
}

export interface PortfolioItem {
  id: string;
  slug: string;
  ownerDisplayName: string;
  graduationYearBe: number;
  university: string;
  faculty: string;
  admissionRound: string;
  fileUrl: string;
  tags?: string[];
  consentConfirmed: boolean;
  status: ContentStatus;
}

export interface MemberItem {
  id: string;
  fullName: string;
  position: string;
  department: string;
  tier: MemberTier;
  photoUrl?: string;
  sortOrder: number;
  status: ContentStatus;
}

export interface StudentRecordInternal {
  id: string;
  studentCode: string;
  verificationHash?: string;
  gradeLevel: string;
  classroom: string;
  isActive: boolean;
}

export interface StudentRosterSummary {
  totalStudents: number;
  enforceStrictRoster: boolean;
  byGrade: Record<string, number>;
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: AdminRole;
  action:
    | "create"
    | "update"
    | "submit"
    | "approve"
    | "reject"
    | "archive"
    | "delete"
    | "reply"
    | "import"
    | "settings";
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

export interface PublicSnapshot {
  identity: SiteIdentity;
  settings: SiteSettings;
  timeline: TimelineStep[];
  schoolLinks: SchoolQuickLink[];
  projects: CouncilProject[];
  news: NewsItem[];
  events: EventItem[];
  polls: PollItem[];
  borrowItems: BorrowItem[];
  buildings: CampusBuilding[];
  camps: CampItem[];
  portfolios: PortfolioItem[];
  members: MemberItem[];
}

export interface AdminSnapshot {
  settings: SiteSettings;
  news: NewsItem[];
  events: EventItem[];
  polls: PollItem[];
  camps: CampItem[];
  portfolios: PortfolioItem[];
  members: MemberItem[];
  buildings: CampusBuilding[];
  feedback: FeedbackTicket[];
  borrowItems: BorrowItem[];
  borrowTransactions: BorrowTransactionRecord[];
  studentSummary: StudentRosterSummary;
  auditLogs: AuditLogEntry[];
}
