import { NOTIF_CONFIG } from "@/config/notificationConfig";
import { Conversation, Profile, Vendor } from "@/types/database";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";

/**
 * Notifikasi LOKAL TERJADWAL (dijadwalkan dan dipicu oleh perangkat, tanpa server):
 *  1) Ringkasan Harian   : tiap sore, berisi jumlah pesan belum dibaca.
 *  2) Pengingat Profil   : mengingatkan melengkapi foto profil, deskripsi, portofolio, layanan.
 *
 * Isi notifikasi lokal ditentukan SAAT dijadwalkan, jadi dijadwalkan ulang setiap data berubah
 * (lihat useEngagementNotifications).
 */

const DIGEST_ID = "daily-digest";
const PROFILE_ID = "profile-reminder";
const DIGEST_PREF_KEY = "pref:daily-digest";
const CHANNEL = "default";
const T = Notifications.SchedulableTriggerInputTypes;

async function hasPermission(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  return status === "granted";
}

/** Waktu jam:menit berikutnya; dayOffset = 1 memaksa mulai besok. */
function atTime(hour: number, minute: number, dayOffset = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  if (dayOffset === 0 && d.getTime() <= Date.now() + 30_000) {
    d.setDate(d.getDate() + 1);
  }
  return d;
}

function trigger(date: Date, demoSeconds: number): Notifications.NotificationTriggerInput {
  if (NOTIF_CONFIG.DEMO_FAST_MODE) {
    return { type: T.TIME_INTERVAL, seconds: demoSeconds, channelId: CHANNEL };
  }
  return { type: T.DATE, date, channelId: CHANNEL };
}

async function cancelById(id: string) {
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // belum pernah dijadwalkan
  }
}

// ---------------------------------------------------------------------------
// 1) Ringkasan Harian
// ---------------------------------------------------------------------------

export async function getDailyDigestEnabled(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(DIGEST_PREF_KEY)) !== "off";
  } catch {
    return true;
  }
}

export async function setDailyDigestPref(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(DIGEST_PREF_KEY, enabled ? "on" : "off");
  } catch {
    // preferensi gagal disimpan: abaikan
  }
}

export function buildDigestContent(
  role: "customer" | "vendor",
  conversations: Conversation[],
): { title: string; body: string; screen: string } {
  const unread = conversations.filter((c) => (c.unread_count ?? 0) > 0);
  const total = unread.reduce((n, c) => n + (c.unread_count ?? 0), 0);

  if (total === 0) {
    return {
      title: "Ringkasan hari ini",
      body:
        role === "vendor"
          ? "Tidak ada pesan baru dari calon pelanggan hari ini."
          : "Tidak ada pesan baru. Yuk cek vendor favoritmu untuk inspirasi acara.",
      screen: "/(tabs)",
    };
  }

  const names = unread
    .slice(0, 2)
    .map((c) => (role === "vendor" ? c.customer?.full_name : c.vendor?.name))
    .filter(Boolean)
    .join(", ");
  const sisa = unread.length - 2;
  const daftar = names ? ` (${names}${sisa > 0 ? ` dan ${sisa} lainnya` : ""})` : "";

  return {
    title: "Ringkasan hari ini",
    body: `${total} pesan belum dibaca dari ${unread.length} percakapan${daftar}.`,
    screen: "/(tabs)/chats",
  };
}

/** Jadwalkan ulang ringkasan harian dengan data terbaru. input = null berarti batalkan. */
export async function syncDailyDigest(
  input: { role: "customer" | "vendor"; conversations: Conversation[] } | null,
): Promise<void> {
  await cancelById(DIGEST_ID);
  if (!input) return;
  if (!(await getDailyDigestEnabled())) return;
  if (!(await hasPermission())) return;

  const { title, body, screen } = buildDigestContent(input.role, input.conversations);
  await Notifications.scheduleNotificationAsync({
    identifier: DIGEST_ID,
    content: { title, body, sound: "default", data: { screen, type: "digest" } },
    trigger: trigger(
      atTime(NOTIF_CONFIG.DIGEST_HOUR, NOTIF_CONFIG.DIGEST_MINUTE),
      NOTIF_CONFIG.DEMO_DIGEST_DELAY_SECONDS,
    ),
  });
}

// ---------------------------------------------------------------------------
// 2) Pengingat Melengkapi Profil
// ---------------------------------------------------------------------------

const MIN_DESCRIPTION_LENGTH = 30;

export function computeProfileGaps(params: {
  user: Profile;
  vendor: Vendor | null;
  photoCount: number;
  itemCount: number;
}): { missing: string[]; screen: string } {
  const { user, vendor, photoCount, itemCount } = params;
  const missing: string[] = [];
  let screen = "/(tabs)/profile";

  if (vendor) {
    if ((vendor.description ?? "").trim().length < MIN_DESCRIPTION_LENGTH) {
      missing.push("deskripsi usaha");
      screen = "/(vendor)/edit-profile";
    }
    if (photoCount === 0) {
      missing.push("portofolio");
      if (screen === "/(tabs)/profile") screen = "/(vendor)/portfolio";
    }
    if (itemCount === 0) {
      missing.push("layanan/paket");
      if (screen === "/(tabs)/profile") screen = "/(vendor)/packages";
    }
  }
  if (!user.avatar_url) missing.unshift("foto profil");

  return { missing, screen: missing.length ? screen : "/(tabs)" };
}

/** gaps = null atau daftar kosong berarti profil sudah lengkap: pengingat dibatalkan. */
export async function syncProfileReminder(
  gaps: { missing: string[]; screen: string } | null,
  role: "customer" | "vendor",
): Promise<void> {
  if (!gaps || gaps.missing.length === 0) {
    await cancelById(PROFILE_ID);
    return;
  }
  if (!(await hasPermission())) return;

  const body =
    role === "vendor"
      ? `Profil usahamu belum lengkap: ${gaps.missing.join(", ")}. Profil lengkap lebih dipercaya pelanggan.`
      : "Tambahkan foto profil agar vendor mudah mengenalimu.";

  // Isi sama dan sudah terjadwal: biarkan, supaya waktunya tidak mundur tiap aplikasi dibuka.
  const existing = (await Notifications.getAllScheduledNotificationsAsync()).find(
    (n) => n.identifier === PROFILE_ID,
  );
  if (existing && existing.content.body === body) return;

  await cancelById(PROFILE_ID);
  await Notifications.scheduleNotificationAsync({
    identifier: PROFILE_ID,
    content: {
      title: "Lengkapi profilmu",
      body,
      sound: "default",
      data: { screen: gaps.screen, type: "profile-reminder" },
    },
    trigger: trigger(
      atTime(NOTIF_CONFIG.PROFILE_REMINDER_HOUR, NOTIF_CONFIG.PROFILE_REMINDER_MINUTE, 1),
      NOTIF_CONFIG.DEMO_PROFILE_DELAY_SECONDS,
    ),
  });
}

/** Dipanggil saat logout / pengguna berganti, agar notifikasi akun lama tidak muncul di akun lain. */
export async function cancelEngagementNotifications(): Promise<void> {
  await cancelById(DIGEST_ID);
  await cancelById(PROFILE_ID);
}
