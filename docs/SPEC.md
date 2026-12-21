# สเปกและสถาปัตยกรรมระบบ — เว็บสภานักเรียนโรงเรียนสุรศักดิ์มนตรี (SSM Student Council รุ่นที่ 55)

> เอกสารฉบับนี้เป็นพิมพ์เขียวหลักของระบบจริงในปัจจุบัน (Single Source of Truth) เพื่อให้ทีมสภา, ประธานนักเรียน, ครูที่ปรึกษา และรุ่นน้องที่จะมารับช่วงต่อเห็นภาพสถาปัตยกรรม ฟีเจอร์ เส้นทาง และความปลอดภัยตรงกันทั้งหมด  
> รายละเอียดคู่มือผู้ดูแลหลังบ้านดูที่ [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) และขั้นตอนการติดตั้งดูที่ [SETUP.md](./SETUP.md)

---

## 1. เป้าหมายและหลักการออกแบบ

1. **ศูนย์รวมบริการนักเรียน (Education Hub Student Dashboard)** — หน้าแรกออกแบบให้เปิดบนมือถือและเดสก์ท็อปได้เร็ว สะอาดตา รวมข้อมูลที่นักเรียนใช้ทุกวัน (5 คณะสี, ปฏิทินกำหนดการ, ฟีดประกาศจาก IG, บริการสภา, ลิงก์ระบบเดิมของโรงเรียน) ไว้ในหน้าเดียว และ**เชื่อมลิงก์ไปยังระบบเดิมของโรงเรียน**แทนการสร้างซ้ำ
2. **ไม่ต้องเขียนโค้ดก็ดูแลได้ (5-Tab No-Code Admin)** — ทีมสภาสร้าง แก้ไข อนุมัติข่าว ปฏิทิน โหวต ค่าย พอร์ตรุ่นพี่ ทำเนียบ ก.น. ตอบเรื่องร้องเรียน เชื่อม IG + Groq AI และจัดการห้องในแผนที่อาคารได้เองผ่านหน้า `/admin`
3. **มีขั้นตอนตรวจสอบก่อนเผยแพร่ (Approval Workflow)** — ทีมงานร่างเนื้อหา (`draft`) → ส่งตรวจ (`pending_review`) → ประธานนักเรียน/ครูที่ปรึกษากดอนุมัติ (`published`) หรือส่งกลับแก้ไข (`rejected`) โดยรองรับปุ่ม **เลิกทำ (Undo)** และครอบคลุมถึงพอร์ตรุ่นพี่ที่ส่งจากหน้าสาธารณะ (`/portfolios`) และกำหนดการจาก AI
4. **AI สกัดกำหนดการจาก Instagram ลงปฏิทินอัตโนมัติ** — ดึงโพสต์ล่าสุดจาก `@ssm.studentcouncil` ผ่าน Behold.so JSON Feed แล้วใช้ **Groq AI (`openai/gpt-oss-120b`)** (พร้อมตัวสำรอง `GEMINI_API_KEY` และตัวอ่านภาษาไทยในตัว `thai-nlp`) สกัดวันสอบ วันหยุด และกำหนดการกิจกรรมลงปฏิทิน `/calendar`
5. **ยืนยันตัวตนฝั่งเซิร์ฟเวอร์ + โหวตลับ 1 คน 1 สิทธิ์ (PDPA Strict)** — ตรวจรหัสนักเรียนฝั่งเซิร์ฟเวอร์เท่านั้น ไม่ส่งฐานข้อมูลนักเรียนไปที่เบราว์เซอร์ และแยกตารางผู้ลงคะแนนออกจากบัตรลงคะแนน
6. **ฟรี 0 บาท และไม่เพิ่มภาระเซิร์ฟเวอร์โรงเรียน** — โฮสต์บน Vercel Hobby Free Tier + Supabase Free Tier โรงเรียนเพียงชี้ Subdomain DNS (`council.surasak.ac.th`) เมื่อพร้อมใช้งานจริง
7. **ส่งต่อรุ่นได้จริง (Handover-ready)** — รองรับ Local Preview Mode, ส่งออกไฟล์สำรอง `.json` (ตัดข้อมูลส่วนบุคคลออกอัตโนมัติ), แยกปีการศึกษา (`academic_years`) และเก็บโค้ด + Migrations บน GitHub

