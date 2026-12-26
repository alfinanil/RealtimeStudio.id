/**
 * Contoh tiga jenis notifikasi untuk belajar dan demo Modul 6.
 *   1) INSTAN       -> showInstantNotification()          (trigger: null)
 *   2) TERJADWAL    -> scheduleInSeconds / scheduleDaily / scheduleWeekly / scheduleAtDate
 *   3) JARAK JAUH   -> sendRemotePush()                   (POST ke Expo Push Service)
 * Semua notifikasi lokal (1 dan 2) dipicu oleh perangkat dan jalan tanpa internet.
 */
import * as Notifications from 'expo-notifications';
import { fetchWithTimeout } from '@/utils/network';

const T = Notifications.SchedulableTriggerInputTypes;
const CHANNEL = 'default'; // channel Android yang dibuat di notificationService.ts

export async function ensureNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.status === 'granted';
}

function makeContent(title: string, body: string, screen = '/(tabs)'): Notifications.NotificationContentInput {
  return { title, body, sound: 'default', data: { screen } };
}

// ===========================================================================
// 1) NOTIFIKASI INSTAN (lokal)
//    trigger: null  => langsung tampil sekarang juga
// ===========================================================================
export async function showInstantNotification(): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: makeContent('Notifikasi Instan', 'Muncul sekarang, dipicu oleh perangkat ini.'),
    trigger: null,
  });
}

// ===========================================================================
// 2) NOTIFIKASI TERJADWAL (lokal)
//    Semua mengembalikan `id`; simpan id itu bila ingin membatalkannya nanti.
// ===========================================================================

/** Sekali, N detik lagi. */
export async function scheduleInSeconds(seconds: number): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: makeContent('Notifikasi Terjadwal', `Dijadwalkan ${seconds} detik yang lalu.`),
    trigger: { type: T.TIME_INTERVAL, seconds, channelId: CHANNEL },
  });
}

/** Tiap hari jam:menit. Tipe DAILY otomatis berulang, jadi TIDAK ada properti `repeats`. */
export async function scheduleDaily(hour: number, minute: number): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: makeContent('Pengingat Harian', 'Cek pesan dari vendor kamu.', '/(tabs)/chats'),
    trigger: { type: T.DAILY, hour, minute, channelId: CHANNEL },
  });
}

/** Tiap minggu. weekday: 1 = Minggu, 2 = Senin, ... 7 = Sabtu. */
export async function scheduleWeekly(weekday: number, hour: number, minute: number): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: makeContent('Pengingat Mingguan', 'Waktunya cek jadwal acara.'),
    trigger: { type: T.WEEKLY, weekday, hour, minute, channelId: CHANNEL },
  });
}

/** Sekali, pada tanggal dan jam tertentu. */
export async function scheduleAtDate(date: Date): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: makeContent('Pengingat Tanggal Tertentu', 'Ini jadwal sekali jalan.'),
    trigger: { type: T.DATE, date, channelId: CHANNEL },
  });
}

/** Batalkan SATU jadwal berdasarkan id. */
export async function cancelScheduled(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}

/** Batalkan SEMUA jadwal, lalu bersihkan notifikasi yang sudah tampil di tray. */
export async function cancelAllScheduled(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync();
}

/** Daftar jadwal yang masih menunggu. */
export async function listScheduled(): Promise<Notifications.NotificationRequest[]> {
  return Notifications.getAllScheduledNotificationsAsync();
}

// ===========================================================================
// 3) NOTIFIKASI JARAK JAUH (push)
//    Aplikasi TIDAK menampilkannya sendiri: server Expo yang mengirim lewat FCM/APNs.
//    Di proyek ini pengiriman aslinya dilakukan Edge Function `push-notify`; fungsi di
//    bawah hanya untuk uji/demo (mengirim ke token HP ini sendiri).
// ===========================================================================
export async function sendRemotePush(
  expoPushToken: string,
  title: string,
  body: string,
  screen = '/(tabs)/chats'
): Promise<{ ok: boolean; message: string }> {
  try {
    const response = await fetchWithTimeout(
      'https://exp.host/--/api/v2/push/send',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          to: expoPushToken,
          title,
          body,
          sound: 'default',
          channelId: CHANNEL,
          data: { screen }, // dibaca saat notifikasi diketuk (resolveScreen)
        }),
      },
      10_000
    );
    const json = await response.json();
    const ticket = Array.isArray(json?.data) ? json.data[0] : json?.data;
    if (ticket?.status === 'ok') return { ok: true, message: 'Diterima Expo Push Service. Notifikasi akan segera tiba.' };
    return { ok: false, message: ticket?.message ?? json?.errors?.[0]?.message ?? 'Ditolak oleh Expo Push Service.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Gagal menghubungi Expo Push Service.' };
  }
}
