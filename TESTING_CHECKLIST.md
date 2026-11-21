# Checklist Uji Manual (Expo Go) — belum dijalankan oleh pembuat

Jalankan `npx expo start --go`. Data demo di-reset otomatis pada pembaruan pertama.

- [ ] Splash tampil ±2 dtk, tombol "Lewati" berfungsi, lalu onboarding (hanya pertama kali)
- [ ] Tamu: Beranda/Cari/detail vendor terbuka; Chat & favorit meminta login
- [ ] Login salah → pesan umum "Email atau kata sandi tidak valid." (tanpa crash)
- [ ] customer@demo.com / 123456 → Beranda; tab: Beranda, Cari, Chat, Akun; semua berpindah
- [ ] vendor@demo.com → langsung ke Beranda vendor; tab: Beranda, Kelola, Chat, Akun; semua baris Kelola membuka layar
- [ ] mira@demo.com → status "Menunggu Verifikasi"; disetujui admin → tampil di pencarian
- [ ] admin@demo.com → Dashboard; tab hanya Dashboard & Akun; verifikasi, kategori (tambah/hapus), nonaktifkan akun, sembunyikan ulasan
- [ ] Akun nonaktif tidak bisa login
- [ ] Tutup paksa app → sesi pulih tanpa kedip layar login
- [ ] Keluar → kembali ke Beranda tamu, tab role hilang
- [ ] Ganti `DEMO_ROLE_OVERRIDE` di kode (setelah keluar) → langsung masuk sebagai role itu
- [ ] Mode terang/gelap, ukuran ponsel kecil, keyboard tidak menutup form
