import React, { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { Button } from '@/components/common/Button';
import { useAppTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';
import { registerForPushNotificationsAsync } from '@/services/notificationService';
import {
  cancelAllScheduled,
  cancelScheduled,
  ensureNotificationPermission,
  listScheduled,
  scheduleAtDate,
  scheduleDaily,
  scheduleInSeconds,
  scheduleWeekly,
  sendRemotePush,
  showInstantNotification,
} from '@/services/notificationDemo';

const two = (n: number) => String(n).padStart(2, '0');
const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function triggerLabel(request: Notifications.NotificationRequest): string {
  const t = request.trigger as any;
  if (!t) return 'langsung';
  switch (t.type) {
    case 'timeInterval': return `${t.seconds} detik${t.repeats ? ' (berulang)' : ''}`;
    case 'daily': return `harian ${two(t.hour)}:${two(t.minute)}`;
    case 'weekly': return `mingguan ${DAYS[(t.weekday ?? 1) - 1]} ${two(t.hour)}:${two(t.minute)}`;
    case 'date': return `sekali, ${new Date(t.value ?? t.date).toLocaleString('id-ID')}`;
    default: return String(t.type ?? 'terjadwal');
  }
}

/** Didefinisikan di luar layar agar tidak dibuat ulang tiap render (kalau tidak, TextInput kehilangan fokus). */
function Section({ icon, title, hint, children }: { icon: any; title: string; hint: string; children: React.ReactNode }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.cardHead}>
        <View style={[styles.iconDot, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name={icon} size={18} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.cardHint, { color: colors.textSecondary }]}>{hint}</Text>
        </View>
      </View>
      {children}
    </View>
  );
}

