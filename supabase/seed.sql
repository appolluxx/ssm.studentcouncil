-- ============================================================================
-- SSM Student Council Portal — Seed Data (ปีการศึกษา 2569 / รุ่นที่ 55)
-- Grounded in official council documents (ข้อมูลสภานักเรียน + โครงสร้างสภา)
-- Safe to run repeatedly (ON CONFLICT DO NOTHING)
-- ============================================================================

insert into public.academic_years (year_be, generation_no, label, is_current, starts_at, ends_at)
values (2569, 55, 'ปีการศึกษา 2569 (รุ่นที่ 55)', true, '2026-05-15', '2027-03-31')
on conflict (year_be) do nothing;

insert into public.site_settings (key, value)
values
  ('identity', '{
    "thaiName": "สภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
    "englishName": "Surasak Montree School Student Council",
    "shortName": "SSM",
    "acronym": "ส.ศ.ม.",
    "generation": 55,
    "academicYearBe": 2569,
    "instagram": "@ssm.studentcouncil",
    "tiktok": "@ssm_studentcouncil",
    "facebook": "สภานักเรียนโรงเรียนสุรศักดิ์มนตรี"
  }'::jsonb),
  ('mission', '{
    "about": "องค์กรตัวแทนนักเรียนที่จัดตั้งตามระเบียบของโรงเรียน มีหน้าที่เป็นสื่อกลางระหว่างนักเรียนกับผู้บริหาร ครู และหน่วยงานที่เกี่ยวข้อง เพื่อรับฟังความคิดเห็น เสนอแนวทางแก้ไขปัญหา และร่วมพัฒนาโรงเรียนให้ดียิ่งขึ้น",
    "vision": "เป็นองค์กรตัวแทนนักเรียนที่ยึดมั่นในประชาธิปไตย รับฟังทุกความคิดเห็น สร้างการมีส่วนร่วม และขับเคลื่อนการพัฒนาโรงเรียนอย่างสร้างสรรค์ เพื่อประโยชน์ของนักเรียนและส่วนรวม"
  }'::jsonb)
on conflict (key) do nothing;

do $$
declare
  v_year_id uuid;
  v_poll_id uuid;
  v_b1 uuid;
  v_b2 uuid;
