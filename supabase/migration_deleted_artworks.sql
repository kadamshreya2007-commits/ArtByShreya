-- ============================================================
-- ArtByShreya - Safe Migration: Deleted Artwork Tombstones
-- ============================================================
-- Purpose: Remembers paintings intentionally deleted from Supabase
-- so "Import Local to Cloud" will NOT re-import them from localStorage.
-- Safe to run multiple times (idempotent). Does NOT alter or delete
-- any existing rows in public.artworks or Storage images.
--
-- How to run: Supabase Dashboard -> SQL Editor -> New Query -> Paste & Run
-- ============================================================

create table if not exists public.deleted_artworks (
  artwork_key text primary key, -- normalized "title::category"
  original_id bigint,
  title text not null,
  category text not null,
  deleted_at timestamptz not null default now()
);

alter table public.deleted_artworks enable row level security;

-- Admin only: visitors cannot view or modify deletion history.
drop policy if exists "Admins can view deleted artworks" on public.deleted_artworks;
create policy "Admins can view deleted artworks"
  on public.deleted_artworks
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert deleted artworks" on public.deleted_artworks;
create policy "Admins can insert deleted artworks"
  on public.deleted_artworks
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update deleted artworks" on public.deleted_artworks;
create policy "Admins can update deleted artworks"
  on public.deleted_artworks
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete deleted artworks" on public.deleted_artworks;
create policy "Admins can delete deleted artworks"
  on public.deleted_artworks
  for delete
  to authenticated
  using (public.is_admin());

-- Automatically record a tombstone whenever ANY row is deleted from public.artworks
-- (works whether deleted from the Admin Portal OR directly inside Supabase Dashboard).
create or replace function public.record_deleted_artwork_tombstone()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_key text;
begin
  v_key := lower(btrim(coalesce(old.title, ''))) || '::' || lower(btrim(coalesce(old.category, '')));
  if v_key <> '::' then
    insert into public.deleted_artworks (artwork_key, original_id, title, category, deleted_at)
    values (v_key, old.id, old.title, old.category, now())
    on conflict (artwork_key) do update set
      original_id = excluded.original_id,
      title = excluded.title,
      category = excluded.category,
      deleted_at = now();
  end if;
  return old;
end;
$$;

drop trigger if exists trg_artworks_record_tombstone on public.artworks;
create trigger trg_artworks_record_tombstone
  after delete on public.artworks
  for each row
  execute function public.record_deleted_artwork_tombstone();

-- Optional: If you already deleted a painting BEFORE running this migration
-- and it still sits in your browser localStorage, you can block it manually:
-- insert into public.deleted_artworks (artwork_key, title, category)
-- values (lower('Exact Title') || '::' || lower('Oil/Canvas'), 'Exact Title', 'Oil/Canvas')
-- on conflict (artwork_key) do nothing;