---

## 2. Stack และการ Deploy

| ชั้นระบบ | เครื่องมือ | บทบาท | ค่าใช้จ่าย |
| :--- | :--- | :--- | :--- |
| **Framework** | `Next.js 15` (App Router) + `React 19` + `TypeScript` | หน้าเว็บสาธารณะ, ระบบหลังบ้าน `/admin` และ API Routes ในโปรเจกต์เดียว | ฟรี |
| **Styling & UI** | `Tailwind CSS v4` + `@phosphor-icons/react` | Education Hub + Clean Mobile App (`#0B2499` Royal Blue, `#F5C400` Varsity Gold, Anuphan + Geist Mono) | ฟรี |
| **Database** | `Supabase` (PostgreSQL + RLS) | เก็บเนื้อหา, คิวอนุมัติ, รายชื่อนักเรียน (Private), โหวตลับ, เรื่องร้องเรียน, แผนที่, Audit Log (มี Local Preview `.data/local-store.json` สำรองตอนพัฒนา) | Free Tier |
| **Auth** | `Supabase Auth` + HMAC-SHA256 Session | ล็อกอินสำหรับทีมสภา/ครูที่ปรึกษา (`/admin/login`) + Cookie ยืนยันตัวตนนักเรียนฝั่งเซิร์ฟเวอร์ | Free Tier |
| **Storage** | `Supabase Storage` | เก็บรูปโปสเตอร์ WebP, ไฟล์ PDF พอร์ตรุ่นพี่ และภาพแนบเรื่องร้องเรียน (Private) | Free Tier |
| **Instagram & AI** | `Behold.so` JSON Feed + **Groq AI (`openai/gpt-oss-120b`)** | ซิงก์โพสต์ `@ssm.studentcouncil` และสกัดกำหนดการภาษาไทยลง `/calendar` อัตโนมัติ (มี `GEMINI_API_KEY` และ Built-in `thai-nlp` fallback) | Free Tier |
| **Testing** | `Vitest` | ทดสอบอัตโนมัติทั้ง Auth, Secret Ballot, Feedback, RBAC, `.ics`, Groq AI + Fallback, 31 Member Photos, Portfolio Queue | ฟรี |
| **Hosting** | `Vercel` + GitHub Actions Keepalive | Deploy อัตโนมัติจาก GitHub + Ping `/api/health` ทุก 3 วันกัน Supabase Free Tier พัก | Hobby Free |

### ลิงก์ระบบโรงเรียนเดิมที่เชื่อมต่อไว้ (ไม่สร้างซ้ำ)
- เว็บไซต์โรงเรียนหลัก: `https://www.surasak.ac.th/`
- ตรวจสอบผลการเรียน: `https://ssm.vseries.app`
- เลือกชุมนุม: `https://app.surasak.ac.th/student_course_regis`
- ชำระค่าบำรุงการศึกษา: `https://app.surasak.ac.th/billing`

---

## 3. ภาพรวมสถาปัตยกรรมระบบ