export default function NotifTestScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user } = useAuth();

  const nextMinute = new Date(Date.now() + 60_000);
  const [seconds, setSeconds] = useState('5');
  const [hour, setHour] = useState(two(nextMinute.getHours()));
  const [minute, setMinute] = useState(two(nextMinute.getMinutes()));
  const [weekday, setWeekday] = useState(String(nextMinute.getDay() + 1));
  const [token, setToken] = useState<string | null>(user?.expo_push_token ?? null);
  const [scheduled, setScheduled] = useState<Notifications.NotificationRequest[]>([]);
  const [log, setLog] = useState<string[]>([]);

  const addLog = useCallback((line: string) => {
    setLog((prev) => [`${new Date().toLocaleTimeString('id-ID')}  ${line}`, ...prev].slice(0, 8));
  }, []);

  const refresh = useCallback(async () => setScheduled(await listScheduled()), []);

  useEffect(() => {
    refresh();
    // Listener foreground: dipicu saat notifikasi TIBA ketika layar ini terbuka.
    const received = Notifications.addNotificationReceivedListener((n) =>
      addLog(`DITERIMA: ${n.request.content.title ?? '(tanpa judul)'}`)
    );
    // Listener ketukan (navigasi sebenarnya ditangani useNotificationSetup di root layout).
    const tapped = Notifications.addNotificationResponseReceivedListener((r) =>
      addLog(`DIKETUK: ${JSON.stringify(r.notification.request.content.data)}`)
    );
    return () => {
      received.remove();
      tapped.remove();
    };
  }, [addLog, refresh]);

  const guard = async (action: () => Promise<void>) => {
    if (!(await ensureNotificationPermission())) {
      Alert.alert('Izin ditolak', 'Aktifkan izin notifikasi di Pengaturan HP.');
      return;
    }
    try {
      await action();
    } catch (e) {
      Alert.alert('Gagal', e instanceof Error ? e.message : 'Terjadi kesalahan.');
    }
  };

  const num = (v: string, min: number, max: number) => Math.min(max, Math.max(min, parseInt(v, 10) || 0));

  const fetchToken = async () => {
    const t = await registerForPushNotificationsAsync();
    setToken(t);
    addLog(t ? 'Token berhasil diambil.' : 'Token tidak tersedia (emulator / izin ditolak / projectId kosong).');
  };

  const sendRemote = async () => {
    if (!token) return Alert.alert('Belum ada token', 'Ketuk "Ambil token" dulu (butuh HP fisik).');
    const result = await sendRemotePush(token, 'Push Jarak Jauh', 'Dikirim dari server Expo ke HP ini.');
    addLog(result.ok ? 'PUSH TERKIRIM ke Expo.' : `PUSH GAGAL: ${result.message}`);
    Alert.alert(result.ok ? 'Terkirim' : 'Gagal', result.message);
  };

  const field = (value: string, onChange: (v: string) => void, label: string, width = 64) => (
    <View style={{ alignItems: 'center' }}>
      <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType="number-pad"
        maxLength={2}
        style={[styles.input, { width, backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
      />
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.safe, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Kembali" style={styles.back}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Uji Notifikasi</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* ---------------- TOKEN ---------------- */}
        <Section icon="key-outline" title="Token Push HP ini" hint="Alamat perangkat; disimpan di profiles.expo_push_token.">
          <Text selectable style={[styles.token, { color: colors.text, backgroundColor: colors.inputBg, borderColor: colors.border }]}>
            {token ?? 'Belum ada token. Ketuk "Ambil token".'}
          </Text>
          <Button title="Ambil token" variant="outline" size="sm" onPress={fetchToken} />
        </Section>

        {/* ---------------- 1. INSTAN ---------------- */}
        <Section icon="flash-outline" title="1. Notifikasi Instan (lokal)" hint="trigger: null. Tampil sekarang juga, tanpa internet.">
          <Button
            title="Tampilkan sekarang"
            onPress={() =>
              guard(async () => {
                const id = await showInstantNotification();
                addLog(`INSTAN dikirim (id ${id.slice(0, 6)}...)`);
              })
            }
          />
        </Section>

        {/* ---------------- 2. TERJADWAL ---------------- */}
        <Section icon="alarm-outline" title="2. Notifikasi Terjadwal (lokal)" hint="Perangkat yang memicu pada waktu yang ditentukan.">
          <Text style={[styles.sub, { color: colors.text }]}>Sekali, N detik lagi</Text>
          <View style={styles.row}>
            {field(seconds, setSeconds, 'detik')}
            <Button
              title="Jadwalkan"
              size="sm"
              style={{ flex: 1 }}
              onPress={() =>
                guard(async () => {
                  const s = num(seconds, 1, 3600);
                  await scheduleInSeconds(s);
                  addLog(`Dijadwalkan ${s} detik lagi.`);
                  refresh();
                })
              }
            />
          </View>

          <Text style={[styles.sub, { color: colors.text }]}>Harian / mingguan (jam:menit)</Text>
          <View style={styles.row}>
            {field(hour, setHour, 'jam')}
            {field(minute, setMinute, 'menit')}
            {field(weekday, setWeekday, 'hari 1-7', 72)}
          </View>
          <Text style={[styles.cardHint, { color: colors.textMuted }]}>
            Isi jam:menit satu menit dari sekarang agar hasilnya cepat terlihat. Hari: 1 = Minggu, 2 = Senin.
          </Text>
          <View style={styles.row}>
            <Button
              title="Harian"
              size="sm"
              style={{ flex: 1 }}
              onPress={() =>
                guard(async () => {
                  await scheduleDaily(num(hour, 0, 23), num(minute, 0, 59));
                  addLog(`Harian ${hour}:${minute} dijadwalkan.`);
                  refresh();
                })
              }
            />
            <Button
              title="Mingguan"
              size="sm"
              variant="outline"
              style={{ flex: 1 }}
              onPress={() =>
                guard(async () => {
                  await scheduleWeekly(num(weekday, 1, 7), num(hour, 0, 23), num(minute, 0, 59));
                  addLog(`Mingguan hari ${weekday} ${hour}:${minute} dijadwalkan.`);
                  refresh();
                })
              }
            />
            <Button
              title="10 dtk (tanggal)"
              size="sm"
              variant="outline"
              style={{ flex: 1.2 }}
              onPress={() =>
                guard(async () => {
                  await scheduleAtDate(new Date(Date.now() + 10_000));
                  addLog('Tanggal tertentu: 10 detik lagi.');
                  refresh();
                })
              }
            />
          </View>

          <Text style={[styles.sub, { color: colors.text }]}>Jadwal yang menunggu ({scheduled.length})</Text>
          {scheduled.length === 0 && <Text style={[styles.cardHint, { color: colors.textMuted }]}>Belum ada.</Text>}
          {scheduled.map((req) => (
            <View key={req.identifier} style={[styles.schedRow, { borderColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.schedTitle, { color: colors.text }]}>{req.content.title}</Text>
                <Text style={[styles.cardHint, { color: colors.textSecondary }]}>{triggerLabel(req)}</Text>
              </View>
              <TouchableOpacity
                accessibilityLabel="Batalkan jadwal ini"
                onPress={async () => {
                  await cancelScheduled(req.identifier);
                  addLog('Satu jadwal dibatalkan.');
                  refresh();
                }}
                style={[styles.cancel, { backgroundColor: colors.dangerLight }]}
              >
                <Ionicons name="close" size={18} color={colors.danger} />
              </TouchableOpacity>
            </View>
          ))}
          <Button
            title="Batalkan semua jadwal"
            variant="danger"
            size="sm"
            onPress={async () => {
              await cancelAllScheduled();
              addLog('Semua jadwal dibatalkan.');
              refresh();
            }}
          />
        </Section>

        {/* ---------------- 3. JARAK JAUH ---------------- */}
        <Section icon="cloud-upload-outline" title="3. Push Jarak Jauh" hint="Dikirim server (Expo, lalu FCM). Butuh internet dan token.">
          <Text style={[styles.cardHint, { color: colors.textSecondary }]}>
            Tombol ini mengirim ke token HP ini lewat Expo Push Service. Di aplikasi sungguhan, pengirimnya Edge Function push-notify
            (chat baru, verifikasi vendor, vendor baru).
          </Text>
          <Button title="Kirim push ke HP ini" onPress={sendRemote} />
        </Section>

        {/* ---------------- LOG ---------------- */}
        <Section icon="list-outline" title="Log kejadian" hint="Menunjukkan listener foreground dan ketukan.">
          {log.length === 0 ? (
            <Text style={[styles.cardHint, { color: colors.textMuted }]}>Belum ada kejadian.</Text>
          ) : (
            log.map((line, i) => (
              <Text key={i} style={[styles.logLine, { color: colors.textSecondary }]}>{line}</Text>
            ))
          )}
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, borderBottomWidth: StyleSheet.hairlineWidth },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.sm },
  title: { fontSize: Typography.xl, fontWeight: '800' },
  content: { padding: Spacing.base, gap: Spacing.md },
  card: { borderWidth: 1, borderRadius: BorderRadius.lg, padding: Spacing.base, gap: Spacing.md },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  iconDot: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: Typography.base, fontWeight: '800' },
  cardHint: { fontSize: Typography.xs, lineHeight: 17 },
  sub: { fontSize: Typography.sm, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm },
  fieldLabel: { fontSize: 11, marginBottom: 3 },
  input: { height: 44, borderWidth: 1, borderRadius: BorderRadius.md, textAlign: 'center', fontSize: Typography.base, fontWeight: '700' },
  token: { fontSize: 11, padding: Spacing.sm, borderWidth: 1, borderRadius: BorderRadius.sm },
  schedRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: BorderRadius.md, padding: Spacing.sm, gap: Spacing.sm },
  schedTitle: { fontSize: Typography.sm, fontWeight: '700' },
  cancel: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  logLine: { fontSize: 11, lineHeight: 16 },
});
