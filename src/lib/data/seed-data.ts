import type {
  AuditLogEntry,
  BorrowItem,
  CampItem,
  CampusBuilding,
  CouncilProject,
  EventItem,
  FeedbackTicket,
  MemberItem,
  NewsItem,
  PollItem,
  PortfolioItem,
  SchoolQuickLink,
  SiteIdentity,
  SiteSettings,
  TimelineStep,
} from "@/types/portal";

export const SITE_IDENTITY: SiteIdentity = {
  thaiName: "สภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
  englishName: "Surasak Montree School Student Council",
  shortName: "SSM",
  acronym: "ส.ศ.ม.",
  generation: 55,
  academicYearBe: 2569,
  instagram: "@ssm.studentcouncil",
  tiktok: "@ssm_studentcouncil",
  facebook: "สภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
  about:
    "องค์กรตัวแทนนักเรียนที่จัดตั้งตามระเบียบของโรงเรียน มีหน้าที่เป็นสื่อกลางระหว่างนักเรียนกับผู้บริหาร ครู และหน่วยงานที่เกี่ยวข้อง เพื่อรับฟังความคิดเห็น เสนอแนวทางแก้ไขปัญหา และร่วมพัฒนาโรงเรียนให้ดียิ่งขึ้น",
  vision:
    "เป็นองค์กรตัวแทนนักเรียนที่ยึดมั่นในประชาธิปไตย รับฟังทุกความคิดเห็น สร้างการมีส่วนร่วม และขับเคลื่อนการพัฒนาโรงเรียนอย่างสร้างสรรค์ เพื่อประโยชน์ของนักเรียนและส่วนรวม",
  missions: [
    "เป็นตัวแทนในการรับฟังและสะท้อนความคิดเห็นของนักเรียน",
    "ส่งเสริมและจัดกิจกรรมที่พัฒนาศักยภาพของนักเรียน",
    "ประสานงานและร่วมมือกับผู้บริหาร ครู และหน่วยงานที่เกี่ยวข้อง",
    "ขับเคลื่อนโครงการและแนวทางการพัฒนาโรงเรียนให้เกิดผลอย่างเป็นรูปธรรม",
  ],
  objectives: [
    "เพื่อเป็นองค์กรตัวแทนของนักเรียนในการเสนอความคิดเห็นและแนวทางการพัฒนาโรงเรียน",
    "เพื่อส่งเสริมการมีส่วนร่วมและปลูกฝังหลักประชาธิปไตยในโรงเรียน",
    "เพื่อจัดและสนับสนุนกิจกรรมที่เป็นประโยชน์ต่อนักเรียนและโรงเรียน",
  ],
};

export const TIMELINE_STEPS: TimelineStep[] = [
  {
    id: "tl-1",
    title: "ปิดรับสมัคร",
    dateLabel: "6 มิถุนายน 2569",
    icon: "calendar",
  },
  {
    id: "tl-2",
    title: "ประกาศรายชื่อ",
    dateLabel: "7 มิถุนายน 2569",
    icon: "clipboard",
  },
  {
    id: "tl-3",
    title: "สัมภาษณ์ผู้สมัคร",
    dateLabel: "8 มิถุนายน 2569",
    icon: "megaphone",
  },
];

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  heroPillText: "รุ่นที่ 55 ปีการศึกษา 2569",
  heroTitle: "SSM KOR NOR 55",
  heroSubtitle:
    "ศูนย์กลางข่าวประกาศ ปฏิทินกิจกรรม โหวตลับออนไลน์ และบริการนักเรียนโรงเรียนสุรศักดิ์มนตรี",
  heroPrimaryCtaLabel: "โหวตเสื้อกีฬาคณะสี",
  heroPrimaryCtaHref: "/votes",
  heroPortraitUrl: "/images/hero-blazers.webp",
  urgentBannerEnabled: false,
  urgentBannerText: "",
  urgentBannerHref: "/news",
  timelineTitle: "กำหนดการ PRE KOR NOR รุ่นที่ 55",
  timelineSteps: TIMELINE_STEPS,
  instagramFeedUrl: "",
  instagramPostLimit: 8,
};