```mermaid
flowchart TB
    subgraph Users["ผู้ใช้งาน"]
        S["นักเรียน / รุ่นพี่ / บุคคลทั่วไป"]
        C["ทีมสภา (Editor)"]
        AP["ประธาน / ครูที่ปรึกษา (Approver)"]
        SA["ผู้ดูแลระบบ (Super Admin)"]
    end

    subgraph Vercel["Vercel (Next.js 15 App Router)"]
        PUB["Public Pages (/, /calendar, /houses, /about, /members, /portfolios, /feedback, /map, /camps, /votes)"]
        ADM["5-Tab No-Code Admin (/admin)"]
        API["API Routes (Verify Student, Secret Ballot, Portfolio PDF Submit, Feedback, IG-to-Calendar AI)"]
    end

    subgraph External["บริการภายนอกเสริม"]
        IG["Behold.so JSON Feed (@ssm.studentcouncil)"]
        AI["Groq AI (openai/gpt-oss-120b) / Thai NLP Fallback"]
        EXT["ระบบเดิมโรงเรียน (เช็กเกรด, เลือกชุมนุม, ค่าเทอม)"]
    end

    subgraph Supabase["Supabase (Free Tier)"]
        PG[("PostgreSQL + RLS + RPC")]
        AUTH["Supabase Auth (Admin/Staff)"]
        ST["Supabase Storage (WebP / PDF / Private Attachments)"]
    end

    GH["GitHub Repo + Actions Keepalive"]

    S --> PUB
    S --> API
    S -.->|"เปิดลิงก์ภายนอก"| EXT
    C & AP & SA --> ADM
    ADM --> AUTH
    ADM --> API
    PUB --> PG
    API -->|"Service Role (Server-only)"| PG
    API --> ST
    API --> IG
    API --> AI
    GH -.->|"Auto Deploy / Keepalive Ping"| Vercel
```

---

## 4. โครงสร้างหน้าเว็บและ API (Sitemap)

### 4.1 ฝั่งสาธารณะ (Public Site)

| Path | หน้า | การเข้าถึง | รายละเอียดฟีเจอร์ปัจจุบัน |
| :--- | :--- | :--- | :--- |
| `/` | หน้าแรก (Education Hub Student Dashboard) | ทุกคน | Hero + ประกาศด่วน + การ์ด 5 คณะสี + กำหนดการใกล้ถึง + ฟีด IG/ข่าวล่าสุด + เมนูบริการสภา + ลิงก์โรงเรียน + วิสัยทัศน์/พันธกิจ + CTA แจ้งปัญหา |
| `/calendar` | ปฏิทินกิจกรรมนักเรียน | ทุกคน | สลับมุมมอง **เดือน / สัปดาห์ / รายการ (Month / Week / List)**, กรองหมวดหมู่, ดาวน์โหลดปฏิทิน `.ics` (`/api/calendar/ics`) และรับกำหนดการอัตโนมัติจาก IG ผ่าน **Groq AI (`openai/gpt-oss-120b`)** |
| `/houses` | 5 คณะสีและค้นหาห้องเรียน | ทุกคน | ข้อมูลครบ 5 คณะสี (สุรสีห์ สีม่วง, รพีพัฒน์ สีชมพู, ศักดิ์ธำรง สีเขียว, มนภักดี สีแสด, ตรีจงรักษ์ สีฟ้า) พร้อมระบบค้นหาห้องเรียน ม.1–ม.6 แบบทันที, ประธานคณะสี, ครูหัวหน้าคณะ และลิงก์ IG |
| `/about` | ข้อมูลสภานักเรียน | ทุกคน | ประวัติความเป็นมาสภานักเรียน, บทบาทหน้าที่ 6 ประการของ ก.น., ทำเนียบคณะผู้บริหารและครูที่ปรึกษาพร้อมภาพจริง, ธรรมนูญสภานักเรียน (ฉบับปรับปรุง 2568) และช่องทางติดต่อทางการ |
| `/members` | ทำเนียบสภานักเรียน รุ่นที่ 55 | ทุกคน | รายชื่อครบ **31 คนพร้อมภาพจริง** (`/images/members/*.webp`) แยกกลุ่มผู้บริหาร/ครูที่ปรึกษา, ผู้บริหารสภา, เลขานุการ, ประธานฝ่าย และกรรมการฝ่าย พร้อมค้นหา/กรองฝ่าย |
| `/news` | ข่าวและประกาศทั้งหมด | ทุกคน | รวมข่าวจากหลังบ้านสภาและฟีดภาพ/แคปชันอัตโนมัติจาก Instagram `@ssm.studentcouncil` |
| `/news/[slug]` | รายละเอียดข่าวและโปสเตอร์ | ทุกคน | แสดงรายละเอียดฉบับเต็ม วัน/เวลา/สถานที่ และปุ่มแชร์ลิงก์ |
| `/portfolios` | คลังพอร์ตรุ่นพี่ | ทุกคน | ค้นหา/กรองพอร์ตตามคณะ มหาวิทยาลัย รอบ TCAS ปีการศึกษา และมีฟอร์มให้รุ่นพี่**ส่งไฟล์ PDF (สูงสุด 15 MB) หรือลิงก์พอร์ตพร้อมยืนยัน PDPA** เข้าคิวอนุมัติใน `/admin` ก่อนเผยแพร่สาธารณะ |
| `/feedback` | แจ้งปัญหา / เสนอแนะ | ทุกคน | ส่งเรื่องร้องเรียนแบบไม่เปิดเผยชื่อต่อสาธารณะ แนบภาพประกอบได้ และติดตามสถานะ/คำตอบจากสภาผ่านรหัส Ticket (`SSMxxxx`) |
| `/map` | แผนที่อาคารและจุดบริการ | ทุกคน | แผนผังอาคารหลัก (อาคาร 1 อำนวยการ, ห้องสภานักเรียน & ตู้สวัสดิการ RED Day, โดมอเนกประสงค์, หอประชุม, สนามฟุตบอลหลัก) ค้นหาห้องและคำค้นได้ |
| `/camps` | ค่าย กิจกรรม และการแข่งขัน | ทุกคน | รวมข่าวค่ายและรายการแข่งขัน กรองตามแท็กและระดับชั้นเป้าหมาย |
| `/votes` | รายการโหวตกิจกรรม | ทุกคน | แสดงโพลที่เปิดอยู่/ปิดแล้ว และจำนวนผู้ร่วมลงคะแนน |
| `/votes/[slug]` | หน้าลงคะแนนโหวตลับ | ยืนยันรหัสนักเรียนก่อนโหวต | ระบบโหวตลับ 1 คน 1 สิทธิ์ ป้องกันโหวตซ้ำฝั่งเซิร์ฟเวอร์ ตั้งค่าการแสดงผลคะแนนได้ (`always`, `after_vote`, `after_close`, `admin_only`) |
| `/links` | ศูนย์รวมลิงก์โรงเรียน | ทุกคน | ลิงก์เช็กผลการเรียน, เลือกชุมนุม, ค่าบำรุงการศึกษา, เว็บไซต์โรงเรียน และโซเชียลสภา |
| `/privacy` | นโยบายความเป็นส่วนตัว (PDPA) | ทุกคน | ชี้แจงการจัดเก็บข้อมูล หลักการ Data Minimization และช่องทางติดต่อขอลบข้อมูล |

