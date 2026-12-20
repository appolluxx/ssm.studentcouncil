# สเปกและสถาปัตยกรรมระบบ — เว็บสภานักเรียนโรงเรียนสุรศักดิ์มนตรี (SSM Student Council)

> เอกสารฉบับนี้เป็นพิมพ์เขียวหลัก (Single Source of Truth) ก่อนเริ่มเขียนโค้ด เพื่อให้ทีมสภา, ประธานนักเรียน, ครูที่ปรึกษา และรุ่นน้องที่จะมารับช่วงต่อเห็นภาพเดียวกันทั้งหมด  
> ระบบดีไซน์, Tokens, Typography ไทย และสเปกคอมโพเนนต์ทั้งหมดดูที่ [DESIGN.md](../DESIGN.md)

---

## 1. เป้าหมายและหลักการออกแบบ

1. **ศูนย์รวมบริการนักเรียน (Student Hub)** — ไม่ใช่เว็บโรงเรียนย่อส่วน แต่เป็นหน้ากลางที่เปิดบนมือถือแล้วใช้งานได้เร็ว รวมของที่นักเรียนใช้บ่อยไว้ที่เดียว และ**เชื่อมลิงก์ไปยังระบบเดิมของโรงเรียน**แทนการสร้างซ้ำ
2. **ไม่ต้องเขียนโค้ดก็ดูแลได้ (No-Code Admin)** — ทีมสภาเพิ่ม ลบ แก้ไขข่าว กิจกรรม เมนูลัด ทำเนียบ ค่าย พอร์ต และอุปกรณ์ยืม–คืนได้เองผ่านหน้า `/admin`
3. **มีขั้นตอนตรวจสอบก่อนเผยแพร่ (Approval Workflow)** — ทีมงานร่างเนื้อหา (`draft`) → ส่งตรวจ (`pending_review`) → ประธาน/ครูที่ปรึกษากดอนุมัติ (`published`) หรือส่งกลับแก้ไข (`rejected`)
4. **ยืนยันตัวตนจากฐานข้อมูลนักเรียน + จำกัดสิทธิ์ต่อคน** — ตรวจสอบฝั่ง Server จากตาราง `students` ก่อนส่งข้อมูล และบังคับสิทธิ์ `1 คน / 1 ครั้ง` (ปรับตั้งค่าได้ตามกิจกรรม)
5. **ฟรี 0 บาท และไม่เพิ่มภาระเซิร์ฟเวอร์โรงเรียน** — โฮสต์ภายนอกทั้งหมด โรงเรียนช่วยแค่ชี้ Subdomain DNS ในอนาคต
6. **Layout-first** — วางโครงสร้างและการใช้งานให้ชัดก่อน ยังไม่ล็อกโทนสีหรือกราฟิก (หลีกเลี่ยงหน้าตาเก่า ราชการจ๋า หรือดูเป็นเทมเพลต AI ที่ใช้งานยาก)
7. **ส่งต่อรุ่นได้จริง (Handover-ready)** — แยกข้อมูลตามปีการศึกษา (`academic_years`) และเก็บโค้ดใน GitHub กลาง

---

## 2. Stack และการ Deploy (ยืนยันแล้ว)

| ชั้นระบบ | เครื่องมือ | บทบาท | ค่าใช้จ่าย |
| :--- | :--- | :--- | :--- |
| **Framework** | `Next.js` (App Router) + `TypeScript` | หน้าเว็บสาธารณะ, หน้า `/admin`, และ API / Server Actions ในโปรเจกต์เดียว | ฟรี |
| **Styling** | `Tailwind CSS` | จัด Layout แบบ Mobile-first แยก Token สี/ฟอนต์ไว้ปรับธีมภายหลังได้ | ฟรี |
| **Database** | `Supabase` (PostgreSQL) | เก็บเนื้อหา, ระบบอนุมัติ, รายชื่อนักเรียน, โหวต, ยืม–คืน, Audit Log | Free Tier |
| **Auth** | `Supabase Auth` | ล็อกอินสำหรับทีมสภา / ประธาน / ครูที่ปรึกษา (หน้า `/admin`) | Free Tier |
| **Storage** | `Supabase Storage` | เก็บรูปโปสเตอร์, รูปสภา, แผนที่ตึก, รูปอุปกรณ์, ไฟล์/ปกพอร์ตรุ่นพี่ | Free Tier |
| **Hosting** | `Vercel` | Deploy อัตโนมัติจาก GitHub + รัน Server Actions/API Routes | Hobby Free |
| **Repository** | GitHub: `https://github.com/appolluxx/ssm.studentcouncil.git` | เก็บโค้ดและ Migration *(แนะนำให้ย้ายเข้า GitHub Organization ของสภาเมื่อส่งต่อรุ่น)* | ฟรี |
| **Domain** | เริ่มที่ `*.vercel.app` | อนาคตขอฝ่ายไอทีโรงเรียนชี้ `CNAME` จาก `council.surasak.ac.th` มาที่ Vercel | ฟรี |

