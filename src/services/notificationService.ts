import type { Vendor } from "@/types/database";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { ApiService } from "./api";

let activeConversationId: string | null = null;
export function setActiveConversation(id: string | null) {
  activeConversationId = id;
}

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const data = notification.request.content.data as
      | { conversationId?: string }
      | undefined;
    const sedangDiChatItu =
      !!data?.conversationId && data.conversationId === activeConversationId;
    return {
      shouldShowBanner: !sedangDiChatItu,
      shouldShowList: !sedangDiChatItu,
      shouldPlaySound: !sedangDiChatItu,
      shouldSetBadge: false,
    };
  },
});

// ---------------------------------------------------------------------------
// 2. Perangkat fisik + Saluran Android
// ---------------------------------------------------------------------------

async function setupAndroidChannel(): Promise<void> {
  if (Platform.OS !== "android") return;

  try {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Pesan & Verifikasi",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#C8A27A",
    });
  } catch (error) {
    console.warn("[push] Gagal membuat notification channel:", error);
  }
}

// ---------------------------------------------------------------------------
// 3. Izin + ExponentPushToken
// ---------------------------------------------------------------------------

export async function registerForPushNotificationsAsync(): Promise<
  string | null
> {
  await setupAndroidChannel(); // channel dibuat dulu, sebelum izin diminta

  // Izin diminta lebih dulu (juga dibutuhkan notifikasi lokal di emulator).
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    console.log("[push] Izin notifikasi ditolak.");
    return null;
  }

  // Token push hanya ada di perangkat fisik.
  if (!Device.isDevice) {
    console.log("[push] Emulator tidak punya token push; lewati.");
    return null;
  }

  try {
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;
    if (!projectId) {
      console.warn(
        "[push] projectId belum ada. Jalankan `eas init` (lihat panduan).",
      );
      return null;
    }
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return data;
  } catch (e) {
    console.warn("[push] Gagal mengambil token:", e);
    return null;
  }
}

/** Ambil token lalu simpan ke profiles.expo_push_token agar server tahu "alamat" perangkat ini. */
export async function registerAndSaveToken(
  userId: string,
  currentToken?: string | null,
): Promise<void> {
  const token = await registerForPushNotificationsAsync();
  if (!token || token === currentToken) return;
  try {
    await ApiService.updateProfile(userId, { expo_push_token: token });
  } catch (e) {
    console.warn("[push] Gagal menyimpan token:", e);
  }
}

/** Dipanggil SEBELUM logout: supaya akun lama tidak lagi menerima notifikasi di perangkat ini. */
export async function clearSavedToken(userId: string): Promise<void> {
  try {
    await ApiService.updateProfile(userId, { expo_push_token: null });
  } catch {
    // abaikan: logout tidak boleh gagal hanya karena ini
  }
}

// ---------------------------------------------------------------------------
// 4. Perutean saat notifikasi diketuk (payload.screen)
// ---------------------------------------------------------------------------

/**
 * Ubah payload notifikasi menjadi rute tujuan.
 * Hanya rute internal yang diizinkan; bila tujuan kosong/tidak dikenal, kembali ke beranda.
 */
export function resolveScreen(
  data: Record<string, unknown> | undefined,
): string {
  const screen = typeof data?.screen === "string" ? data.screen : "";
  const diizinkan =
    screen.startsWith("/chat/") ||
    screen.startsWith("/(tabs)") ||
    screen.startsWith("/vendor/") ||
    screen === "/(vendor)/edit-profile" ||
    screen === "/(vendor)/portfolio" ||
    screen === "/(vendor)/packages" ||
    screen === "/(admin)/verify-vendors";
  return diizinkan ? screen : "/(tabs)";
}

// ---------------------------------------------------------------------------
// 5. Notifikasi lokal (mode demo / mock backend)
// ---------------------------------------------------------------------------

export async function showLocalNotification(params: {
  title: string;
  body: string;
  data?: Record<string, unknown>;
  seconds?: number;
}): Promise<string | null> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") return null;
  return Notifications.scheduleNotificationAsync({
    content: {
      title: params.title,
      body: params.body,
      data: params.data ?? {},
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: params.seconds ?? 1,
      channelId: "default",
    },
  });
}

// ---------------------------------------------------------------------------
// 6. Pengingat terjadwal + pembatalan
// ---------------------------------------------------------------------------

const DAILY_ID = "daily-reminder";

