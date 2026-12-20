-- ============================================================================
-- SSM Student Council Portal — Migration 0001: Initial Schema
-- Target: Supabase PostgreSQL (ap-southeast-1 Singapore recommended)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.admin_role as enum ('editor', 'approver', 'super_admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.content_status as enum ('draft', 'pending_review', 'published', 'rejected', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.submission_limit_mode as enum ('once_per_student', 'once_per_day', 'unlimited');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.poll_result_visibility as enum ('always', 'after_vote', 'after_close', 'admin_only');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.ticket_status as enum ('new', 'in_progress', 'resolved', 'closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.borrow_status as enum ('available', 'borrowed', 'maintenance', 'lost');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- Trigger helper for updated_at
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. Core System & Admin Tables
-- ----------------------------------------------------------------------------
create table if not exists public.academic_years (
  id uuid primary key default gen_random_uuid(),
  year_be integer not null unique check (year_be between 2500 and 2700),
  generation_no integer not null check (generation_no > 0),
  label text not null,
  is_current boolean not null default false,
  starts_at date,
  ends_at date,
  created_at timestamptz not null default now()
);

create unique index if not exists idx_academic_years_single_current
  on public.academic_years (is_current)
  where is_current = true;

create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role public.admin_role not null default 'editor',
  department text not null default 'general',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_name text not null default 'system',
  action text not null check (action in ('create', 'update', 'submit', 'approve', 'reject', 'archive', 'delete', 'import', 'reply')),
  entity_type text not null,
  entity_id text not null,
  diff_summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created_at on public.audit_logs (created_at desc);
create index if not exists idx_audit_logs_entity on public.audit_logs (entity_type, entity_id);

-- ----------------------------------------------------------------------------
-- 2. Private Student Verification Database (Server-only via service_role)
-- ----------------------------------------------------------------------------
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  student_code text not null check (student_code ~ '^[0-9]{4,8}$'),
  verification_hash text not null,
  full_name text,
  grade_level text,
  classroom text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (academic_year_id, student_code)
);

create index if not exists idx_students_code on public.students (student_code) where is_active = true;

create table if not exists public.verification_attempts (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  student_code_hash text not null,
  succeeded boolean not null default false,
  attempted_at timestamptz not null default now()
);

create index if not exists idx_verification_attempts_window
  on public.verification_attempts (ip_hash, attempted_at desc);

-- ----------------------------------------------------------------------------
-- 3. Content Tables with Approval Workflow
-- ----------------------------------------------------------------------------
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  slug text not null unique,
  title text not null,
  summary text not null default '',
  content_md text not null default '',
  category text not null default 'ประกาศ',
  cover_image_path text,
  external_url text,
  is_pinned boolean not null default false,
  status public.content_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_news_published on public.news (status, is_pinned desc, published_at desc);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  title text not null,
  description text not null default '',
  category text not null default 'กิจกรรม',
  location text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  is_all_day boolean not null default false,
  cover_image_path text,
  registration_url text,
  status public.content_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);

create index if not exists idx_events_schedule on public.events (status, starts_at asc);

