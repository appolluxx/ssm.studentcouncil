# คู่มือการติดตั้งและเชื่อมต่อ Supabase + Vercel (สภานักเรียนโรงเรียนสุรศักดิ์มนตรี รุ่นที่ 55)

เอกสารนี้สรุปขั้นตอนการติดตั้งและเชื่อมระบบเว็บไซต์จริงเข้ากับ **Supabase (Free Tier)**, **Vercel (Hobby Free Tier)** และ **Groq AI (`openai/gpt-oss-120b`)** พร้อมการตั้งค่าโดเมน `council.surasak.ac.th` โดยไม่เพิ่มภาระให้เซิร์ฟเวอร์โรงเรียน

---

## 1. เริ่มรันในเครื่อง (Local Preview Mode — ไม่ต้องต่อ Supabase ก็ลองใช้ได้ทันที)

```bash
npm install
npm run dev
```

เปิด `http://localhost:3000` ระบบจะเก็บข้อมูลในเครื่องที่ `.data/local-store.json` (ถูกกันไว้ใน `.gitignore` แล้ว) ทำให้สามารถทดสอบทุกฟีเจอร์ได้ครบตั้งแต่หน้าแรก Education Hub (`/`), ปฏิทิน Month/Week/List (`/calendar`), 5 คณะสีและค้นหาห้องเรียน (`/houses`), ข้อมูลสภานักเรียน (`/about`), ทำเนียบ ก.น. 31 คนพร้อมภาพจริง (`/members`), คลังพอร์ตรุ่นพี่พร้อมฟอร์มส่ง PDF (`/portfolios`), แจ้งปัญหาแบบไม่เปิดเผยตัวตน (`/feedback`), แผนที่อาคาร (`/map`), ค่ายและแข่งขัน (`/camps`), โหวตลับ (`/votes`) และระบบหลังบ้าน 5 แท็บ (`/admin`)

---

## 2. ตั้งค่าฐานข้อมูล Supabase (Region: Singapore)

1. เข้าสู่ Supabase Dashboard และสร้างโปรเจกต์ใหม่ชื่อ `ssm-student-council` เลือก Region เป็น **Southeast Asia (Singapore — `ap-southeast-1`)**
2. เปิดเมนู **SQL Editor** แล้วรันไฟล์ตามลำดับ **4 ไฟล์** นี้:
   1. `supabase/migrations/0001_initial_schema.sql` — สร้างตารางหลัก, Enum, Indexes และ Unique Constraints
   2. `supabase/migrations/0002_rls_and_rpc.sql` — เปิด Row Level Security (RLS) ทุกตาราง, ล็อกตาราง `students` / `poll_voters` / `poll_ballots` และสร้าง RPC `cast_secret_ballot` สำหรับการโหวตลับ 1 คน 1 สิทธิ์
   3. `supabase/migrations/0003_portal_enhancements.sql` — เพิ่มคอลัมน์แสดงผลบนการ์ดข่าว/กิจกรรม, สร้าง RPC นับคะแนนโหวต `get_poll_option_counts` และสร้าง Storage Buckets (`public-media`, `portfolios`, `feedback-attachments`) พร้อมนโยบาย RLS อัตโนมัติ
   4. `supabase/seed.sql` — ข้อมูลเริ่มต้นรุ่นที่ 55 ปีการศึกษา 2569 และโครงสร้างคณะกรรมการสภา

---

## 3. สร้างบัญชีผู้ดูแลหลังบ้าน (Admin Accounts)

1. ไปที่ **Authentication → Users → Add User** สร้างบัญชีอีเมลให้ประธานนักเรียน ครูที่ปรึกษา และทีมฝ่ายต่างๆ (ปิด Self-signup)
2. คัดลอก `User UID` ของแต่ละคนมารันคำสั่งเพิ่มบทบาทใน SQL Editor (ชื่อคอลัมน์ตรงกับ `0001_initial_schema.sql` 100%):

```sql
-- ตัวอย่างเพิ่มประธานนักเรียนเป็น Approver
insert into public.admin_profiles (user_id, display_name, role, department, is_active)
values (
  '<วาง-USER-UID-ที่นี่>',
  'นายณัฐภัทร มีอำนาจ',
  'approver',
  'คณะผู้บริหารสภานักเรียน',
  true
)
on conflict (user_id) do update
set display_name = excluded.display_name,
    role = excluded.role,
    department = excluded.department,
    is_active = true;
```

บทบาทที่รองรับ:
- `editor`: สร้างและแก้ไขร่างข่าว กิจกรรม โหวต ค่าย พอร์ต ทำเนียบ แล้วส่งเข้าคิวอนุมัติ (ไม่สามารถอนุมัติเผยแพร่หรือลบรายการได้)
- `approver`: อนุมัติเผยแพร่ ส่งกลับแก้ไข ลบรายการ ตอบเรื่องร้องเรียน จัดการแผนที่ สั่งซิงก์ AI ปฏิทิน และตั้งค่าหน้าแรกได้
- `super_admin`: สิทธิ์จัดการสูงสุด รวมถึงนำเข้าฐานข้อมูลรหัสนักเรียน (CSV) และดาวน์โหลดไฟล์สำรองข้อมูลส่งต่อรุ่น (`.json`)

---

## 4. นำเข้ารายชื่อนักเรียนสำหรับยืนยันตัวตนโหวต (PDPA Strict)

> **สำคัญมาก:** ห้ามนำไฟล์รายชื่อนักเรียน (`.csv`) หรือโฟลเดอร์เอกสารภายในขึ้น GitHub เด็ดขาด

