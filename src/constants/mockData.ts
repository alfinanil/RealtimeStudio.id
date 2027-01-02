import { Profile, VendorCategory, Vendor, VendorItem, VendorPhoto, Conversation, Message, Favorite, Review } from '@/types/database';

export const INITIAL_PROFILES: Profile[] = [
  {
    "id": "user-cust-1",
    "email": "customer@demo.com",
    "full_name": "Rani Putri",
    "phone": "0812-3456-7890",
    "role": "customer",
    "is_active": true,
    "created_at": "2026-01-10T10:00:00Z"
  },
  {
    "id": "user-cust-2",
    "email": "dimas@demo.com",
    "full_name": "Dimas Pratama",
    "phone": "0813-1122-3344",
    "role": "customer",
    "is_active": true,
    "created_at": "2026-01-12T10:00:00Z"
  },
  {
    "id": "user-cust-3",
    "email": "nadia@demo.com",
    "full_name": "Nadia Azzahra",
    "phone": "0857-2233-4455",
    "role": "customer",
    "is_active": true,
    "created_at": "2026-01-14T10:00:00Z"
  },
  {
    "id": "user-cust-4",
    "email": "bagas@demo.com",
    "full_name": "Bagas Wijaya",
    "phone": "0821-3344-5566",
    "role": "customer",
    "is_active": true,
    "created_at": "2026-01-16T10:00:00Z"
  },
  {
    "id": "user-cust-5",
    "email": "salsa@demo.com",
    "full_name": "Salsa Maharani",
    "phone": "0819-4455-6677",
    "role": "customer",
    "is_active": true,
    "created_at": "2026-01-18T10:00:00Z"
  },
  {
    "id": "user-vendor-1",
    "email": "vendor@demo.com",
    "full_name": "Lumina Photo Studio",
    "phone": "0812-3456-7890",
    "role": "vendor",
    "is_active": true,
    "created_at": "2026-01-05T09:00:00Z"
  },
  {
    "id": "user-vendor-2",
    "email": "dapur@demo.com",
    "full_name": "Dapur Nusantara Catering",
    "phone": "0813-4567-8912",
    "role": "vendor",
    "is_active": true,
    "created_at": "2026-01-06T09:00:00Z"
  },
  {
    "id": "user-vendor-pending",
    "email": "mira@demo.com",
    "full_name": "Mira Beauty Studio",
    "phone": "0815-5566-7788",
    "role": "vendor",
    "is_active": true,
    "created_at": "2026-02-01T11:00:00Z"
  },
  {
    "id": "user-admin-1",
    "email": "admin@demo.com",
    "full_name": "Admin Studio",
    "phone": "0888-9999-0000",
    "role": "admin",
    "is_active": true,
    "created_at": "2026-01-01T08:00:00Z"
  }
];

export const INITIAL_CATEGORIES: VendorCategory[] = [
  {
    "id": "cat-foto",
    "name": "Foto",
    "slug": "fotografer",
    "icon": "camera"
  },
  {
    "id": "cat-video",
    "name": "Video",
    "slug": "video",
    "icon": "videocam"
  },
  {
    "id": "cat-dekor",
    "name": "Dekor",
    "slug": "dekorasi",
    "icon": "flower"
  },
  {
    "id": "cat-mc",
    "name": "MC",
    "slug": "mc",
    "icon": "mic"
  },
  {
    "id": "cat-katering",
    "name": "Katering",
    "slug": "katering",
    "icon": "restaurant"
  },
  {
    "id": "cat-mua",
    "name": "MUA",
    "slug": "mua",
    "icon": "color-palette"
  },
  {
    "id": "cat-transportasi",
    "name": "Transportasi",
    "slug": "transportasi",
    "icon": "car"
  }
];

