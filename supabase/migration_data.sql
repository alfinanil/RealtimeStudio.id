-- Realtime.Studio — MIGRASI DATA (jalankan SETELAH schema.sql)
-- Menyelaraskan tabel Supabase dengan tipe data di aplikasi (src/types/database.ts),
-- menambah data awal kategori, trigger turunan, pembatas kolom, dan Realtime chat.
-- Aman dijalankan berulang kali (idempoten).

-- =====================================================================
-- 1. PROFILES: email + token push
-- =====================================================================
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists expo_push_token text;

update public.profiles p
set email = u.email
from auth.users u
where u.id = p.id and p.email is null;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone, role, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    case when new.raw_user_meta_data->>'role' = 'vendor' then 'vendor' else 'customer' end,
    new.email
  );
  return new;
end $$;

-- Nama & foto profil yang boleh dilihat publik (tanpa email/telepon).
create or replace view public.public_profiles as
  select id, full_name, avatar_url from public.profiles;
grant select on public.public_profiles to anon, authenticated;

-- Status aktif pemilik vendor, dipakai kebijakan RLS (security definer agar tidak terblokir RLS).
create or replace function public.is_user_active(p_user uuid) returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select is_active from public.profiles where id = p_user), false) $$;

-- =====================================================================
-- 2. CATEGORIES: slug + data awal
-- =====================================================================
alter table public.categories add column if not exists slug text;

insert into public.categories (name, slug, icon) values
  ('Foto',     'fotografer', 'camera'),
  ('Video',    'video',      'videocam'),
  ('Dekor',    'dekorasi',   'flower'),
  ('MC',       'mc',         'mic'),
  ('Katering', 'katering',   'restaurant'),
  ('MUA',      'mua',        'color-palette')
on conflict (name) do update set slug = excluded.slug, icon = excluded.icon;

-- =====================================================================
-- 3. VENDORS: kolom yang dipakai aplikasi
-- =====================================================================
alter table public.vendors add column if not exists specification text not null default '';
alter table public.vendors add column if not exists latitude double precision not null default 0;
alter table public.vendors add column if not exists longitude double precision not null default 0;
alter table public.vendors add column if not exists service_area text not null default '';
alter table public.vendors add column if not exists contact_phone text not null default '';
alter table public.vendors add column if not exists opening_hours text not null default '';
alter table public.vendors add column if not exists price_min bigint not null default 0;
alter table public.vendors add column if not exists price_max bigint not null default 0;
alter table public.vendors add column if not exists is_featured boolean not null default false;

-- Hanya pemilik usaha yang aktif dan terverifikasi yang tampil ke publik.
drop policy if exists "vendor: publik baca yang terverifikasi, pemilik/admin baca semua" on public.vendors;
drop policy if exists "vendor: baca" on public.vendors;
create policy "vendor: baca" on public.vendors for select
  using (
    (verification_status = 'verified' and public.is_user_active(owner_id))
    or owner_id = auth.uid()
    or public.current_role_name() = 'admin'
  );

-- Penghitung kunjungan profil (KF-06): customer tidak boleh meng-update tabel vendors langsung.
create or replace function public.increment_vendor_view(p_vendor_id uuid) returns void
language sql security definer set search_path = public as
$$ update public.vendors set view_count = view_count + 1 where id = p_vendor_id $$;
grant execute on function public.increment_vendor_view(uuid) to anon, authenticated;

-- =====================================================================
-- 4. VENDOR_ITEMS & VENDOR_PHOTOS
-- =====================================================================
alter table public.vendor_items add column if not exists image_url text not null default '';

do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'vendor_photos' and column_name = 'url') then
    alter table public.vendor_photos rename column url to image_url;
  end if;
end $$;
alter table public.vendor_photos add column if not exists caption text not null default '';
alter table public.vendor_photos add column if not exists created_at timestamptz not null default now();

-- =====================================================================
-- 5. FAVORITES, CONVERSATIONS, MESSAGES
-- =====================================================================
alter table public.favorites add column if not exists created_at timestamptz not null default now();

alter table public.conversations add column if not exists last_message text not null default '';
alter table public.conversations add column if not exists last_message_at timestamptz not null default now();

create or replace function public.messages_after_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.conversations
  set last_message = new.content, last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end $$;
drop trigger if exists trg_messages_last on public.messages;
create trigger trg_messages_last after insert on public.messages
  for each row execute function public.messages_after_insert();

-- Realtime chat (KF-16): daftarkan tabel messages ke publikasi Realtime.
do $$
begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
end $$;

-- =====================================================================
-- 6. NILAI TURUNAN: rating & jumlah ulasan vendor (abaikan ulasan tersembunyi)
-- =====================================================================
create or replace function public.refresh_vendor_rating(p_vendor uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.vendors v set
    rating_avg = coalesce((select round(avg(r.rating)::numeric, 1)
                           from public.reviews r
                           where r.vendor_id = p_vendor and not r.is_hidden), 0),
    review_count = (select count(*) from public.reviews r
                    where r.vendor_id = p_vendor and not r.is_hidden)
  where v.id = p_vendor;
end $$;

create or replace function public.reviews_after_change() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_vendor_rating(old.vendor_id);
    return old;
  end if;
  perform public.refresh_vendor_rating(new.vendor_id);
  return new;
end $$;
drop trigger if exists trg_reviews_rating on public.reviews;
create trigger trg_reviews_rating after insert or update or delete on public.reviews
  for each row execute function public.reviews_after_change();

-- =====================================================================
-- 7. PEMBATAS KOLOM (menutup celah: pengguna tidak boleh mengubah kolom sensitif sendiri)
-- Pembatasan hanya berlaku untuk klien (role "authenticated") yang bukan admin;
-- SQL Editor dan trigger internal (security definer) tidak terkena.
-- =====================================================================
create or replace function public.guard_vendor_columns() returns trigger
language plpgsql as $$
begin
  if current_user = 'authenticated' and public.current_role_name() is distinct from 'admin' then
    new.owner_id := old.owner_id;
    new.verification_status := old.verification_status;
    new.rejection_reason := old.rejection_reason;
    new.is_featured := old.is_featured;
    new.rating_avg := old.rating_avg;
    new.review_count := old.review_count;
    new.view_count := old.view_count;
  end if;
  return new;
end $$;
drop trigger if exists trg_guard_vendor on public.vendors;
create trigger trg_guard_vendor before update on public.vendors
  for each row execute function public.guard_vendor_columns();

create or replace function public.guard_profile_columns() returns trigger
language plpgsql as $$
begin
  if current_user = 'authenticated' and public.current_role_name() is distinct from 'admin' then
    new.role := old.role;
    new.is_active := old.is_active;
    new.email := old.email;
  end if;
  return new;
end $$;
drop trigger if exists trg_guard_profile on public.profiles;
create trigger trg_guard_profile before update on public.profiles
  for each row execute function public.guard_profile_columns();

create or replace function public.guard_review_columns() returns trigger
language plpgsql as $$
begin
  if current_user = 'authenticated' and public.current_role_name() is distinct from 'admin' then
    new.is_hidden := old.is_hidden;
  end if;
  return new;
end $$;
drop trigger if exists trg_guard_review on public.reviews;
create trigger trg_guard_review before update on public.reviews
  for each row execute function public.guard_review_columns();