### 4.2 ฝั่งหลังบ้านสภา (`/admin` — 5-Tab No-Code Workspace)

| Path / แท็บ | หน้าที่ | สิทธิ์ที่เข้าถึงได้ |
| :--- | :--- | :--- |
| `/admin/login` | ล็อกอินสำหรับทีมสภาและครูที่ปรึกษา (ปิด Self-signup) | ผู้มีบัญชีใน Supabase Auth |
| `/admin` → **แท็บ 1: คิวอนุมัติ (`queue`)** | ตรวจสอบ อนุมัติเผยแพร่ (พร้อมปุ่ม **เลิกทำ** Undo), ส่งกลับแก้ไขพร้อมหมายเหตุ, แก้ไข หรือลบเนื้อหา (ข่าว กิจกรรม โหวต ค่าย พอร์ตรุ่นพี่ ทำเนียบ) | ดูได้ทุก Role / อนุมัติ-ลบเฉพาะ `approver`, `super_admin` |
| `/admin` → **แท็บ 2: สร้างเนื้อหาใหม่ (`create`)** | ฟอร์มสร้างข่าว (บีบอัด WebP อัตโนมัติ), กิจกรรม, โหวตลับ, ค่าย, พอร์ตรุ่นพี่ (บังคับ PDPA), ทำเนียบ ก.น. | `editor`, `approver`, `super_admin` |
| `/admin` → **แท็บ 3: เรื่องร้องเรียน (`feedback`)** | อ่านเรื่องร้องเรียน ดูภาพประกอบ อัปเดตสถานะ และบันทึกคำตอบให้นักเรียนเช็กผ่านรหัส Ticket | `approver`, `super_admin` |
| `/admin` → **แท็บ 4: ตั้งค่าและแผนที่ (`settings`)** | เชื่อม Behold.so JSON Feed, สั่ง **Groq AI (`openai/gpt-oss-120b`)** สกัดกำหนดการ IG ลงปฏิทิน, ปรับข้อความ Hero / ป้ายประกาศด่วน, เพิ่ม/ลบห้องใน `/map` | `approver`, `super_admin` |
| `/admin` → **แท็บ 5: นักเรียนและระบบ (`system`)** | นำเข้า CSV รายชื่อรหัสนักเรียน, เปิดโหมดตรวจสอบเข้มงวด, ส่งออกไฟล์สำรอง `.json` ส่งต่อรุ่น และดู Audit Log | **`super_admin`** (นำเข้า/สำรอง) / `approver` (ดู Audit Log) |