export const SCHOOL_QUICK_LINKS: SchoolQuickLink[] = [
  {
    id: "sl-grades",
    title: "เช็กผลการเรียน",
    subtitle: "ระบบตรวจสอบผลการเรียน",
    href: "https://ssm.vseries.app",
    icon: "graduation",
  },
  {
    id: "sl-clubs",
    title: "เลือกชุมนุม",
    subtitle: "ลงทะเบียนชุมนุมออนไลน์",
    href: "https://app.surasak.ac.th/student_course_regis",
    icon: "users",
  },
  {
    id: "sl-billing",
    title: "ค่าบำรุงการศึกษา",
    subtitle: "ระบบชำระค่าบำรุงการศึกษา",
    href: "https://app.surasak.ac.th/billing",
    icon: "card",
  },
  {
    id: "sl-school",
    title: "เว็บไซต์โรงเรียน",
    subtitle: "โรงเรียนสุรศักดิ์มนตรี",
    href: "https://www.surasak.ac.th/",
    icon: "globe",
  },
];

export const COUNCIL_PROJECTS: CouncilProject[] = [
  {
    id: "proj-dome",
    title: "ประชาพิจารณ์โดม",
    summary: "เปิดเวทีรับฟังความคิดเห็นและข้อเสนอแนะจากนักเรียนทุกคนเพื่อนำไปพัฒนาพื้นที่และกิจกรรมร่วมกับโรงเรียน",
    category: "ประชาธิปไตยในโรงเรียน",
  },
  {
    id: "proj-redday",
    title: "RED Day ผ้าอนามัยฉุกเฉินฟรี",
    summary: "จัดตั้งตู้สวัสดิการผ้าอนามัยฉุกเฉินฟรีเพื่อดูแลสุขอนามัยและลดภาระฉุกเฉินของนักเรียนในโรงเรียน",
    category: "สวัสดิการนักเรียน",
  },
  {
    id: "proj-uniform",
    title: "รุ่นพี่ฝากไว้ รุ่นน้องใส่ต่อ",
    summary: "โครงการส่งต่อชุดนักเรียนและอุปกรณ์การเรียนสภาพดีจากรุ่นพี่สู่รุ่นน้องเพื่อลดค่าใช้จ่ายครอบครัว",
    category: "แบ่งปันและสิ่งแวดล้อม",
  },
  {
    id: "proj-friday",
    title: "Friday Showcase",
    summary: "พื้นที่แสดงความสามารถด้านดนตรี ศิลปะ และการแสดงของนักเรียนสุรศักดิ์มนตรีทุกวันศุกร์",
    category: "กิจกรรมและดนตรี",
  },
];

export const INITIAL_NEWS: NewsItem[] = [];

