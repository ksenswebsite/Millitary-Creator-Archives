-- ============================================================================
-- MC – Military Creator: Supabase Database & Storage Schema
-- ============================================================================
-- Jalankan script ini di Supabase SQL Editor.
-- Script ini idempotent dan dilengkapi Row Level Security (RLS) ketat.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Tabel Admin Users (Whitelisting Admin berdasarkan auth.users)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Fungsi helper untuk memeriksa apakah pengguna saat ini adalah admin terdaftar
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.admin_users
      where user_id = auth.uid()
    );
$$;

drop policy if exists "Admin dapat membaca daftar admin" on public.admin_users;
create policy "Admin dapat membaca daftar admin"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid() and public.is_admin());

-- Tidak ada policy INSERT/UPDATE/DELETE untuk client pada admin_users.
-- Pendaftaran admin hanya boleh dilakukan melalui Supabase Dashboard / SQL Editor.

-- 2. Tabel Publications (Arsip & Publikasi Komunitas)
create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (
    slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    and char_length(slug) between 2 and 180
  ),
  title text not null check (char_length(trim(title)) between 3 and 200),
  summary text not null check (char_length(trim(summary)) between 10 and 500),
  content text not null check (char_length(trim(content)) between 20 and 100000),
  category text not null check (
    category in ('Artikel', 'Materi', 'Berita', 'Arsip', 'Berita Komunitas', 'Opini')
  ),
  author text not null check (char_length(trim(author)) between 2 and 100),
  image_url text check (image_url is null or image_url ~* '^https?://'),
  image_path text check (image_path is null or char_length(image_path) <= 500),
  image_caption text check (image_caption is null or char_length(image_caption) <= 250),
  views integer not null default 0 check (views >= 0),
  likes integer not null default 0 check (likes >= 0),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_publications_published_created
  on public.publications (is_published, created_at desc);

create index if not exists idx_publications_category
  on public.publications (category);

create index if not exists idx_publications_slug
  on public.publications (slug);

alter table public.publications enable row level security;

drop policy if exists "Publik membaca publikasi terbit" on public.publications;
create policy "Publik membaca publikasi terbit"
  on public.publications
  for select
  to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "Admin menambah publikasi" on public.publications;
create policy "Admin menambah publikasi"
  on public.publications
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin mengubah publikasi" on public.publications;
create policy "Admin mengubah publikasi"
  on public.publications
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin menghapus publikasi" on public.publications;
create policy "Admin menghapus publikasi"
  on public.publications
  for delete
  to authenticated
  using (public.is_admin());

-- 3. Tabel Link Hub (Tautan Resmi Komunitas)
create table if not exists public.link_hub (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 2 and 120),
  description text check (description is null or char_length(description) <= 300),
  url text not null check (url ~* '^https?://'),
  category text not null default 'Komunitas' check (
    category in ('Komunitas', 'Saluran', 'Media Sosial', 'Sumber Daya', 'Lainnya')
  ),
  icon text not null default 'Link' check (char_length(trim(icon)) between 2 and 40),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_link_hub_active_order
  on public.link_hub (is_active, sort_order asc, created_at desc);

alter table public.link_hub enable row level security;

drop policy if exists "Publik membaca link aktif" on public.link_hub;
create policy "Publik membaca link aktif"
  on public.link_hub
  for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "Admin menambah link" on public.link_hub;
create policy "Admin menambah link"
  on public.link_hub
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admin mengubah link" on public.link_hub;
create policy "Admin mengubah link"
  on public.link_hub
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admin menghapus link" on public.link_hub;
create policy "Admin menghapus link"
  on public.link_hub
  for delete
  to authenticated
  using (public.is_admin());

-- 4. Trigger Otomatis updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_publications_updated_at on public.publications;
create trigger trg_publications_updated_at
  before update on public.publications
  for each row execute function public.set_updated_at();

drop trigger if exists trg_link_hub_updated_at on public.link_hub;
create trigger trg_link_hub_updated_at
  before update on public.link_hub
  for each row execute function public.set_updated_at();

-- 5. RPC Aman untuk View & Like (Mencegah manipulasi langsung kolom tabel)
create or replace function public.increment_publication_view(pub_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_views integer;
begin
  update public.publications
  set views = views + 1
  where id = pub_id and is_published = true
  returning views into new_views;

  return coalesce(new_views, 0);
end;
$$;

create or replace function public.toggle_publication_like(pub_id uuid, delta integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_likes integer;
begin
  if delta not in (1, -1) then
    raise exception 'Invalid like delta';
  end if;

  update public.publications
  set likes = greatest(0, likes + delta)
  where id = pub_id and is_published = true
  returning likes into new_likes;

  return coalesce(new_likes, 0);
end;
$$;

revoke all on function public.increment_publication_view(uuid) from public;
grant execute on function public.increment_publication_view(uuid) to anon, authenticated;

revoke all on function public.toggle_publication_like(uuid, integer) from public;
grant execute on function public.toggle_publication_like(uuid, integer) to anon, authenticated;

-- 6. Storage Bucket untuk Gambar Publikasi (Tidak disimpan di dalam row tabel)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'mc-media',
  'mc-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Publik melihat media mc-media" on storage.objects;
create policy "Publik melihat media mc-media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'mc-media');

drop policy if exists "Admin mengunggah media mc-media" on storage.objects;
create policy "Admin mengunggah media mc-media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'mc-media' and public.is_admin());

drop policy if exists "Admin memperbarui media mc-media" on storage.objects;
create policy "Admin memperbarui media mc-media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'mc-media' and public.is_admin())
  with check (bucket_id = 'mc-media' and public.is_admin());

drop policy if exists "Admin menghapus media mc-media" on storage.objects;
create policy "Admin menghapus media mc-media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'mc-media' and public.is_admin());

-- ============================================================================
-- CARA MENDAFTARKAN ADMIN PERTAMA:
-- 1. Buat user di Supabase Dashboard -> Authentication -> Users (Email & Password).
-- 2. Salin User UID dan Email-nya, lalu jalankan perintah berikut di SQL Editor:
--
--    insert into public.admin_users (user_id, email)
--    values ('UUID-USER-DARI-AUTH', 'email-admin@contoh.com');
-- ============================================================================