### ลิงก์ระบบโรงเรียนเดิมที่จะดึงมารวม (ไม่ต้องสร้างใหม่)
- เว็บไซต์โรงเรียนหลัก: `https://www.surasak.ac.th/`
- ตรวจสอบผลการเรียน: `https://ssm.vseries.app`
- เลือกชุมนุม: `https://app.surasak.ac.th/student_course_regis`
- ชำระค่าบำรุงการศึกษา: `https://app.surasak.ac.th/billing`
- รายชื่อคณะกรรมการนักเรียน (อ้างอิง): `https://www.surasak.ac.th/students-committee`

---

## 3. ภาพรวมสถาปัตยกรรมระบบ

```mermaid
flowchart TB
    subgraph Users["ผู้ใช้งาน"]
        S["นักเรียน / บุคคลทั่วไป"]
        C["ทีมสภา (Editor)"]
        AP["ประธาน / ครูที่ปรึกษา (Approver)"]
        SA["ผู้ดูแลระบบ (Super Admin)"]
    end

    subgraph Vercel["Vercel (Next.js App Router)"]
        PUB["(public) Pages<br/>SSR / ISR โหลดเร็ว"]
        ADM["/admin Pages<br/>No-Code CMS & Approval Queue"]
        API["Server Actions / API Routes<br/>(Verify Student, Vote, Borrow, Upload)"]
    end

    subgraph Supabase["Supabase (Free Tier)"]
        PG[("PostgreSQL + RLS")]
        AUTH["Supabase Auth (Admin/Staff)"]
        ST["Supabase Storage (WebP Images / PDF)"]
    end

    EXT["ระบบเดิมโรงเรียน<br/>(เช็กเกรด, เลือกชุมนุม, ค่าเทอม)"]
    GH["GitHub Repo + Actions Ping"]

    S --> PUB
    S --> API
    S -.->|"เปิดลิงก์ภายนอก"| EXT
    C & AP & SA --> ADM
    ADM --> AUTH
    ADM --> API
    PUB --> PG
    API -->|"Service Role (Server-only)"| PG
    API --> ST
    GH -.->|"Auto Deploy / Health Ping"| Vercel
```

---

## 4. โครงสร้างหน้าเว็บ (Sitemap)

### 4.1 ฝั่งสาธารณะ (Public Site)
| Path | หน้า | การเข้าถึง | หมายเหตุ |
| :--- | :--- | :--- | :--- |
| `/` | หน้าแรก (Student Hub) | ทุกคน | Hero + กล่องเมนูลัด + ข่าวล่าสุด + ปฏิทิน/กิจกรรมใกล้ถึง + ปุ่มแจ้งปัญหา |
| `/news` | ข่าวและประกาศทั้งหมด | ทุกคน | กรองตามหมวดหมู่ / ค้นหาได้ |
| `/news/[slug]` | รายละเอียดข่าว/โปสเตอร์ | ทุกคน | แชร์ลิงก์/OpenGraph ลง IG/LINE ได้สวย |
| `/calendar` | ปฏิทินกิจกรรมนักเรียน | ทุกคน | สลับมุมมองเดือน / รายการ, กรองหมวดหมู่ |
| `/links` | ศูนย์รวมลิงก์โรงเรียน | ทุกคน | เช็กเกรด, เลือกชุมนุม, ค่าเทอม, เว็บโรงเรียน, โซเชียลสภา |
| `/feedback` | แจ้งปัญหา / เสนอแนะ | ทุกคน (เลือกบังคับยืนยันตัวตนได้) | แนบรูปได้, เลือกส่งแบบไม่แสดงชื่อต่อสาธารณะได้, เช็กสถานะผ่าน Ticket Code |
| `/members` | ทำเนียบสภานักเรียน | ทุกคน | กรองตามปีการศึกษา / ฝ่ายงาน |
| `/map` | แผนที่ตึกและห้อง | ทุกคน | ค้นหาชื่อตึก/ห้อง/จุดบริการ + ปักหมุดบนแผนที่ภาพ |
| `/votes` | รายการโหวตกิจกรรม | ทุกคน (ตอนกดโหวตต้องยืนยันตัวตน) | ดูสถานะ เปิด/ปิด, จำกัด 1 คน / 1 สิทธิ์ |
| `/votes/[slug]` | หน้าลงคะแนน / ผลโหวต | ยืนยันตัวตนนักเรียนก่อนโหวต | ซ่อน/แสดงผลตามเวลาที่แอดมินตั้งไว้ |
| `/portfolios` | คลังพอร์ตรุ่นพี่ | ทุกคน | กรองตามคณะ/มหาวิทยาลัย/รอบ/ปีการศึกษา (ลิงก์หรือ PDF) |
| `/camps` | รวมข่าวค่าย/กิจกรรมนอกโรงเรียน | ทุกคน | แท็กสายการเรียน, วันปิดรับสมัคร, ลิงก์สมัคร |
| `/borrow` | ระบบยืม–คืนของด้วย QR | ยืนยันตัวตนนักเรียน | สแกน QR ของร่ม/อุปกรณ์กีฬา, เช็กจำนวนคงเหลือ, ประวัติการยืมของตัวเอง |
| `/privacy` | นโยบายความเป็นส่วนตัว (PDPA) | ทุกคน | ชี้แจงข้อมูลที่เก็บ ระยะเวลาเก็บ และช่องทางขอลบข้อมูล |