export const INITIAL_EVENTS: EventItem[] = [
  {
    id: "ev-1",
    title: "ปิดรับสมัคร PRE KOR NOR รุ่นที่ 55 รอบเพิ่มเติม",
    description: "ปิดรับส่งไฟล์พอร์ตโฟลิโอออนไลน์เวลา 18:00 น.",
    category: "รับสมัคร",
    location: "ระบบออนไลน์",
    dateIso: "2026-06-06",
    timeLabel: "18:00",
    status: "published",
    createdByName: "ฝ่ายเลขานุการสภานักเรียน",
    createdAt: "2026-05-25T09:00:00.000Z",
  },
  {
    id: "ev-2",
    title: "ประกาศรายชื่อผู้มีสิทธิ์สัมภาษณ์ PRE KOR NOR",
    description: "ตรวจสอบรายชื่อและลำดับเวลาสัมภาษณ์ทางเว็บไซต์และหน้าห้องสภา",
    category: "รับสมัคร",
    location: "เว็บไซต์และหน้าห้องสภา",
    dateIso: "2026-06-07",
    timeLabel: "12:00",
    status: "published",
    createdByName: "ฝ่ายเลขานุการสภานักเรียน",
    createdAt: "2026-05-25T09:00:00.000Z",
  },
  {
    id: "ev-3",
    title: "สัมภาษณ์ผู้สมัครคณะกรรมการสภานักเรียน",
    description: "ผู้มีสิทธิ์สัมภาษณ์แต่งกายชุดนักเรียนเรียบร้อยและมารายงานตัวก่อนเวลา 15 นาที",
    category: "สภา",
    location: "ห้องสภานักเรียน",
    dateIso: "2026-06-08",
    timeLabel: "15:30",
    status: "published",
    createdByName: "ฝ่ายเลขานุการสภานักเรียน",
    createdAt: "2026-05-25T09:00:00.000Z",
  },
  {
    id: "ev-4",
    title: "Friday Showcase การแสดงดนตรีนักเรียน",
    description: "พื้นที่แสดงความสามารถทางดนตรีช่วงพักกลางวัน",
    category: "กิจกรรม",
    location: "โดมอเนกประสงค์",
    dateIso: "2026-06-12",
    timeLabel: "12:15",
    status: "published",
    createdByName: "ฝ่ายสันทนาการ",
    createdAt: "2026-06-01T10:00:00.000Z",
  },
  {
    id: "ev-5",
    title: "ประชาพิจารณ์โดมและรับฟังข้อเสนอแนะนักเรียน",
    description: "ร่างกำหนดการเวทีประชาพิจารณ์ รอประธานนักเรียนอนุมัติวันและเวลา",
    category: "ประชาธิปไตย",
    location: "โดมอเนกประสงค์",
    dateIso: "2026-06-19",
    timeLabel: "15:30",
    status: "pending_review",
    createdByName: "ฝ่ายยุทธศาสตร์และแผนงาน",
    createdAt: "2026-06-10T09:00:00.000Z",
  },
];

export const INITIAL_POLLS: PollItem[] = [
  {
    id: "poll-shirt-2569",
    slug: "sports-shirt-2569",
    title: "โหวตแบบเสื้อกีฬาคณะสี 2569",
    description:
      "ร่วมลงคะแนนเลือกแบบเสื้อกีฬาประจำงานราชพฤกษ์เกมส์ ตรวจสอบสิทธิ์ด้วยเลขประจำตัวนักเรียน 5 หลักฝั่งเซิร์ฟเวอร์และบันทึกคะแนนแบบโหวตลับ",
    startsAt: "2026-01-01T00:00:00.000Z",
    endsAt: "2027-03-31T23:59:59.000Z",
    requiresVerification: true,
    isSecretBallot: true,
    resultVisibility: "always",
    status: "published",
    options: [
      {
        id: "opt-classic",
        label: "แบบ A คลาสสิก",
        description: "คอปกแต่งแถบสีทอง ลายผ้าเรียบทางการ",
        votes: 0,
      },
      {
        id: "opt-sport",
        label: "แบบ B สปอร์ต",
        description: "คอวีลายกราฟิกประจำคณะสี ผ้าไมโครระบายอากาศ",
        votes: 0,
      },
    ],
    totalVotes: 0,
  },
];