### 4.3 API Routes หลัก

- `GET /api/health` — ตรวจสถานะการเชื่อมต่อฐานข้อมูล (`supabase` หรือ `local-preview`) และรองรับ Keepalive Bearer `CRON_SECRET`
- `GET /api/content` — ดึง Public Snapshot ของเนื้อหาที่เผยแพร่แล้ว
- `GET /api/calendar/ics` — ส่งออกปฏิทินกิจกรรมเป็นไฟล์มาตรฐาน RFC 5545 (`.ics`)
- `GET/POST /api/instagram` — ดึง/ทดสอบฟีด Behold.so (ตรวจ Allowlist `https://feeds.behold.so/` ป้องกัน SSRF)
- `POST /api/admin/instagram/extract-events` — สั่ง AI สกัดกำหนดการจากฟีด IG ลงปฏิทิน (`approver` / `super_admin`)
- `POST /api/portfolios/submit` — รับพอร์ตโฟลิโอ PDF (สูงสุด 15 MB, ตรวจ Magic Bytes `%PDF-`) หรือลิงก์จากรุ่นพี่พร้อมยืนยัน PDPA เข้าคิว `pending_review`
- `GET/POST /api/feedback` — สร้างและค้นหาเรื่องร้องเรียนด้วยรหัส Ticket
- `POST /api/student/verify` & `POST /api/votes/[slug]/cast` — ยืนยันรหัสนักเรียนและลงคะแนนโหวตลับ 1 คน 1 สิทธิ์
- `/api/admin/items`, `/api/admin/items/[id]`, `/api/admin/feedback/[id]`, `/api/admin/settings`, `/api/admin/students/import`, `/api/admin/upload`, `/api/admin/backup` — ชุดจัดการหลังบ้านพร้อมตรวจ RBAC ฝั่งเซิร์ฟเวอร์

---

## 5. แนวทางการออกแบบหน้าจอ (Education Hub + Clean Mobile App)

- **ระบบพื้นผิวและระยะห่าง:** คอนเทนเนอร์หลัก `max-w-[1160px]`, พื้นหลังแคนวาส `#F8F9FC`, การ์ดหลักสีขาวขอบโค้ง `rounded-[24px]` เส้นขอบบาง, การ์ดย่อย `rounded-2xl`, ปุ่มและแถบกรองแบบ `rounded-full`
- **อัตลักษณ์สีและตัวอักษรไทย:** สีน้ำเงินหลัก `#0B2499` (Royal Blue) และสีทอง `#F5C400` (Varsity Gold) คู่กับสีประจำ 5 คณะสี, ฟอนต์ `Anuphan` (น้ำหนักสูงสุด `font-semibold` 600, ไม่บีบช่องไฟภาษาไทย) และ `Geist Mono` (`tabular-nums`) สำหรับตัวเลขและรหัส, ใช้ไอคอน `@phosphor-icons/react`
- **แถบนำทางหลัก (Floating Bottom Navigation):** ปุ่มลอย 4 รายการหลักที่เข้าถึงได้จากทุกหน้าทั้งมือถือและเดสก์ท็อป ได้แก่ **ภาพรวม (`/`)**, **ปฏิทิน (`/calendar`)**, **คณะสี (`/houses`)** และ **หลังบ้าน (`/admin`)** พร้อมปุ่มลัด **แจ้งปัญหาถึงสภา (`/feedback`)** บนแถบส่วนหัว