> **หมายเหตุเรื่องฟีเจอร์เพิ่มเติมในอนาคต:** เมนูหลักบนหน้าแรก (`quick_links`) และแถบนำทางออกแบบให้ดึงจาก Database ได้ เพื่อให้เปิด/ปิด/เพิ่มโมดูลใหม่ในอนาคตได้โดยไม่รื้อโครงสร้างหน้าแรก

### 4.2 ฝั่งหลังบ้านสภา (`/admin`)
| Path | หน้าที่ | ใครเข้าได้ |
| :--- | :--- | :--- |
| `/admin/login` | ล็อกอินสำหรับกรรมการสภา/ครู | ทุกคน (ต้องมีบัญชีที่ได้รับเชิญเท่านั้น — ปิด Self-signup) |
| `/admin` | แดชบอร์ดสรุปภาพรวม | ทุก Role ของสภา |
| `/admin/approvals` | คิวรออนุมัติ (Approve / Request Revision / Reject) | `approver`, `super_admin` |
| `/admin/news` | จัดการข่าว/ประกาศ & อัปโหลดโปสเตอร์ | `editor`, `approver`, `super_admin` |
| `/admin/events` | จัดการปฏิทินกิจกรรม | `editor`, `approver`, `super_admin` |
| `/admin/links` | จัดการปุ่มลัดหน้าแรก & ลิงก์โรงเรียน | `approver`, `super_admin` (หรือ `editor` ผ่านคิวอนุมัติ) |
| `/admin/members` | จัดการทำเนียบสภาตามปีการศึกษา | `editor`, `approver`, `super_admin` |
| `/admin/feedback` | อ่าน/ตอบ/เปลี่ยนสถานะเรื่องร้องเรียน | เฉพาะฝ่ายที่รับผิดชอบ / `approver` / `super_admin` |
| `/admin/polls` | สร้าง/แก้ไข/เปิด–ปิดโหวต & ดูผลสรุป | `editor` (ร่าง), `approver`/`super_admin` (เปิด/ปิด) |
| `/admin/camps` | จัดการข่าวค่าย/กิจกรรมนอก | `editor`, `approver`, `super_admin` |
| `/admin/portfolios` | จัดการคลังพอร์ตรุ่นพี่ | `editor`, `approver`, `super_admin` |
| `/admin/map` | จัดการข้อมูลอาคาร/ห้อง & ภาพแผนที่ | `editor`, `approver`, `super_admin` |
| `/admin/borrow` | จัดการคลังอุปกรณ์, สร้าง/พิมพ์ QR, สแกนรับคืน | `editor` (ฝ่ายพัสดุ/กิจกรรม), `approver`, `super_admin` |
| `/admin/students` | นำเข้า/อัปเดตรายชื่อนักเรียน (CSV) ต่อปีการศึกษา | **`super_admin` เท่านั้น** |
| `/admin/settings` | ตั้งค่าปีการศึกษาปัจจุบัน, โซเชียลสภา, ผู้ดูแล, ป้ายประกาศด่วน | **`super_admin` เท่านั้น** |
| `/admin/audit-logs` | ประวัติการเพิ่ม/ลบ/แก้ไข/อนุมัติ | `approver`, `super_admin` |

---

## 5. แนวทาง Layout (Layout-First Wireframe)

> ยังไม่กำหนดโทนสีสุดท้าย เน้นสัดส่วน ระยะหายใจ และความง่ายในการกดด้วยนิ้วโป้งบนมือถือก่อน

