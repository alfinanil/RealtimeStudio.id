/**
 * Konfigurasi aplikasi Realtime.Studio.
 *
 * Role pengguna TIDAK dipilih lewat antarmuka. Role berasal dari akun yang
 * login (tabel `profiles`), lalu seluruh navigasi/akses mengikuti
 * `src/config/roles.ts`.
 *
 * Untuk keperluan demo/pengembangan saja, role awal dapat dipaksa lewat kode:
 *   - ubah `DEMO_ROLE_OVERRIDE` di bawah, atau
 *   - isi variabel lingkungan EXPO_PUBLIC_DEMO_ROLE=customer|vendor|admin
 *
 * Override HANYA berlaku pada mode demo (mock backend, tanpa Supabase) dan
 * diabaikan sepenuhnya jika Supabase dikonfigurasi (mode produksi).
 */
import { isSupabaseConfigured } from "@/services/supabase";

export type DemoRole = "customer" | "vendor" | "admin";

/** Ubah ke 'customer' | 'vendor' | 'admin' untuk langsung masuk sebagai role tsb saat demo. null = login normal. */
export const DEMO_ROLE_OVERRIDE: DemoRole | null = null;

function readEnvDemoRole(): DemoRole | null {
  const raw = (process.env.EXPO_PUBLIC_DEMO_ROLE || "").trim().toLowerCase();
  return raw === "customer" || raw === "vendor" || raw === "admin" ? raw : null;
}

/** true = onboarding tampil di setiap pembukaan aplikasi (untuk demo/testing). Ubah ke false saat final. */
export const FORCE_ONBOARDING = false;

export const APP_CONFIG = {
  forceOnboarding: FORCE_ONBOARDING,
  /** true bila memakai mock backend lokal (tanpa kredensial Supabase). */
  isDemoMode: !isSupabaseConfigured,
  /** Role demo aktif (hanya efektif pada mode demo). */
  demoRole: isSupabaseConfigured
    ? null
    : (DEMO_ROLE_OVERRIDE ?? readEnvDemoRole()),
  /** Masa berlaku sesi lokal (hari). Lihat SKPL Lampiran A-14 (belum diputuskan). */
  sessionTtlDays: 30,
} as const;
