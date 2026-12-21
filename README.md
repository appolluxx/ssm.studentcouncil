# เว็บไซต์สภานักเรียนโรงเรียนสุรศักดิ์มนตรี (SSM Student Council Portal — รุ่นที่ 55)

พอร์ทัลกลางสำหรับนักเรียนโรงเรียนสุรศักดิ์มนตรี (รุ่นที่ 55 ปีการศึกษา 2569) ออกแบบในสไตล์ **Education Hub + Clean Mobile App** รวมปฏิทินกิจกรรมที่มี **Groq AI (`openai/gpt-oss-120b`)** สกัดกำหนดการจาก Instagram อัตโนมัติ, ระบบ 5 คณะสีและค้นหาห้องเรียน, ทำเนียบ ก.น. 31 คนพร้อมภาพจริง, คลังพอร์ตรุ่นพี่พร้อมฟอร์มส่ง PDF เข้าคิวอนุมัติ, แจ้งปัญหาแบบไม่เปิดเผยตัวตน, แผนที่อาคาร, ข่าวค่าย, ระบบโหวตลับ 1 คน 1 สิทธิ์ และระบบจัดการหลังบ้านแบบไม่ต้องเขียนโค้ด 5 แท็บ (`/admin`)

---

## ฟีเจอร์และเส้นทางหลัก (Routes)

| เส้นทาง | ฟีเจอร์หลัก |
| :--- | :--- |
| `/` | **Education Hub Student Dashboard** — ภาพรวมสภานักเรียน, การ์ด 5 คณะสี, กำหนดการใกล้ถึง, ฟีด IG/ข่าวล่าสุด, เมนูบริการสภา และลิงก์ระบบเดิมของโรงเรียน |
| `/calendar` | **ปฏิทินกิจกรรม (Month / Week / List)** — สลับมุมมองเดือน สัปดาห์ รายการ, ดาวน์โหลด `.ics` และรับกำหนดการอัตโนมัติจาก Instagram `@ssm.studentcouncil` ด้วย **Groq AI (`openai/gpt-oss-120b`)** (พร้อมตัวอ่านภาษาไทยในตัวสำรอง) |
| `/houses` | **5 คณะสี + ค้นหาห้องเรียนทันที** — คณะสุรสีห์ (ม่วง), รพีพัฒน์ (ชมพู), ศักดิ์ธำรง (เขียว), มนภักดี (แสด), ตรีจงรักษ์ (ฟ้า) ค้นหาห้องเรียน ม.1–ม.6 ได้ทันที |
| `/about` | **ข้อมูลสภานักเรียน** — ประวัติความเป็นมา, หน้าที่ 6 ประการของ ก.น., คณะผู้บริหารและครูที่ปรึกษาพร้อมภาพจริง, ธรรมนูญสภานักเรียน (ฉบับปรับปรุง 2568) และช่องทางติดต่อ |
| `/members` | **ทำเนียบ ก.น. รุ่นที่ 55** — คณะกรรมการและครูที่ปรึกษาครบ **31 คนพร้อมภาพจริง** (`/images/members/*.webp`) กรองตามฝ่ายได้ |
| `/portfolios` | **คลังพอร์ตรุ่นพี่** — ค้นหาพอร์ตตามคณะ/มหาวิทยาลัย/รอบ TCAS และเปิดให้รุ่นพี่ส่งไฟล์ PDF (สูงสุด 15 MB) หรือลิงก์พร้อมยืนยัน PDPA เข้าคิวอนุมัติใน `/admin` |
| `/feedback` | **แจ้งปัญหาและเสนอแนะ** — ส่งเรื่องแบบไม่เปิดเผยตัวตนต่อสาธารณะ แนบภาพประกอบได้ และติดตามคำตอบด้วยรหัส Ticket (`SSMxxxx`) |
| `/map` | **แผนที่อาคารและจุดบริการ** — ค้นหาตึก ห้องเรียน ห้องสภานักเรียน และจุดสวัสดิการ RED Day |
| `/camps` | **ค่ายและรายการแข่งขัน** — รวมข่าวค่ายและกิจกรรมพัฒนาศักยภาพนักเรียน |
| `/votes` | **ระบบโหวตลับออนไลน์** — ยืนยันรหัสนักเรียนฝั่งเซิร์ฟเวอร์ จำกัด 1 คน 1 สิทธิ์ และแยกบัตรลงคะแนนออกจากตัวตนผู้โหวต |
| `/news`, `/links`, `/privacy` | ข่าวประกาศ + ฟีด Instagram, ศูนย์รวมลิงก์โรงเรียน และนโยบายความเป็นส่วนตัว (PDPA) |
| `/admin` | **ระบบหลังบ้าน 5 แท็บ (No-Code CMS)** — 1. คิวอนุมัติ (มี Undo), 2. สร้างเนื้อหาใหม่, 3. เรื่องร้องเรียน, 4. ตั้งค่าและแผนที่ (IG + Groq AI + Hero + ห้องในแผนที่), 5. นักเรียนและระบบ (CSV + Backup `.json` + Audit Log) |

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + `@phosphor-icons/react` (Anuphan + Geist Mono)
- **AI & Feed Sync:** Behold.so JSON Feed + **Groq AI (`openai/gpt-oss-120b`)** พร้อม Gemini fallback (เสริม) และ Built-in Thai NLP (`thai-nlp`) fallback
- **Validation & Security:** Zod + HMAC-SHA256 student session helpers + Server-side Secret Ballot & RBAC
- **Database & Auth:** Supabase PostgreSQL + RLS + Storage (พร้อม Local Preview fallback `.data/local-store.json` สำหรับทดสอบในเครื่องทันที)
- **Testing & Hosting:** Vitest + Vercel Hobby Free Tier (`council.surasak.ac.th` ready) + GitHub Actions Keepalive

