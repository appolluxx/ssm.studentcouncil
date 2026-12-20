# คู่มือการติดตั้งและเชื่อมต่อ Supabase + Vercel (สภานักเรียนโรงเรียนสุรศักดิ์มนตรี รุ่นที่ 55)

เอกสารนี้สรุปขั้นตอนเชื่อมระบบเว็บไซต์จริงเข้ากับ **Supabase (Free Tier)** และ **Vercel (Hobby Free Tier)** พร้อมการตั้งค่าโดเมน `council.surasak.ac.th` โดยไม่เพิ่มภาระให้เซิร์ฟเวอร์โรงเรียน

---

## 1. เริ่มรันในเครื่อง (Local Preview Mode — ไม่ต้องต่อ Supabase ก็ลองใช้ได้ทันที)

```bash
npm install
npm run dev
```

เปิด `http://localhost:3000` ระบบจะเก็บข้อมูลในเครื่องที่ `.data/local-store.json` (ถูกกันไว้ใน `.gitignore` แล้ว) ทำให้สามารถทดสอบทุกฟีเจอร์ได้ครบตั้งแต่หน้าแรก ระบบโหวต แจ้งปัญหา ยืมคืน QR และระบบหลังบ้าน `/admin`

---

## 2. ตั้งค่าฐานข้อมูล Supabase (Region: Singapore)

1. เข้าสู่ Supabase Dashboard (`https://supabase.com/dashboard/org/tldkihfepyunwssowaoh`) และสร้างโปรเจกต์ใหม่ชื่อ `ssm-student-council` เลือก Region เป็น **Southeast Asia (Singapore)**
2. เปิดเมนู **SQL Editor** แล้วรันไฟล์ตามลำดับ 3 ไฟล์นี้:
   - `supabase/migrations/0001_initial_schema.sql` (สร้างครบ 21 ตาราง, Enum, Indexes และ Unique Constraints)
   - `supabase/migrations/0002_rls_and_rpc.sql` (เปิด Row Level Security ทุกตาราง, ล็อกตาราง `students` / `poll_voters` / `poll_ballots` และสร้าง RPC `cast_secret_ballot`, `checkout_borrow_item`, `return_borrow_item`)
   - `supabase/seed.sql` (ข้อมูลเริ่มต้นรุ่นที่ 55 ปีการศึกษา 2569 และโครงสร้างกรรมการสภา)
3. สร้าง Storage Buckets ที่เมนู **Storage**:
   - `public-media` (Public bucket — เก็บภาพโปสเตอร์ข่าวที่บีบอัดเป็น WebP แล้ว)
   - `portfolios-public` (Public bucket — เก็บไฟล์พอร์ตโฟลิโอรุ่นพี่ที่ยินยอมเผยแพร่)
   - `private-attachments` (Private bucket — เก็บไฟล์แนบเรื่องร้องเรียน)

---

## 3. สร้างบัญชีผู้ดูแลหลังบ้าน (Admin Accounts)

1. ไปที่ **Authentication → Users → Add User** สร้างบัญชีอีเมลให้ประธานนักเรียน ครูที่ปรึกษา และทีมฝ่ายประชาสัมพันธ์
2. คัดลอก `User UID` ของแต่ละคนมารันคำสั่งเพิ่มบทบาทใน SQL Editor:

```sql
-- ตัวอย่างเพิ่มประธานนักเรียนเป็น Approver
insert into public.admin_profiles (user_id, full_name, position_title, department, role)
values (
  '<วาง-USER-UID-ที่นี่>',
  'นายณัฐภัทร มีอำนาจ',
  'ประธานนักเรียน',
  'คณะผู้บริหารสภานักเรียน',
  'approver'
);
```

บทบาทที่รองรับ:
- `editor`: สร้างและแก้ไขร่างข่าวหรือกิจกรรมแล้วส่งเข้าคิวอนุมัติ (ไม่สามารถอนุมัติเผยแพร่หรือลบรายการได้)
- `approver`: อนุมัติเผยแพร่ ส่งกลับแก้ไข ลบรายการ และตอบเรื่องร้องเรียนได้
- `super_admin`: สิทธิ์จัดการสูงสุดและดูแลตารางทั้งหมด

---

## 4. นำเข้ารายชื่อนักเรียนสำหรับยืนยันตัวตนโหวต (PDPA Strict)

> **สำคัญมาก:** ห้ามนำไฟล์รายชื่อนักเรียน (`.csv`) หรือโฟลเดอร์เอกสารภายในขึ้น GitHub เด็ดขาด

นำเข้าข้อมูลลงตาราง `public.students` ผ่าน Supabase Dashboard โดยตรง (ตารางนี้ถูกปิด Public Access 100% ด้วย RLS และอ่านได้เฉพาะ Server Route ผ่าน `SUPABASE_SERVICE_ROLE_KEY` เท่านั้น)

---

## 5. ตั้งค่า Environment Variables (`.env.local` และ Vercel)

คัดลอกไฟล์ `.env.example` เป็น `.env.local` แล้วกรอกค่าจาก Supabase (**Project Settings → API**):

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
STUDENT_SESSION_SECRET=<สุ่มข้อความยาวอย่างน้อย-32-ตัวอักษร>
CRON_SECRET=<สุ่มข้อความสำหรับ-keepalive>
NEXT_PUBLIC_SITE_URL=https://ssm-studentcouncil.vercel.app
```

---

## 6. นำขึ้นออนไลน์บน Vercel และผูกโดเมน `council.surasak.ac.th`

1. ไปที่ [vercel.com](https://vercel.com) กด **Add New Project** แล้วเชื่อมกับ GitHub repo `appolluxx/ssm.studentcouncil`
2. ใส่ Environment Variables ตามข้อ 5 ในหน้าตั้งค่าโปรเจกต์ของ Vercel แล้วกด **Deploy**
3. ตั้งค่า GitHub Actions Secrets ใน Repo (`Settings → Secrets and variables → Actions`) เพิ่ม `PORTAL_URL` และ `CRON_SECRET` เพื่อให้ Workflow `.github/workflows/keepalive.yml` ป้องกัน Supabase Free Tier หยุดทำงานอัตโนมัติทุก 3 วัน
4. เมื่อพร้อมใช้งานจริงกับโดเมนโรงเรียน ให้ขอฝ่าย IT โรงเรียนเพิ่มระเบียน DNS เพียง 1 บรรทัด:
   - Type: `CNAME`
   - Name: `council`
   - Target: `cname.vercel-dns.com`
