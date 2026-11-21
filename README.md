# Realtime.Studio — Mobile Application (React Native + Expo)

Aplikasi mobile platform direktori dan reservasi vendor jasa acara (katering, dekorasi, fotografer, videografer, MC, MUA, dan lainnya) yang mempertemukan penyedia jasa dengan calon pelanggan secara cepat, transparan, dan terstruktur dengan fitur obrolan realtime.

Disusun berdasarkan dokumen **Spesifikasi Kebutuhan Perangkat Lunak (SKPL) Aplikasi Mobile Realtime.Studio** & Prototype Figma:
* **Institusi**: Program Studi Informatika, Universitas Muhammadiyah Malang (UMM), 2026
* **Penyusun**:
  - Arkan Alsafi Sulaksono (202210370311130)
  - Dhea Rengganis Tri Wahyuni (202410370110349)
  - Alfina Nil Husna (202410370110368)

---

## Teknologi
Expo (React Native) + TypeScript, Expo Router, React Context, AsyncStorage (data demo & tema), Expo SecureStore (sesi login), Supabase (disiapkan, lihat bagian Supabase).

## Struktur singkat
```
src/app/            Rute (Expo Router): (tabs), (auth), (vendor), (admin), vendor/[id], chat/[id], ...
src/config/         appConfig.ts (mode demo & role demo), roles.ts (role, izin, tab per role)
src/context/        AuthContext (sesi), ThemeContext, ChatContext
src/services/       api.ts (pemeriksaan izin), mockBackend.ts (data demo), session.ts, storage.ts, supabase.ts
src/components/     UI bersama (FloatingTabBar, AnimatedSplash, Button, ...)
supabase/schema.sql Skema + Row Level Security (untuk integrasi tahap berikutnya)
```

## Menjalankan
Prasyarat: Node.js LTS, Expo Go di ponsel (atau emulator).
```bash
npm install
npx expo start --go      # pindai QR dengan Expo Go
npm run typecheck        # pengecekan TypeScript
```
Tanpa kredensial apa pun aplikasi berjalan di **mode demo** (data mock Indonesia, tersimpan lokal).

## Role (tidak ada layar pilih role)
Role ditentukan oleh akun yang login. Definisi role, izin, dan tab per role ada di `src/config/roles.ts`; penjaga rute di `src/app/_layout.tsx`; pemeriksaan izin tingkat layanan di `src/services/api.ts`.

Akun demo (kata sandi **123456**):

| Role | Email |
|---|---|
| Customer | customer@demo.com |
| Vendor (terverifikasi) | vendor@demo.com, dapur@demo.com |
| Vendor (menunggu verifikasi) | mira@demo.com |
| Admin | admin@demo.com |

Untuk demo cepat tanpa mengetik login, ubah **di kode**: `DEMO_ROLE_OVERRIDE` di `src/config/appConfig.ts` (`'customer' | 'vendor' | 'admin'`) atau isi `EXPO_PUBLIC_DEMO_ROLE` di `.env`. Override hanya berlaku pada mode demo dan diabaikan bila Supabase dikonfigurasi. Setelah mengganti, tutup paksa dan buka ulang aplikasi; jika sudah ada sesi tersimpan, keluar dulu (sesi tersimpan menang atas override).

## Supabase (opsional, belum menggantikan data demo)
Salin `.env.example` menjadi `.env`, isi `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_ANON_KEY`, jalankan `supabase/schema.sql` di SQL Editor. **Batasan:** saat ini hanya *login* yang memakai Supabase Auth; register, data vendor, ulasan, dan chat masih memakai mock backend, jadi jangan mengaktifkan Supabase untuk demo sebelum seluruh `ApiService` dimigrasikan.

## Pemecahan masalah
- Setelah memperbarui dari versi lama, data demo di-reset otomatis (kunci penyimpanan baru `v2`).
- Gambar vendor memakai URL Unsplash: tanpa internet gambar tidak tampil, aplikasi tetap berjalan.
- Cache Metro: `npx expo start -c`.

Dokumen lain: `FINAL_REPORT.md`, `FEATURE_MATRIX.md`, `TESTING_CHECKLIST.md`.
