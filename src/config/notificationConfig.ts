/**
 * Pengaturan notifikasi lokal terjadwal.
 * DEMO_FAST_MODE = true  -> jadwal dipercepat (detik) agar mudah didemokan.
 * Kembalikan ke false sebelum rilis.
 */
export const NOTIF_CONFIG = {
  DIGEST_HOUR: 17,
  DIGEST_MINUTE: 0,
  PROFILE_REMINDER_HOUR: 10,
  PROFILE_REMINDER_MINUTE: 0,

  DEMO_FAST_MODE: false,
  DEMO_DIGEST_DELAY_SECONDS: 60,
  DEMO_PROFILE_DELAY_SECONDS: 30,
};