export const INITIAL_FEEDBACK: FeedbackTicket[] = [
  {
    id: "fb-seed-1",
    ticketCode: "SSM1001",
    category: "สถานที่และอุปกรณ์",
    title: "เสนอเพิ่มจุดเติมน้ำดื่มบริเวณโดมอเนกประสงค์",
    detail: "ช่วงพักกลางวันและหลังเลิกเรียนนักเรียนใช้งานลานโดมจำนวนมาก หากมีจุดบริการน้ำดื่มเพิ่มเติมจะสะดวกขึ้นมาก",
    location: "โดมอเนกประสงค์",
    isAnonymousPublic: true,
    status: "in_progress",
    councilReply: "ฝ่ายสวัสดิการและฝ่ายสถานที่รับเรื่องแล้ว อยู่ระหว่างสำรวจจุดติดตั้งเพื่อเสนอต่อกลุ่มบริหารงานทั่วไป",
    createdAt: "2026-06-08T05:30:00.000Z",
    updatedAt: "2026-06-09T09:00:00.000Z",
  },
];

export const INITIAL_BORROW_ITEMS: BorrowItem[] = [
  {
    id: "item-umb-1",
    itemCode: "UMB-001",
    category: "umbrella",
    name: "ร่มสภานักเรียน คันที่ 01",
    condition: "ปกติ",
    status: "available",
    locationNote: "หน้าห้องสภานักเรียน",
  },
  {
    id: "item-umb-2",
    itemCode: "UMB-002",
    category: "umbrella",
    name: "ร่มสภานักเรียน คันที่ 02",
    condition: "ปกติ",
    status: "available",
    locationNote: "หน้าห้องสภานักเรียน",
  },
  {
    id: "item-spt-1",
    itemCode: "SPT-001",
    category: "sport",
    name: "ลูกบาสเกตบอล มาตรฐาน #7",
    condition: "ปกติ",
    status: "available",
    locationNote: "ตู้พัสดุสภานักเรียน",
  },
  {
    id: "item-spt-2",
    itemCode: "SPT-002",
    category: "sport",
    name: "ลูกวอลเลย์บอล ฝึกซ้อม",
    condition: "ปกติ",
    status: "available",
    locationNote: "ตู้พัสดุสภานักเรียน",
  },
];

export const INITIAL_BUILDINGS: CampusBuilding[] = [
  {
    id: "b-1",
    code: "B1",
    name: "อาคาร 1 (อำนวยการ)",
    description: "ศูนย์กลางฝ่ายบริหาร กลุ่มบริหารงานทั่วไป ทะเบียนวัดผล และประชาสัมพันธ์",
    mapXPct: 24,
    mapYPct: 32,
    rooms: [
      {
        id: "r-111",
        floor: "ชั้น 1",
        roomCode: "111",
        roomName: "ห้องธุรการและประชาสัมพันธ์",
        roomType: "สำนักงาน",
        keywords: ["ธุรการ", "ประชาสัมพันธ์", "ติดต่อ", "เอกสาร"],
      },
      {
        id: "r-121",
        floor: "ชั้น 2",
        roomCode: "121",
        roomName: "ห้องวิชาการและทะเบียนวัดผล",
        roomType: "สำนักงาน",
        keywords: ["เกรด", "ทะเบียน", "ปพ.1", "ใบรับรอง"],
      },
    ],
  },
  {
    id: "b-sc",
    code: "SC",
    name: "ห้องสภานักเรียน",
    description: "จุดติดต่อคณะกรรมการนักเรียน รุ่นที่ 55 จุดยืมและคืนอุปกรณ์ QR และตู้สวัสดิการ RED Day",
    mapXPct: 52,
    mapYPct: 28,
    rooms: [
      {
        id: "r-sc1",
        floor: "ชั้น 1",
        roomCode: "SC01",
        roomName: "ห้องทำการสภานักเรียน",
        roomType: "สภานักเรียน",
        keywords: ["สภา", "ก.น.", "ยืมร่ม", "RED Day", "ผ้าอนามัยฉุกเฉิน"],
      },
    ],
  },
  {
    id: "b-dome",
    code: "DOME",
    name: "โดมอเนกประสงค์",
    description: "พื้นที่จัดกิจกรรมหน้าเสาธง เวทีประชาพิจารณ์โดม และ Friday Showcase",
    mapXPct: 52,
    mapYPct: 62,
    rooms: [
      {
        id: "r-d1",
        floor: "ลานกลาง",
        roomCode: "DOME",
        roomName: "ลานกิจกรรมโดมอเนกประสงค์",
        roomType: "ลานกิจกรรม",
        keywords: ["โดม", "Friday Showcase", "ประชาพิจารณ์", "กีฬาสี"],
      },
    ],
  },
  {
    id: "b-aud",
    code: "AUD",
    name: "หอประชุมโรงเรียน",
    description: "สถานที่จัดพิธีการ งานวันเด็ก การประกวดวงดนตรี และประชุมระดับชั้น",
    mapXPct: 78,
    mapYPct: 35,
    rooms: [
      {
        id: "r-aud1",
        floor: "ชั้น 2",
        roomCode: "AUD01",
        roomName: "ห้องประชุมใหญ่โรงเรียนสุรศักดิ์มนตรี",
        roomType: "หอประชุม",
        keywords: ["หอประชุม", "ดนตรี", "ออดิชัน", "ประชุม"],
      },
    ],
  },
  {
    id: "b-field",
    code: "FIELD",
    name: "สนามฟุตบอลหลัก",
    description: "สนามแข่งขันกีฬาสีราชพฤกษ์เกมส์ และพื้นที่ฝึกซ้อมขบวนพาเหรดทั้ง 5 คณะสี",
    mapXPct: 78,
    mapYPct: 72,
    rooms: [
      {
        id: "r-f1",
        floor: "สนามกลางแจ้ง",
        roomCode: "FIELD",
        roomName: "สนามฟุตบอลและลู่วิ่ง",
        roomType: "สนามกีฬา",
        keywords: ["สนามฟุตบอล", "ราชพฤกษ์เกมส์", "กีฬาสี", "พาเหรด"],
      },
    ],
  },
];