---

## Vercel + Supabase Environment Variables Checklist

ตั้งค่าใน `.env.local` (อ้างอิงจาก [`.env.example`](./.env.example)) และใน **Vercel Project Settings → Environment Variables** (ห้าม commit ค่าจริงขึ้น GitHub):

- `NEXT_PUBLIC_SUPABASE_URL` — Project URL ของ Supabase (`https://<project-ref>.supabase.co`)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Publishable / `anon` key ของ Supabase
- `SUPABASE_SERVICE_ROLE_KEY` — Server-only Service Role key ของ Supabase
- `STUDENT_SESSION_SECRET` — Server-only ค่าสุ่มอย่างน้อย 32 bytes สำหรับเซ็น Cookie นักเรียน
- `CRON_SECRET` — Server-only Token สำหรับ Keepalive endpoint `/api/health`
- `NEXT_PUBLIC_SITE_URL` — URL หลักของเว็บ (เช่น `https://council.surasak.ac.th`)
- `BEHOLD_FEED_URL` — *(เสริม)* ลิงก์ `https://feeds.behold.so/...` หรือตั้งค่าผ่าน `/admin` แท็บ **ตั้งค่าและแผนที่**
- `GROQ_API_KEY` — *(แนะนำ, Server-only)* API Key ของ Groq สำหรับสกัดกำหนดการจาก IG ลงปฏิทินอัตโนมัติ
- `GROQ_MODEL=openai/gpt-oss-120b` — โมเดลมาตรฐานของ Groq AI *(สามารถตั้ง `GEMINI_API_KEY` เสริมเป็นตัวสำรองได้ หรือไม่ใส่คีย์เพื่อให้ใช้ `thai-nlp` ในตัว)*

---

## คำสั่งหลัก

```bash
npm install
npm run dev        # รันโหมดพัฒนาที่ http://localhost:3000
npm run typecheck  # ตรวจชนิดข้อมูล TypeScript
npm run lint       # ตรวจมาตรฐานโค้ด ESLint
npm test           # รันชุดทดสอบอัตโนมัติ Vitest
npm run build      # สร้าง Production Build
```

## เอกสารประกอบ

- [docs/SETUP.md](./docs/SETUP.md) — คู่มือการติดตั้ง เชื่อมต่อ Supabase, ตั้งค่า Environment Variables และ Deploy ขึ้น Vercel
- [docs/ADMIN_GUIDE.md](./docs/ADMIN_GUIDE.md) — คู่มือการใช้งานระบบหลังบ้าน 5 แท็บสำหรับทีมสภาและรุ่นน้อง
- [docs/SPEC.md](./docs/SPEC.md) — สเปกและสถาปัตยกรรมระบบฉบับสมบูรณ์