### 5.1 หน้าแรกบนมือถือ (`390px`)
```text
+-----------------------------------+
| [Logo SSM]   [≡ Menu]  [ติดต่อ]   |  ← Sticky Header แบบบาง (สูง ~56px)
+-----------------------------------+
|  [Hero Banner: ชื่อสภา + ประกาศ]  |  ← กระชับ ไม่กินจอเกินครึ่ง
|  [แถบข้อความสั้นๆ / ปีการศึกษา]    |
+-----------------------------------+
|  +-----------------------------+  |
|  | [ข่าว] [ปฏิทิน] [โหวต] [ยืม] |  |  ← การ์ด Quick Menu (4x2 Grid)
|  | [ค่าย] [แผนที่] [พอร์ต] [ลิงก์]|  |     กดถึงทุกฟีเจอร์ได้ใน 1 แตะ
|  +-----------------------------+  |
+-----------------------------------+
|  ลิงก์โรงเรียนใช้บ่อย (Pill Scroll) |
|  [เช็กเกรด] [เลือกชุมนุม] [ค่าเทอม] |
+-----------------------------------+
|  ข่าวล่าสุด              ดูทั้งหมด → |
|  [การ์ดโปสเตอร์]  [การ์ดโปสเตอร์..] |  ← Swipe แนวนอน
+-----------------------------------+
|  กิจกรรมเร็วๆ นี้          ปฏิทิน → |
|  • 12 ม.ค. กีฬาสี (สนามหน้าเสาธง) |
|  • 15 ม.ค. วันเด็ก / กิจกรรมพิเศษ   |
+-----------------------------------+
|  +-----------------------------+  |
|  | พบปัญหา หรือมีข้อเสนอแนะ?     |  |  ← แถบ CTA แจ้งปัญหาเด่นชัด
|  |       [ แจ้งเรื่องถึงสภา → ]   |  |
|  +-----------------------------+  |
+-----------------------------------+
|  Footer: ชื่อโรงเรียน / IG / PDPA  |
+-----------------------------------+
```

### 5.2 หน้าแรกบนเดสก์ท็อป (`1280px`)
- Header แถวเดียวสะอาด: Logo | หน้าแรก | ข่าว | ปฏิทิน | บริการ (Dropdown) | แผนที่ | ติดต่อ/แจ้งปัญหา
- Container กึ่งกลาง `max-w-6xl` (1152px) เหมือนเว็บยุคใหม่ ไม่อัด 3 คอลัมน์แน่นแบบเว็บราชการ
- กล่อง Quick Menu ลอยซ้อนขอบล่างของ Hero (แบบที่ Benalpha ทำได้ดี)
- โซน "กิจกรรมเร็วๆ นี้" วาง 2 คอลัมน์: ซ้าย = ปฏิทินเดือนย่อมีจุดสี, ขวา = รายการกิจกรรมถัดไป

### 5.3 หน้า `/admin` (Desktop & Tablet Friendly, มือถือก็กดอนุมัติได้)
- Sidebar ซ้าย (Desktop) / Bottom Drawer (Mobile): จัดกลุ่มเป็น `งานด่วน (รออนุมัติ)`, `เนื้อหา`, `กิจกรรม & บริการ`, `ตั้งค่าระบบ`
- ทุกหน้าตารางข้อมูลมี: ปุ่ม `+ สร้างใหม่`, ช่องค้นหา, ตัวกรองสถานะ (`ทั้งหมด / ร่าง / รออนุมัติ / เผยแพร่ / ถูกส่งกลับ / เก็บถาวร`), และแถบสถานะสีชัดเจน
- หน้าแก้ไขเนื้อหามี **Preview ก่อนกดส่งตรวจ** และแสดงคอมเมนต์จากประธาน/ครูที่ปรึกษาหากถูกส่งกลับแก้ไข

---

## 6. ระบบสิทธิ์และ Approval Workflow

### 6.1 บทบาทผู้ใช้หลังบ้าน (`admin_role`)
- **`editor`** (ทีมสภาฝ่ายต่างๆ): สร้าง/แก้/ลบร่างของตัวเอง และกด "ส่งตรวจ" (`pending_review`) ได้ แต่ **เผยแพร่เองไม่ได้** และเข้าถึงฐานข้อมูลรายชื่อนักเรียนไม่ได้
- **`approver`** (ประธานนักเรียน / ครูที่ปรึกษา): ทำได้ทุกอย่างของ `editor` + ดูคิวรออนุมัติ, กดอนุมัติเผยแพร่, ส่งกลับแก้ไขพร้อมเหตุผล, เปิด/ปิดโหวต, ดูเรื่องร้องเรียนและ Audit Log
- **`super_admin`** (หัวหน้าฝ่ายเว็บ/ไอทีสภา): จัดการสิทธิ์คนในทีม, ปีการศึกษา, นำเข้า/ลบรายชื่อนักเรียน (`students`), ตั้งค่าระบบ, แก้ไขฉุกเฉิน

> *หมายเหตุ:* สามารถเพิ่มคอลัมน์ `department` (เช่น `pr`, `activity`, `inventory`, `general`) ให้ `admin_profiles` เพื่อจำกัดว่าฝ่ายไหนเห็นเมนูไหนได้ หากต้องการลดความสับสนในอนาคต