export const INITIAL_VENDORS: Vendor[] = [
  {
    "id": "vendor-lumina-photo",
    "owner_id": "user-vendor-1",
    "category_id": "cat-foto",
    "name": "Lumina Photo Studio",
    "slug": "lumina-photo",
    "description": "Studio fotografi pernikahan, prewedding, wisuda, dan event perusahaan dengan gaya natural dan hangat.",
    "specification": "2 fotografer profesional, warna cinematic timeless, pengiriman soft file 7 hari kerja.",
    "address": "Malang. Area layanan: Malang Raya & Batu",
    "city": "Malang",
    "latitude": -7.9723,
    "longitude": 112.6241,
    "service_area": "Malang Raya & Batu",
    "contact_phone": "0812-3456-7890",
    "opening_hours": "08.00–20.00 WIB",
    "price_min": 750000,
    "price_max": 4500000,
    "cover_url": "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800",
    "verification_status": "verified",
    "is_featured": true,
    "view_count": 680,
    "created_at": "2026-01-02T09:00:00Z",
    "category_name": "Foto",
    "rating_avg": 4.7,
    "review_count": 3
  },
  {
    "id": "vendor-lensa-cerita",
    "owner_id": "user-vendor-1",
    "category_id": "cat-foto",
    "name": "Lensa Cerita Photography",
    "slug": "lensa-cerita",
    "description": "Menangkap momen jujur dan candid pada acara lamaran, akad, dan resepsi di Jawa Timur.",
    "specification": "Kamera mirrorless full-frame, backup data ganda, cetak kanvas eksklusif.",
    "address": "Surabaya. Area layanan: Surabaya, Sidoarjo & Gresik",
    "city": "Surabaya",
    "latitude": -7.2575,
    "longitude": 112.7521,
    "service_area": "Surabaya, Sidoarjo & Gresik",
    "contact_phone": "0813-8899-1122",
    "opening_hours": "09.00–21.00 WIB",
    "price_min": 1200000,
    "price_max": 6500000,
    "cover_url": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
    "verification_status": "verified",
    "is_featured": true,
    "view_count": 592,
    "created_at": "2026-01-03T09:00:00Z",
    "category_name": "Foto",
    "rating_avg": 5.0,
    "review_count": 2
  },
  {
    "id": "vendor-aksara-visual",
    "owner_id": "user-vendor-1",
    "category_id": "cat-foto",
    "name": "Aksara Visual",
    "slug": "aksara-visual",
    "description": "Fotografi editorial bernuansa klasik Jawa dan modern minimalis untuk pasangan & brand.",
    "specification": "Konsep prewedding outdoor heritage, cetak fine art matte.",
    "address": "Yogyakarta. Area layanan: DIY & Jawa Tengah",
    "city": "Yogyakarta",
    "latitude": -7.7956,
    "longitude": 110.3695,
    "service_area": "DIY & Jawa Tengah",
    "contact_phone": "0815-7700-2233",
    "opening_hours": "08.30–19.30 WIB",
    "price_min": 950000,
    "price_max": 5200000,
    "cover_url": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 412,
    "created_at": "2026-01-04T09:00:00Z",
    "category_name": "Foto",
    "rating_avg": 4.5,
    "review_count": 2
  },
  {
    "id": "vendor-cahaya-senja",
    "owner_id": "user-vendor-1",
    "category_id": "cat-foto",
    "name": "Cahaya Senja Foto",
    "slug": "cahaya-senja",
    "description": "Spesialis foto prewedding alam di Lembang & Ciwidey serta dokumentasi wisuda.",
    "specification": "Tim lokal hafal spot terbaik & izin lokasi prewedding.",
    "address": "Bandung. Area layanan: Bandung Raya & Lembang",
    "city": "Bandung",
    "latitude": -6.9175,
    "longitude": 107.6191,
    "service_area": "Bandung Raya & Lembang",
    "contact_phone": "0821-5544-7788",
    "opening_hours": "09.00–20.00 WIB",
    "price_min": 850000,
    "price_max": 4800000,
    "cover_url": "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 345,
    "created_at": "2026-01-05T09:00:00Z",
    "category_name": "Foto",
    "rating_avg": 4.5,
    "review_count": 2
  },
  {
    "id": "vendor-potret-kita",
    "owner_id": "user-vendor-1",
    "category_id": "cat-foto",
    "name": "Potret Kita Studio",
    "slug": "potret-kita",
    "description": "Fotografi acara korporat, seminar, peluncuran produk, dan resepsi mewah di Jakarta.",
    "specification": "Same-day edit preview untuk media sosial dan publikasi press.",
    "address": "Jakarta. Area layanan: Jabodetabek",
    "city": "Jakarta",
    "latitude": -6.2088,
    "longitude": 106.8456,
    "service_area": "Jabodetabek",
    "contact_phone": "0811-2200-8899",
    "opening_hours": "09.00–21.00 WIB",
    "price_min": 1500000,
    "price_max": 8500000,
    "cover_url": "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 520,
    "created_at": "2026-01-06T09:00:00Z",
    "category_name": "Foto",
    "rating_avg": 5.0,
    "review_count": 2
  },
  {
    "id": "vendor-frame-motion",
    "owner_id": "user-vendor-1",
    "category_id": "cat-video",
    "name": "Frame & Motion Cinema",
    "slug": "frame-motion",
    "description": "Rumah produksi video cinematic untuk pernikahan, wisuda, company profile, dan reels.",
    "specification": "Rekaman 4K, gimbal stabilizer, audio lapel jernih, drone bersertifikasi.",
    "address": "Malang. Area layanan: Malang Raya & Jawa Timur",
    "city": "Malang",
    "latitude": -7.94,
    "longitude": 112.61,
    "service_area": "Malang Raya & Jawa Timur",
    "contact_phone": "0815-9988-7766",
    "opening_hours": "08.00–20.00 WIB",
    "price_min": 650000,
    "price_max": 4200000,
    "cover_url": "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800",
    "verification_status": "verified",
    "is_featured": true,
    "view_count": 495,
    "created_at": "2026-01-07T09:00:00Z",
    "category_name": "Video",
    "rating_avg": 5.0,
    "review_count": 2
  },
  {
    "id": "vendor-sinema-momen",
    "owner_id": "user-vendor-1",
    "category_id": "cat-video",
    "name": "Sinema Momen",
    "slug": "sinema-momen",
    "description": "Layanan videografi storytelling untuk lamaran, prewedding, dan liputan konser/event.",
    "specification": "Multi-camera setup, color grading film-look, revisi minor gratis 2x.",
    "address": "Surabaya. Area layanan: Surabaya, Sidoarjo & Mojokerto",
    "city": "Surabaya",
    "latitude": -7.2892,
    "longitude": 112.7344,
    "service_area": "Surabaya, Sidoarjo & Mojokerto",
    "contact_phone": "0812-6677-3344",
    "opening_hours": "09.00–20.00 WIB",
    "price_min": 1000000,
    "price_max": 5500000,
    "cover_url": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 380,
    "created_at": "2026-01-08T09:00:00Z",
    "category_name": "Video",
    "rating_avg": 4.5,
    "review_count": 2
  },
  {
    "id": "vendor-karsa-films",
    "owner_id": "user-vendor-1",
    "category_id": "cat-video",
    "name": "Karsa Films",
    "slug": "karsa-films",
    "description": "Destination wedding film dengan nuansa tropis intim dan narasi suara alami.",
    "specification": "Kru bilingual (ID/EN), drone aerial sunset, lisensi musik resmi.",
    "address": "Bali. Area layanan: Seluruh Bali & Lombok",
    "city": "Bali",
    "latitude": -8.6705,
    "longitude": 115.2126,
    "service_area": "Seluruh Bali & Lombok",
    "contact_phone": "0819-3322-1100",
    "opening_hours": "08.00–22.00 WIB",
    "price_min": 2500000,
    "price_max": 9500000,
    "cover_url": "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800",
    "verification_status": "verified",
    "is_featured": true,
    "view_count": 610,
    "created_at": "2026-01-09T09:00:00Z",
    "category_name": "Video",
    "rating_avg": 5.0,
    "review_count": 2
  },
  {
    "id": "vendor-reel-craft",
    "owner_id": "user-vendor-1",
    "category_id": "cat-video",
    "name": "ReelCraft Studio",
    "slug": "reel-craft",
    "description": "Spesialis video vertikal reels, TikTok, dan liputan acara komunitas/kampus cepat jadi.",
    "specification": "Pengiriman kilat 2x24 jam, format siap unggah 9:16 & 16:9.",
    "address": "Semarang. Area layanan: Semarang, Solo & Salatiga",
    "city": "Semarang",
    "latitude": -6.9667,
    "longitude": 110.4167,
    "service_area": "Semarang, Solo & Salatiga",
    "contact_phone": "0856-4411-9988",
    "opening_hours": "09.00–19.00 WIB",
    "price_min": 550000,
    "price_max": 2900000,
    "cover_url": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 240,
    "created_at": "2026-01-10T09:00:00Z",
    "category_name": "Video",
    "rating_avg": 4.0,
    "review_count": 1
  },
  {
    "id": "vendor-bunga-pelangi-decor",
    "owner_id": "user-vendor-1",
    "category_id": "cat-dekor",
    "name": "Bunga Pelangi Decor",
    "slug": "bunga-pelangi-decor",
    "description": "Melayani dekorasi pernikahan, lamaran, dan acara spesial dengan bunga segar & konsep modern.",
    "specification": "Pelaminan, backdrop melingkar, welcome sign akrilik, lighting warm white.",
    "address": "Batu. Area layanan: Batu & Malang Raya",
    "city": "Batu",
    "latitude": -7.8712,
    "longitude": 112.527,
    "service_area": "Batu & Malang Raya",
    "contact_phone": "0812-2334-4556",
    "opening_hours": "08.00–20.00 WIB",
    "price_min": 1500000,
    "price_max": 8500000,
    "cover_url": "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800",
    "verification_status": "verified",
    "is_featured": true,
    "view_count": 540,
    "created_at": "2026-01-11T09:00:00Z",
    "category_name": "Dekor",
    "rating_avg": 5.0,
    "review_count": 2
  },
  {
    "id": "vendor-taman-kasih-decor",
    "owner_id": "user-vendor-1",
    "category_id": "cat-dekor",
    "name": "Taman Kasih Decoration",
    "slug": "taman-kasih-decor",
    "description": "Dekorasi ballroom & garden wedding mewah dengan instalasi floral artistik.",
    "specification": "Mockup desain 3D sebelum hari H, bunga segar impor & lokal.",
    "address": "Surabaya. Area layanan: Surabaya, Sidoarjo & Pasuruan",
    "city": "Surabaya",
    "latitude": -7.2756,
    "longitude": 112.6426,
    "service_area": "Surabaya, Sidoarjo & Pasuruan",
    "contact_phone": "0813-5566-7711",
    "opening_hours": "08.00–21.00 WIB",
    "price_min": 2200000,
    "price_max": 14000000,
    "cover_url": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 430,
    "created_at": "2026-01-12T09:00:00Z",
    "category_name": "Dekor",
    "rating_avg": 5.0,
    "review_count": 2
  },
  {
    "id": "vendor-seni-pesta-bandung",
    "owner_id": "user-vendor-1",
    "category_id": "cat-dekor",
    "name": "Seni Pesta Decor",
    "slug": "seni-pesta-bandung",
    "description": "Dekorasi rustic garden party, ulang tahun estetik, dan lamaran outdoor.",
    "specification": "Furnitur kayu jati, tenda lampu string light, dekor ramah lingkungan.",
    "address": "Bandung. Area layanan: Bandung, Cimahi & Lembang",
    "city": "Bandung",
    "latitude": -6.9034,
    "longitude": 107.6186,
    "service_area": "Bandung, Cimahi & Lembang",
    "contact_phone": "0822-3311-6644",
    "opening_hours": "08.30–20.00 WIB",
    "price_min": 1800000,
    "price_max": 9500000,
    "cover_url": "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 315,
    "created_at": "2026-01-13T09:00:00Z",
    "category_name": "Dekor",
    "rating_avg": 4.0,
    "review_count": 1
  },
  {
    "id": "vendor-nirmala-event-decor",
    "owner_id": "user-vendor-1",
    "category_id": "cat-dekor",
    "name": "Nirmala Decor",
    "slug": "nirmala-event-decor",
    "description": "Sentuhan tradisional Jawa modern dengan gebyok kayu dan rangkaian melati segar.",
    "specification": "Gebyok ukir asli, janur kuning rapi, kombinasi floral kekinian.",
    "address": "Solo. Area layanan: Solo, Karanganyar & Klaten",
    "city": "Solo",
    "latitude": -7.5755,
    "longitude": 110.8243,
    "service_area": "Solo, Karanganyar & Klaten",
    "contact_phone": "0857-9900-4455",
    "opening_hours": "08.00–19.00 WIB",
    "price_min": 1300000,
    "price_max": 6800000,
    "cover_url": "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 265,
    "created_at": "2026-01-14T09:00:00Z",
    "category_name": "Dekor",
    "rating_avg": 5.0,
    "review_count": 1
  },
  {
    "id": "vendor-raka-sanjaya-mc",
    "owner_id": "user-vendor-1",
    "category_id": "cat-mc",
    "name": "Raka Sanjaya MC",
    "slug": "raka-sanjaya-mc",
    "description": "MC pernikahan, lamaran, seminar nasional, dan gathering perusahaan dengan gaya luwes & hangat.",
    "specification": "Mendukung dwibahasa Indonesia & Inggris, susunan rundown rapi.",
    "address": "Malang. Area layanan: Malang Raya, Surabaya & Batu",
    "city": "Malang",
    "latitude": -7.96,
    "longitude": 112.63,
    "service_area": "Malang Raya, Surabaya & Batu",
    "contact_phone": "0812-7788-9900",
    "opening_hours": "08.00–21.00 WIB",
    "price_min": 500000,
    "price_max": 2500000,
    "cover_url": "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 390,
    "created_at": "2026-01-15T09:00:00Z",
    "category_name": "MC",
    "rating_avg": 5.0,
    "review_count": 2
  },
  {
    "id": "vendor-clara-nadhira-mc",
    "owner_id": "user-vendor-1",
    "category_id": "cat-mc",
    "name": "Clara Nadhira MC",
    "slug": "clara-nadhira-mc",
    "description": "Host & MC bilingual untuk corporate launching, award night, dan wedding modern.",
    "specification": "Pengalaman 8+ tahun di panggung besar, briefing H-7 gratis.",
    "address": "Jakarta. Area layanan: Jabodetabek & Bandung",
    "city": "Jakarta",
    "latitude": -6.2297,
    "longitude": 106.8295,
    "service_area": "Jabodetabek & Bandung",
    "contact_phone": "0811-7766-5544",
    "opening_hours": "09.00–21.00 WIB",
    "price_min": 1200000,
    "price_max": 4500000,
    "cover_url": "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 455,
    "created_at": "2026-01-16T09:00:00Z",
    "category_name": "MC",
    "rating_avg": 5.0,
    "review_count": 2
  },
  {
    "id": "vendor-bima-pratama-host",
    "owner_id": "user-vendor-1",
    "category_id": "cat-mc",
    "name": "Bima Pratama Host",
    "slug": "bima-pratama-host",
    "description": "Pembawa acara akad, resepsi santai, dan event kampus dengan energi positif dan humor sopan.",
    "specification": "Termasuk konsultasi susunan acara & rekomendasi musik pengiring.",
    "address": "Yogyakarta. Area layanan: DIY, Solo & Magelang",
    "city": "Yogyakarta",
    "latitude": -7.8014,
    "longitude": 110.3647,
    "service_area": "DIY, Solo & Magelang",
    "contact_phone": "0852-1122-8877",
    "opening_hours": "08.00–20.00 WIB",
    "price_min": 450000,
    "price_max": 1800000,
    "cover_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 210,
    "created_at": "2026-01-17T09:00:00Z",
    "category_name": "MC",
    "rating_avg": 4.0,
    "review_count": 1
  },
  {
    "id": "vendor-dapur-nusantara",
    "owner_id": "user-vendor-2",
    "category_id": "cat-katering",
    "name": "Dapur Nusantara Catering",
    "slug": "dapur-nusantara",
    "description": "Layanan katering prasmanan, nasi box, tumpeng, dan gubukan dengan cita rasa Nusantara.",
    "specification": "Bersertifikat halal, pramusaji berseragam, food tasting tersedia sebelum deal.",
    "address": "Surabaya. Area layanan: Surabaya, Sidoarjo & Gresik",
    "city": "Surabaya",
    "latitude": -7.2575,
    "longitude": 112.7521,
    "service_area": "Surabaya, Sidoarjo & Gresik",
    "contact_phone": "0813-4567-8912",
    "opening_hours": "07.00–20.00 WIB",
    "price_min": 25000,
    "price_max": 95000,
    "cover_url": "https://images.unsplash.com/photo-1555244162-803834f70033?w=800",
    "verification_status": "verified",
    "is_featured": true,
    "view_count": 560,
    "created_at": "2026-01-18T09:00:00Z",
    "category_name": "Katering",
    "rating_avg": 4.5,
    "review_count": 2
  },
  {
    "id": "vendor-rasa-bunda-malang",
    "owner_id": "user-vendor-1",
    "category_id": "cat-katering",
    "name": "Rasa Bunda Kitchen",
    "slug": "rasa-bunda-malang",
    "description": "Katering rumahan higienis untuk syukuran, rapat kantor, lamaran, dan wedding intimate.",
    "specification": "Tanpa MSG berlebih, bahan segar harian, kemasan ramah lingkungan.",
    "address": "Malang. Area layanan: Malang Raya & Batu",
    "city": "Malang",
    "latitude": -7.9553,
    "longitude": 112.615,
    "service_area": "Malang Raya & Batu",
    "contact_phone": "0821-4433-2211",
    "opening_hours": "06.30–19.00 WIB",
    "price_min": 22000,
    "price_max": 75000,
    "cover_url": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 340,
    "created_at": "2026-01-19T09:00:00Z",
    "category_name": "Katering",
    "rating_avg": 5.0,
    "review_count": 2
  },
  {
    "id": "vendor-sajian-parahyangan",
    "owner_id": "user-vendor-1",
    "category_id": "cat-katering",
    "name": "Sajian Parahyangan",
    "slug": "sajian-parahyangan",
    "description": "Hidangan Sunda modern & menu western stall untuk pesta kebun dan resepsi hotel.",
    "specification": "Live cooking stall, dekorasi gubukan kayu estetik, kru higienis.",
    "address": "Bandung. Area layanan: Bandung Raya",
    "city": "Bandung",
    "latitude": -6.9147,
    "longitude": 107.6098,
    "service_area": "Bandung Raya",
    "contact_phone": "0817-8899-0011",
    "opening_hours": "07.00–20.00 WIB",
    "price_min": 35000,
    "price_max": 110000,
    "cover_url": "https://images.unsplash.com/photo-1544025162-d76694265947?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 290,
    "created_at": "2026-01-20T09:00:00Z",
    "category_name": "Katering",
    "rating_avg": 5.0,
    "review_count": 1
  },
  {
    "id": "vendor-aura-makeup-salsa",
    "owner_id": "user-vendor-1",
    "category_id": "cat-mua",
    "name": "Aura Makeup by Salsa",
    "slug": "aura-makeup-salsa",
    "description": "Jasa makeup wisuda, lamaran, dan pengantin dengan hasil complexion flawless & tahan lama.",
    "specification": "Produk high-end bersertifikasi BPOM, free softlens & bulu mata nyaman.",
    "address": "Malang. Area layanan: Malang Raya & Batu",
    "city": "Malang",
    "latitude": -7.9467,
    "longitude": 112.6159,
    "service_area": "Malang Raya & Batu",
    "contact_phone": "0819-8765-4321",
    "opening_hours": "05.00–20.00 WIB",
    "price_min": 250000,
    "price_max": 2800000,
    "cover_url": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800",
    "verification_status": "verified",
    "is_featured": true,
    "view_count": 630,
    "created_at": "2026-01-21T09:00:00Z",
    "category_name": "MUA",
    "rating_avg": 5.0,
    "review_count": 2
  },
  {
    "id": "vendor-cantika-bridal",
    "owner_id": "user-vendor-1",
    "category_id": "cat-mua",
    "name": "Cantika Bridal & MUA",
    "slug": "cantika-bridal",
    "description": "Spesialis rias pengantin adat Jawa, Sunda siger, dan modern glam beserta sewa kebaya.",
    "specification": "Sertifikasi rias pengantin nasional, kuas steril setiap klien.",
    "address": "Surabaya. Area layanan: Surabaya, Sidoarjo & Gresik",
    "city": "Surabaya",
    "latitude": -7.2914,
    "longitude": 112.7121,
    "service_area": "Surabaya, Sidoarjo & Gresik",
    "contact_phone": "0813-2244-6688",
    "opening_hours": "04.30–20.00 WIB",
    "price_min": 400000,
    "price_max": 5500000,
    "cover_url": "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 410,
    "created_at": "2026-01-22T09:00:00Z",
    "category_name": "MUA",
    "rating_avg": 5.0,
    "review_count": 2
  },
  {
    "id": "vendor-rindu-beauty-jogja",
    "owner_id": "user-vendor-1",
    "category_id": "cat-mua",
    "name": "Rindu Beauty Studio",
    "slug": "rindu-beauty-jogja",
    "description": "Paes ageng tradisional Jogja dan makeup natural modern untuk wisuda serta lamaran.",
    "specification": "Free konsultasi look H-3, produk aman untuk kulit sensitif.",
    "address": "Yogyakarta. Area layanan: DIY & sekitarnya",
    "city": "Yogyakarta",
    "latitude": -7.7829,
    "longitude": 110.3671,
    "service_area": "DIY & sekitarnya",
    "contact_phone": "0858-6655-4433",
    "opening_hours": "05.00–19.00 WIB",
    "price_min": 300000,
    "price_max": 3200000,
    "cover_url": "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 275,
    "created_at": "2026-01-23T09:00:00Z",
    "category_name": "MUA",
    "rating_avg": 5.0,
    "review_count": 1
  },
  {
    "id": "vendor-mahkota-rent-car",
    "owner_id": "user-vendor-1",
    "category_id": "cat-transportasi",
    "name": "Mahkota Wedding Car",
    "slug": "mahkota-rent-car",
    "description": "Sewa mobil pengantin mewah, Alphard, Camry, dan armada tamu lengkap sopir rapi.",
    "specification": "Harga termasuk sopir berseragam & BBM dalam kota, dekorasi pita gratis.",
    "address": "Malang. Area layanan: Malang Raya, Batu & Surabaya",
    "city": "Malang",
    "latitude": -7.9772,
    "longitude": 112.6339,
    "service_area": "Malang Raya, Batu & Surabaya",
    "contact_phone": "0812-9000-1122",
    "opening_hours": "06.00–22.00 WIB",
    "price_min": 450000,
    "price_max": 2200000,
    "cover_url": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 305,
    "created_at": "2026-01-24T09:00:00Z",
    "category_name": "Transportasi",
    "rating_avg": 4.5,
    "review_count": 2
  },
  {
    "id": "vendor-kencana-fleet",
    "owner_id": "user-vendor-1",
    "category_id": "cat-transportasi",
    "name": "Kencana Transport",
    "slug": "kencana-fleet",
    "description": "Penyedia Hiace, Elf Long, dan bus pariwisata mini untuk rombongan lamaran & wedding.",
    "specification": "Unit keluaran terbaru, AC dingin, karaoke ringan, sopir berizin resmi.",
    "address": "Surabaya. Area layanan: Surabaya, Sidoarjo & Jawa Timur",
    "city": "Surabaya",
    "latitude": -7.265,
    "longitude": 112.742,
    "service_area": "Surabaya, Sidoarjo & Jawa Timur",
    "contact_phone": "0813-7000-8899",
    "opening_hours": "00.00–23.59 WIB",
    "price_min": 600000,
    "price_max": 2800000,
    "cover_url": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 260,
    "created_at": "2026-01-25T09:00:00Z",
    "category_name": "Transportasi",
    "rating_avg": 5.0,
    "review_count": 1
  },
  {
    "id": "vendor-pesona-classic-car",
    "owner_id": "user-vendor-1",
    "category_id": "cat-transportasi",
    "name": "Pesona Classic Car",
    "slug": "pesona-classic-car",
    "description": "Sewa mobil klasik vintage untuk properti foto prewedding dan iring-iringan pengantin.",
    "specification": "Perawatan prima, tersedia paket kombinasi dengan dekorasi bunga kap mobil.",
    "address": "Bandung. Area layanan: Bandung Raya & Jakarta",
    "city": "Bandung",
    "latitude": -6.912,
    "longitude": 107.62,
    "service_area": "Bandung Raya & Jakarta",
    "contact_phone": "0821-8800-5566",
    "opening_hours": "07.00–21.00 WIB",
    "price_min": 900000,
    "price_max": 3500000,
    "cover_url": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800",
    "verification_status": "verified",
    "is_featured": false,
    "view_count": 328,
    "created_at": "2026-01-01T09:00:00Z",
    "category_name": "Transportasi",
    "rating_avg": 5.0,
    "review_count": 1
  },
  {
    "id": "vendor-mira",
    "owner_id": "user-vendor-pending",
    "category_id": "cat-mua",
    "name": "Mira Beauty Studio",
    "slug": "mira-beauty-studio",
    "description": "Jasa rias pengantin muslimah dan hair-styling di Sidoarjo.",
    "specification": "Peralatan rias higienis, kosmetik bersertifikasi BPOM.",
    "address": "Jl. Pahlawan No. 4, Sidoarjo",
    "city": "Sidoarjo",
    "latitude": -7.4478,
    "longitude": 112.7183,
    "service_area": "Sidoarjo & Surabaya",
    "contact_phone": "0815-5566-7788",
    "opening_hours": "08.00–18.00 WIB",
    "price_min": 300000,
    "price_max": 2000000,
    "cover_url": "",
    "verification_status": "pending",
    "is_featured": false,
    "view_count": 15,
    "created_at": "2026-02-01T11:00:00Z",
    "category_name": "MUA",
    "rating_avg": 0,
    "review_count": 0
  }
];

