# Matriks Fitur vs SKPL

Status: **V** = diimplementasi & lolos tsc/bundle (belum diuji di perangkat) · **P** = sebagian · **T** = tidak diimplementasi · **N** = tidak berlaku.
Tidak ada baris berstatus "diverifikasi di perangkat": perangkat tidak tersedia saat pengerjaan.

| Area (SKPL) | Status | Catatan |
|---|---|---|
| Splash, onboarding (pertama kali saja) | V | Ditulis ulang; ikuti Figma |
| Login/daftar customer & vendor (KF-07/08) | V | Mock ber-hash; admin tak bisa didaftarkan |
| Lupa kata sandi | P | Mock selalu sukses; Supabase `resetPasswordForEmail` bila aktif |
| Sesi persisten & logout | V | SecureStore, kedaluwarsa 30 hari |
| Role terpusat tanpa layar pilih role | V | `src/config/roles.ts`, override di kode |
| Penjaga rute per role | V | `_layout.tsx` |
| Navigasi tab per role (Figma) | V | Vendor 4 tab, Admin 2, Customer/Tamu 4 |
| Jelajah/cari/detail vendor, favorit, ulasan, chat customer | P | Ada dari versi awal; tidak diubah, belum diaudit ulang |
| Dashboard vendor, profil usaha, paket, portofolio | P | Ada; hub "Kelola" baru; belum 1:1 Figma |
| Chat vendor | P | Ada; realtime nyata butuh Supabase |
| Verifikasi vendor, kategori, akun, moderasi (admin) | P | Ada; akun & ulasan satu layar bertab |
| Izin di lapisan layanan | P | Per izin; kepemilikan item belum per baris |
| Integrasi Supabase penuh + RLS | P | Login + `schema.sql`; data masih mock |
| Pembayaran/booking | N | Di luar lingkup SKPL |
| Push notification | T | Tidak diminta SKPL |