/** Pengingat harian. ID tetap, jadi dijadwalkan ulang tidak membuat duplikat. */
export async function scheduleDailyReminder(
  hour: number,
  minute: number,
): Promise<string> {
  await Notifications.cancelScheduledNotificationAsync(DAILY_ID);
  return Notifications.scheduleNotificationAsync({
    identifier: DAILY_ID,
    content: {
      title: "Cek jadwal acaramu 📸",
      body: "Ada pesan atau vendor yang perlu kamu tindak lanjuti hari ini?",
      data: { screen: "/(tabs)" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: "default",
    },
  });
}

export function getScheduledReminders() {
  return Notifications.getAllScheduledNotificationsAsync();
}

/** Batalkan SATU notifikasi berdasarkan ID. */
export function cancelReminder(notificationId: string) {
  return Notifications.cancelScheduledNotificationAsync(notificationId);
}

/** Batalkan semua jadwal dan bersihkan baki notifikasi. */
export async function clearAllReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
}

// ---------------------------------------------------------------------------
// 7. Pengingat vendor favorit (notifikasi lokal)
// ---------------------------------------------------------------------------

/** Jeda normal pengingat vendor favorit: 3 hari (dalam detik). */
export const FAVORITE_REMINDER_DELAY_SECONDS = 3 * 24 * 60 * 60;
/** Jeda mode demo untuk pengujian di HP: 15 detik. */
export const FAVORITE_REMINDER_DEMO_SECONDS = 15;
/** Ubah ke `true` saat menguji demo (15 detik), kembalikan ke `false` (3 hari). */
export const FAVORITE_REMINDER_DEMO_MODE = false;

const FAVORITE_REMINDER_PREFIX = "fav-reminder:";

export function getFavoriteReminderId(
  userId: string,
  vendorId: string,
): string {
  return `${FAVORITE_REMINDER_PREFIX}${userId}:${vendorId}`;
}

/**
 * Jadwalkan notifikasi lokal saat customer menambahkan vendor ke favorit.
 * - Dilewati di web, bila izin ditolak, atau bila customer sudah punya percakapan dengan vendor.
 * - Identifier unik per user + vendor supaya tidak dobel.
 * - Error ditangkap agar tidak menggagalkan aksi favorit.
 */
export async function scheduleFavoriteReminder(
  userId: string,
  vendor: Pick<Vendor, "id" | "name">,
): Promise<string | null> {
  if (Platform.OS === "web") return null;

  try {
    const identifier = getFavoriteReminderId(userId, vendor.id);

    // Pastikan jadwal lama (bila ada) dibersihkan terlebih dulu agar tidak dobel.
    await cancelFavoriteReminder(userId, vendor.id);

    // Jangan jadwalkan jika customer sudah punya percakapan dengan vendor ini.
    const conversations = await ApiService.getConversations(userId, "customer");
    if (conversations.some((c) => c.vendor_id === vendor.id)) {
      return null;
    }

    await setupAndroidChannel();

    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== "granted") {
      return null;
    }

    const seconds = FAVORITE_REMINDER_DEMO_MODE
      ? FAVORITE_REMINDER_DEMO_SECONDS
      : FAVORITE_REMINDER_DELAY_SECONDS;

    return await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: `Masih tertarik sama ${vendor.name}?`,
        body: "Yuk chat vendornya sebelum jadwalmu penuh.",
        sound: "default",
        data: {
          screen: `/vendor/${vendor.id}`,
          vendorId: vendor.id,
          type: "favorite-reminder",
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        channelId: "default",
      },
    });
  } catch (e) {
    console.warn("[push] Gagal menjadwalkan pengingat vendor favorit:", e);
    return null;
  }
}

/** Batalkan pengingat vendor favorit untuk satu pasangan user + vendor. */
export async function cancelFavoriteReminder(
  userId: string,
  vendorId: string,
): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await Notifications.cancelScheduledNotificationAsync(
      getFavoriteReminderId(userId, vendorId),
    );
  } catch {
    // Belum pernah dijadwalkan atau gagal membatalkan: abaikan.
  }
}

/** Batalkan semua pengingat vendor favorit terjadwal (dipanggil saat logout). */
export async function cancelAllFavoriteReminders(): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const targets = scheduled.filter((n) =>
      n.identifier.startsWith(FAVORITE_REMINDER_PREFIX),
    );
    await Promise.all(
      targets.map((n) =>
        Notifications.cancelScheduledNotificationAsync(n.identifier).catch(
          () => {},
        ),
      ),
    );
  } catch (e) {
    console.warn("[push] Gagal membatalkan pengingat vendor favorit:", e);
  }
}