export const INITIAL_ITEMS: VendorItem[] = [
  {
    "id": "item-1-1",
    "vendor_id": "vendor-lumina-photo",
    "name": "Paket Wisuda Outdoor",
    "description": "Sesi 2 jam outdoor/studio, 1 fotografer, 15 foto edit premium, seluruh file mentah.",
    "price": 750000,
    "image_url": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800"
  },
  {
    "id": "item-1-2",
    "vendor_id": "vendor-lumina-photo",
    "name": "Paket Wedding Full Day",
    "description": "Liputan akad & resepsi seharian, 2 fotografer, album cetak hardcover 30 halaman.",
    "price": 4500000,
    "image_url": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800"
  },
  {
    "id": "item-2-1",
    "vendor_id": "vendor-lensa-cerita",
    "name": "Paket Engagement",
    "description": "Dokumentasi lamaran 4 jam, 1 fotografer + asisten lighting, 60 foto edit.",
    "price": 1200000,
    "image_url": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800"
  },
  {
    "id": "item-2-2",
    "vendor_id": "vendor-lensa-cerita",
    "name": "Paket Akad & Resepsi",
    "description": "Full coverage 10 jam, 2 fotografer, box kayu + flashdisk + album premium.",
    "price": 6500000,
    "image_url": "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800"
  },
  {
    "id": "item-3-1",
    "vendor_id": "vendor-aksara-visual",
    "name": "Prewedding Heritage",
    "description": "Sesi 4 jam di 2 lokasi Jogja, 40 foto retouch high-res.",
    "price": 1500000,
    "image_url": "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800"
  },
  {
    "id": "item-3-2",
    "vendor_id": "vendor-aksara-visual",
    "name": "Paket Intimate Wedding",
    "description": "Liputan maksimal 6 jam, 2 fotografer, album eksklusif.",
    "price": 3800000,
    "image_url": "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800"
  },
  {
    "id": "item-4-1",
    "vendor_id": "vendor-cahaya-senja",
    "name": "Paket Wisuda Kampus",
    "description": "90 menit sesi outdoor kampus, 12 foto edit, file via Google Drive.",
    "price": 850000,
    "image_url": "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800"
  },
  {
    "id": "item-4-2",
    "vendor_id": "vendor-cahaya-senja",
    "name": "Prewedding Lembang",
    "description": "Full day 1 lokasi hutan pinus + 1 indoor villa, 50 foto edit.",
    "price": 3200000,
    "image_url": "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800"
  },
  {
    "id": "item-5-1",
    "vendor_id": "vendor-potret-kita",
    "name": "Dokumentasi Event 4 Jam",
    "description": "1 fotografer senior, 100+ foto pilih, preview cepat hari yang sama.",
    "price": 1500000,
    "image_url": "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800"
  },
  {
    "id": "item-5-2",
    "vendor_id": "vendor-potret-kita",
    "name": "Wedding Ballroom Package",
    "description": "3 fotografer, photobooth instant print, album kulit 40 hal.",
    "price": 8500000,
    "image_url": "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800"
  },
  {
    "id": "item-6-1",
    "vendor_id": "vendor-frame-motion",
    "name": "Highlight Reels Wisuda",
    "description": "Video reels vertikal 60 detik + highlight 2 menit 4K.",
    "price": 650000,
    "image_url": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800"
  },
  {
    "id": "item-6-2",
    "vendor_id": "vendor-frame-motion",
    "name": "Wedding Cinema Full",
    "description": "Teaser 1 menit, film utama 12 menit, drone outdoor & audio mic.",
    "price": 4200000,
    "image_url": "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800"
  },
  {
    "id": "item-7-1",
    "vendor_id": "vendor-sinema-momen",
    "name": "Video Lamaran Storytelling",
    "description": "Durasi 3–4 menit, wawancara singkat keluarga, file HD/4K.",
    "price": 1000000,
    "image_url": "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800"
  },
  {
    "id": "item-7-2",
    "vendor_id": "vendor-sinema-momen",
    "name": "Same Day Edit Wedding",
    "description": "Tim editor onsite, video diputar langsung saat resepsi malam.",
    "price": 5500000,
    "image_url": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800"
  },
  {
    "id": "item-8-1",
    "vendor_id": "vendor-karsa-films",
    "name": "Elopement Film",
    "description": "Liputan 5 jam untuk pasangan intim, film 5 menit + teaser.",
    "price": 2500000,
    "image_url": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800"
  },
  {
    "id": "item-8-2",
    "vendor_id": "vendor-karsa-films",
    "name": "Destination Full Weekend",
    "description": "Liputan welcome dinner & wedding day, 2 videografer + drone.",
    "price": 9500000,
    "image_url": "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800"
  },
  {
    "id": "item-9-1",
    "vendor_id": "vendor-reel-craft",
    "name": "Paket Konten Event 3 Jam",
    "description": "2 video reels edit rapi + raw footage.",
    "price": 550000,
    "image_url": "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800"
  },
  {
    "id": "item-9-2",
    "vendor_id": "vendor-reel-craft",
    "name": "Paket Dokumentasi Seminar",
    "description": "Full recording pembicara + video recap 3 menit.",
    "price": 2400000,
    "image_url": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800"
  },
  {
    "id": "item-10-1",
    "vendor_id": "vendor-bunga-pelangi-decor",
    "name": "Paket Backdrop Lamaran",
    "description": "Backdrop 3m custom warna, 2 standing flower, karpet & lampu.",
    "price": 1500000,
    "image_url": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800"
  },
  {
    "id": "item-10-2",
    "vendor_id": "vendor-bunga-pelangi-decor",
    "name": "Paket Wedding Pelaminan",
    "description": "Pelaminan hingga 10m, pergola jalan masuk, meja akad & photobooth.",
    "price": 7500000,
    "image_url": "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800"
  },
  {
    "id": "item-11-1",
    "vendor_id": "vendor-taman-kasih-decor",
    "name": "Paket Siraman & Akad",
    "description": "Backdrop bunga melati modern, kursi akad, karpet hijau/putih.",
    "price": 2200000,
    "image_url": "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800"
  },
  {
    "id": "item-11-2",
    "vendor_id": "vendor-taman-kasih-decor",
    "name": "Grand Ballroom Decor",
    "description": "Pelaminan 14m, lorong gantung bunga, centerpieces 20 meja.",
    "price": 14000000,
    "image_url": "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800"
  },
  {
    "id": "item-12-1",
    "vendor_id": "vendor-seni-pesta-bandung",
    "name": "Rustic Engagement",
    "description": "Backdrop arch kayu + bunga kering & segar + signage nama.",
    "price": 1800000,
    "image_url": "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800"
  },
  {
    "id": "item-12-2",
    "vendor_id": "vendor-seni-pesta-bandung",
    "name": "Garden Party Wedding",
    "description": "Dekor panggung, string light 100m, meja penerima tamu.",
    "price": 8200000,
    "image_url": "https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=800"
  },
  {
    "id": "item-13-1",
    "vendor_id": "vendor-nirmala-event-decor",
    "name": "Paket Lamaran Jawa",
    "description": "Backdrop kain batik modern + bunga segar + kursi keluarga.",
    "price": 1300000,
    "image_url": "https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=800"
  },
  {
    "id": "item-13-2",
    "vendor_id": "vendor-nirmala-event-decor",
    "name": "Pelaminan Gebyok Modern",
    "description": "Gebyok 8m cat putih/natural, ronce melati, tata lampu.",
    "price": 6800000,
    "image_url": "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800"
  },
  {
    "id": "item-14-1",
    "vendor_id": "vendor-raka-sanjaya-mc",
    "name": "MC Seminar & Gathering",
    "description": "Durasi maksimal 4 jam, koordinasi pembicara & ice breaking.",
    "price": 500000,
    "image_url": "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800"
  },
  {
    "id": "item-14-2",
    "vendor_id": "vendor-raka-sanjaya-mc",
    "name": "MC Akad & Resepsi",
    "description": "Full acara 2 sesi, koordinasi panitia & keluarga besar.",
    "price": 2000000,
    "image_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800"
  },
  {
    "id": "item-15-1",
    "vendor_id": "vendor-clara-nadhira-mc",
    "name": "MC Event Korporat",
    "description": "Durasi 3–4 jam, script disesuaikan tone brand.",
    "price": 1500000,
    "image_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800"
  },
  {
    "id": "item-15-2",
    "vendor_id": "vendor-clara-nadhira-mc",
    "name": "Bilingual Wedding Host",
    "description": "Acara resepsi elegan ID/EN termasuk games interaktif.",
    "price": 4500000,
    "image_url": "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800"
  },
  {
    "id": "item-16-1",
    "vendor_id": "vendor-bima-pratama-host",
    "name": "MC Pensi & Komunitas",
    "description": "Durasi 4 jam, cocok untuk acara anak muda & festival.",
    "price": 450000,
    "image_url": "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800"
  },
  {
    "id": "item-16-2",
    "vendor_id": "vendor-bima-pratama-host",
    "name": "MC Lamaran & Resepsi",
    "description": "Suasana akrab & hangat untuk acara keluarga.",
    "price": 1500000,
    "image_url": "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800"
  },
  {
    "id": "item-17-1",
    "vendor_id": "vendor-dapur-nusantara",
    "name": "Paket Nasi Box Spesial",
    "description": "Nasi kuning/putih, ayam bakar bumbu rujak, sambal goreng, buah (min. 30 box).",
    "price": 25000,
    "image_url": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800"
  },
  {
    "id": "item-17-2",
    "vendor_id": "vendor-dapur-nusantara",
    "name": "Prasmanan Wedding Buffet",
    "description": "5 menu utama, sup, dessert & minuman + meja saji berdekor.",
    "price": 85000,
    "image_url": "https://images.unsplash.com/photo-1544025162-d76694265947?w=800"
  },
  {
    "id": "item-18-1",
    "vendor_id": "vendor-rasa-bunda-malang",
    "name": "Snack Box Rapat",
    "description": "3 jajanan pasar pilihan + air mineral (min. 25 box).",
    "price": 22000,
    "image_url": "https://images.unsplash.com/photo-1544025162-d76694265947?w=800"
  },
  {
    "id": "item-18-2",
    "vendor_id": "vendor-rasa-bunda-malang",
    "name": "Buffet Intimate 100 Pax",
    "description": "4 menu utama hangat, kerupuk, buah potong & es teh lemon.",
    "price": 75000,
    "image_url": "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800"
  },
  {
    "id": "item-19-1",
    "vendor_id": "vendor-sajian-parahyangan",
    "name": "Stall Sate & Bakso Malang",
    "description": "Live cooking untuk 100 porsi lengkap bumbu & perlengkapan.",
    "price": 35000,
    "image_url": "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800"
  },
  {
    "id": "item-19-2",
    "vendor_id": "vendor-sajian-parahyangan",
    "name": "Buffet Sunda Premium",
    "description": "Nasi liwet, empal gentong, gurame terbang, lalapan segar & dessert.",
    "price": 110000,
    "image_url": "https://images.unsplash.com/photo-1555244162-803834f70033?w=800"
  },
  {
    "id": "item-20-1",
    "vendor_id": "vendor-aura-makeup-salsa",
    "name": "Makeup Wisuda Soft Glam",
    "description": "Complexion ringan tahan 12 jam, hijab/hair do, free bulu mata.",
    "price": 250000,
    "image_url": "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800"
  },
  {
    "id": "item-20-2",
    "vendor_id": "vendor-aura-makeup-salsa",
    "name": "Bridal Akad & Resepsi",
    "description": "Rias pengantin full day, retouch 1x, aksesori melati/mahkota.",
    "price": 2800000,
    "image_url": "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800"
  },
  {
    "id": "item-21-1",
    "vendor_id": "vendor-cantika-bridal",
    "name": "Makeup Lamaran + Hijab Do",
    "description": "Look glowing fresh, pemasangan veil, standby touch-up 2 jam.",
    "price": 400000,
    "image_url": "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800"
  },
  {
    "id": "item-21-2",
    "vendor_id": "vendor-cantika-bridal",
    "name": "Paket Pengantin + Kebaya",
    "description": "Rias akad + resepsi + sewa 2 pasang busana pengantin.",
    "price": 5500000,
    "image_url": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800"
  },
  {
    "id": "item-22-1",
    "vendor_id": "vendor-rindu-beauty-jogja",
    "name": "Makeup Bridesmaid & Keluarga",
    "description": "Rias natural seragam untuk acara akad/resepsi.",
    "price": 300000,
    "image_url": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800"
  },
  {
    "id": "item-22-2",
    "vendor_id": "vendor-rindu-beauty-jogja",
    "name": "Paes Ageng Jogja",
    "description": "Tata rias paes lengkap busana adat & sanggul tradisional.",
    "price": 3200000,
    "image_url": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800"
  },
  {
    "id": "item-23-1",
    "vendor_id": "vendor-mahkota-rent-car",
    "name": "Sewa Mobil Pengantin 6 Jam",
    "description": "Sedan/SUV mewah bersih & wangi + sopir + hiasan pita dasar.",
    "price": 750000,
    "image_url": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800"
  },
  {
    "id": "item-23-2",
    "vendor_id": "vendor-mahkota-rent-car",
    "name": "Alphard VIP Full Day",
    "description": "Pemakaian 12 jam dalam kota, sopir berpengalaman & air mineral.",
    "price": 2200000,
    "image_url": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800"
  },
  {
    "id": "item-24-1",
    "vendor_id": "vendor-kencana-fleet",
    "name": "Hiace Commuter 14 Seat",
    "description": "Drop-off / pemakaian 12 jam area kota lengkap BBM & driver.",
    "price": 1100000,
    "image_url": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800"
  },
  {
    "id": "item-24-2",
    "vendor_id": "vendor-kencana-fleet",
    "name": "Bus Medium 30 Seat",
    "description": "Cocok untuk rombongan keluarga besar luar kota.",
    "price": 2800000,
    "image_url": "https://images.unsplash.com/photo-1503376780353-7e6692767470?w=800"
  },
  {
    "id": "item-25-1",
    "vendor_id": "vendor-pesona-classic-car",
    "name": "Sesi Foto Prewedding 4 Jam",
    "description": "Unit klasik terparkir & pindah 2 lokasi di Bandung.",
    "price": 900000,
    "image_url": "https://images.unsplash.com/photo-1503376780353-7e6692767470?w=800"
  },
  {
    "id": "item-25-2",
    "vendor_id": "vendor-pesona-classic-car",
    "name": "Wedding Vintage Package",
    "description": "Antar pengantin 8 jam + dekor bunga segar kap depan.",
    "price": 3500000,
    "image_url": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800"
  }
];