หลังจากล็อกอินเป็น `super_admin` ที่ `/admin` ให้เปิดแท็บ **นักเรียนและระบบ** แล้วอัปโหลดไฟล์ CSV รูปแบบ `student_code,grade_level,classroom` (เช่น `55101,ม.5,5/1`) ระบบจะบันทึกเฉพาะรหัสและค่าแฮชเข้าสู่ตาราง `public.students` โดยตรงผ่านเซิร์ฟเวอร์ (ตารางนี้ถูกปิด Public Access 100% ด้วย RLS)

---

## 5. Vercel + Supabase Environment Variables Checklist

คัดลอกไฟล์ `.env.example` เป็น `.env.local` (สำหรับรันในเครื่อง) และตั้งค่าชุดเดียวกันใน **Vercel Project Settings → Environment Variables** (ห้าม commit ค่าจริงขึ้น GitHub เด็ดขาด):

| ตัวแปร Environment | จำเป็น | ขอบเขต | รายละเอียด / ค่าแนะนำ |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | จำเป็น (Production) | Public | Project URL จาก Supabase (**Project Settings → API**) เช่น `https://<project-ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | จำเป็น (Production) | Public | Publishable / `anon` key จาก Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | จำเป็น (Production) | **Server-only** | Service Role key สำหรับตรวจตัวตนนักเรียน โหวตลับ และอัปโหลดฝั่งเซิร์ฟเวอร์ (ห้ามมี prefix `NEXT_PUBLIC_`) |
| `STUDENT_SESSION_SECRET` | จำเป็น (Production) | **Server-only** | ค่าสุ่มอย่างน้อย 32 bytes (เช่น hex 64 ตัวอักษร) สำหรับเซ็น HMAC Cookie ยืนยันตัวตนนักเรียน |
| `CRON_SECRET` | จำเป็น (Keepalive) | **Server-only** | Token ลับสำหรับยืนยันคำขอ Keepalive ที่ `/api/health` จาก GitHub Actions |
| `NEXT_PUBLIC_SITE_URL` | จำเป็น | Public | URL หลักของเว็บไซต์ เช่น `https://council.surasak.ac.th` หรือ `https://<project>.vercel.app` |
| `BEHOLD_FEED_URL` | เสริม | Server / Admin | ลิงก์ `https://feeds.behold.so/...` ของ `@ssm.studentcouncil` (หรือกำหนดผ่านหน้า `/admin` แท็บ **ตั้งค่าและแผนที่**) |
| `GROQ_API_KEY` | แนะนำ (AI ปฏิทิน) | **Server-only** | API Key จาก Groq Console สำหรับให้ AI อ่านแคปชัน IG ลงปฏิทิน `/calendar` อัตโนมัติ (ห้ามมี prefix `NEXT_PUBLIC_`) |
| `GROQ_MODEL` | แนะนำ (AI ปฏิทิน) | **Server-only** | ค่ามาตรฐาน: `openai/gpt-oss-120b` |

*(เสริม: หากไม่ได้ตั้งค่า `GROQ_API_KEY` สามารถตั้งค่า `GEMINI_API_KEY` เป็น AI สำรองได้ และหากไม่ได้ใส่ทั้งสองตัว ระบบจะสลับไปใช้ตัวอ่านแคปชันภาษาไทยในตัว `thai-nlp` อัตโนมัติ)*

ตัวอย่างไฟล์ `.env.local` (ใช้ค่าจริงจากแดชบอร์ดของคุณเอง อย่าใช้ค่าตัวอย่างนี้ขึ้น Production):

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

ทันทีที่กรอกค่า Supabase ครบแล้วรีสตาร์ตแอป ระบบจะสลับจาก Local Preview Mode ไปเชื่อมต่อ **Supabase PostgreSQL + Supabase Auth + Supabase Storage** โดยอัตโนมัติ (ตรวจสอบได้ที่ `/api/health` จะตอบ `"mode": "supabase"`)

---

## 6. นำขึ้นออนไลน์บน Vercel และผูกโดเมน `council.surasak.ac.th`

1. ไปที่ [vercel.com](https://vercel.com) กด **Add New Project** แล้วเชื่อมกับ GitHub repo `appolluxx/ssm.studentcouncil`
2. ใส่ Environment Variables ครบตามตารางในข้อ 5 ในหน้าตั้งค่าโปรเจกต์ของ Vercel แล้วกด **Deploy**
3. ตั้งค่า GitHub Actions Secrets ใน Repo (`Settings → Secrets and variables → Actions`) เพิ่ม `PORTAL_URL` และ `CRON_SECRET` เพื่อให้ Workflow `.github/workflows/keepalive.yml` ป้องกัน Supabase Free Tier หยุดทำงานอัตโนมัติทุก 3 วัน
4. เมื่อพร้อมใช้งานจริงกับโดเมนโรงเรียน ให้ขอฝ่าย IT โรงเรียนเพิ่มระเบียน DNS เพียง 1 บรรทัด:
   - Type: `CNAME`
   - Name: `council`
   - Target: `cname.vercel-dns.com`

---

## 7. ตรวจสอบคุณภาพก่อน Deploy

```bash
npm run typecheck  # ตรวจชนิดข้อมูล TypeScript
npm run lint       # ตรวจมาตรฐานโค้ด ESLint
npm test           # รันชุดทดสอบอัตโนมัติ Vitest (Auth, Secret Ballot, AI Groq/NLP, 31 Member Photos, Portfolio Queue)
npm run build      # ตรวจ Production Build ของ Next.js
```
