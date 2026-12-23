import { Button } from "@/components/common/Button";
import { Header } from "@/components/common/Header";
import { BorderRadius, Spacing, Typography } from "@/constants/theme";
import { useAppTheme } from "@/context/ThemeContext";
import {
    cancelReminder,
    clearAllReminders,
    getScheduledReminders,
    registerForPushNotificationsAsync,
    scheduleDailyReminder,
    showLocalNotification,
} from "@/services/notificationService";
import * as Notifications from "expo-notifications";
import { useCallback, useEffect, useState } from "react";
import { Alert, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificationTestScreen() {
  const { colors } = useAppTheme();
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState("Belum didaftarkan");
  const [loading, setLoading] = useState(false);
  const [scheduled, setScheduled] = useState<
    Notifications.NotificationRequest[]
  >([]);
  const [lastReceived, setLastReceived] = useState("Belum ada");

  const refresh = useCallback(async () => {
    setScheduled(await getScheduledReminders());
  }, []);

  useEffect(() => {
    refresh();
    const sub = Notifications.addNotificationReceivedListener((n) => {
      const { title, data } = n.request.content;
      setLastReceived(`${title}\n${JSON.stringify(data)}`);
      refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const register = async () => {
    setLoading(true);
    const result = await registerForPushNotificationsAsync();
    setToken(result);
    setStatus(
      result
        ? "Terdaftar"
        : "Gagal: cek izin, perangkat fisik, dan development build",
    );
    setLoading(false);
  };

  const local = async (seconds: number) => {
    await registerForPushNotificationsAsync(); // memastikan izin + channel
    const id = await showLocalNotification({
      title: "Realtime.Studio",
      body: seconds > 1 ? `Pengingat ${seconds} detik` : "Notifikasi instan",
      data: { screen: "/settings" },
      seconds,
    });
    if (!id)
      Alert.alert("Izin ditolak", "Aktifkan notifikasi di pengaturan HP.");
    refresh();
  };

  const daily = async (hour: number, minute: number) => {
    await registerForPushNotificationsAsync();
    await scheduleDailyReminder(hour, minute);
    Alert.alert(
      "Terjadwal",
      `Setiap hari pukul ${hour}:${String(minute).padStart(2, "0")}`,
    );
    refresh();
  };

  const dailyInTwoMinutes = () => {
    const t = new Date(Date.now() + 2 * 60 * 1000);
    daily(t.getHours(), t.getMinutes());
  };

  // Simulasi backend: HTTP POST ke Expo Push API, dikirim ke perangkat ini sendiri.
  const sendRemote = async () => {
    if (!token) return;
    try {
      const res = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          to: token,
          title: "Tes push jarak jauh",
          body: "Ketuk untuk membuka Pengaturan",
          sound: "default",
          channelId: "default",
          data: { screen: "/settings" },
        }),
      });
      const json = await res.json();
      if (json?.data?.status !== "ok")
        Alert.alert("Gagal", JSON.stringify(json));
    } catch (e) {
      Alert.alert("Gagal", String(e));
    }
  };

  const title = [styles.title, { color: colors.text }];
  const body = [styles.body, { color: colors.textSecondary }];
  const card = [
    styles.card,
    { backgroundColor: colors.card, borderColor: colors.border },
  ];

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={{ flex: 1, backgroundColor: colors.card }}
    >
      <Header title="Uji Notifikasi" showBack />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{ padding: Spacing.base }}
      >
        <View style={card}>
          <Text style={title}>Token Push</Text>
          <Text style={body}>Status: {status}</Text>
          {token && (
            <Text selectable style={body}>
              {token}
            </Text>
          )}
          <Button
            title="Daftarkan Token"
            loading={loading}
            onPress={register}
          />
          <Button
            title="Bagikan / Salin Token"
            variant="outline"
            disabled={!token}
            onPress={() => token && Share.share({ message: token })}
          />
          <Button
            title="Kirim Push Jarak Jauh"
            variant="outline"
            disabled={!token}
            onPress={sendRemote}
          />
        </View>

        <View style={card}>
          <Text style={title}>Lokal & Terjadwal</Text>
          <Button title="Notifikasi Instan" onPress={() => local(1)} />
          <Button
            title="Jadwalkan 10 Detik"
            variant="outline"
            onPress={() => local(10)}
          />
          <Button
            title="Harian pukul 08:00"
            variant="outline"
            onPress={() => daily(8, 0)}
          />
          <Button
            title="Harian: mulai 2 menit lagi (demo)"
            variant="outline"
            onPress={dailyInTwoMinutes}
          />
        </View>

        <View style={card}>
          <Text style={title}>Terjadwal ({scheduled.length})</Text>
          {scheduled.map((n) => (
            <Button
              key={n.identifier}
              title={`Batalkan: ${n.content.body}`}
              variant="outline"
              onPress={async () => {
                await cancelReminder(n.identifier);
                refresh();
              }}
            />
          ))}
          <Button
            title="Batalkan Semua"
            variant="danger"
            onPress={async () => {
              await clearAllReminders();
              refresh();
            }}
          />
        </View>

        <View style={card}>
          <Text style={title}>Terakhir diterima (foreground)</Text>
          <Text style={body}>{lastReceived}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
    gap: 8,
  },
  title: { fontSize: Typography.base, fontWeight: "700" },
  body: { fontSize: Typography.sm },
});