export const INITIAL_CAMPS: CampItem[] = [
  {
    id: "camp-1",
    slug: "jiaranai-petch-surasak-3",
    title: "ค่ายเจียระไนเพชรสุรศักดิ์ ครั้งที่ 3",
    organizer: "สภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
    targetGrades: "แกนนำนักเรียนและผู้สนใจ",
    deadlineLabel: "ติดตามรอบเปิดรับจากประกาศสภา",
    applyUrl: "/calendar",
    tags: ["ภาวะผู้นำ", "กิจกรรมภายใน"],
    status: "published",
  },
  {
    id: "camp-2",
    slug: "ssm-esport-tournament",
    title: "การแข่งขันกีฬา Esports โรงเรียนสุรศักดิ์มนตรี",
    organizer: "ฝ่ายกิจกรรมและฝ่ายเลขานุการสภานักเรียน",
    targetGrades: "ม.1 ถึง ม.6",
    deadlineLabel: "เปิดรับสมัครตามรอบภาคเรียน",
    applyUrl: "/calendar",
    tags: ["Esports", "แข่งขัน"],
    status: "published",
  },
];

export const INITIAL_PORTFOLIOS: PortfolioItem[] = [
  {
    id: "pf-1",
    slug: "sample-engineering-portfolio",
    ownerDisplayName: "คลังพอร์ตรุ่นพี่ (รอเปิดรับไฟล์จากรุ่นพี่ที่ยินยอม)",
    graduationYearBe: 2568,
    university: "พื้นที่สำหรับเพิ่มลิงก์พอร์ตผ่าน /admin",
    faculty: "คณะวิศวกรรมศาสตร์และวิทยาศาสตร์",
    admissionRound: "TCAS รอบ 1 Portfolio",
    fileUrl: "/feedback",
    consentConfirmed: true,
    status: "published",
  },
];

