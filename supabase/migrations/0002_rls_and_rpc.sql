-- ============================================================================
-- SSM Student Council Portal — Migration 0002: Row Level Security & Atomic RPCs
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Role helper functions (SECURITY DEFINER to safely inspect admin_profiles)
-- ----------------------------------------------------------------------------
create or replace function public.current_admin_role()
returns public.admin_role
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.admin_profiles
  where user_id = auth.uid()
    and is_active = true
  limit 1;
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_admin_role() is not null;
$$;

create or replace function public.is_approver()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_admin_role() in ('approver', 'super_admin');
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_admin_role() = 'super_admin';
$$;

-- ----------------------------------------------------------------------------
-- Enable RLS on ALL tables
-- ----------------------------------------------------------------------------
alter table public.academic_years        enable row level security;
alter table public.admin_profiles        enable row level security;
alter table public.site_settings         enable row level security;
alter table public.audit_logs            enable row level security;
alter table public.students              enable row level security;
alter table public.verification_attempts enable row level security;
alter table public.news                  enable row level security;
alter table public.events                enable row level security;
alter table public.quick_links           enable row level security;
alter table public.members               enable row level security;
alter table public.camps                 enable row level security;
alter table public.portfolios            enable row level security;
alter table public.feedback_tickets      enable row level security;
alter table public.campus_buildings      enable row level security;
alter table public.campus_rooms          enable row level security;
alter table public.polls                 enable row level security;
alter table public.poll_options          enable row level security;
alter table public.poll_voters           enable row level security;
alter table public.poll_ballots          enable row level security;
alter table public.borrow_items          enable row level security;
alter table public.borrow_transactions   enable row level security;

-- ----------------------------------------------------------------------------
-- STRICT PRIVATE TABLES (ZERO public or normal-auth read/write — service_role ONLY!)
-- students, verification_attempts, poll_voters, poll_ballots (raw rows)
-- ----------------------------------------------------------------------------
-- Intentionally NO anon/authenticated SELECT policies on `students`,
-- `verification_attempts`, `poll_voters`, or `poll_ballots`.
-- Only Next.js server routes using SUPABASE_SERVICE_ROLE_KEY or SECURITY DEFINER RPCs touch them.

-- ----------------------------------------------------------------------------
-- Core Public Read / Admin Write
-- ----------------------------------------------------------------------------
create policy "public_read_academic_years"
  on public.academic_years for select using (true);
create policy "super_admin_manage_academic_years"
  on public.academic_years for all using (public.is_super_admin()) with check (public.is_super_admin());

create policy "staff_read_own_profile"
  on public.admin_profiles for select using (user_id = auth.uid() or public.is_approver());
create policy "super_admin_manage_profiles"
  on public.admin_profiles for all using (public.is_super_admin()) with check (public.is_super_admin());

create policy "public_read_site_settings"
  on public.site_settings for select using (true);
create policy "super_admin_manage_site_settings"
  on public.site_settings for all using (public.is_super_admin()) with check (public.is_super_admin());

create policy "approver_read_audit_logs"
  on public.audit_logs for select using (public.is_approver());
create policy "staff_insert_audit_logs"
  on public.audit_logs for insert with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- Approval-Workflow Tables: news, events, members, camps, portfolios, polls
-- Public reads ONLY `status = 'published'`.
-- Editors can insert/update their own draft/rejected/pending_review (NEVER published).
-- Approvers & Super Admins can approve/publish/reject/archive/delete.
-- ----------------------------------------------------------------------------
do $$
declare
  tbl text;