### 6.2 สถานะเนื้อหา (`content_status`)
```mermaid
stateDiagram-v2
    [*] --> draft: ทีมงานสร้างเนื้อหา
    draft --> pending_review: กด "ส่งตรวจ"
    pending_review --> published: ประธาน/ครู กด "อนุมัติ"
    pending_review --> rejected: กด "ส่งกลับแก้ไข" + เหตุผล
    rejected --> draft: ทีมงานแก้ไข
    published --> pending_review: แก้ไขเนื้อหาที่เผยแพร่แล้ว (ต้องตรวจซ้ำ)
    published --> archived: ปิดการแสดงผล / เปลี่ยนปีการศึกษา
    archived --> [*]
```
- **ตารางที่ใช้ Workflow นี้:** `news`, `events`, `camps`, `portfolios`, `polls`, `members` (และ `quick_links` หากต้องการ)
- **กฎเหล็ก:** ฝั่งสาธารณะ (`anon` role) จะ query ได้เฉพาะแถวที่ `status = 'published'` เท่านั้น — บังคับที่ **Database RLS** ไม่ใช่แค่ซ่อนด้วยโค้ดหน้าเว็บ

---

## 7. ระบบยืนยันตัวตนนักเรียน & จำกัดสิทธิ์ 1 คน / 1 ครั้ง

> จุดที่ต้องออกแบบให้แน่นที่สุดเพราะเกี่ยวกับความปลอดภัยข้อมูล (PDPA) และความน่าเชื่อถือของผลโหวต/กิจกรรม

### 7.1 หลักการความปลอดภัย (ห้ามละเมิด)
1. **ห้ามส่งรายชื่อนักเรียน (`students`) ไปยังเบราว์เซอร์เด็ดขาด** — ตั้ง RLS ปิดการอ่านทั้งหมดจากฝั่ง Client (`anon`/`authenticated` ธรรมดาอ่านไม่ได้)
2. **ตรวจตัวตนฝั่ง Server เท่านั้น** — ใช้ `SUPABASE_SERVICE_ROLE_KEY` ภายใน Next.js Server Action / Route Handler
3. **กันเดารหัส (Brute-force):** จำกัดอัตราการลองยืนยันตัวตน (Rate limit เช่น ไม่เกิน 5 ครั้ง/นาที ต่อ IP หรือต่อรหัสนักเรียน)
4. **เก็บข้อมูลเท่าที่จำเป็น (Data Minimization):** เช่น `student_code` (รหัสประจำตัว), `verification_secret_hash` (แฮชของวันเกิดหรือรหัสยืนยันที่โรงเรียนกำหนด — ไม่เก็บ plaintext), `grade_level`, `classroom`, `display_name` (ถ้าจำเป็นสำหรับยืม–คืนของ), `academic_year_id`, `is_active`
5. **Session ชั่วคราวหลังยืนยันตัวตน:** ออก Cookie แบบ `HttpOnly`, `Secure`, `SameSite=Lax` ที่เซ็นด้วย HMAC (`STUDENT_SESSION_SECRET`) อายุสั้น (เช่น 30–60 นาที) เพื่อไม่ต้องกรอกรหัสซ้ำในหน้าถัดไป

### 7.2 การบังคับ "1 คน / 1 ครั้ง" (Configurable per Activity)
แต่ละโหวต/ฟอร์ม/กิจกรรมมีคอลัมน์ตั้งค่า:
- `requires_verification` (`boolean`) — ต้องยืนยันตัวตนนักเรียนหรือไม่
- `submission_limit_mode`: `'once_per_student'` | `'once_per_day'` | `'unlimited'`

**กลไกกันส่งซ้ำ 2 ชั้น:**
1. **ชั้นแอป:** เช็กใน Server Action ก่อนบันทึก
2. **ชั้น Database (กันกดรัวพร้อมกัน / Race condition):** ใช้ `UNIQUE CONSTRAINT` เช่น `UNIQUE (poll_id, student_id)` — ต่อให้ยิงคำขอ 10 ครั้งพร้อมกัน ฐานข้อมูลจะรับแค่ 1 ครั้งเท่านั้น

### 7.3 การโหวตแบบลับ (Secret Ballot)
แยกเก็บเป็น 2 ตารางและบันทึกใน **Postgres Transaction เดียว (RPC Function)**:
- `poll_voters`: `(poll_id, student_id, voted_at)` — มี `UNIQUE (poll_id, student_id)` เพื่อเช็กว่า "ใช้สิทธิ์ไปแล้วหรือยัง"
- `poll_ballots`: `(id, poll_id, option_id, cast_at)` — **ไม่เก็บ `student_id`** จึงไม่มีใคร (แม้แต่แอดมิน) ย้อนดูได้ว่าใครเลือกตัวเลือกไหน

---

## 8. โครงสร้างฐานข้อมูลหลัก (Database Schema Overview)