begin
  select id into v_year_id from public.academic_years where year_be = 2569;

  -- Official School Links (linking out to existing Surasakmontree systems)
  if not exists (select 1 from public.quick_links where link_group = 'school_services') then
    insert into public.quick_links (academic_year_id, title, subtitle, icon_name, href, is_external, link_group, sort_order) values
      (v_year_id, 'เช็กผลการเรียน', 'ระบบตรวจสอบผลการเรียน', 'graduation-cap', 'https://ssm.vseries.app', true, 'school_services', 1),
      (v_year_id, 'เลือกชุมนุม', 'ลงทะเบียนชุมนุมออนไลน์', 'users-three', 'https://app.surasak.ac.th/student_course_regis', true, 'school_services', 2),
      (v_year_id, 'ค่าบำรุงการศึกษา', 'ระบบชำระค่าบำรุงการศึกษา', 'credit-card', 'https://app.surasak.ac.th/billing', true, 'school_services', 3),
      (v_year_id, 'เว็บไซต์โรงเรียน', 'โรงเรียนสุรศักดิ์มนตรี', 'globe', 'https://www.surasak.ac.th/', true, 'school_services', 4);
  end if;

  -- Official News & Announcements
  insert into public.news (academic_year_id, slug, title, summary, content_md, category, cover_image_path, is_pinned, status, published_at)
  values
    (v_year_id, 'pre-kor-nor-55', 'PRE KOR NOR รุ่นที่ 55 รอบเพิ่มเติม', 'เปิดรับสมัครคณะกรรมการสภานักเรียน ประจำปีการศึกษา 2569 สำหรับนักเรียนชั้นมัธยมศึกษาปีที่ 5 ส่งพอร์ตโฟลิโอรูปแบบไฟล์ PDF', 'เงื่อนไขและคุณสมบัติ: เป็นนักเรียนระดับชั้นมัธยมศึกษาปีที่ 5 ไม่มีผลการเรียนติด 0 ร มส มีความรับผิดชอบต่อหน้าที่และพร้อมเสียสละเวลาเพื่อส่วนรวม ปิดรับสมัคร 6 มิถุนายน 2569 ประกาศรายชื่อ 7 มิถุนายน และสัมภาษณ์ 8 มิถุนายน ณ ห้องสภานักเรียน', 'รับสมัคร', '/images/poster-prekornor.webp', true, 'published', now()),
    (v_year_id, 'ratchapruek-houses-2569', 'ประกาศคณะสี ประจำปีการศึกษา 2569', 'ตรวจสอบรายชื่อคณะสีทั้ง 5 คณะของงานราชพฤกษ์เกมส์ พร้อมกำหนดการซ้อมกิจกรรม', 'นักเรียนสามารถตรวจสอบรายชื่อคณะสีประจำห้องเรียนทั้ง 5 คณะ (สุรสีห์ รพีพัฒน์ ศักดิ์ธำรง มนต์ภักดี และสีฟ้า) พร้อมติดตามตารางซ้อมพาเหรดและแข่งขันกีฬา', 'กีฬาสี', '/images/poster-houses.webp', false, 'published', now()),
    (v_year_id, 'vote-sports-shirt-2569', 'เปิดโหวตแบบเสื้อกีฬาคณะสี 2569', 'ร่วมลงคะแนนเลือกแบบเสื้อกีฬาประจำคณะสี ผ่านระบบโหวตลับ จำกัด 1 สิทธิ์ต่อคน', 'ขอเชิญนักเรียนโรงเรียนสุรศักดิ์มนตรีทุกคนร่วมลงคะแนนเลือกแบบเสื้อกีฬาคณะสีผ่านระบบตรวจสอบสิทธิ์ฝั่งเซิร์ฟเวอร์', 'โหวต', '/images/poster-vote.webp', false, 'published', now())
  on conflict (slug) do nothing;

  -- Sample Poll (Secret Ballot)
  insert into public.polls (academic_year_id, slug, title, description, starts_at, ends_at, requires_verification, submission_limit_mode, is_secret_ballot, result_visibility, status, published_at)
  values (
    v_year_id,
    'sports-shirt-2569',
    'โหวตแบบเสื้อกีฬาคณะสี 2569',
    'ร่วมเลือกแบบเสื้อกีฬาประจำงานราชพฤกษ์เกมส์ ประจำปีการศึกษา 2569 ระบบตรวจสอบสิทธิ์ด้วยรหัสนักเรียนและแยกบันทึกคะแนนเป็นความลับ',
    now() - interval '1 day',
    now() + interval '90 days',
    true,
    'once_per_student',
    true,
    'always',
    'published',
    now()
  )
  on conflict (slug) do nothing;

  select id into v_poll_id from public.polls where slug = 'sports-shirt-2569';
  if v_poll_id is not null and not exists (select 1 from public.poll_options where poll_id = v_poll_id) then
    insert into public.poll_options (poll_id, label, description, sort_order) values
      (v_poll_id, 'แบบ A คลาสสิก', 'คอปกแต่งแถบสีทอง ลายผ้าเรียบทางการ', 1),
      (v_poll_id, 'แบบ B สปอร์ต', 'คอวีลายกราฟิกประจำคณะสี ระบายอากาศดี', 2);
  end if;

  -- Official Student Council Executive & Division Structure (from โครงสร้าง สภานักเรียนโรงเรียนสุรศักดิ์มนตรี.pdf)
  if not exists (select 1 from public.members where academic_year_id = v_year_id) then
    insert into public.members (academic_year_id, full_name, position, department, tier, sort_order, status, published_at) values
      (v_year_id, 'ดร.อรณิชชา คชนา', 'ผู้อำนวยการโรงเรียนสุรศักดิ์มนตรี', 'คณะผู้บริหาร', 'advisor', 1, 'published', now()),
      (v_year_id, 'นายธีรภัทร กิจแสวง', 'หัวหน้างานประชาธิปไตยและสภานักเรียน', 'ครูที่ปรึกษาสภานักเรียน', 'advisor', 2, 'published', now()),
      (v_year_id, 'ว่าที่ร้อยตรีเชาวลิต ป้อมอาษา', 'ครูที่ปรึกษาสภานักเรียน', 'ครูที่ปรึกษาสภานักเรียน', 'advisor', 3, 'published', now()),
      (v_year_id, 'นายกฤษฎา ฤทธิ์นายม', 'ครูที่ปรึกษาสภานักเรียน', 'ครูที่ปรึกษาสภานักเรียน', 'advisor', 4, 'published', now()),
      (v_year_id, 'นางอมรรัตน์ รัตนกุญชร', 'ครูที่ปรึกษาสภานักเรียน', 'ครูที่ปรึกษาสภานักเรียน', 'advisor', 5, 'published', now()),
      (v_year_id, 'นายเหมวิกร เจริญศรี', 'ครูที่ปรึกษาสภานักเรียน', 'ครูที่ปรึกษาสภานักเรียน', 'advisor', 6, 'published', now()),
      (v_year_id, 'นายณัฐภัทร มีอำนาจ', 'ประธานนักเรียน', 'คณะผู้บริหารสภานักเรียน', 'executive', 10, 'published', now()),
      (v_year_id, 'นายภูผา แก้วมูล', 'ที่ปรึกษาประธานนักเรียน', 'คณะผู้บริหารสภานักเรียน', 'executive', 11, 'published', now()),
      (v_year_id, 'ภัทรนันท์ สุขนุ่ม', 'รองประธานคนที่ 1', 'คณะผู้บริหารสภานักเรียน', 'executive', 12, 'published', now()),
      (v_year_id, 'กรรวี ศรีสวัสดิ์', 'รองประธานคนที่ 2', 'คณะผู้บริหารสภานักเรียน', 'executive', 13, 'published', now()),
      (v_year_id, 'แพงพาขวัญ สิงหาสิน', 'รองประธานคนที่ 3', 'คณะผู้บริหารสภานักเรียน', 'executive', 14, 'published', now()),
      (v_year_id, 'กันตนา เนตรไธสง', 'รองประธานคนที่ 4', 'คณะผู้บริหารสภานักเรียน', 'executive', 15, 'published', now()),
      (v_year_id, 'ธนัญญา ปานเงิน', 'รองประธานคนที่ 5', 'คณะผู้บริหารสภานักเรียน', 'executive', 16, 'published', now()),
      (v_year_id, 'ศศิวิมล สงสุรินทร์', 'เลขานุการสภานักเรียน', 'ฝ่ายเลขานุการสภานักเรียน', 'secretary', 20, 'published', now()),
      (v_year_id, 'ต้นคูณ พลดี', 'ประธานฝ่ายสื่อสารองค์กร', 'ฝ่ายสื่อสารองค์กร', 'division_head', 30, 'published', now()),
      (v_year_id, 'ณัฐรินีย์ ภู่นพคุณ', 'ประธานฝ่ายสวัสดิการ', 'ฝ่ายสวัสดิการ', 'division_head', 31, 'published', now()),
      (v_year_id, 'ชาลิสา นะเรนสด', 'ประธานฝ่ายงบประมาณ', 'ฝ่ายงบประมาณ', 'division_head', 32, 'published', now()),
      (v_year_id, 'นิชปสุต เฉลิมสุข', 'ประธานฝ่ายยุทธศาสตร์และแผนงาน', 'ฝ่ายยุทธศาสตร์และแผนงาน', 'division_head', 33, 'published', now());
  end if;

  -- Campus Buildings & Rooms (starter directory editable in /admin)
  insert into public.campus_buildings (code, name, description, map_x_pct, map_y_pct, sort_order) values
    ('B1', 'อาคาร 1 (อำนวยการ)', 'ห้องผู้อำนวยการ กลุ่มบริหารงานทั่วไป และงานประชาสัมพันธ์', 32.00, 38.00, 1),
    ('SC', 'ห้องสภานักเรียน', 'จุดติดต่อ ก.น. จุดยืมและคืนอุปกรณ์ QR และตู้ RED Day', 54.00, 48.00, 2),
    ('DOME', 'โดมอเนกประสงค์', 'ลานกิจกรรมหน้าเสาธง ประชาพิจารณ์ และ Friday Showcase', 48.00, 68.00, 3)
  on conflict (code) do nothing;

  select id into v_b1 from public.campus_buildings where code = 'B1';
  select id into v_b2 from public.campus_buildings where code = 'SC';
  if v_b1 is not null and not exists (select 1 from public.campus_rooms where building_id = v_b1) then
    insert into public.campus_rooms (building_id, floor, room_code, room_name, room_type, keywords) values
      (v_b1, 'ชั้น 1', '111', 'ห้องธุรการและประชาสัมพันธ์', 'สำนักงาน', array['ธุรการ', 'ประชาสัมพันธ์', 'เอกสาร']),
      (v_b1, 'ชั้น 2', '121', 'ห้องวิชาการและทะเบียนวัดผล', 'สำนักงาน', array['เกรด', 'ทะเบียน', 'ปพ.1']);
  end if;
  if v_b2 is not null and not exists (select 1 from public.campus_rooms where building_id = v_b2) then
    insert into public.campus_rooms (building_id, floor, room_code, room_name, room_type, keywords) values
      (v_b2, 'ชั้น 1', 'SC-01', 'ห้องทำการสภานักเรียน', 'สภานักเรียน', array['สภา', 'ก.น.', 'ยืมร่ม', 'RED Day']);
  end if;

  -- Sample QR Borrow Items
  insert into public.borrow_items (item_code, category, name, condition, status, location_note) values
    ('UMB-001', 'umbrella', 'ร่มสภานักเรียน คันที่ 01', 'ปกติ', 'available', 'หน้าห้องสภานักเรียน'),
    ('UMB-002', 'umbrella', 'ร่มสภานักเรียน คันที่ 02', 'ปกติ', 'available', 'หน้าห้องสภานักเรียน'),
    ('SPT-001', 'sport', 'ลูกบาสเกตบอล มาตรฐาน #7', 'ปกติ', 'available', 'ตู้พัสดุสภานักเรียน'),
    ('SPT-002', 'sport', 'ลูกวอลเลย์บอล ฝึกซ้อม', 'ปกติ', 'available', 'ตู้พัสดุสภานักเรียน')
  on conflict (item_code) do nothing;
end $$;
