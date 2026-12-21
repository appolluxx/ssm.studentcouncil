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

export const TIMELINE_STEPS: TimelineStep[] = [];

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  heroPillText: "รุ่นที่ 55 ปีการศึกษา 2569",
  heroTitle: "SSM KOR NOR 55",
  heroSubtitle:
    "ศูนย์กลางข่าวประกาศ ปฏิทินกิจกรรม โหวตลับออนไลน์ และบริการนักเรียนโรงเรียนสุรศักดิ์มนตรี",
  heroPrimaryCtaLabel: "ดูปฏิทินกิจกรรม",
  heroPrimaryCtaHref: "/calendar",
  heroPortraitUrl: "/images/hero-blazers.webp",
  urgentBannerEnabled: false,
  urgentBannerText: "",
  urgentBannerHref: "/news",
  timelineTitle: "",
  timelineSteps: [],
  instagramFeedUrl: "",
  instagramPostLimit: 8,
  instagramAutoCalendar: true,
  instagramAutoPublishEvents: false,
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

export const INITIAL_EVENTS: EventItem[] = [];

export const INITIAL_POLLS: PollItem[] = [];

export const INITIAL_FEEDBACK: FeedbackTicket[] = [];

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
    description: "จุดติดต่อคณะกรรมการนักเรียน รุ่นที่ 55 ประสานงานกิจกรรม และตู้สวัสดิการ RED Day",
    mapXPct: 52,
    mapYPct: 28,
    rooms: [
      {
        id: "r-sc1",
        floor: "ชั้น 1",
        roomCode: "SC01",
        roomName: "ห้องทำการสภานักเรียน",
        roomType: "สภานักเรียน",
        keywords: ["สภา", "ก.น.", "ติดต่อสภา", "RED Day", "ผ้าอนามัยฉุกเฉิน"],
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

export const INITIAL_PORTFOLIOS: PortfolioItem[] = [];

// Official org structure directly from โครงสร้าง สภานักเรียนโรงเรียนสุรศักดิ์มนตรี.pdf
export const INITIAL_MEMBERS: MemberItem[] = [
  { id: "m-dir", fullName: "ดร.อรณิชชา คชนา", position: "ผู้อำนวยการโรงเรียนสุรศักดิ์มนตรี", department: "คณะผู้บริหารโรงเรียน", tier: "advisor", photoUrl: "/images/members/m-dir.webp", sortOrder: 1, status: "published" },
  { id: "m-adv1", fullName: "นายธีรภัทร กิจแสวง", position: "หัวหน้างานประชาธิปไตยและสภานักเรียน", department: "ครูที่ปรึกษาสภานักเรียน", tier: "advisor", photoUrl: "/images/members/m-adv1.webp", sortOrder: 2, status: "published" },
  { id: "m-adv2", fullName: "ว่าที่ร้อยตรีเชาวลิต ป้อมอาษา", position: "ครูที่ปรึกษาสภานักเรียน", department: "ครูที่ปรึกษาสภานักเรียน", tier: "advisor", photoUrl: "/images/members/m-adv2.webp", sortOrder: 3, status: "published" },
  { id: "m-adv3", fullName: "นายกฤษฎา ฤทธิ์นายม", position: "ครูที่ปรึกษาสภานักเรียน", department: "ครูที่ปรึกษาสภานักเรียน", tier: "advisor", photoUrl: "/images/members/m-adv3.webp", sortOrder: 4, status: "published" },
  { id: "m-adv4", fullName: "นางอมรรัตน์ รัตนกุญชร", position: "ครูที่ปรึกษาสภานักเรียน", department: "ครูที่ปรึกษาสภานักเรียน", tier: "advisor", photoUrl: "/images/members/m-adv4.webp", sortOrder: 5, status: "published" },
  { id: "m-adv5", fullName: "นายเหมวิกร เจริญศรี", position: "ครูที่ปรึกษาสภานักเรียน", department: "ครูที่ปรึกษาสภานักเรียน", tier: "advisor", photoUrl: "/images/members/m-adv5.webp", sortOrder: 6, status: "published" },

  { id: "m-pres", fullName: "นายณัฐภัทร มีอำนาจ", position: "ประธานนักเรียน", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", photoUrl: "/images/members/m-pres.webp", sortOrder: 10, status: "published" },
  { id: "m-pres-adv", fullName: "นายภูผา แก้วมูล", position: "ที่ปรึกษาประธานนักเรียน", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", photoUrl: "/images/members/m-pres-adv.webp", sortOrder: 11, status: "published" },
  { id: "m-vp1", fullName: "ภัทรนันท์ สุขนุ่ม", position: "รองประธานคนที่ 1", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", photoUrl: "/images/members/m-vp1.webp", sortOrder: 12, status: "published" },
  { id: "m-vp2", fullName: "กรรวี ศรีสวัสดิ์", position: "รองประธานคนที่ 2", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", photoUrl: "/images/members/m-vp2.webp", sortOrder: 13, status: "published" },
  { id: "m-vp3", fullName: "แพงพาขวัญ สิงหาสิน", position: "รองประธานคนที่ 3", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", photoUrl: "/images/members/m-vp3.webp", sortOrder: 14, status: "published" },
  { id: "m-vp4", fullName: "กันตนา เนตรไธสง", position: "รองประธานคนที่ 4", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", photoUrl: "/images/members/m-vp4.webp", sortOrder: 15, status: "published" },
  { id: "m-vp5", fullName: "ธนัญญา ปานเงิน", position: "รองประธานคนที่ 5", department: "คณะผู้บริหารสภานักเรียน", tier: "executive", photoUrl: "/images/members/m-vp5.webp", sortOrder: 16, status: "published" },

  { id: "m-sec", fullName: "ศศิวิมล สงสุรินทร์", position: "เลขานุการสภานักเรียน", department: "ฝ่ายเลขานุการสภานักเรียน", tier: "secretary", photoUrl: "/images/members/m-sec.webp", sortOrder: 20, status: "published" },

  { id: "m-div1", fullName: "ต้นคูณ พลดี", position: "ประธานฝ่ายสื่อสารองค์กร", department: "ฝ่ายสื่อสารองค์กร", tier: "division_head", photoUrl: "/images/members/m-div1.webp", sortOrder: 30, status: "published" },
  { id: "m-div2", fullName: "ณัฐรินีย์ ภู่นพคุณ", position: "ประธานฝ่ายสวัสดิการ", department: "ฝ่ายสวัสดิการ", tier: "division_head", photoUrl: "/images/members/m-div2.webp", sortOrder: 31, status: "published" },
  { id: "m-div3", fullName: "ชาลิสา นะเรนสด", position: "ประธานฝ่ายงบประมาณ", department: "ฝ่ายงบประมาณ", tier: "division_head", photoUrl: "/images/members/m-div3.webp", sortOrder: 32, status: "published" },
  { id: "m-div4", fullName: "นิชปสุต เฉลิมสุข", position: "ประธานฝ่ายยุทธศาสตร์และแผนงาน", department: "ฝ่ายยุทธศาสตร์และแผนงาน", tier: "division_head", photoUrl: "/images/members/m-div4.webp", sortOrder: 33, status: "published" },

  { id: "m-c1", fullName: "ปริชญา มณีน้อย", position: "ฝ่ายโสตทัศนศึกษา", department: "ฝ่ายสื่อสารองค์กร", tier: "committee", photoUrl: "/images/members/m-c1.webp", sortOrder: 40, status: "published" },
  { id: "m-c2", fullName: "อภิสรา ยิวาพัฒน์", position: "ฝ่ายประชาสัมพันธ์", department: "ฝ่ายสื่อสารองค์กร", tier: "committee", photoUrl: "/images/members/m-c2.webp", sortOrder: 41, status: "published" },
  { id: "m-c3", fullName: "ปองกานต์ สุวรรณชาติกุล", position: "ฝ่ายประชาสัมพันธ์", department: "ฝ่ายสื่อสารองค์กร", tier: "committee", photoUrl: "/images/members/m-c3.webp", sortOrder: 42, status: "published" },
  { id: "m-c4", fullName: "ดุษดี แดงดี", position: "ฝ่ายสถานที่", department: "ฝ่ายสวัสดิการ", tier: "committee", photoUrl: "/images/members/m-c4.webp", sortOrder: 43, status: "published" },
  { id: "m-c5", fullName: "โชติกา สิงห์กิ้ง", position: "ฝ่ายสถานที่", department: "ฝ่ายสวัสดิการ", tier: "committee", photoUrl: "/images/members/m-c5.webp", sortOrder: 44, status: "published" },
  { id: "m-c6", fullName: "วิภาวัลย์ ดิษฐ์อินทร์", position: "ฝ่ายสันทนาการ", department: "ฝ่ายสวัสดิการ", tier: "committee", photoUrl: "/images/members/m-c6.webp", sortOrder: 45, status: "published" },
  { id: "m-c7", fullName: "ธันญาณี ตามสมัย", position: "ฝ่ายสันทนาการ", department: "ฝ่ายสวัสดิการ", tier: "committee", photoUrl: "/images/members/m-c7.webp", sortOrder: 46, status: "published" },
  { id: "m-c8", fullName: "ศศิมณภักดิ์ ชินบุตรานนท์", position: "ฝ่ายวิชาการ", department: "ฝ่ายสวัสดิการ", tier: "committee", photoUrl: "/images/members/m-c8.webp", sortOrder: 47, status: "published" },
  { id: "m-c9", fullName: "สุกัญญา แสนสง่า", position: "ฝ่ายวิชาการ", department: "ฝ่ายสวัสดิการ", tier: "committee", photoUrl: "/images/members/m-c9.webp", sortOrder: 48, status: "published" },
  { id: "m-c10", fullName: "ณัฐกาญจณ์ พะโยม", position: "ฝ่ายพัสดุ", department: "ฝ่ายงบประมาณ", tier: "committee", photoUrl: "/images/members/m-c10.webp", sortOrder: 49, status: "published" },
  { id: "m-c11", fullName: "อนุตตรีย์ บุญมีขาว", position: "ฝ่ายปฏิคม", department: "ฝ่ายยุทธศาสตร์และแผนงาน", tier: "committee", photoUrl: "/images/members/m-c11.webp", sortOrder: 50, status: "published" },
  { id: "m-c12", fullName: "ภูวณัฎฐ์ แก่นธรรม", position: "ฝ่ายยุทธศาสตร์", department: "ฝ่ายยุทธศาสตร์และแผนงาน", tier: "committee", photoUrl: "/images/members/m-c12.webp", sortOrder: 51, status: "published" },
  { id: "m-c13", fullName: "พัชราภา ทรงกลด", position: "ฝ่ายยุทธศาสตร์", department: "ฝ่ายยุทธศาสตร์และแผนงาน", tier: "committee", photoUrl: "/images/members/m-c13.webp", sortOrder: 52, status: "published" },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [];
