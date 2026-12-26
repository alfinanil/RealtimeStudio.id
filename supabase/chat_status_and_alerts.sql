-- Realtime.Studio — Status chat (online / terakhir dilihat / dibaca) + Vendor Update Alert
-- Jalankan di Supabase Dashboard > SQL Editor (setelah schema.sql, migration_data.sql, push_notifications.sql).

-- ===================================================================
-- A. TERAKHIR DILIHAT
-- Status "online" memakai Realtime Presence (tidak butuh tabel).
-- Kolom di bawah hanya menyimpan kapan pengguna terakhir terlihat.
-- ===================================================================
alter table public.profiles add column if not exists last_seen_at timestamptz;

-- Hanya peserta percakapan yang sama (customer <-> pemilik vendor) yang boleh membaca last_seen_at.
-- Dibuat sebagai fungsi security definer, bukan lewat view public_profiles, agar tidak terbuka ke semua orang.
create or replace function public.get_partner_last_seen(p_partner uuid) returns timestamptz
language sql stable security definer set search_path = public as $$
  select p.last_seen_at
  from public.profiles p
  where p.id = p_partner
    and exists (
      select 1
      from public.conversations c
      join public.vendors v on v.id = c.vendor_id
      where (c.customer_id = auth.uid() and v.owner_id = p_partner)
         or (c.customer_id = p_partner and v.owner_id = auth.uid())
    )
$$;
revoke all on function public.get_partner_last_seen(uuid) from public, anon;
grant execute on function public.get_partner_last_seen(uuid) to authenticated;

-- ===================================================================
-- B. STATUS DIBACA
-- Kolom messages.is_read dan kebijakan UPDATE sudah ada, dan tabel messages sudah masuk
-- publikasi Realtime (event INSERT dan UPDATE). Pastikan saja:
-- ===================================================================
do $$
begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
end $$;

-- ===================================================================
-- C. VENDOR UPDATE ALERT
-- Catatan pengiriman terakhir per vendor per jenis, untuk membatasi spam (cooldown 10 menit).
-- RLS aktif tanpa policy: hanya Edge Function (service role) yang bisa membaca/menulis.
-- ===================================================================
create table if not exists public.vendor_alert_log (
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  kind text not null check (kind in ('photo','item','info')),
  sent_at timestamptz not null default now(),
  primary key (vendor_id, kind)
);
alter table public.vendor_alert_log enable row level security;

-- Webhook (Dashboard > Database > Webhooks), semuanya ke Edge Function push-notify
-- dengan header x-webhook-secret yang sama seperti webhook yang sudah ada:
--   push-vendors       : public.vendors        , INSERT + UPDATE   (SUDAH ADA)
--   push-vendor-photos : public.vendor_photos  , INSERT            (BARU)
--   push-vendor-items  : public.vendor_items   , INSERT            (BARU)
-- Setelah itu deploy ulang fungsinya:  supabase functions deploy push-notify