### 8.1 แกนระบบ & ผู้ดูแล
- `academic_years` — `id`, `year_be` (เช่น 2569), `label`, `is_current`, `starts_at`, `ends_at`
- `admin_profiles` — `user_id` (PK -> `auth.users`), `display_name`, `role` (`editor|approver|super_admin`), `department`, `is_active`, `created_at`
- `site_settings` — `key` (PK), `value` (JSONB: ชื่อสภา, โลโก้, โซเชียล IG/TikTok, แถบประกาศด่วน, ข้อความ Footer)
- `audit_logs` — `id`, `actor_user_id`, `action` (`create|update|submit|approve|reject|delete|import`), `entity_type`, `entity_id`, `diff_summary` (JSONB), `created_at`

### 8.2 ฐานข้อมูลนักเรียน (Private)
- `students` — `id` (UUID), `academic_year_id`, `student_code` (UNIQUE ต่อปี), `verification_hash`, `full_name` *(เก็บเฉพาะที่จำเป็น/ใช้ยืมของ)*, `grade_level`, `classroom`, `is_active`
- `verification_attempts` — เก็บประวัติการลองล็อกอินผิดพลาดเพื่อ Rate limit (ลบอัตโนมัติตามอายุ)

### 8.3 เนื้อหาที่มี Approval Workflow
*(ทุกตารางในกลุ่มนี้มีคอลัมน์มาตรฐานร่วมกัน: `id`, `academic_year_id`, `status` [`draft|pending_review|published|rejected|archived`], `created_by`, `reviewed_by`, `reviewed_at`, `review_note`, `published_at`, `created_at`, `updated_at`)*
- `news` — `slug` (UNIQUE), `title`, `summary`, `content_md`, `category`, `cover_image_path`, `external_url`, `is_pinned`
- `events` — `title`, `description`, `category`, `color_token`, `location`, `starts_at`, `ends_at`, `is_all_day`, `cover_image_path`, `registration_url`
- `quick_links` — `title`, `subtitle`, `icon_name`, `href`, `is_external`, `group` (`hero_grid|school_services|social`), `sort_order`, `is_visible`
- `members` — `full_name`, `nickname`, `position`, `department`, `grade_level`, `photo_path`, `sort_order`
- `camps` — `slug`, `title`, `organizer`, `description`, `target_grades`, `deadline_at`, `event_dates_text`, `apply_url`, `poster_path`, `tags` (text[])
- `portfolios` — `slug`, `owner_display_name`, `graduation_year_be`, `university`, `faculty`, `admission_round`, `cover_image_path`, `file_path_or_url`, `tags` (text[]), `consent_confirmed` (`boolean`)

### 8.4 บริการเชิงโต้ตอบ (Interactive Modules)
- `feedback_tickets` — `id`, `ticket_code` (UNIQUE เช่น `SSM-A8K2`), `category`, `title`, `detail`, `location`, `attachment_path`, `is_anonymous_public`, `student_id` (nullable ตาม policy), `submission_policy_key`, `status` (`new|in_progress|resolved|closed`), `council_reply`, `created_at`, `updated_at`
- `campus_buildings` — `id`, `code`, `name`, `description`, `map_x_pct`, `map_y_pct`, `photo_path`, `sort_order`
- `campus_rooms` — `id`, `building_id`, `floor`, `room_code`, `room_name`, `room_type`, `keywords` (text[])
- `polls` — (มีคอลัมน์ workflow) + `slug`, `title`, `description`, `starts_at`, `ends_at`, `requires_verification`, `submission_limit_mode`, `is_secret_ballot`, `result_visibility` (`always|after_vote|after_close|admin_only`)
- `poll_options` — `id`, `poll_id`, `label`, `description`, `image_path`, `sort_order`
- `poll_voters` — `poll_id`, `student_id`, `voted_at` (`UNIQUE(poll_id, student_id)`)
- `poll_ballots` — `id`, `poll_id`, `option_id`, `cast_at` *(ไม่เก็บ `student_id` เมื่อเป็นโหวตลับ)*
- `borrow_items` — `id`, `item_code` (ผูก QR เช่น `UMB-001`), `category` (`umbrella|sport|equipment`), `name`, `image_path`, `condition`, `status` (`available|borrowed|maintenance|lost`), `location_note`
- `borrow_transactions` — `id`, `item_id`, `student_id`, `borrowed_at`, `due_at`, `returned_at`, `handled_out_by`, `handled_in_by`, `note` (`UNIQUE` partial index บน `item_id WHERE returned_at IS NULL` กันยืมของชิ้นเดียวกันซ้อน!)

---

## 9. โครงสร้าง Storage Buckets (Supabase)

