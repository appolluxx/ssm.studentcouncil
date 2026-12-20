# เว็บไซต์สภานักเรียนโรงเรียนสุรศักดิ์มนตรี (SSM Student Council Portal — รุ่นที่ 55)

ศูนย์กลางข่าวประกาศ ปฏิทินกิจกรรม ระบบโหวตลับออนไลน์ แจ้งปัญหาและติดตามสถานะ ยืมคืนอุปกรณ์ QR แผนที่อาคารเรียน ทำเนียบคณะกรรมการ รุ่นที่ 55 และระบบจัดการหลังบ้านแบบไม่ต้องเขียนโค้ด (`/admin`)

## Tech Stack
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + `@phosphor-icons/react` (Anuphan + Geist Mono)
- **Validation & Security:** Zod + HMAC-SHA256 student session helpers + Server-side Secret Ballot & RBAC
- **Database & Auth:** Supabase PostgreSQL + RLS + Storage (พร้อม Local Preview fallback `.data/local-store.json` สำหรับทดสอบในเครื่องทันที)
- **Hosting:** Vercel Hobby Free Tier (`council.surasak.ac.th` ready)

## คำสั่งหลัก
```bash
npm install
npm run dev        # รันโหมดพัฒนาที่ http://localhost:3000
npm run typecheck  # ตรวจชนิดข้อมูล TypeScript
npm run lint       # ตรวจมาตรฐานโค้ด ESLint
npm test           # รันชุดทดสอบอัตโนมัติ
npm run build      # สร้าง Production Build
```

ดูขั้นตอนการเชื่อมต่อ Supabase และ Deploy ขึ้น Vercel ฉบับละเอียดได้ที่ [docs/SETUP.md](./docs/SETUP.md)