export const INITIAL_PHOTOS: VendorPhoto[] = [
  {
    "id": "photo-1-1",
    "vendor_id": "vendor-lumina-photo",
    "image_url": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800",
    "caption": "Momen akad nikah bernuansa hangat di Malang",
    "created_at": "2026-01-02T10:01:00Z"
  },
  {
    "id": "photo-1-2",
    "vendor_id": "vendor-lumina-photo",
    "image_url": "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800",
    "caption": "Sesi prewedding golden hour di Bukit Teletubbies",
    "created_at": "2026-01-02T10:02:00Z"
  },
  {
    "id": "photo-1-3",
    "vendor_id": "vendor-lumina-photo",
    "image_url": "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800",
    "caption": "Potret wisuda outdoor bersama keluarga",
    "created_at": "2026-01-02T10:03:00Z"
  },
  {
    "id": "photo-2-1",
    "vendor_id": "vendor-lensa-cerita",
    "image_url": "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800",
    "caption": "Sesi lamaran intimate bernuansa putih",
    "created_at": "2026-01-03T10:01:00Z"
  },
  {
    "id": "photo-2-2",
    "vendor_id": "vendor-lensa-cerita",
    "image_url": "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800",
    "caption": "Potret candid keluarga besar di gedung Surabaya",
    "created_at": "2026-01-03T10:02:00Z"
  },
  {
    "id": "photo-2-3",
    "vendor_id": "vendor-lensa-cerita",
    "image_url": "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800",
    "caption": "Detail cincin & buket pengantin",
    "created_at": "2026-01-03T10:03:00Z"
  },
  {
    "id": "photo-3-1",
    "vendor_id": "vendor-aksara-visual",
    "image_url": "https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=800",
    "caption": "Prewedding klasik di kawasan Kotagede",
    "created_at": "2026-01-04T10:01:00Z"
  },
  {
    "id": "photo-3-2",
    "vendor_id": "vendor-aksara-visual",
    "image_url": "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800",
    "caption": "Resepsi garden party malam hari",
    "created_at": "2026-01-04T10:02:00Z"
  },
  {
    "id": "photo-3-3",
    "vendor_id": "vendor-aksara-visual",
    "image_url": "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800",
    "caption": "Detail busana adat Jawa",
    "created_at": "2026-01-04T10:03:00Z"
  },
  {
    "id": "photo-4-1",
    "vendor_id": "vendor-cahaya-senja",
    "image_url": "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=800",
    "caption": "Prewedding pinus Lembang pagi hari",
    "created_at": "2026-01-05T10:01:00Z"
  },
  {
    "id": "photo-4-2",
    "vendor_id": "vendor-cahaya-senja",
    "image_url": "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800",
    "caption": "Foto couple outdoor bernuansa earth tone",
    "created_at": "2026-01-05T10:02:00Z"
  },
  {
    "id": "photo-4-3",
    "vendor_id": "vendor-cahaya-senja",
    "image_url": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
    "caption": "Dokumentasi keluarga di taman",
    "created_at": "2026-01-05T10:03:00Z"
  },
  {
    "id": "photo-5-1",
    "vendor_id": "vendor-potret-kita",
    "image_url": "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800",
    "caption": "Dokumentasi gala dinner perusahaan",
    "created_at": "2026-01-06T10:01:00Z"
  },
  {
    "id": "photo-5-2",
    "vendor_id": "vendor-potret-kita",
    "image_url": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
    "caption": "Momen resepsi ballroom Jakarta Selatan",
    "created_at": "2026-01-06T10:02:00Z"
  },
  {
    "id": "photo-5-3",
    "vendor_id": "vendor-potret-kita",
    "image_url": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800",
    "caption": "Potret panggung seminar nasional",
    "created_at": "2026-01-06T10:03:00Z"
  },
  {
    "id": "photo-6-1",
    "vendor_id": "vendor-frame-motion",
    "image_url": "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800",
    "caption": "Teaser cinematic akad & resepsi 4K",
    "created_at": "2026-01-07T10:01:00Z"
  },
  {
    "id": "photo-6-2",
    "vendor_id": "vendor-frame-motion",
    "image_url": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800",
    "caption": "Pengambilan gambar udara venue outdoor",
    "created_at": "2026-01-07T10:02:00Z"
  },
  {
    "id": "photo-6-3",
    "vendor_id": "vendor-frame-motion",
    "image_url": "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800",
    "caption": "Highlight wisuda energik untuk Instagram",
    "created_at": "2026-01-07T10:03:00Z"
  },
  {
    "id": "photo-7-1",
    "vendor_id": "vendor-sinema-momen",
    "image_url": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800",
    "caption": "Liputan multi-cam prosesi lamaran",
    "created_at": "2026-01-08T10:01:00Z"
  },
  {
    "id": "photo-7-2",
    "vendor_id": "vendor-sinema-momen",
    "image_url": "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800",
    "caption": "Behind the scenes sesi prewedding",
    "created_at": "2026-01-08T10:02:00Z"
  },
  {
    "id": "photo-7-3",
    "vendor_id": "vendor-sinema-momen",
    "image_url": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800",
    "caption": "Pemutaran same day edit di gedung",
    "created_at": "2026-01-08T10:03:00Z"
  },
  {
    "id": "photo-8-1",
    "vendor_id": "vendor-karsa-films",
    "image_url": "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800",
    "caption": "Wedding outdoor tebing Uluwatu saat senja",
    "created_at": "2026-01-09T10:01:00Z"
  },
  {
    "id": "photo-8-2",
    "vendor_id": "vendor-karsa-films",
    "image_url": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800",
    "caption": "Detail ombak dan taman tropis Ubud",
    "created_at": "2026-01-09T10:02:00Z"
  },
  {
    "id": "photo-8-3",
    "vendor_id": "vendor-karsa-films",
    "image_url": "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800",
    "caption": "Momen toast makan malam bersama sahabat",
    "created_at": "2026-01-09T10:03:00Z"
  },
  {
    "id": "photo-9-1",
    "vendor_id": "vendor-reel-craft",
    "image_url": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800",
    "caption": "Recap festival kampus di Semarang",
    "created_at": "2026-01-10T10:01:00Z"
  },
  {
    "id": "photo-9-2",
    "vendor_id": "vendor-reel-craft",
    "image_url": "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800",
    "caption": "Liputan pembicara seminar nasional",
    "created_at": "2026-01-10T10:02:00Z"
  },
  {
    "id": "photo-9-3",
    "vendor_id": "vendor-reel-craft",
    "image_url": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800",
    "caption": "Reels promosi produk lokal",
    "created_at": "2026-01-10T10:03:00Z"
  },
  {
    "id": "photo-10-1",
    "vendor_id": "vendor-bunga-pelangi-decor",
    "image_url": "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800",
    "caption": "Dekorasi pelaminan rustic elegan di Kota Batu",
    "created_at": "2026-01-11T10:01:00Z"
  },
  {
    "id": "photo-10-2",
    "vendor_id": "vendor-bunga-pelangi-decor",
    "image_url": "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800",
    "caption": "Backdrop lamaran pastel dengan bunga segar",
    "created_at": "2026-01-11T10:02:00Z"
  },
  {
    "id": "photo-10-3",
    "vendor_id": "vendor-bunga-pelangi-decor",
    "image_url": "https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=800",
    "caption": "Area foto tamu bernuansa warm white",
    "created_at": "2026-01-11T10:03:00Z"
  },
  {
    "id": "photo-11-1",
    "vendor_id": "vendor-taman-kasih-decor",
    "image_url": "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800",
    "caption": "Instalasi floral gantung di ballroom Surabaya",
    "created_at": "2026-01-12T10:01:00Z"
  },
  {
    "id": "photo-11-2",
    "vendor_id": "vendor-taman-kasih-decor",
    "image_url": "https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=800",
    "caption": "Meja akad minimalis putih & gold",
    "created_at": "2026-01-12T10:02:00Z"
  },
  {
    "id": "photo-11-3",
    "vendor_id": "vendor-taman-kasih-decor",
    "image_url": "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800",
    "caption": "Lorong jalan masuk tamu bercahaya hangat",
    "created_at": "2026-01-12T10:03:00Z"
  },
  {
    "id": "photo-12-1",
    "vendor_id": "vendor-seni-pesta-bandung",
    "image_url": "https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=800",
    "caption": "String light garden party di halaman villa",
    "created_at": "2026-01-13T10:01:00Z"
  },
  {
    "id": "photo-12-2",
    "vendor_id": "vendor-seni-pesta-bandung",
    "image_url": "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800",
    "caption": "Sudut meja buku tamu bernuansa rustic",
    "created_at": "2026-01-13T10:02:00Z"
  },
  {
    "id": "photo-12-3",
    "vendor_id": "vendor-seni-pesta-bandung",
    "image_url": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
    "caption": "Arch kayu pernikahan outdoor",
    "created_at": "2026-01-13T10:03:00Z"
  },
  {
    "id": "photo-13-1",
    "vendor_id": "vendor-nirmala-event-decor",
    "image_url": "https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800",
    "caption": "Pelaminan gebyok putih bernuansa elegan",
    "created_at": "2026-01-14T10:01:00Z"
  },
  {
    "id": "photo-13-2",
    "vendor_id": "vendor-nirmala-event-decor",
    "image_url": "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
    "caption": "Dekorasi akad adat Jawa modern",
    "created_at": "2026-01-14T10:02:00Z"
  },
  {
    "id": "photo-13-3",
    "vendor_id": "vendor-nirmala-event-decor",
    "image_url": "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800",
    "caption": "Tatanan janur & pintu masuk",
    "created_at": "2026-01-14T10:03:00Z"
  },
  {
    "id": "photo-14-1",
    "vendor_id": "vendor-raka-sanjaya-mc",
    "image_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
    "caption": "Membawakan gala dinner perusahaan di Malang",
    "created_at": "2026-01-15T10:01:00Z"
  },
  {
    "id": "photo-14-2",
    "vendor_id": "vendor-raka-sanjaya-mc",
    "image_url": "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800",
    "caption": "Suasana hangat prosesi lamaran",
    "created_at": "2026-01-15T10:02:00Z"
  },
  {
    "id": "photo-14-3",
    "vendor_id": "vendor-raka-sanjaya-mc",
    "image_url": "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800",
    "caption": "MC seminar auditorium kampus",
    "created_at": "2026-01-15T10:03:00Z"
  },
  {
    "id": "photo-15-1",
    "vendor_id": "vendor-clara-nadhira-mc",
    "image_url": "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800",
    "caption": "Host peluncuran produk di hotel Jakarta",
    "created_at": "2026-01-16T10:01:00Z"
  },
  {
    "id": "photo-15-2",
    "vendor_id": "vendor-clara-nadhira-mc",
    "image_url": "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800",
    "caption": "Resepsi bilingual dengan 500 tamu",
    "created_at": "2026-01-16T10:02:00Z"
  },
  {
    "id": "photo-15-3",
    "vendor_id": "vendor-clara-nadhira-mc",
    "image_url": "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800",
    "caption": "Sesi talkshow & QnA",
    "created_at": "2026-01-16T10:03:00Z"
  },
  {
    "id": "photo-16-1",
    "vendor_id": "vendor-bima-pratama-host",
    "image_url": "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800",
    "caption": "Memandu festival kreatif di Jogja",
    "created_at": "2026-01-17T10:01:00Z"
  },
  {
    "id": "photo-16-2",
    "vendor_id": "vendor-bima-pratama-host",
    "image_url": "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800",
    "caption": "Prosesi lamaran penuh kehangatan",
    "created_at": "2026-01-17T10:02:00Z"
  },
  {
    "id": "photo-16-3",
    "vendor_id": "vendor-bima-pratama-host",
    "image_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
    "caption": "Sesi games gathering tim",
    "created_at": "2026-01-17T10:03:00Z"
  },
  {
    "id": "photo-17-1",
    "vendor_id": "vendor-dapur-nusantara",
    "image_url": "https://images.unsplash.com/photo-1544025162-d76694265947?w=800",
    "caption": "Tatanan buffet prasmanan elegan",
    "created_at": "2026-01-18T10:01:00Z"
  },
  {
    "id": "photo-17-2",
    "vendor_id": "vendor-dapur-nusantara",
    "image_url": "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800",
    "caption": "Sajian nasi box untuk seminar",
    "created_at": "2026-01-18T10:02:00Z"
  },
  {
    "id": "photo-17-3",
    "vendor_id": "vendor-dapur-nusantara",
    "image_url": "https://images.unsplash.com/photo-1555244162-803834f70033?w=800",
    "caption": "Aneka hidangan Nusantara hangat",
    "created_at": "2026-01-18T10:03:00Z"
  },
  {
    "id": "photo-18-1",
    "vendor_id": "vendor-rasa-bunda-malang",
    "image_url": "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800",
    "caption": "Meja buffet lamaran rumahan di Malang",
    "created_at": "2026-01-19T10:01:00Z"
  },
  {
    "id": "photo-18-2",
    "vendor_id": "vendor-rasa-bunda-malang",
    "image_url": "https://images.unsplash.com/photo-1555244162-803834f70033?w=800",
    "caption": "Aneka snack box jajanan tradisional",
    "created_at": "2026-01-19T10:02:00Z"
  },
  {
    "id": "photo-18-3",
    "vendor_id": "vendor-rasa-bunda-malang",
    "image_url": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
    "caption": "Paket syukuran tumpeng mini",
    "created_at": "2026-01-19T10:03:00Z"
  },
  {
    "id": "photo-19-1",
    "vendor_id": "vendor-sajian-parahyangan",
    "image_url": "https://images.unsplash.com/photo-1555244162-803834f70033?w=800",
    "caption": "Stall live cooking di resepsi kebun",
    "created_at": "2026-01-20T10:01:00Z"
  },
  {
    "id": "photo-19-2",
    "vendor_id": "vendor-sajian-parahyangan",
    "image_url": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
    "caption": "Plating hidangan pembuka modern",
    "created_at": "2026-01-20T10:02:00Z"
  },
  {
    "id": "photo-19-3",
    "vendor_id": "vendor-sajian-parahyangan",
    "image_url": "https://images.unsplash.com/photo-1544025162-d76694265947?w=800",
    "caption": "Buffet masakan Sunda autentik",
    "created_at": "2026-01-20T10:03:00Z"
  },
  {
    "id": "photo-20-1",
    "vendor_id": "vendor-aura-makeup-salsa",
    "image_url": "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800",
    "caption": "Look soft glam wisuda natural",
    "created_at": "2026-01-21T10:01:00Z"
  },
  {
    "id": "photo-20-2",
    "vendor_id": "vendor-aura-makeup-salsa",
    "image_url": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800",
    "caption": "Rias pengantin akad bernuansa ivory",
    "created_at": "2026-01-21T10:02:00Z"
  },
  {
    "id": "photo-20-3",
    "vendor_id": "vendor-aura-makeup-salsa",
    "image_url": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800",
    "caption": "Makeup lamaran flawless tahan seharian",
    "created_at": "2026-01-21T10:03:00Z"
  },
  {
    "id": "photo-21-1",
    "vendor_id": "vendor-cantika-bridal",
    "image_url": "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800",
    "caption": "Rias pengantin Sunda siger elegan",
    "created_at": "2026-01-22T10:01:00Z"
  },
  {
    "id": "photo-21-2",
    "vendor_id": "vendor-cantika-bridal",
    "image_url": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800",
    "caption": "Detail rias mata soft smoky",
    "created_at": "2026-01-22T10:02:00Z"
  },
  {
    "id": "photo-21-3",
    "vendor_id": "vendor-cantika-bridal",
    "image_url": "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800",
    "caption": "Sewa kebaya akad modern",
    "created_at": "2026-01-22T10:03:00Z"
  },
  {
    "id": "photo-22-1",
    "vendor_id": "vendor-rindu-beauty-jogja",
    "image_url": "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800",
    "caption": "Paes ageng Jogja klasik & rapi",
    "created_at": "2026-01-23T10:01:00Z"
  },
  {
    "id": "photo-22-2",
    "vendor_id": "vendor-rindu-beauty-jogja",
    "image_url": "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800",
    "caption": "Makeup wisuda natural glowing",
    "created_at": "2026-01-23T10:02:00Z"
  },
  {
    "id": "photo-22-3",
    "vendor_id": "vendor-rindu-beauty-jogja",
    "image_url": "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800",
    "caption": "Look bridesmaid seragam pastel",
    "created_at": "2026-01-23T10:03:00Z"
  },
  {
    "id": "photo-23-1",
    "vendor_id": "vendor-mahkota-rent-car",
    "image_url": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800",
    "caption": "Armada wedding car putih dihias pita elegan",
    "created_at": "2026-01-24T10:01:00Z"
  },
  {
    "id": "photo-23-2",
    "vendor_id": "vendor-mahkota-rent-car",
    "image_url": "https://images.unsplash.com/photo-1503376780353-7e6692767470?w=800",
    "caption": "Interior lega & nyaman untuk gaun pengantin",
    "created_at": "2026-01-24T10:02:00Z"
  },
  {
    "id": "photo-23-3",
    "vendor_id": "vendor-mahkota-rent-car",
    "image_url": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800",
    "caption": "Armada VIP penjemputan tamu",
    "created_at": "2026-01-24T10:03:00Z"
  },
  {
    "id": "photo-24-1",
    "vendor_id": "vendor-kencana-fleet",
    "image_url": "https://images.unsplash.com/photo-1503376780353-7e6692767470?w=800",
    "caption": "Hiace bersih siap antar rombongan lamaran",
    "created_at": "2026-01-25T10:01:00Z"
  },
  {
    "id": "photo-24-2",
    "vendor_id": "vendor-kencana-fleet",
    "image_url": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800",
    "caption": "Interior kabin luas ber-AC dingin",
    "created_at": "2026-01-25T10:02:00Z"
  },
  {
    "id": "photo-24-3",
    "vendor_id": "vendor-kencana-fleet",
    "image_url": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800",
    "caption": "Konvoi armada tamu pernikahan",
    "created_at": "2026-01-25T10:03:00Z"
  },
  {
    "id": "photo-25-1",
    "vendor_id": "vendor-pesona-classic-car",
    "image_url": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800",
    "caption": "Mobil klasik vintage di lokasi prewedding",
    "created_at": "2026-01-01T10:01:00Z"
  },
  {
    "id": "photo-25-2",
    "vendor_id": "vendor-pesona-classic-car",
    "image_url": "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800",
    "caption": "Dekorasi bunga segar di kap mobil",
    "created_at": "2026-01-01T10:02:00Z"
  },
  {
    "id": "photo-25-3",
    "vendor_id": "vendor-pesona-classic-car",
    "image_url": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800",
    "caption": "Konvoi santai keliling Kota Bandung",
    "created_at": "2026-01-01T10:03:00Z"
  }
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-lumina',
    customer_id: 'user-cust-1',
    vendor_id: 'vendor-lumina-photo',
    last_message_at: '2026-02-18T09:18:00Z',
    created_at: '2026-02-18T09:10:00Z',
    last_message: 'Boleh kak, jam 10 pagi ya.',
    unread_count: 0,
  },
];