| Bucket | การเข้าถึง | ไฟล์ที่เก็บ | กติกาขนาด/รูปแบบ |
| :--- | :--- | :--- | :--- |
| `public-media` | Public Read / Staff Upload | โปสเตอร์ข่าว, รูปกิจกรรม, รูปสภา, แผนที่ตึก, รูปค่าย, รูปอุปกรณ์ | บีบอัดเป็น **WebP** ฝั่งหน้าบ้านก่อนอัปโหลด, ไม่เกิน `1.5 MB/รูป` |
| `portfolios` | Public Read (เฉพาะไฟล์ที่ `consent_confirmed = true`) | ปก/PDF พอร์ตรุ่นพี่ | จำกัดไม่เกิน `5 MB/ไฟล์` (ถ้าใหญ่กว่าแนะนำแปะลิงก์ Google Drive แทน เพื่อประหยัดโควตา 1 GB!) |
| `feedback-attachments` | **Private** (เฉพาะ Staff/Approver ดูผ่าน Signed URL) | ภาพประกอบเรื่องร้องเรียน | ไม่เกิน `2 MB/รูป`, ลบเมื่อปิดเรื่องเกินกำหนด |

---

## 10. โครงสร้างโฟลเดอร์โปรเจกต์ (เมื่อเริ่มเขียนโค้ด)

```text
SSM/
├── docs/
│   ├── SPEC.md                 # เอกสารฉบับนี้
│   └── ADMIN_GUIDE.md          # คู่มือภาษาไทยสำหรับทีมสภาและรุ่นน้อง
├── supabase/
│   ├── migrations/             # SQL schema + RLS + RPC functions (version-controlled)
│   └── seed.sql                # ข้อมูลตัวอย่างสำหรับทดสอบเครื่องตัวเอง
├── .github/
│   └── workflows/
│       └── keepalive.yml       # Ping /api/health สัปดาห์ละ 2 ครั้ง กัน Supabase ฟรี Pause
├── src/
│   ├── app/
│   │   ├── (public)/           # หน้าสำหรับทุกคน (/, /news, /calendar, /votes, ...)
│   │   ├── admin/              # หลังบ้านสภา (/admin, /admin/approvals, ...)
│   │   ├── api/
│   │   │   ├── health/         # Endpoint เบาๆ เช็ก DB + keepalive
│   │   │   └── ...
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                 # ปุ่ม, การ์ด, Modal, Badge, Input (กลาง)
│   │   ├── layout/             # Header, Footer, AdminSidebar
│   │   └── modules/            # คอมโพเนนต์แยกตามฟีเจอร์ (news, calendar, votes, ...)
│   ├── lib/
│   │   ├── supabase/           # client.ts, server.ts, admin.ts (service role)
│   │   ├── auth/               # Admin guard + Student HMAC session
│   │   ├── validation/         # Zod schemas
│   │   └── image/              # Client-side WebP compression helper
│   └── types/
│       └── database.ts         # TypeScript types ที่ generate จาก Supabase
└── .env.example                # ชื่อตัวแปร env (ห้าม commit ค่าจริง)
```

### ตัวแปร Environment ที่ต้องตั้งค่า (Vercel & Local)
```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # Server-only! ห้ามมี prefix NEXT_PUBLIC_
STUDENT_SESSION_SECRET=         # Random string 32+ bytes สำหรับเซ็น Cookie นักเรียน
NEXT_PUBLIC_SITE_URL=           # เช่น https://ssm-council.vercel.app
CRON_SECRET=                    # ป้องกันคนยิง /api/health หรือ cleanup endpoint มั่ว
```

---

## 11. แผนการแบ่งเฟสพัฒนา (Phased Roadmap)

> แม้เราจะออกแบบ Schema รองรับครบทั้ง 10 ฟีเจอร์ตั้งแต่วันแรก แต่ตอนเขียนโค้ดจริงแนะนำแบ่งส่งมอบเป็นเฟส จะได้เอาเว็บจริงขึ้นใช้งานได้เร็วและทดสอบกับผู้ใช้จริงได้ไว:

- **Phase 0 — Foundation & Deploy:** ตั้งค่า Next.js + Supabase project + Migrations + GitHub → Vercel Pipeline + `/api/health` + Keepalive
- **Phase 1 — Core Hub & Approval CMS:** Layout หน้าแรก, `quick_links`, `news`, `events` (ปฏิทิน), `members`, `privacy`, หน้า `/admin` + ระบบ Roles + Approval Workflow + Audit Log + อัปโหลดรูป WebP
- **Phase 2 — Student Verification & Interactive Core:** นำเข้า `students` (CSV), ระบบยืนยันตัวตนฝั่ง Server, `feedback_tickets` (แจ้งปัญหา + เช็ก Ticket), `polls` (โหวตลับ 1 คน 1 สิทธิ์)
- **Phase 3 — Information Modules:** `camps` (รวมข่าวค่าย), `map` (แผนที่ตึก/ห้องค้นหาได้), `portfolios` (คลังพอร์ตรุ่นพี่ + เช็กความยินยอม PDPA)
- **Phase 4 — QR Borrowing:** `borrow_items` + พิมพ์แผ่น QR, สแกนยืม–คืนผ่านกล้องมือถือในเว็บ, ประวัติยืม–คืน และรายการค้างคืนใน `/admin`

