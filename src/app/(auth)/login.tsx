import { Button } from "@/components/common/Button";
import { GradientBox } from "@/components/common/GradientBox";
import { Input } from "@/components/common/Input";
import { BorderRadius, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const { login } = useAuth();

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light");
      return () => setStatusBarStyle(isDark ? "light" : "dark");
    }, [isDark]),
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Perhatian", "Mohon isi email dan kata sandi Anda.");
      return;
    }

    setLoading(true);
    try {
      // Setelah login berhasil, penjaga rute (src/app/_layout.tsx) mengarahkan
      // pengguna langsung ke beranda sesuai role-nya.
      await login(email.trim(), password);
    } catch (err: any) {
      Alert.alert(
        "Gagal Masuk",
        err.message || "Kredensial tidak cocok atau akun tidak aktif.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendResetPassword = async () => {
    if (!forgotEmail.trim()) {
      Alert.alert("Perhatian", "Silakan masukkan email terdaftar Anda.");
      return;
    }
    try {
      await ApiService.requestPasswordReset(forgotEmail.trim());
      setForgotSuccess(true);
    } catch {
      Alert.alert(
        "Gagal",
        "Permintaan tidak dapat diproses. Periksa koneksi lalu coba lagi.",
      );
    }
  };

  const heroColors: [string, string] = isDark
    ? ["#172D56", "#0F1D3A"]
    : ["#246BFD", "#1746B5"];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        {/* Header Hero Ringkas & Elegan (selaras tema tanpa ramai) */}
        <GradientBox
          colors={heroColors}
          direction="diagonal"
          style={styles.hero}
        >
          <View pointerEvents="none" style={styles.ringLarge} />
          <View pointerEvents="none" style={styles.ringSmall} />

          <View
            style={[
              styles.heroInner,
              { paddingTop: insets.top + Spacing.sm },
            ]}
          >
            <View style={styles.topRow}>
              <TouchableOpacity
                onPress={() => router.back()}
                style={styles.closeBtn}
                accessibilityRole="button"
                accessibilityLabel="Tutup"
              >
                <Ionicons name="close" size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.brandWordmark}>
                Realtime<Text style={styles.brandDot}>.</Text>
                <Text style={styles.brandItalic}>Studio</Text>
              </Text>
              <View style={styles.topSpacer} />
            </View>

            <View style={styles.heroCopy}>
              <Text style={styles.heroTitle}>Selamat Datang Kembali</Text>
              <Text style={styles.heroSubtitle}>
                Masuk untuk berkonsultasi langsung, simpan vendor favorit, dan
                kelola acaramu.
              </Text>
            </View>
          </View>
        </GradientBox>

        {/* Form Card Mengambang */}
        <View style={styles.cardWrap}>
          <View
            style={[
              styles.formCard,
              {
                backgroundColor: colors.card,
                borderColor: isDark ? colors.border : colors.borderLight,
                shadowColor: colors.shadow,
                shadowOpacity: isDark ? 0.35 : 0.1,
              },
            ]}
          >
            <Text style={[styles.cardHeading, { color: colors.text }]}>
              Masuk Akun
            </Text>
            <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
              Gunakan email & kata sandi yang sudah terdaftar.
            </Text>

            <View style={styles.formFields}>
              <Input
                label="Alamat Email"
                required
                placeholder="nama@email.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                leftIcon="mail-outline"
              />

              <Input
                label="Kata Sandi"
                required
                placeholder="Masukkan kata sandi"
                value={password}
                onChangeText={setPassword}
                isPassword
                leftIcon="lock-closed-outline"
              />

              <TouchableOpacity
                onPress={() => setForgotModalVisible(true)}
                style={styles.forgotLink}
                accessibilityRole="button"
              >
                <Text style={[styles.forgotText, { color: colors.primary }]}>
                  Lupa Kata Sandi?
                </Text>
              </TouchableOpacity>

              <Button
                title="Masuk"
                variant="primary"
                loading={loading}
                onPress={handleLogin}
                style={styles.submitBtn}
              />
            </View>
          </View>

          {/* Info singkat */}
          <View style={styles.trustRow}>
            <View style={styles.trustItem}>
              <Ionicons
                name="shield-checkmark-outline"
                size={15}
                color={colors.primary}
              />
              <Text style={[styles.trustText, { color: colors.textMuted }]}>
                Akun aman & terenkripsi
              </Text>
            </View>
            <View style={styles.trustItem}>
              <Ionicons
                name="chatbubbles-outline"
                size={15}
                color={colors.accent}
              />
              <Text style={[styles.trustText, { color: colors.textMuted }]}>
                Chat vendor langsung
              </Text>
            </View>
          </View>

          {/* Register Redirection */}
          <View
            style={[
              styles.switchBox,
              {
                backgroundColor: colors.card,
                borderColor: isDark ? colors.border : colors.borderLight,
              },
            ]}
          >
            <Text
              style={[styles.noAccountText, { color: colors.textSecondary }]}
            >
              Belum punya akun?
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(auth)/register")}
              accessibilityRole="button"
            >
              <Text style={[styles.registerLink, { color: colors.primary }]}>
                Daftar Sekarang
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Forgot Password Modal */}
      <Modal visible={forgotModalVisible} transparent animationType="fade">
        <View
          style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}
        >
          <View
            style={[
              styles.modalCard,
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
              Masukkan alamat email Anda untuk menerima tautan pembaruan kata
              sandi.
            </Text>

            {forgotSuccess ? (
              <View style={styles.successBox}>
                <Ionicons
                  name="checkmark-circle"
                  size={44}
                  color={colors.success}
                />
                <Text style={[styles.successText, { color: colors.text }]}>
                  Tautan atur ulang kata sandi telah dikirim ke {forgotEmail}.
                  Silakan cek kotak masuk Anda.
                </Text>
                <Button
                  title="Selesai"
                  variant="primary"
                  onPress={() => {
                    setForgotModalVisible(false);
                    setForgotSuccess(false);
                    setForgotEmail("");
                  }}
                  style={{ marginTop: 16, width: "100%" }}
                />
              </View>
            ) : (
              <>
                <Input
                  label="Email Terdaftar"
                  required
                  placeholder="nama@email.com"
                  value={forgotEmail}
                  onChangeText={setForgotEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <View style={styles.modalBtnRow}>
                  <Button
                    title="Batal"
                    variant="outline"
                    onPress={() => setForgotModalVisible(false)}
                    style={{ flex: 1, marginRight: 8 }}
                  />
                  <Button
                    title="Kirim Tautan"
                    variant="primary"
                    onPress={handleSendResetPassword}
                    style={{ flex: 1 }}
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.xxl,
  },
  hero: {
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    position: "relative",
    overflow: "hidden",
  },
  ringLarge: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: "#FFFFFF1C",
    backgroundColor: "#FFFFFF0A",
    top: -80,
    right: -70,
  },
  ringSmall: {
    position: "absolute",
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#FF705E33",
    bottom: -45,
    left: -25,
  },
  heroInner: {
    paddingHorizontal: Spacing.base,
    paddingBottom: 60,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.xl,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF24",
    borderWidth: 1,
    borderColor: "#FFFFFF33",
    alignItems: "center",
    justifyContent: "center",
  },
  brandWordmark: {
    color: "#FFFFFF",
    fontSize: Typography.lg + 1,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  brandDot: {
    color: "#FF9F8F",
    fontWeight: "900",
  },
  brandItalic: {
    fontFamily: Platform.select({
      ios: "Georgia",
      android: "serif",
      default: "Georgia, serif",
    }),
    fontStyle: "italic",
    fontWeight: "400",
  },
  topSpacer: { width: 38 },
  heroCopy: {
    paddingHorizontal: Spacing.xs,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: Typography.xxl + 1,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  heroSubtitle: {
    color: "#FFFFFFD4",
    fontSize: Typography.sm + 0.5,
    lineHeight: 20,
    marginTop: 6,
    maxWidth: 320,
  },
  cardWrap: {
    paddingHorizontal: Spacing.base,
    marginTop: -36,
    gap: Spacing.md,
  },
  formCard: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 5,
  },
  cardHeading: {
    fontSize: Typography.lg + 1,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  cardSub: {
    fontSize: Typography.xs + 0.5,
    marginTop: 3,
  },
  formFields: {
    marginTop: Spacing.lg,
  },
  forgotLink: {
    alignSelf: "flex-end",
    marginTop: -4,
    marginBottom: Spacing.md,
    paddingVertical: 4,
  },
  forgotText: {
    fontSize: Typography.xs + 1,
    fontWeight: "700",
  },
  submitBtn: {
    marginTop: 2,
  },
  trustRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.lg,
    paddingVertical: Spacing.xs,
  },
  trustItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  trustText: {
    fontSize: Typography.xs,
    fontWeight: "600",
  },
  switchBox: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: Spacing.md + 2,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  noAccountText: {
    fontSize: Typography.sm,
  },
  registerLink: {
    fontSize: Typography.sm,
    fontWeight: "800",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.base,
  },
  modalCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
  },
  modalTitle: {
    fontSize: Typography.xl,
    fontWeight: "800",
    marginBottom: 6,
  },
  modalDesc: {
    fontSize: Typography.sm,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  modalBtnRow: {
    flexDirection: "row",
    marginTop: Spacing.md,
  },
  successBox: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  successText: {
    fontSize: Typography.sm,
    textAlign: "center",
    marginTop: Spacing.md,
    lineHeight: 20,
  },
});