create table if not exists public.quick_links (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  title text not null,
  subtitle text not null default '',
  icon_name text not null default 'link',
  href text not null,
  is_external boolean not null default false,
  link_group text not null check (link_group in ('hero_grid', 'school_services', 'social')),
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_quick_links_group on public.quick_links (link_group, sort_order asc);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  full_name text not null,
  nickname text,
  position text not null,
  department text not null,
  tier text not null default 'committee' check (tier in ('advisor', 'executive', 'secretary', 'division_head', 'committee')),
  grade_level text,
  photo_path text,
  sort_order integer not null default 0,
  status public.content_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_members_year_order on public.members (academic_year_id, status, sort_order asc);

create table if not exists public.camps (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  slug text not null unique,
  title text not null,
  organizer text not null,
  description text not null default '',
  target_grades text not null default 'ม.4 ถึง ม.6',
  deadline_at date,
  event_dates_text text not null default '',
  apply_url text,
  poster_path text,
  tags text[] not null default '{}',
  status public.content_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_camps_published on public.camps (status, deadline_at asc);

create table if not exists public.portfolios (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  slug text not null unique,
  owner_display_name text not null,
  graduation_year_be integer not null,
  university text not null,
  faculty text not null,
  admission_round text not null default 'TCAS รอบ 1 Portfolio',
  cover_image_path text,
  file_path_or_url text not null,
  tags text[] not null default '{}',
  consent_confirmed boolean not null default false,
  status public.content_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or consent_confirmed = true)
);

-- ----------------------------------------------------------------------------
-- 4. Interactive Modules (Feedback, Campus Map, Secret Polls, QR Borrow)
-- ----------------------------------------------------------------------------
create table if not exists public.feedback_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_code text not null unique,
  category text not null default 'ทั่วไป',
  title text not null,
  detail text not null,
  location text not null default '',
  attachment_path text,
  is_anonymous_public boolean not null default true,
  student_id uuid references public.students(id) on delete set null,
  submission_policy_key text,
  status public.ticket_status not null default 'new',
  council_reply text,
  replied_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_feedback_status on public.feedback_tickets (status, created_at desc);

create table if not exists public.campus_buildings (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text not null default '',
  map_x_pct numeric(5,2) not null default 50.00 check (map_x_pct between 0 and 100),
  map_y_pct numeric(5,2) not null default 50.00 check (map_y_pct between 0 and 100),
  photo_path text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.campus_rooms (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.campus_buildings(id) on delete cascade,
  floor text not null,
  room_code text not null,
  room_name text not null,
  room_type text not null default 'ห้องเรียน',
  keywords text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_campus_rooms_building on public.campus_rooms (building_id, floor);
create index if not exists idx_campus_rooms_keywords on public.campus_rooms using gin (keywords);

create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  slug text not null unique,
  title text not null,
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  requires_verification boolean not null default true,
  submission_limit_mode public.submission_limit_mode not null default 'once_per_student',
  is_secret_ballot boolean not null default true,
  result_visibility public.poll_result_visibility not null default 'after_vote',
  status public.content_status not null default 'draft',
  created_by uuid references auth.users(id) on delete set null,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  label text not null,
  description text not null default '',
  image_path text,
  sort_order integer not null default 0
);

create index if not exists idx_poll_options_poll on public.poll_options (poll_id, sort_order asc);

-- Secret Ballot Separation: poll_voters records ONLY participation (1-per-student UNIQUE)
create table if not exists public.poll_voters (
  poll_id uuid not null references public.polls(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  voted_at timestamptz not null default now(),
  primary key (poll_id, student_id)
);

-- Secret Ballot Separation: poll_ballots records ONLY choice (ZERO student_id reference!)
create table if not exists public.poll_ballots (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  option_id uuid not null references public.poll_options(id) on delete cascade,
  cast_at timestamptz not null default now()
);

create index if not exists idx_poll_ballots_tally on public.poll_ballots (poll_id, option_id);

create table if not exists public.borrow_items (
  id uuid primary key default gen_random_uuid(),
  item_code text not null unique,
  category text not null check (category in ('umbrella', 'sport', 'equipment')),
  name text not null,
  image_path text,
  condition text not null default 'ปกติ',
  status public.borrow_status not null default 'available',
  location_note text not null default 'ห้องสภานักเรียน',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.borrow_transactions (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.borrow_items(id) on delete restrict,
  student_id uuid not null references public.students(id) on delete restrict,
  borrowed_at timestamptz not null default now(),
  due_at timestamptz not null,
  returned_at timestamptz,
  handled_out_by uuid references auth.users(id) on delete set null,
  handled_in_by uuid references auth.users(id) on delete set null,
  note text not null default ''
);

-- Atomic DB lock: one active unreturned checkout per item!
create unique index if not exists idx_borrow_single_active_per_item
  on public.borrow_transactions (item_id)
  where returned_at is null;

create index if not exists idx_borrow_student on public.borrow_transactions (student_id, borrowed_at desc);

-- Attach updated_at triggers
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'admin_profiles', 'site_settings', 'students', 'news', 'events',
    'quick_links', 'members', 'camps', 'portfolios', 'feedback_tickets',
    'polls', 'borrow_items'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', tbl, tbl);
    execute format('create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();', tbl, tbl);
  end loop;
end $$;