begin
  foreach tbl in array array['news', 'events', 'members', 'camps', 'portfolios', 'polls'] loop
    execute format('
      create policy "public_read_published_%1$s"
        on public.%1$I for select
        using (status = ''published'' or public.is_staff());

      create policy "editor_insert_%1$s"
        on public.%1$I for insert
        with check (
          (public.is_staff() and status in (''draft'', ''pending_review''))
          or public.is_approver()
        );

      create policy "editor_update_own_%1$s"
        on public.%1$I for update
        using (
          public.is_approver()
          or (public.is_staff() and created_by = auth.uid() and status in (''draft'', ''rejected''))
        )
        with check (
          public.is_approver()
          or (public.is_staff() and created_by = auth.uid() and status in (''draft'', ''pending_review''))
        );

      create policy "approver_delete_%1$s"
        on public.%1$I for delete
        using (public.is_approver());
    ', tbl);
  end loop;
end $$;

-- Quick Links
create policy "public_read_visible_quick_links"
  on public.quick_links for select using (is_visible = true or public.is_staff());
create policy "approver_manage_quick_links"
  on public.quick_links for all using (public.is_approver()) with check (public.is_approver());

-- Campus Map
create policy "public_read_buildings"
  on public.campus_buildings for select using (true);
create policy "staff_manage_buildings"
  on public.campus_buildings for all using (public.is_approver()) with check (public.is_approver());

create policy "public_read_rooms"
  on public.campus_rooms for select using (true);
create policy "staff_manage_rooms"
  on public.campus_rooms for all using (public.is_approver()) with check (public.is_approver());

-- Poll Options (visible when parent poll is published or to staff)
create policy "public_read_poll_options"
  on public.poll_options for select
  using (
    exists (
      select 1 from public.polls p
      where p.id = poll_options.poll_id
        and (p.status = 'published' or public.is_staff())
    )
  );
create policy "staff_manage_poll_options"
  on public.poll_options for all using (public.is_staff()) with check (public.is_staff());

-- Feedback Tickets (Private read to approvers; insert via server route; status lookup via server route by ticket_code)
create policy "approver_manage_feedback"
  on public.feedback_tickets for all using (public.is_approver()) with check (public.is_approver());

-- Borrow Items (Public read availability; staff manage inventory)
create policy "public_read_borrow_items"
  on public.borrow_items for select using (true);
create policy "staff_manage_borrow_items"
  on public.borrow_items for all using (public.is_staff()) with check (public.is_staff());

-- Borrow Transactions (Staff view; student checkout/return runs via server RPC)
create policy "staff_read_borrow_transactions"
  on public.borrow_transactions for select using (public.is_staff());

-- ----------------------------------------------------------------------------
-- Atomic RPC: Secret Ballot Voting (1-per-student UNIQUE + Unlinkable Ballot!)
-- Must be called only by server using service_role key.
-- ----------------------------------------------------------------------------
create or replace function public.cast_secret_ballot(
  p_poll_id uuid,
  p_option_id uuid,
  p_student_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_poll record;
  v_option_exists boolean;
begin
  select * into v_poll
  from public.polls
  where id = p_poll_id
    and status = 'published';

  if not found then
    return jsonb_build_object('ok', false, 'code', 'POLL_NOT_FOUND', 'message', 'ไม่พบรายการโหวตที่เปิดใช้งาน');
  end if;

  if now() < v_poll.starts_at or now() > v_poll.ends_at then
    return jsonb_build_object('ok', false, 'code', 'POLL_CLOSED', 'message', 'รายการโหวตนี้ปิดรับลงคะแนนแล้ว');
  end if;

  select exists (
    select 1 from public.poll_options
    where id = p_option_id and poll_id = p_poll_id
  ) into v_option_exists;

  if not v_option_exists then
    return jsonb_build_object('ok', false, 'code', 'INVALID_OPTION', 'message', 'ตัวเลือกไม่ถูกต้อง');
  end if;

  -- Step 1: Record participation (enforces 1-person-1-vote atomically via PRIMARY KEY)
  begin
    insert into public.poll_voters (poll_id, student_id)
    values (p_poll_id, p_student_id);
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'code', 'ALREADY_VOTED', 'message', 'รหัสนักเรียนนี้ใช้สิทธิ์ลงคะแนนในรายการนี้ไปแล้ว');
  end;

  -- Step 2: Record anonymous ballot choice with ZERO student_id link
  insert into public.poll_ballots (poll_id, option_id)
  values (p_poll_id, p_option_id);

  return jsonb_build_object('ok', true, 'code', 'VOTED', 'message', 'บันทึกคะแนนโหวตเรียบร้อยแล้ว');
end;
$$;

revoke all on function public.cast_secret_ballot(uuid, uuid, uuid) from public;
grant execute on function public.cast_secret_ballot(uuid, uuid, uuid) to service_role;

-- ----------------------------------------------------------------------------
-- Atomic RPC: QR Borrow Checkout & Return (Row lock prevents double checkout)
-- ----------------------------------------------------------------------------
create or replace function public.checkout_borrow_item(
  p_item_code text,
  p_student_id uuid,
  p_due_hours integer default 24
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item record;
  v_tx_id uuid;
begin
  select * into v_item
  from public.borrow_items
  where item_code = p_item_code
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'ITEM_NOT_FOUND', 'message', 'ไม่พบรหัสอุปกรณ์นี้ในระบบ');
  end if;

  if v_item.status <> 'available' then
    return jsonb_build_object('ok', false, 'code', 'ITEM_UNAVAILABLE', 'message', 'อุปกรณ์ชิ้นนี้ถูกยืมอยู่หรือไม่พร้อมใช้งาน');
  end if;

  insert into public.borrow_transactions (item_id, student_id, due_at)
  values (v_item.id, p_student_id, now() + make_interval(hours => greatest(1, p_due_hours)))
  returning id into v_tx_id;

  update public.borrow_items
  set status = 'borrowed'
  where id = v_item.id;

  return jsonb_build_object('ok', true, 'transaction_id', v_tx_id, 'item_name', v_item.name);
end;
$$;

revoke all on function public.checkout_borrow_item(text, uuid, integer) from public;
grant execute on function public.checkout_borrow_item(text, uuid, integer) to service_role;

create or replace function public.return_borrow_item(
  p_item_code text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item record;
begin
  select * into v_item
  from public.borrow_items
  where item_code = p_item_code
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'ITEM_NOT_FOUND', 'message', 'ไม่พบรหัสอุปกรณ์นี้ในระบบ');
  end if;

  update public.borrow_transactions
  set returned_at = now()
  where item_id = v_item.id
    and returned_at is null;

  update public.borrow_items
  set status = 'available'
  where id = v_item.id;

  return jsonb_build_object('ok', true, 'item_name', v_item.name);
end;
$$;

revoke all on function public.return_borrow_item(text) from public;
grant execute on function public.return_borrow_item(text) to service_role;
