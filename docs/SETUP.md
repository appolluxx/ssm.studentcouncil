# คู่มือการติดตั้งและเชื่อมต่อ Supabase + Vercel (สภานักเรียนโรงเรียนสุรศักดิ์มนตรี รุ่นที่ 55)

เอกสารนี้สรุปขั้นตอนเชื่อมระบบเว็บไซต์จริงเข้ากับ **Supabase (Free Tier)** และ **Vercel (Hobby Free Tier)** พร้อมการตั้งค่าโดเมน `council.surasak.ac.th` โดยไม่เพิ่มภาระให้เซิร์ฟเวอร์โรงเรียน

---

## 1. เริ่มรันในเครื่อง (Local Preview Mode — ไม่ต้องต่อ Supabase ก็ลองใช้ได้ทันที)

```bash
npm install
npm run dev
```

เปิด `http://localhost:3000` ระบบจะเก็บข้อมูลในเครื่องที่ `.data/local-store.json` (ถูกกันไว้ใน `.gitignore` แล้ว) ทำให้สามารถทดสอบทุกฟีเจอร์ได้ครบตั้งแต่หน้าแรก ระบบโหวต แจ้งปัญหา ยืมคืน QR แผนที่ และระบบหลังบ้าน `/admin`

---

## 2. ตั้งค่าฐานข้อมูล Supabase (Region: Singapore)

1. เข้าสู่ Supabase Dashboard (`https://supabase.com/dashboard/org/tldkihfepyunwssowaoh`) และสร้างโปรเจกต์ใหม่ชื่อ `ssm-student-council` เลือก Region เป็น **Southeast Asia (Singapore)**
2. เปิดเมนู **SQL Editor** แล้วรันไฟล์ตามลำดับ **4 ไฟล์** นี้:
   1. `supabase/migrations/0001_initial_schema.sql` (สร้างครบ 21 ตาราง, Enum, Indexes และ Unique Constraints)
   2. `supabase/migrations/0002_rls_and_rpc.sql` (เปิด Row Level Security ทุกตาราง, ล็อกตาราง `students` / `poll_voters` / `poll_ballots` และสร้าง RPC `cast_secret_ballot`, `checkout_borrow_item`, `return_borrow_item`)
   3. `supabase/migrations/0003_portal_enhancements.sql` (เพิ่มคอลัมน์แสดงผลบนการ์ดข่าว, สร้าง RPC นับคะแนนโหวต `get_poll_option_counts` และสร้าง Storage Buckets `public-media`, `portfolios`, `feedback-attachments` อัตโนมัติ)
   4. `supabase/seed.sql` (ข้อมูลเริ่มต้นรุ่นที่ 55 ปีการศึกษา 2569 และโครงสร้างกรรมการสภา)

---

## 3. สร้างบัญชีผู้ดูแลหลังบ้าน (Admin Accounts)

1. ไปที่ **Authentication → Users → Add User** สร้างบัญชีอีเมลให้ประธานนักเรียน ครูที่ปรึกษา และทีมฝ่ายประชาสัมพันธ์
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
- `approver`: อนุมัติเผยแพร่ ส่งกลับแก้ไข ลบรายการ ตอบเรื่องร้องเรียน จัดการแผนที่ และตั้งค่าหน้าแรกได้
- `super_admin`: สิทธิ์จัดการสูงสุด รวมถึงนำเข้าฐานข้อมูลรหัสนักเรียน (CSV) และดาวน์โหลดไฟล์สำรองข้อมูลส่งต่อรุ่น (`.json`)

---

## 4. นำเข้ารายชื่อนักเรียนสำหรับยืนยันตัวตนโหวต (PDPA Strict)

> **สำคัญมาก:** ห้ามนำไฟล์รายชื่อนักเรียน (`.csv`) หรือโฟลเดอร์เอกสารภายในขึ้น GitHub เด็ดขาด

หลังจากล็อกอินเป็น `super_admin` ที่ `/admin` ให้เปิดแท็บ **นักเรียนและระบบ** แล้วอัปโหลดไฟล์ CSV รูปแบบ `student_code,grade_level,classroom` (เช่น `55101,ม.5,5/1`) ระบบจะบันทึกเฉพาะรหัสและค่าแฮชเข้าสู่ตาราง `public.students` โดยตรงผ่านเซิร์ฟเวอร์ (ตารางนี้ถูกปิด Public Access 100% ด้วย RLS)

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

ทันทีที่กรอกค่าครบแล้วรีสตาร์ตแอป ระบบจะสลับจาก Local Preview Mode ไปเชื่อมต่อ **Supabase PostgreSQL + Supabase Auth + Supabase Storage** โดยอัตโนมัติ (ตรวจสอบได้ที่ `/api/health` จะตอบ `"mode": "supabase"`)

---

## 6. นำขึ้นออนไลน์บน Vercel และผูกโดเมน `council.surasak.ac.th`

1. ไปที่ [vercel.com](https://vercel.com) กด **Add New Project** แล้วเชื่อมกับ GitHub repo `appolluxx/ssm.studentcouncil`
2. ใส่ Environment Variables ตามข้อ 5 ในหน้าตั้งค่าโปรเจกต์ของ Vercel แล้วกด **Deploy**
3. ตั้งค่า GitHub Actions Secrets ใน Repo (`Settings → Secrets and variables → Actions`) เพิ่ม `PORTAL_URL` และ `CRON_SECRET` เพื่อให้ Workflow `.github/workflows/keepalive.yml` ป้องกัน Supabase Free Tier หยุดทำงานอัตโนมัติทุก 3 วัน
4. เมื่อพร้อมใช้งานจริงกับโดเมนโรงเรียน ให้ขอฝ่าย IT โรงเรียนเพิ่มระเบียน DNS เพียง 1 บรรทัด:
   - Type: `CNAME`
   - Name: `council`
   - Target: `cname.vercel-dns.com`
