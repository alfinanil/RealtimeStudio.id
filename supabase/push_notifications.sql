-- Realtime.Studio — Notifikasi push (Modul 6)
-- Jalankan di Supabase Dashboard > SQL Editor.

-- 1) Tempat menyimpan "alamat" perangkat tiap akun.
alter table public.profiles add column if not exists expo_push_token text;

-- Token hanya boleh dibaca pemilik akun (policy profiles sudah membatasi ini).
-- Server (Edge Function) membaca token lewat service role, bukan lewat aplikasi.

-- 2) Webhook: dibuat lewat Dashboard > Database > Webhooks (lihat PANDUAN_NOTIFIKASI.md)
--    - push-messages : tabel public.messages , event INSERT  -> Edge Function push-notify
--    - push-vendors  : tabel public.vendors  , event INSERT + UPDATE (centang keduanya) -> Edge Function push-notify
--    Header tambahan pada kedua webhook:  x-webhook-secret: <nilai WEBHOOK_SECRET>