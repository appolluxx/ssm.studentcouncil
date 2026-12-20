-- ============================================================================
-- SSM Student Council Portal — Migration 0003: Portal Enhancements & Storage
-- Adds display spec fields on news/events, poll tally RPC, and Storage buckets.
-- ============================================================================

alter table public.news
  add column if not exists spec_date text not null default 'ตามกำหนดการ',
  add column if not exists spec_time text not null default 'เวลาทำการ',
  add column if not exists spec_location text not null default 'โรงเรียนสุรศักดิ์มนตรี',
  add column if not exists spec_audience text not null default 'นักเรียนทุกคน',
  add column if not exists created_by_name text not null default 'ฝ่ายประชาสัมพันธ์ ก.น.';

alter table public.events
  add column if not exists created_by_name text not null default 'ฝ่ายกิจกรรม ก.น.';

alter table public.audit_logs
  add column if not exists actor_role text not null default 'approver';

alter table public.audit_logs
  drop constraint if exists audit_logs_action_check;

alter table public.audit_logs
  add constraint audit_logs_action_check
  check (action in ('create', 'update', 'submit', 'approve', 'reject', 'archive', 'delete', 'import', 'reply', 'settings'));

-- Aggregated tally RPC for Secret Ballot polls (never exposes raw ballot rows or voters)
create or replace function public.get_poll_option_counts(p_poll_id uuid)
returns table (option_id uuid, vote_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select b.option_id, count(*)::bigint as vote_count
  from public.poll_ballots b
  where b.poll_id = p_poll_id
  group by b.option_id;
$$;

revoke all on function public.get_poll_option_counts(uuid) from public;
grant execute on function public.get_poll_option_counts(uuid) to service_role;

-- Idempotent Storage Buckets (1 GB Free Tier budget)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media', 'public-media', true, 1572864, array['image/webp', 'image/png', 'image/jpeg']),
  ('portfolios', 'portfolios', true, 5242880, array['application/pdf', 'image/webp', 'image/jpeg']),
  ('feedback-attachments', 'feedback-attachments', false, 2097152, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do nothing;

-- Storage RLS Policies (idempotent via drop-if-exists)
drop policy if exists "public_read_media_bucket" on storage.objects;
create policy "public_read_media_bucket"
  on storage.objects for select
  using (bucket_id in ('public-media', 'portfolios'));

drop policy if exists "staff_upload_public_media" on storage.objects;
create policy "staff_upload_public_media"
  on storage.objects for insert
  with check (bucket_id in ('public-media', 'portfolios') and public.is_staff());

drop policy if exists "approver_delete_public_media" on storage.objects;
create policy "approver_delete_public_media"
  on storage.objects for delete
  using (bucket_id in ('public-media', 'portfolios') and public.is_approver());