export const INITIAL_MESSAGES: Message[] = [
  {
    id: 'msg-1',
    conversation_id: 'conv-lumina',
    sender_id: 'user-cust-1',
    content: 'Halo kak, paket wisuda masih tersedia tanggal 20?',
    is_read: true,
    created_at: '2026-02-18T09:12:00Z',
  },
  {
    id: 'msg-2',
    conversation_id: 'conv-lumina',
    sender_id: 'user-vendor-1',
    content: 'Halo kak Rani, masih tersedia. Mau kami buatkan jadwal?',
    is_read: true,
    created_at: '2026-02-18T09:15:00Z',
  },
  {
    id: 'msg-3',
    conversation_id: 'conv-lumina',
    sender_id: 'user-cust-1',
    content: 'Boleh kak, jam 10 pagi ya.',
    is_read: true,
    created_at: '2026-02-18T09:18:00Z',
  },
];

export const INITIAL_FAVORITES: Favorite[] = [
  {
    id: 'fav-1',
    customer_id: 'user-cust-1',
    vendor_id: 'vendor-lumina-photo',
    created_at: '2026-02-10T12:00:00Z',
  },
];

export const INITIAL_REVIEWS: Review[] = [
  {
    "id": "rev-1",
    "vendor_id": "vendor-lumina-photo",
    "customer_id": "user-cust-1",
    "rating": 5,
    "comment": "Hasil foto wisuda sangat rapi, warna lembut, dan fotografernya komunikatif!",
    "is_hidden": false,
    "created_at": "2026-02-02T14:00:00Z"
  },
  {
    "id": "rev-2",
    "vendor_id": "vendor-lumina-photo",
    "customer_id": "user-cust-2",
    "rating": 5,
    "comment": "Tim tepat waktu dan pandai mengarahkan pose. Recommended banget.",
    "is_hidden": false,
    "created_at": "2026-02-03T14:00:00Z"
  },
  {
    "id": "rev-3",
    "vendor_id": "vendor-lumina-photo",
    "customer_id": "user-cust-3",
    "rating": 4,
    "comment": "File dikirim cepat sesuai janji, kualitas cetaknya bagus.",
    "is_hidden": false,
    "created_at": "2026-02-04T14:00:00Z"
  },
  {
    "id": "rev-4",
    "vendor_id": "vendor-lensa-cerita",
    "customer_id": "user-cust-3",
    "rating": 5,
    "comment": "Setiap momen candid keluarga tertangkap sempurna!",
    "is_hidden": false,
    "created_at": "2026-02-05T14:00:00Z"
  },
  {
    "id": "rev-5",
    "vendor_id": "vendor-lensa-cerita",
    "customer_id": "user-cust-4",
    "rating": 5,
    "comment": "Editing bersih dan tidak berlebihan, suka banget tone-nya.",
    "is_hidden": false,
    "created_at": "2026-02-06T14:00:00Z"
  },
  {
    "id": "rev-6",
    "vendor_id": "vendor-aksara-visual",
    "customer_id": "user-cust-1",
    "rating": 5,
    "comment": "Konsep heritage-nya benar-benar estetik dan unik.",
    "is_hidden": false,
    "created_at": "2026-02-07T14:00:00Z"
  },
  {
    "id": "rev-7",
    "vendor_id": "vendor-aksara-visual",
    "customer_id": "user-cust-5",
    "rating": 4,
    "comment": "Sangat sabar mengarahkan gaya selama pemotretan.",
    "is_hidden": false,
    "created_at": "2026-02-08T14:00:00Z"
  },
  {
    "id": "rev-8",
    "vendor_id": "vendor-cahaya-senja",
    "customer_id": "user-cust-2",
    "rating": 5,
    "comment": "Spot yang direkomendasikan keren semua dan sepi pengunjung.",
    "is_hidden": false,
    "created_at": "2026-02-09T14:00:00Z"
  },
  {
    "id": "rev-9",
    "vendor_id": "vendor-cahaya-senja",
    "customer_id": "user-cust-4",
    "rating": 4,
    "comment": "Harga bersahabat untuk kualitas sebagus ini.",
    "is_hidden": false,
    "created_at": "2026-02-10T14:00:00Z"
  },
  {
    "id": "rev-10",
    "vendor_id": "vendor-potret-kita",
    "customer_id": "user-cust-3",
    "rating": 5,
    "comment": "Preview hari yang sama sangat membantu tim media kami.",
    "is_hidden": false,
    "created_at": "2026-02-11T14:00:00Z"
  },
  {
    "id": "rev-11",
    "vendor_id": "vendor-potret-kita",
    "customer_id": "user-cust-5",
    "rating": 5,
    "comment": "Profesional dan rapi dari briefing sampai serah terima.",
    "is_hidden": false,
    "created_at": "2026-02-12T14:00:00Z"
  },
  {
    "id": "rev-12",
    "vendor_id": "vendor-frame-motion",
    "customer_id": "user-cust-1",
    "rating": 5,
    "comment": "Editing musik dan transisinya bikin merinding!",
    "is_hidden": false,
    "created_at": "2026-02-13T14:00:00Z"
  },
  {
    "id": "rev-13",
    "vendor_id": "vendor-frame-motion",
    "customer_id": "user-cust-2",
    "rating": 5,
    "comment": "Hasil 4K sangat tajam, audio sambutan keluarga jernih.",
    "is_hidden": false,
    "created_at": "2026-02-14T14:00:00Z"
  },
  {
    "id": "rev-14",
    "vendor_id": "vendor-sinema-momen",
    "customer_id": "user-cust-3",
    "rating": 5,
    "comment": "Same day edit-nya diputar pas resepsi dan semua tamu terpukau.",
    "is_hidden": false,
    "created_at": "2026-02-15T14:00:00Z"
  },
  {
    "id": "rev-15",
    "vendor_id": "vendor-sinema-momen",
    "customer_id": "user-cust-4",
    "rating": 4,
    "comment": "Tim cepat beradaptasi dengan perubahan rundown.",
    "is_hidden": false,
    "created_at": "2026-02-16T14:00:00Z"
  },
  {
    "id": "rev-16",
    "vendor_id": "vendor-karsa-films",
    "customer_id": "user-cust-1",
    "rating": 5,
    "comment": "Bilingual crew sangat membantu tamu keluarga dari luar negeri.",
    "is_hidden": false,
    "created_at": "2026-02-17T14:00:00Z"
  },
  {
    "id": "rev-17",
    "vendor_id": "vendor-karsa-films",
    "customer_id": "user-cust-5",
    "rating": 5,
    "comment": "Kualitas seperti film layar lebar, worth every penny.",
    "is_hidden": false,
    "created_at": "2026-02-18T14:00:00Z"
  },
  {
    "id": "rev-18",
    "vendor_id": "vendor-reel-craft",
    "customer_id": "user-cust-2",
    "rating": 4,
    "comment": "Cepat jadi, cocok banget buat kebutuhan publikasi sosmed.",
    "is_hidden": false,
    "created_at": "2026-02-19T14:00:00Z"
  },
  {
    "id": "rev-19",
    "vendor_id": "vendor-bunga-pelangi-decor",
    "customer_id": "user-cust-1",
    "rating": 5,
    "comment": "Dekorasi pelaminannya cantik sekali dan sesuai referensi tema.",
    "is_hidden": false,
    "created_at": "2026-02-20T14:00:00Z"
  },
  {
    "id": "rev-20",
    "vendor_id": "vendor-bunga-pelangi-decor",
    "customer_id": "user-cust-3",
    "rating": 5,
    "comment": "Tim bongkar pasang rapi dan sangat tepat waktu.",
    "is_hidden": false,
    "created_at": "2026-02-21T14:00:00Z"
  },
  {
    "id": "rev-21",
    "vendor_id": "vendor-taman-kasih-decor",
    "customer_id": "user-cust-4",
    "rating": 5,
    "comment": "Mockup 3D-nya benar-benar mirip dengan hasil akhir di gedung!",
    "is_hidden": false,
    "created_at": "2026-02-22T14:00:00Z"
  },
  {
    "id": "rev-22",
    "vendor_id": "vendor-taman-kasih-decor",
    "customer_id": "user-cust-5",
    "rating": 5,
    "comment": "Sangat detail sampai ke tatanan bunga meja tamu.",
    "is_hidden": false,
    "created_at": "2026-02-23T14:00:00Z"
  },
  {
    "id": "rev-23",
    "vendor_id": "vendor-seni-pesta-bandung",
    "customer_id": "user-cust-2",
    "rating": 4,
    "comment": "Nuansa malam harinya hangat banget dengan string light.",
    "is_hidden": false,
    "created_at": "2026-02-24T14:00:00Z"
  },
  {
    "id": "rev-24",
    "vendor_id": "vendor-nirmala-event-decor",
    "customer_id": "user-cust-1",
    "rating": 5,
    "comment": "Perpaduan adat Jawa dan modernnya pas sekali, orang tua suka!",
    "is_hidden": false,
    "created_at": "2026-02-25T14:00:00Z"
  },
  {
    "id": "rev-25",
    "vendor_id": "vendor-raka-sanjaya-mc",
    "customer_id": "user-cust-1",
    "rating": 5,
    "comment": "Pembawaan sangat cair, sopan, dan tepat waktu!",
    "is_hidden": false,
    "created_at": "2026-02-01T14:00:00Z"
  },
  {
    "id": "rev-26",
    "vendor_id": "vendor-raka-sanjaya-mc",
    "customer_id": "user-cust-4",
    "rating": 5,
    "comment": "Tamu semua antusias dari awal sampai penutupan.",
    "is_hidden": false,
    "created_at": "2026-02-02T14:00:00Z"
  },
  {
    "id": "rev-27",
    "vendor_id": "vendor-clara-nadhira-mc",
    "customer_id": "user-cust-3",
    "rating": 5,
    "comment": "Artikulasi bahasa Inggrisnya natural banget, acara berjalan mulus.",
    "is_hidden": false,
    "created_at": "2026-02-03T14:00:00Z"
  },
  {
    "id": "rev-28",
    "vendor_id": "vendor-clara-nadhira-mc",
    "customer_id": "user-cust-5",
    "rating": 5,
    "comment": "Selalu sigap handle perubahan jadwal dadakan.",
    "is_hidden": false,
    "created_at": "2026-02-04T14:00:00Z"
  },
  {
    "id": "rev-29",
    "vendor_id": "vendor-bima-pratama-host",
    "customer_id": "user-cust-2",
    "rating": 4,
    "comment": "Ramah dan berhasil mencairkan suasana acara keluarga kami.",
    "is_hidden": false,
    "created_at": "2026-02-05T14:00:00Z"
  },
  {
    "id": "rev-30",
    "vendor_id": "vendor-dapur-nusantara",
    "customer_id": "user-cust-1",
    "rating": 5,
    "comment": "Makanannya enak sekali, semua tamu memuji rendang dan sop kimlo-nya.",
    "is_hidden": false,
    "created_at": "2026-02-06T14:00:00Z"
  },
  {
    "id": "rev-31",
    "vendor_id": "vendor-dapur-nusantara",
    "customer_id": "user-cust-3",
    "rating": 4,
    "comment": "Porsi pas untuk 300 tamu dan pramusaji sangat cekatan.",
    "is_hidden": false,
    "created_at": "2026-02-07T14:00:00Z"
  },
  {
    "id": "rev-32",
    "vendor_id": "vendor-rasa-bunda-malang",
    "customer_id": "user-cust-4",
    "rating": 5,
    "comment": "Masakannya terasa seperti masakan rumah, segar dan tidak terlalu asin.",
    "is_hidden": false,
    "created_at": "2026-02-08T14:00:00Z"
  },
  {
    "id": "rev-33",
    "vendor_id": "vendor-rasa-bunda-malang",
    "customer_id": "user-cust-2",
    "rating": 5,
    "comment": "Pengantaran tepat waktu subuh-subuh untuk acara kantor.",
    "is_hidden": false,
    "created_at": "2026-02-09T14:00:00Z"
  },
  {
    "id": "rev-34",
    "vendor_id": "vendor-sajian-parahyangan",
    "customer_id": "user-cust-5",
    "rating": 5,
    "comment": "Gubukan satenya langsung ludes dalam sejam, bumbunya mantap!",
    "is_hidden": false,
    "created_at": "2026-02-10T14:00:00Z"
  },
  {
    "id": "rev-35",
    "vendor_id": "vendor-aura-makeup-salsa",
    "customer_id": "user-cust-1",
    "rating": 5,
    "comment": "Hasil makeup flawless dan tidak cakey sama sekali seharian!",
    "is_hidden": false,
    "created_at": "2026-02-11T14:00:00Z"
  },
  {
    "id": "rev-36",
    "vendor_id": "vendor-aura-makeup-salsa",
    "customer_id": "user-cust-3",
    "rating": 5,
    "comment": "Orangnya ramah banget, bikin tenang pas pagi sebelum akad.",
    "is_hidden": false,
    "created_at": "2026-02-12T14:00:00Z"
  },
  {
    "id": "rev-37",
    "vendor_id": "vendor-cantika-bridal",
    "customer_id": "user-cust-4",
    "rating": 5,
    "comment": "Paket kebayanya bagus-bagus banget, tidak perlu cari vendor lain.",
    "is_hidden": false,
    "created_at": "2026-02-13T14:00:00Z"
  },
  {
    "id": "rev-38",
    "vendor_id": "vendor-cantika-bridal",
    "customer_id": "user-cust-5",
    "rating": 5,
    "comment": "Riasannya bikin pangling tapi tetap kelihatan diri sendiri.",
    "is_hidden": false,
    "created_at": "2026-02-14T14:00:00Z"
  },
  {
    "id": "rev-39",
    "vendor_id": "vendor-rindu-beauty-jogja",
    "customer_id": "user-cust-2",
    "rating": 5,
    "comment": "Paes-nya rapi dan simetris, sangat memuaskan.",
    "is_hidden": false,
    "created_at": "2026-02-15T14:00:00Z"
  },
  {
    "id": "rev-40",
    "vendor_id": "vendor-mahkota-rent-car",
    "customer_id": "user-cust-1",
    "rating": 5,
    "comment": "Mobil bersih, wangi, sopirnya ramah dan tepat waktu.",
    "is_hidden": false,
    "created_at": "2026-02-16T14:00:00Z"
  },
  {
    "id": "rev-41",
    "vendor_id": "vendor-mahkota-rent-car",
    "customer_id": "user-cust-3",
    "rating": 4,
    "comment": "Sangat membantu antar jemput keluarga dari stasiun.",
    "is_hidden": false,
    "created_at": "2026-02-17T14:00:00Z"
  },
  {
    "id": "rev-42",
    "vendor_id": "vendor-kencana-fleet",
    "customer_id": "user-cust-4",
    "rating": 5,
    "comment": "AC sangat dingin dan sopir membawa kendaraan dengan halus.",
    "is_hidden": false,
    "created_at": "2026-02-18T14:00:00Z"
  },
  {
    "id": "rev-43",
    "vendor_id": "vendor-pesona-classic-car",
    "customer_id": "user-cust-5",
    "rating": 5,
    "comment": "Foto prewedding kami jadi makin estetik pakai mobil klasik ini!",
    "is_hidden": false,
    "created_at": "2026-02-19T14:00:00Z"
  }
];

/** Kata sandi akun demo (hanya untuk mock backend / mode demo). */
export const DEMO_PASSWORD = '123456';
