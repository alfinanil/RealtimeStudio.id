-- Realtime.Studio — skema Supabase (PostgreSQL) + Row Level Security
-- Jalankan di Supabase Dashboard > SQL Editor. STATUS: disiapkan untuk integrasi tahap berikutnya;
-- aplikasi saat ini membaca/menulis data lewat mock backend (lihat README).
-- Matikan "Confirm email" hanya untuk pengujian lab.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null default '',
  avatar_url text,
  role text not null default 'customer' check (role in ('customer','vendor','admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  icon text,
  created_at timestamptz not null default now()
);

create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text unique,
  description text not null default '',
  city text not null default '',
  address text,
  whatsapp text,
  operating_hours text,
  cover_url text,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  rejection_reason text,
  rating_avg numeric(2,1) not null default 0,
  review_count integer not null default 0,
  view_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.vendor_items (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  name text not null,
  description text not null default '',
  price numeric(14,0) not null check (price >= 0),
  category text,
  is_active boolean not null default true
);

create table if not exists public.vendor_photos (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  url text not null,
  type text not null default 'photo' check (type in ('photo','video'))
);

create table if not exists public.favorites (
  customer_id uuid not null references public.profiles(id) on delete cascade,
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  primary key (customer_id, vendor_id)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  unique (vendor_id, customer_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (customer_id, vendor_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_vendors_status on public.vendors(verification_status);
create index if not exists idx_vendors_category on public.vendors(category_id);
create index if not exists idx_messages_conv on public.messages(conversation_id, created_at);

-- Helper: role pengguna saat ini (security definer agar tidak rekursif di RLS).
create or replace function public.current_role_name() returns text
language sql stable security definer set search_path = public as
$$ select role from public.profiles where id = auth.uid() $$;

-- Profil otomatis dibuat saat sign-up. Role admin TIDAK boleh dipilih dari klien.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    case when new.raw_user_meta_data->>'role' = 'vendor' then 'vendor' else 'customer' end
  );
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.vendors enable row level security;
alter table public.vendor_items enable row level security;
alter table public.vendor_photos enable row level security;
alter table public.favorites enable row level security;
alter table public.reviews enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- profiles
create policy "profil: baca milik sendiri atau admin" on public.profiles for select
  using (id = auth.uid() or public.current_role_name() = 'admin');
create policy "profil: ubah milik sendiri (kecuali role)" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid() and role = public.current_role_name());
create policy "profil: admin kelola" on public.profiles for update
  using (public.current_role_name() = 'admin');

-- categories
create policy "kategori: publik baca" on public.categories for select using (true);
create policy "kategori: admin kelola" on public.categories for all
  using (public.current_role_name() = 'admin') with check (public.current_role_name() = 'admin');

-- vendors
create policy "vendor: publik baca yang terverifikasi, pemilik/admin baca semua" on public.vendors for select
  using (verification_status = 'verified' or owner_id = auth.uid() or public.current_role_name() = 'admin');
create policy "vendor: pemilik buat" on public.vendors for insert
  with check (owner_id = auth.uid() and public.current_role_name() = 'vendor');
create policy "vendor: pemilik ubah (bukan status verifikasi)" on public.vendors for update
  using (owner_id = auth.uid());
create policy "vendor: admin verifikasi/hapus" on public.vendors for all
  using (public.current_role_name() = 'admin') with check (public.current_role_name() = 'admin');

-- vendor_items & vendor_photos
create policy "item: publik baca" on public.vendor_items for select using (true);
create policy "item: pemilik kelola" on public.vendor_items for all
  using (exists (select 1 from public.vendors v where v.id = vendor_id and v.owner_id = auth.uid()))
  with check (exists (select 1 from public.vendors v where v.id = vendor_id and v.owner_id = auth.uid()));
create policy "foto: publik baca" on public.vendor_photos for select using (true);
create policy "foto: pemilik kelola" on public.vendor_photos for all
  using (exists (select 1 from public.vendors v where v.id = vendor_id and v.owner_id = auth.uid()))
  with check (exists (select 1 from public.vendors v where v.id = vendor_id and v.owner_id = auth.uid()));

-- favorites
create policy "favorit: milik sendiri" on public.favorites for all
  using (customer_id = auth.uid()) with check (customer_id = auth.uid());

-- reviews
create policy "ulasan: publik baca yang tidak disembunyikan" on public.reviews for select
  using (is_hidden = false or customer_id = auth.uid() or public.current_role_name() = 'admin');
create policy "ulasan: customer tulis" on public.reviews for insert
  with check (customer_id = auth.uid() and public.current_role_name() = 'customer');
create policy "ulasan: customer ubah/hapus miliknya" on public.reviews for update
  using (customer_id = auth.uid()) with check (customer_id = auth.uid());
create policy "ulasan: customer hapus miliknya" on public.reviews for delete
  using (customer_id = auth.uid());
create policy "ulasan: admin moderasi" on public.reviews for all
  using (public.current_role_name() = 'admin') with check (public.current_role_name() = 'admin');

-- conversations & messages (hanya peserta; admin tidak ikut chat)
create policy "percakapan: peserta baca" on public.conversations for select
  using (customer_id = auth.uid() or exists (select 1 from public.vendors v where v.id = vendor_id and v.owner_id = auth.uid()));
create policy "percakapan: customer mulai" on public.conversations for insert
  with check (customer_id = auth.uid() and public.current_role_name() = 'customer');
create policy "pesan: peserta baca" on public.messages for select
  using (exists (select 1 from public.conversations c where c.id = conversation_id and
    (c.customer_id = auth.uid() or exists (select 1 from public.vendors v where v.id = c.vendor_id and v.owner_id = auth.uid()))));
create policy "pesan: peserta kirim" on public.messages for insert
  with check (sender_id = auth.uid() and exists (select 1 from public.conversations c where c.id = conversation_id and
    (c.customer_id = auth.uid() or exists (select 1 from public.vendors v where v.id = c.vendor_id and v.owner_id = auth.uid()))));
create policy "pesan: peserta tandai dibaca" on public.messages for update
  using (exists (select 1 from public.conversations c where c.id = conversation_id and
    (c.customer_id = auth.uid() or exists (select 1 from public.vendors v where v.id = c.vendor_id and v.owner_id = auth.uid()))));

-- Catatan: kolom vendors.verification_status/rating_avg sebaiknya hanya diubah admin/trigger;
-- tambahkan trigger pembatas kolom bila dipakai produksi.
