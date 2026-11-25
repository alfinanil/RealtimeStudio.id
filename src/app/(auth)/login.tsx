import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import {
  BorderRadius,
  Spacing,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { login } = useAuth();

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
      // pengguna ke beranda sesuai role-nya.
      await login(email.trim(), password);
    } catch (err: any) {
      // General error message per SKPL KF-08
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

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Bar with Close/Back */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Tutup"
          >
            <Ionicons name="close" size={26} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Branding & Welcome */}
        <View style={styles.brandBox}>
          <View
            style={[styles.iconBox, { backgroundColor: colors.primaryLight }]}
          >
            <Ionicons name="sparkles" size={36} color={colors.primary} />
          </View>
          <Text style={[styles.brandTitle, { color: colors.text }]}>
            Masuk Akun
          </Text>
          <Text style={[styles.brandSubtitle, { color: colors.textSecondary }]}>
            Masuk untuk berkonsultasi, menyimpan vendor favorit, dan mengelola
            layanan acara Anda.
          </Text>
        </View>

        {/* Form Inputs (KF-08) */}
        <View style={styles.formSection}>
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
            style={styles.forgotPasswordLink}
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

        {/* Register Redirection */}
        <View style={styles.registerPrompt}>
          <Text style={[styles.noAccountText, { color: colors.textSecondary }]}>
            Belum memiliki akun Realtime.Studio?
          </Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
            <Text style={[styles.registerLink, { color: colors.primary }]}>
              Daftar Sekarang
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Forgot Password Modal (KF-35) */}
      <Modal visible={forgotModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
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
                  size={40}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.base,
    flexGrow: 1,
  },
  topBar: {
    alignItems: "flex-start",
    marginBottom: Spacing.sm,
  },
  closeBtn: {
    minWidth: TouchTarget.minSize,
    minHeight: TouchTarget.minSize,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  brandBox: {
    alignItems: "center",
    marginVertical: Spacing.md,
  },
  iconBox: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  brandTitle: {
    fontSize: Typography.xxxl,
    fontWeight: "800",
    marginBottom: 6,
  },
  brandSubtitle: {
    fontSize: Typography.sm,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 320,
  },
  formSection: {
    marginTop: Spacing.md,
  },
  forgotPasswordLink: {
    alignSelf: "flex-end",
    marginBottom: Spacing.md,
    paddingVertical: 4,
  },
  forgotText: {
    fontSize: Typography.sm,
    fontWeight: "600",
  },
  submitBtn: {
    marginTop: Spacing.xs,
  },
  demoBox: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginTop: Spacing.xl,
  },
  demoTitle: {
    fontSize: Typography.xs,
    fontWeight: "700",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  demoPillsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  demoPill: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    flex: 1,
    marginHorizontal: 3,
    alignItems: "center",
  },
  demoPillText: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
  registerPrompt: {
    alignItems: "center",
    marginTop: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  noAccountText: {
    fontSize: Typography.sm,
    marginBottom: 6,
  },
  registerLink: {
    fontSize: Typography.base,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000080",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.base,
  },
  modalCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
  },
  modalTitle: {
    fontSize: Typography.xl,
    fontWeight: "700",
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