---

## 6. ระบบสิทธิ์และ Approval Workflow

### 6.1 บทบาทผู้ใช้หลังบ้าน (`admin_role`)
- **`editor`** (ทีมสภาฝ่ายต่างๆ): สร้าง/แก้ไขร่างและส่งเข้าคิวตรวจ (`pending_review`) ได้ แต่**เผยแพร่เองไม่ได้ ลบรายการไม่ได้ ตอบเรื่องร้องเรียนไม่ได้ และเข้าถึงรายชื่อนักเรียนไม่ได้**
- **`approver`** (ประธานนักเรียน / ครูที่ปรึกษา): ตรวจคิวอนุมัติ กดเผยแพร่/ส่งกลับแก้ไข/ลบรายการ (มี Undo), ตอบเรื่องร้องเรียน, สั่งซิงก์ AI ปฏิทิน, จัดการแผนที่ และตั้งค่าหน้าแรก
- **`super_admin`** (หัวหน้าฝ่ายไอที/ผู้ดูแลระบบ): ทำได้ทุกอย่างของ `approver` + นำเข้ารายชื่อรหัสนักเรียน (CSV), ตั้งค่าโหมดตรวจสอบเข้มงวด และส่งออกไฟล์สำรองข้อมูลส่งต่อรุ่น (`.json`)

### 6.2 สถานะเนื้อหา (`content_status`)
```mermaid
stateDiagram-v2
    [*] --> draft: ทีมสภาสร้างร่าง
    [*] --> pending_review: รุ่นพี่ส่งพอร์ต / AI สกัดกำหนดการ IG
    draft --> pending_review: กด "ส่งตรวจ"
    pending_review --> published: Approver กด "อนุมัติเผยแพร่"
    pending_review --> rejected: กด "ส่งกลับแก้ไข" พร้อมหมายเหตุ
    rejected --> draft: ทีมงานแก้ไข
    published --> pending_review: ดึงกลับไปตรวจซ้ำ / กดเลิกทำ
    published --> archived: เก็บถาวรเมื่อเปลี่ยนปีการศึกษา
    archived --> [*]
```

- **กฎเหล็ก:** ฝั่งสาธารณะ (`anon` role) และ Public Snapshot จะแสดงเฉพาะรายการที่ `status = 'published'` เท่านั้น (และสำหรับพอร์ตรุ่นพี่ต้องมี `consent_confirmed = true` ด้วยเสมอ)

---

## 7. ระบบยืนยันตัวตนนักเรียน โหวตลับ และ AI ปฏิทิน

### 7.1 ความปลอดภัยและการโหวตลับ (Secret Ballot)
1. **ห้ามส่งรายชื่อนักเรียน (`students`) ไปยังเบราว์เซอร์เด็ดขาด** — ปิด Public Access 100% ด้วย Database RLS
2. **ตรวจตัวตนฝั่งเซิร์ฟเวอร์เท่านั้น** — ใช้ `SUPABASE_SERVICE_ROLE_KEY`, Sliding-Window Rate Limit และเซ็น Cookie ชั่วคราว (`HttpOnly`, `Secure`, `SameSite=Lax`) ด้วย `STUDENT_SESSION_SECRET`
3. **แยกสิทธิ์การลงคะแนนออกจากตัวเลือก (Secret Ballot):**
   - `poll_voters`: เก็บ `(poll_id, student_id / hash)` พร้อม `UNIQUE` constraint เพื่อกันโหวตซ้ำ (ตอบ `409 Conflict` หากโหวตแล้ว)
   - `poll_ballots`: เก็บเฉพาะ `(id, poll_id, option_id, cast_at)` ไม่มีข้อมูลระบุตัวตนผู้โหวต จึงไม่สามารถย้อนดูได้ว่าใครเลือกตัวเลือกใด