// Official org structure directly from โครงสร้าง สภานักเรียนโรงเรียนสุรศักดิ์มนตรี.pdf
export const INITIAL_MEMBERS: MemberItem[] = [
  { id: "m-dir", fullName: "ดร.อรณิชชา คชนา", position: "ผู้อำนวยการโรงเรียนสุรศักดิ์มนตรี", department: "คณะผู้บริหารโรงเรียน", tier: "advisor", sortOrder: 1, status: "published" },
  { id: "m-adv1", fullName: "นายธีรภัทร กิจแสวง", position: "หัวหน้างานประชาธิปไตยและสภานักเรียน", department: "ครูที่ปรึกษาสภานักเรียน", tier: "advisor", sortOrder: 2, status: "published" },
  { id: "m-adv2", fullName: "ว่าที่ร้อยตรีเชาวลิต ป้อมอาษา", position: "ครูที่ปรึกษาสภานักเรียน", department: "ครูที่ปรึกษาสภานักเรียน", tier: "advisor", sortOrder: 3, status: "published" },
  { id: "m-adv3", fullName: "นายกฤษฎา ฤทธิ์นายม", position: "ครูที่ปรึกษาสภานักเรียน", department: "ครูที่ปรึกษาสภานักเรียน", tier: "advisor", sortOrder: 4, status: "published" },
  { id: "m-adv4", fullName: "นางอมรรัตน์ รัตนกุญชร", position: "ครูที่ปรึกษาสภานักเรียน", department: "ครูที่ปรึกษาสภานักเรียน", tier: "advisor", sortOrder: 5, status: "published" },
  { id: "m-adv5", fullName: "นายเหมวิกร เจริญศรี", position: "ครูที่ปรึกษาสภานักเรียน", department: "ครูที่ปรึกษาสภานักเรียน", tier: "advisor", sortOrder: 6, status: "published" },

  { id: "m-pres", fullName: "นายณัฐภัทร มีอำนาจ", position: "ประธานนักเรียน", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", sortOrder: 10, status: "published" },
  { id: "m-pres-adv", fullName: "นายภูผา แก้วมูล", position: "ที่ปรึกษาประธานนักเรียน", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", sortOrder: 11, status: "published" },
  { id: "m-vp1", fullName: "ภัทรนันท์ สุขนุ่ม", position: "รองประธานคนที่ 1", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", sortOrder: 12, status: "published" },
  { id: "m-vp2", fullName: "กรรวี ศรีสวัสดิ์", position: "รองประธานคนที่ 2", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", sortOrder: 13, status: "published" },
  { id: "m-vp3", fullName: "แพงพาขวัญ สิงหาสิน", position: "รองประธานคนที่ 3", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", sortOrder: 14, status: "published" },
  { id: "m-vp4", fullName: "กันตนา เนตรไธสง", position: "รองประธานคนที่ 4", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", sortOrder: 15, status: "published" },
  { id: "m-vp5", fullName: "ธนัญญา ปานเงิน", position: "รองประธานคนที่ 5", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", sortOrder: 16, status: "published" },

  { id: "m-sec", fullName: "ศศิวิมล สงสุรินทร์", position: "เลขานุการสภานักเรียน", department: "ฝ่ายเลขานุการสภานักเรียน", tier: "secretary", sortOrder: 20, status: "published" },

  { id: "m-div1", fullName: "ต้นคูณ พลดี", position: "ประธานฝ่ายสื่อสารองค์กร", department: "ฝ่ายสื่อสารองค์กร", tier: "division_head", sortOrder: 30, status: "published" },
  { id: "m-div2", fullName: "ณัฐรินีย์ ภู่นพคุณ", position: "ประธานฝ่ายสวัสดิการ", department: "ฝ่ายสวัสดิการ", tier: "division_head", sortOrder: 31, status: "published" },
  { id: "m-div3", fullName: "ชาลิสา นะเรนสด", position: "ประธานฝ่ายงบประมาณ", department: "ฝ่ายงบประมาณ", tier: "division_head", sortOrder: 32, status: "published" },
  { id: "m-div4", fullName: "นิชปสุต เฉลิมสุข", position: "ประธานฝ่ายยุทธศาสตร์และแผนงาน", department: "ฝ่ายยุทธศาสตร์และแผนงาน", tier: "division_head", sortOrder: 33, status: "published" },

  { id: "m-c1", fullName: "ปริชญา มณีน้อย", position: "ฝ่ายโสตทัศนศึกษา", department: "ฝ่ายสื่อสารองค์กร", tier: "committee", sortOrder: 40, status: "published" },
  { id: "m-c2", fullName: "อภิสรา ยิวาพัฒน์", position: "ฝ่ายประชาสัมพันธ์", department: "ฝ่ายสื่อสารองค์กร", tier: "committee", sortOrder: 41, status: "published" },
  { id: "m-c3", fullName: "ปองกานต์ สุวรรณชาติกุล", position: "ฝ่ายประชาสัมพันธ์", department: "ฝ่ายสื่อสารองค์กร", tier: "committee", sortOrder: 42, status: "published" },
  { id: "m-c4", fullName: "ดุษดี แดงดี", position: "ฝ่ายสถานที่", department: "ฝ่ายสวัสดิการ", tier: "committee", sortOrder: 43, status: "published" },
  { id: "m-c5", fullName: "โชติกา สิงห์กิ้ง", position: "ฝ่ายสถานที่", department: "ฝ่ายสวัสดิการ", tier: "committee", sortOrder: 44, status: "published" },
  { id: "m-c6", fullName: "วิภาวัลย์ ดิษฐ์อินทร์", position: "ฝ่ายสันทนาการ", department: "ฝ่ายสวัสดิการ", tier: "committee", sortOrder: 45, status: "published" },
  { id: "m-c7", fullName: "ธันญาณี ตามสมัย", position: "ฝ่ายสันทนาการ", department: "ฝ่ายสวัสดิการ", tier: "committee", sortOrder: 46, status: "published" },
  { id: "m-c8", fullName: "ศศิมณภักดิ์ ชินบุตรานนท์", position: "ฝ่ายวิชาการ", department: "ฝ่ายสวัสดิการ", tier: "committee", sortOrder: 47, status: "published" },
  { id: "m-c9", fullName: "สุกัญญา แสนสง่า", position: "ฝ่ายวิชาการ", department: "ฝ่ายสวัสดิการ", tier: "committee", sortOrder: 48, status: "published" },
  { id: "m-c10", fullName: "ณัฐกาญจณ์ พะโยม", position: "ฝ่ายพัสดุ", department: "ฝ่ายงบประมาณ", tier: "committee", sortOrder: 49, status: "published" },
  { id: "m-c11", fullName: "อนุตตรีย์ บุญมีขาว", position: "ฝ่ายปฏิคม", department: "ฝ่ายยุทธศาสตร์และแผนงาน", tier: "committee", sortOrder: 50, status: "published" },
  { id: "m-c12", fullName: "ภูวณัฎฐ์ แก่นธรรม", position: "ฝ่ายยุทธศาสตร์", department: "ฝ่ายยุทธศาสตร์และแผนงาน", tier: "committee", sortOrder: 51, status: "published" },
  { id: "m-c13", fullName: "พัชราภา ทรงกลด", position: "ฝ่ายยุทธศาสตร์", department: "ฝ่ายยุทธศาสตร์และแผนงาน", tier: "committee", sortOrder: 52, status: "published" },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "log-init-2",
    actorName: "ฝ่ายยุทธศาสตร์และแผนงาน",
    actorRole: "editor",
    action: "submit",
    entityType: "event",
    entityId: "ev-5",
    summary: "ส่งตรวจกิจกรรม: ประชาพิจารณ์โดมและรับฟังข้อเสนอแนะนักเรียน",
    createdAt: "2026-06-10T09:00:00.000Z",
  },
];
