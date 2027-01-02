import { Button } from "@/components/common/Button";
import { Header } from "@/components/common/Header";
import { Input } from "@/components/common/Input";
import {
  BorderRadius,
  Spacing,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useChat } from "@/context/ChatContext";
import { useAppTheme } from "@/context/ThemeContext";
import {
  getDailyDigestEnabled,
  setDailyDigestPref,
  syncDailyDigest,
} from "@/services/engagementNotifications";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const router = useRouter();
  const { isDark, toggleTheme, mode, setThemeMode, colors } = useAppTheme();
  const { user, role, logout } = useAuth();
  const { conversations } = useChat();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [digestEnabled, setDigestEnabled] = useState(true);
  const canDigest = role === "customer" || role === "vendor";

  useEffect(() => {
    getDailyDigestEnabled().then(setDigestEnabled);
  }, []);

  const handleToggleDigest = async (value: boolean) => {
    setDigestEnabled(value);
    await setDailyDigestPref(value);
    // Aktif: jadwalkan sekarang dengan data terbaru. Nonaktif: jadwal dibatalkan.
    await syncDailyDigest(
      value && canDigest ? { role, conversations } : null,
    ).catch(() => {});
  };
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [resetEmail, setResetEmail] = useState(
    user?.phone
      ? `${user.full_name.toLowerCase().replace(/\s/g, "")}@gmail.com`
      : "",
  );
  const [resetSent, setResetSent] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      "Konfirmasi Keluar",
      "Apakah Anda yakin ingin keluar dari akun?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Keluar",
          style: "destructive",
          onPress: async () => {
            await logout();
            router.replace("/(tabs)");
          },
        },
      ],
    );
  };

  const handleResetPassword = () => {
    if (!resetEmail.trim()) {
      Alert.alert("Perhatian", "Mohon masukkan email Anda.");
      return;
    }
    setResetSent(true);
  };

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      <Header title="Pengaturan" showBack onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={styles.content}
        style={{ backgroundColor: colors.background }}
      >
        {/* Theme Settings (KF-31, KNF-03) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            Tampilan & Tema
          </Text>

          <View
            style={[
              styles.settingRow,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: BorderRadius.lg,
              },
            ]}
          >
            <View style={styles.settingInfo}>
              <Ionicons
                name={isDark ? "moon" : "sunny"}
                size={22}
                color={colors.primary}
              />
              <View style={{ marginLeft: 12 }}>
                <Text style={[styles.settingName, { color: colors.text }]}>
                  Mode Gelap (Dark Mode)
                </Text>
                <Text
                  style={[styles.settingSub, { color: colors.textSecondary }]}
                >
                  {isDark ? "Tema gelap aktif" : "Tema terang aktif"}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View
            style={[
              styles.modeRow,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            {(
              [
                { key: "light", label: "Terang", icon: "sunny-outline" },
                { key: "dark", label: "Gelap", icon: "moon-outline" },
                { key: "system", label: "Sistem", icon: "phone-portrait-outline" },
              ] as const
            ).map((item) => {
              const active = mode === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  onPress={() => setThemeMode(item.key)}
                  style={[
                    styles.modeChip,
                    active && { backgroundColor: colors.primaryLight },
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Ionicons
                    name={item.icon}
                    size={15}
                    color={active ? colors.primary : colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.modeText,
                      {
                        color: active ? colors.primary : colors.textSecondary,
                        fontWeight: active ? "800" : "600",
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Notifications (KF-18) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Pemberitahuan & Notifikasi
          </Text>

          <View
            style={[
              styles.settingRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.settingInfo}>
              <Ionicons
                name="notifications-outline"
                size={22}
                color={colors.primary}
              />
              <View style={{ marginLeft: 12 }}>
                <Text style={[styles.settingName, { color: colors.text }]}>
                  Notifikasi Pesan Baru
                </Text>
                <Text
                  style={[styles.settingSub, { color: colors.textSecondary }]}
                >
                  Dapatkan info seketika saat ada chat masuk
                </Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {canDigest && (
            <View
              style={[
                styles.settingRow,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  marginTop: 8,
                },
              ]}
            >
              <View style={styles.settingInfo}>
                <Ionicons
                  name="time-outline"
                  size={22}
                  color={colors.primary}
                />
                <View style={{ marginLeft: 12 }}>
                  <Text style={[styles.settingName, { color: colors.text }]}>
                    Ringkasan Harian
                  </Text>
                  <Text
                    style={[styles.settingSub, { color: colors.textSecondary }]}
                  >
                    Rangkuman pesan belum dibaca setiap pukul 17.00
                  </Text>
                </View>
              </View>
              <Switch
                value={digestEnabled}
                onValueChange={handleToggleDigest}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          )}
        </View>

        {/* Security & Account (KF-35) */}
        {user && (
          <View style={styles.section}>
            <Text
              style={[styles.sectionTitle, { color: colors.textSecondary }]}
            >
              Keamanan Akun
            </Text>

            <TouchableOpacity
              onPress={() => setResetModalVisible(true)}
              style={[
                styles.settingRow,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.settingInfo}>
                <Ionicons name="key-outline" size={22} color={colors.primary} />
                <View style={{ marginLeft: 12 }}>
                  <Text style={[styles.settingName, { color: colors.text }]}>
                    Atur Ulang Kata Sandi
                  </Text>
                  <Text
                    style={[styles.settingSub, { color: colors.textSecondary }]}
                  >
                    Kirim tautan reset kata sandi ke email terdaftar
                  </Text>
                </View>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        )}

        {/* App Info & Guides */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Informasi & Bantuan
          </Text>

          <TouchableOpacity
            onPress={() => router.push("/")}
            style={[
              styles.settingRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="sparkles" size={22} color={colors.primary} />
              <View style={{ marginLeft: 12 }}>
                <Text style={[styles.settingName, { color: colors.text }]}>
                  Putar Animasi Splash Screen
                </Text>
                <Text
                  style={[styles.settingSub, { color: colors.textSecondary }]}
                >
                  Pratinjau logo metallic rose-gold & efek glowing
                </Text>
              </View>
            </View>
            <Ionicons
              name="play-circle-outline"
              size={20}
              color={colors.primary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push("/about")}
            style={[
              styles.settingRow,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                marginTop: 8,
              },
            ]}
          >
            <View style={styles.settingInfo}>
              <Ionicons
                name="information-circle-outline"
                size={22}
                color={colors.primary}
              />
              <View style={{ marginLeft: 12 }}>
                <Text style={[styles.settingName, { color: colors.text }]}>
                  Tentang Realtime.Studio & FAQ
                </Text>
                <Text
                  style={[styles.settingSub, { color: colors.textSecondary }]}
                >
                  Versi 1.0.0 • Tim Pengembang UMM 2026
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push("/onboarding")}
            style={[
              styles.settingRow,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                marginTop: 8,
              },
            ]}
          >
            <View style={styles.settingInfo}>
              <Ionicons
                name="newspaper-outline"
                size={22}
                color={colors.primary}
              />
              <View style={{ marginLeft: 12 }}>
                <Text style={[styles.settingName, { color: colors.text }]}>
                  Lihat Ulang Panduan Onboarding
                </Text>
                <Text
                  style={[styles.settingSub, { color: colors.textSecondary }]}
                >
                  Pengenalan fitur dan alur aplikasi
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {/* Logout Button (KF-10) */}
        {user && (
          <View style={styles.section}>
            <Button
              title="Keluar dari Akun (Logout)"
              variant="danger"
              icon={
                <Ionicons name="log-out-outline" size={18} color="#FFFFFF" />
              }
              onPress={handleLogout}
              style={{ marginTop: 8 }}
            />
          </View>
        )}
      </ScrollView>

      {/* Password Reset Modal (KF-35) */}
      <Modal visible={resetModalVisible} transparent animationType="fade">
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.modalBox,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Atur Ulang Kata Sandi
            </Text>
            <Text style={[styles.modalDesc, { color: colors.textSecondary }]}>
              Kami akan mengirimkan email konfirmasi dengan instruksi pembaruan
              kata sandi.
            </Text>

            {resetSent ? (
              <View style={{ alignItems: "center", paddingVertical: 12 }}>
                <Ionicons
                  name="checkmark-circle"
                  size={48}
                  color={colors.success}
                />
                <Text
                  style={[
                    styles.modalDesc,
                    { color: colors.text, marginTop: 10, textAlign: "center" },
                  ]}
                >
                  Tautan berhasil dikirim ke {resetEmail}. Silakan periksa inbox
                  atau folder spam email Anda.
                </Text>
                <Button
                  title="Tutup"
                  variant="primary"
                  onPress={() => {
                    setResetModalVisible(false);
                    setResetSent(false);
                  }}
                  style={{ width: "100%", marginTop: 12 }}
                />
              </View>
            ) : (
              <>
                <Input
                  label="Email Akun"
                  required
                  placeholder="nama@email.com"
                  value={resetEmail}
                  onChangeText={setResetEmail}
                  keyboardType="email-address"
                />
                <View style={styles.modalBtns}>
                  <Button
                    title="Batal"
                    variant="outline"
                    onPress={() => setResetModalVisible(false)}
                    style={{ flex: 1, marginRight: 8 }}
                  />
                  <Button
                    title="Kirim Tautan"
                    variant="primary"
                    onPress={handleResetPassword}
                    style={{ flex: 1 }}
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.xs,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    minHeight: TouchTarget.minSize,
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  settingName: {
    fontSize: Typography.base,
    fontWeight: "600",
  },
  settingSub: {
    fontSize: Typography.xs,
    marginTop: 2,
  },
  modeRow: {
    flexDirection: "row",
    padding: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    marginTop: 10,
    gap: 4,
  },
  modeChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: BorderRadius.full,
  },
  modeText: {
    fontSize: Typography.xs + 0.5,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.base,
  },
  modalBox: {
    width: "100%",
    maxWidth: 360,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
  },
  modalTitle: {
    fontSize: Typography.lg,
    fontWeight: "800",
    marginBottom: 4,
  },
  modalDesc: {
    fontSize: Typography.sm,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  modalBtns: {
    flexDirection: "row",
    marginTop: Spacing.sm,
  },
});