### 7.2 ระบบ AI สกัดกำหนดการจาก Instagram ลงปฏิทิน (`src/lib/ai/extract-ig-events.ts`)
1. ตรวจ URL ฟีดให้รับเฉพาะ `https://feeds.behold.so/...` เพื่อป้องกัน SSRF และแยกแคปชันภาษาไทยโดยไม่ทำให้ UTF-8 เสียหาย
2. ลำดับเครื่องมือสกัดกำหนดการ:
   - **ลำดับที่ 1 (แนะนำ):** **Groq AI** (`https://api.groq.com/openai/v1/chat/completions`, โมเดลเริ่มต้น `openai/gpt-oss-120b` ผ่าน `GROQ_API_KEY` และ `GROQ_MODEL`) ส่งคืน strict JSON object
   - **ลำดับที่ 2 (สำรอง):** **Gemini AI** (เมื่อไม่ได้ตั้งค่า `GROQ_API_KEY` แต่ตั้งค่า `GEMINI_API_KEY`)
   - **ลำดับที่ 3 (ในตัว ไม่ต้องใช้คีย์):** **Built-in Thai NLP (`thai-nlp`)** รองรับเลขไทย (`๑๖`), เดือนไทยเต็ม/ย่อ, แปลง พ.ศ. → ค.ศ., ช่วงวันและหลายวันในโพสต์เดียว (เช่น ตารางสอบกลางภาค) และทำงานทันทีเมื่อ API ภายนอกขัดข้อง (เช่น HTTP 500)
3. ตรวจสอบความถูกต้องของวันที่ (`YYYY-MM-DD`) และ `sourceInstagramId` ก่อนบันทึก พร้อมกันการสร้างกิจกรรมซ้ำเมื่อสั่งซิงก์รอบถัดไป

---

## 8. โครงสร้างฐานข้อมูลหลักและ Storage Buckets

### 8.1 ตารางหลักใน PostgreSQL (Supabase)
- **แกนระบบและผู้ดูแล:** `academic_years`, `admin_profiles`, `site_settings`, `audit_logs`
- **ฐานข้อมูลนักเรียน (Private — ปิด RLS สาธารณะ):** `students`, `verification_attempts`
- **เนื้อหาที่มี Approval Workflow (`draft | pending_review | published | rejected | archived`):** `news`, `events`, `members`, `camps`, `portfolios` (บังคับ `consent_confirmed = true`), `polls`
- **บริการเชิงโต้ตอบ:** `feedback_tickets` (รหัส `SSMxxxx`), `campus_buildings`, `campus_rooms`, `poll_options`, `poll_voters`, `poll_ballots`

### 8.2 Storage Buckets (งบ Free Tier 1 GB)

| Bucket | การเข้าถึง | ไฟล์ที่เก็บ | กติกาขนาด/รูปแบบ |
| :--- | :--- | :--- | :--- |
| `public-media` | Public Read / Staff Upload | โปสเตอร์ข่าว, รูปกิจกรรม, รูปสภา, แผนที่ตึก, รูปค่าย | บีบอัดเป็น **WebP** ฝั่งหน้าบ้านก่อนอัปโหลด, ไม่เกิน `1.5 MB/รูป` |
| `portfolios` | Public Read (เฉพาะที่ `consent_confirmed = true` และอนุมัติแล้ว) | ไฟล์ PDF / ปกพอร์ตรุ่นพี่ | รองรับอัปโหลด PDF หรือแปะลิงก์ Google Drive เพื่อประหยัดพื้นที่ Storage |
| `feedback-attachments` | **Private** (เฉพาะ Staff/Approver) | ภาพประกอบเรื่องร้องเรียน | ไม่เกิน `2 MB/รูป` |

---

## 9. โครงสร้างโฟลเดอร์และตัวแปร Environment

