import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { ApiService } from "./api";

/**
 * Notifikasi Realtime.Studio (Modul 6).
 * - Remote push (chat baru, status verifikasi vendor) dikirim server lewat Expo Push Service.
 * - Local notification dipakai untuk mode demo (mock backend) dan pengujian.
 */

// ---------------------------------------------------------------------------
// 1. Perilaku notifikasi saat aplikasi di FOREGROUND
// ---------------------------------------------------------------------------

/** ID percakapan yang sedang dibuka di layar; dipakai agar pesan dari chat yang sama tidak memunculkan banner. */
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
    screen === "/(admin)/verify-vendors" ||
    screen === "/settings" ||
    screen === "/notification-test";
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