---

## 12. การป้องกันข้อจำกัด Free Tier & แผนส่งต่อรุ่น (Handover)

| ความเสี่ยง | วิธีรับมือตั้งแต่ฐาน |
| :--- | :--- |
| **Supabase Free Tier พัก (Pause) หลังไม่มีการใช้งาน ~7 วัน** | ตั้ง GitHub Actions (`keepalive.yml`) ยิง `GET /api/health` (ซึ่ง query DB เบาๆ 1 แถว) ทุก 3 วัน |
| **Storage 1 GB / Egress เต็มเร็ว** | บีบอัดรูปเป็น WebP ฝั่งเบราว์เซอร์ก่อนอัปโหลด + ไฟล์ PDF พอร์ตใหญ่ๆ ให้แปะลิงก์ Google Drive |
| **ส่งต่อรุ่นแล้วโค้ด/เว็บหาย** | ย้าย GitHub repo `ssm.studentcouncil` เข้า **GitHub Organization** และใช้อีเมลกลางของสภา (ไม่ใช่เมลส่วนตัว) เป็น Owner ของ Vercel + Supabase |
| **เปลี่ยนปีการศึกษาแล้วข้อมูลปนกัน** | ใช้ตาราง `academic_years` แยกข้อมูลเก่าเป็น `archived` แต่ยังเปิดดูทำเนียบ/ข่าวปีเก่าได้ |
| **ลืมสำรองข้อมูล** | มีปุ่ม/Checklist ให้ `super_admin` Export ตารางสำคัญ (CSV/JSON) ทุกสิ้นเทอม |

---

## 13. คำถามที่ต้องเคาะเพิ่มก่อนเริ่ม Phase 0 (เขียนโค้ด)

1. **ฟีเจอร์เพิ่มเติม** — มีโมดูลไหนอีกไหมที่ตั้งใจจะเพิ่มนอกเหนือจาก 10 ฟีเจอร์ด้านบน?
2. **วิธีตรวจตัวตนนักเรียน (`students`)** — ทางโรงเรียนสะดวกให้ใช้ข้อมูลชุดไหนเป็นตัวจับคู่? (เช่น `เลขประจำตัวนักเรียน + วันเดือนปีเกิด` หรือ `เลขประจำตัว + รหัสยืนยันที่แจกให้` หรือ `อีเมลโรงเรียน`)
3. **การแสดงผลเรื่องร้องเรียน (`/feedback`)** — บังคับยืนยันตัวตนทุกเคสไหม หรือให้เลือกส่งแบบไม่แสดงชื่อได้ (โดยยังมี/ไม่มีรหัส Ticket ติดตามสถานะ)?
4. **การยืนยันเจ้าของพอร์ตรุ่นพี่ (`/portfolios`)** — ให้รุ่นพี่แปะลิงก์ Google Drive/Canva เป็นหลักเพื่อประหยัดพื้นที่ Storage ใช่ไหม?
5. **การอนุมัติ (`/admin/approvals`)** — ใครบ้างที่ถือสิทธิ์ `approver` (เช่น ประธาน + รอง + ครูที่ปรึกษา) และ `quick_links` / `borrow` ต้องผ่านการอนุมัติด้วยหรือไม่?
6. **ชื่อ/โดเมนเริ่มต้นบน Vercel** — อยากใช้ชื่อโปรเจกต์ว่าอะไร (เช่น `ssm-studentcouncil`)?

---

## 14. ขั้นตอนตั้งค่า GitHub & Vercel (สรุปสั้นๆ ไว้ใช้ตอนพร้อม)

1. เชื่อมโค้ดในเครื่องเข้ากับ `https://github.com/appolluxx/ssm.studentcouncil.git` (แนะนำสร้าง branch `main` และ `dev`)
2. สร้างโปรเจกต์ฟรีบน [Supabase](https://supabase.com) (เลือก Region: **Singapore `ap-southeast-1`** เพื่อความเร็วในไทย)
3. สร้างโปรเจกต์ฟรีบน [Vercel](https://vercel.com) เชื่อมกับ GitHub repo นี้ และใส่ Environment Variables จากข้อ 10
4. เมื่อเว็บพร้อมเปิดใช้จริง ให้ฝ่ายไอทีโรงเรียนเพิ่ม DNS Record:
   - Type: `CNAME`
   - Name: `council` (สำหรับ `council.surasak.ac.th`)
   - Value: ค่าที่ Vercel แสดงให้ตอนเพิ่ม Custom Domain
   - *ไม่กระทบเว็บไซต์หลักหรือเซิร์ฟเวอร์โรงเรียน*