```text
SSM/
├── docs/
│   ├── SPEC.md                 # เอกสารสถาปัตยกรรมและสเปกฉบับนี้
│   ├── SETUP.md                # คู่มือเชื่อมต่อ Supabase + Vercel + Env Checklist
│   └── ADMIN_GUIDE.md          # คู่มือหลังบ้าน 5 แท็บสำหรับทีมสภาและรุ่นน้อง
├── public/
│   └── images/
│       └── members/            # ภาพจริงกรรมการสภาและครูที่ปรึกษาครบ 31 คน (*.webp)
├── supabase/
│   ├── migrations/             # 0001_initial_schema, 0002_rls_and_rpc, 0003_portal_enhancements
│   └── seed.sql                # ข้อมูลตั้งต้นรุ่นที่ 55 ปีการศึกษา 2569
├── tests/
│   └── portal.test.ts          # ชุดทดสอบอัตโนมัติ Vitest
├── .github/workflows/
│   └── keepalive.yml           # Ping /api/health ทุก 3 วันกัน Supabase Free Tier พัก
├── src/
│   ├── app/                    # Pages (/, /calendar, /houses, /about, /members, /portfolios, /feedback, /map, /camps, /votes, /news, /links, /privacy, /admin) + /api/*
│   ├── components/             # layout/ (Header, Footer, MobileBottomNav) และ modules/ (Client components + admin/)
│   ├── lib/                    # ai/ (Groq + Gemini + Thai NLP), auth/, calendar/, data/, image/, instagram/, supabase/, validation/
│   └── types/                  # portal.ts
└── .env.example                # แม่แบบตัวแปร Environment (ห้าม commit ค่าจริง)
```

### Vercel + Supabase Environment Variables Checklist (ตรงกับ `.env.example`)
```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-supabase-service-role-key>
STUDENT_SESSION_SECRET=<random-32-byte-hex-secret>
CRON_SECRET=<random-keepalive-token>
NEXT_PUBLIC_SITE_URL=https://council.surasak.ac.th
BEHOLD_FEED_URL=
GROQ_API_KEY=<your-groq-api-key>
GROQ_MODEL=openai/gpt-oss-120b
```
*(เสริม: `GEMINI_API_KEY` ใช้งานเป็นตัวสำรองฝั่งเซิร์ฟเวอร์ได้เมื่อไม่ได้กำหนด `GROQ_API_KEY`)*

---

## 10. การป้องกันข้อจำกัด Free Tier และการส่งต่อรุ่น (Handover)

| ความเสี่ยง | แนวทางรับมือในระบบปัจจุบัน |
| :--- | :--- |
| **Supabase Free Tier พัก (Pause) หลังไม่มีการใช้งาน ~7 วัน** | Workflow `.github/workflows/keepalive.yml` ยิง `GET /api/health` พร้อม `Authorization: Bearer <CRON_SECRET>` ทุก 3 วัน |
| **Storage 1 GB / Egress เต็มเร็ว** | บีบอัดภาพข่าวเป็น WebP ฝั่งเบราว์เซอร์ก่อนอัปโหลด, เก็บภาพทำเนียบ 31 คนเป็น WebP ใน `public/images/members/` และรองรับลิงก์ Google Drive สำหรับพอร์ตขนาดใหญ่ |
| **AI ภายนอกขัดข้องหรือโควตาหมด** | ลำดับ Fallback อัตโนมัติ `Groq AI (openai/gpt-oss-120b)` → `Gemini (ถ้าตั้งค่า)` → `Built-in Thai NLP` |
| **ส่งต่อรุ่นแล้วบัญชีหรือข้อมูลสูญหาย** | ใช้บัญชีอีเมลกลางของสภาเป็น Owner ของ GitHub / Vercel / Supabase และส่งออกไฟล์สำรอง `.json` ทุกสิ้นปีการศึกษาผ่านแท็บ **นักเรียนและระบบ** (ตัดข้อมูลส่วนบุคคลนักเรียนและประวัติโหวตออกอัตโนมัติ) |
| **การผูกโดเมนโรงเรียน `council.surasak.ac.th`** | ขอฝ่ายไอทีโรงเรียนเพิ่ม DNS เพียง 1 บรรทัด (`CNAME` `council` → `cname.vercel-dns.com`) ไม่กระทบเว็บไซต์หลักหรือเซิร์ฟเวอร์โรงเรียน |
