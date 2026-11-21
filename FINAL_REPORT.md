# Laporan Akhir — Realtime.Studio

## 1. Temuan audit proyek asli
- Role dapat dipilih lewat komponen `RoleSwitcher` di Beranda dan chip "Akun demo" di Login (melanggar permintaan: role tidak boleh menjadi fitur UI).
- **Login mock menerima email/kata sandi apa pun** (kecocokan substring email, kata sandi tidak diperiksa); pada mode Supabase, kegagalan login jatuh diam-diam ke mock.
- Profil lengkap disimpan di AsyncStorage (tidak terenkripsi); role dibaca dari penyimpanan itu.
- Tidak ada penjaga rute; layar vendor/admin hanya "disembunyikan" di tab bar dan dijaga per layar.
- Tab bar menyaring tab per role tetapi vendor/admin memakai tab Beranda & Cari milik customer; tab dibuka ulang membawa `params` lama.
- Ikon aplikasi 576x1024 (tidak persegi), logo ber-latar hitam, halo splash berwarna biru (di luar brand), splash native tidak sesuai Figma; teks "Expo SDK 52" salah di halaman Tentang.
- Tanpa pemeriksaan izin di lapisan layanan (siapa pun dapat memanggil aksi admin).
- Dokumen SKPL menegaskan pembayaran/booking di luar lingkup: fitur-fitur itu **sengaja tidak ditambahkan**.

## 2. Perubahan yang dilakukan
- **Arsitektur role** terpusat: `src/config/roles.ts` (role, izin, tab, rute), `src/config/appConfig.ts` (override demo di kode, bukan UI).
- **AuthContext** baru: sesi di Expo SecureStore (hanya id + kedaluwarsa 30 hari), profil dimuat ulang dari backend, pesan "sesi berakhir", penahanan splash sampai sesi pulih.
- **Autentikasi mock sungguhan**: email + kata sandi ter-hash (demo), pesan gagal umum (KF-08), email duplikat ditolak, akun nonaktif ditolak, lupa kata sandi tidak membocorkan email terdaftar. Tanpa fallback ke mock saat Supabase aktif.
- **Penjaga rute** (`useSegments`) di `_layout.tsx`: role hanya masuk rute yang berhak; login/daftar tertutup bagi yang sudah masuk; setelah login diarahkan ke beranda role.
- **Navigasi per Figma**: Vendor = Beranda, Kelola (tab baru `manage.tsx`), Chat, Akun; Admin = Dashboard, Akun; Customer/Tamu = Beranda, Cari, Chat, Akun. Tab dibuka tanpa params lama.
- **Pemeriksaan izin di `ApiService`** (aksi admin, vendor milik sendiri, customer).
- **Splash** ditulis ulang (±2,2 dtk, warna & susunan sesuai Figma, hormati "kurangi gerakan", native driver). **Aset**: ikon persegi, logo transparan, halo hangat, adaptive icon; aset template Expo dihapus.
- Onboarding hanya tampil pertama kali. `supabase/schema.sql` (tabel + RLS), README, matriks fitur, checklist uji.

## 3. Pengujian (jujur)
Lulus: `tsc --noEmit` tanpa error; bundling Metro Android (`expo export --no-bytecode`, 1454 modul) berhasil.
**Tidak dapat dilakukan di lingkungan ini:** menjalankan di Expo Go/emulator/browser (tidak ada perangkat/browser), akses Figma langsung (hanya screenshot Figma dari folder `HMM_SS` yang diperiksa), uji pengguna nyata. Alur login, guard, tab per role, dan splash **belum diuji di perangkat**; lakukan `TESTING_CHECKLIST.md` secara manual. Penyebab pasti keluhan "tombol navbar tidak berpindah" tidak dapat direproduksi tanpa perangkat; yang diperbaiki adalah penyebab struktural di atas (tab role yang salah, tab tersembunyi, params basi, tidak ada guard).

## 4. Keputusan & konflik
- Figma menampilkan chip akun demo di Login; dihapus sesuai permintaan "role bukan fitur UI". Kredensial demo ada di README.
- Figma memisahkan "Akun Pengguna" dan "Moderasi Ulasan"; implementasi saat ini satu layar bertab (`(admin)/moderation`) — fungsional, belum 1:1.
- Admin pada Figma tanpa bilah tab untuk sub-halaman; di sini tab Dashboard + Akun.

## 5. Keterbatasan
- Data tetap mock lokal; Supabase baru sebatas login + skema SQL (lihat README). Hash kata sandi demo bukan kriptografi.
- Pemeriksaan kepemilikan item/foto vendor di layanan baru tingkat izin (belum per-baris); RLS di `schema.sql` melengkapinya saat migrasi.
- Gambar vendor dari URL Unsplash (perlu internet). Beranda, Cari, detail vendor, chat, ulasan tidak diubah visualnya dan belum diaudit ulang per piksel terhadap Figma.
- Tidak ada pustaka toast; masih memakai `Alert` pada sejumlah layar.

## 6. Saran lanjutan
Migrasi `ApiService` ke Supabase (+Realtime untuk chat), pisahkan layar Akun Pengguna/Moderasi, uji di Expo Go lalu perbaiki temuan, ganti Alert dengan toast, tambah uji otomatis untuk `canAccessSegments`.

## 7. Urutan demo
Splash → onboarding → jelajah (tamu) → coba Chat sebagai tamu (diarahkan login) → login customer@demo.com (favorit, ulasan, chat) → keluar → vendor@demo.com (Beranda, Kelola, paket, chat) → keluar → admin@demo.com (verifikasi mira@demo.com, kategori, moderasi) → keluar; tunjukkan `src/config/roles.ts`.
