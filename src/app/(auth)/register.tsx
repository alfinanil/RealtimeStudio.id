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
import { VendorCategory } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RegisterScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { register } = useAuth();

  const [roleType, setRoleType] = useState<"customer" | "vendor">("customer");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Vendor extra fields
  const [businessName, setBusinessName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [city, setCity] = useState("");
  const [categories, setCategories] = useState<VendorCategory[]>([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    ApiService.getCategories().then((cats) => {
      setCategories(cats);
      if (cats.length > 0) setSelectedCategory(cats[0].id);
    });
  }, []);

  const handleRegister = async () => {
    // Form validations (SKPL Table 4.7)
    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password.trim()
    ) {
      Alert.alert(
        "Perhatian",
        "Mohon lengkapi seluruh kolom wajib yang bertanda bintang (*).",
      );
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        "Kata Sandi Kurang Kuat",
        "Kata sandi minimal harus terdiri dari 8 karakter.",
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(
        "Kata Sandi Tidak Cocok",
        "Konfirmasi kata sandi tidak sama dengan kata sandi.",
      );
      return;
    }

    if (roleType === "vendor" && (!businessName.trim() || !city.trim())) {
      Alert.alert(
        "Data Usaha Diperlukan",
        "Untuk akun Vendor, nama usaha dan kota wajib diisi.",
      );
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role: roleType,
        businessName: roleType === "vendor" ? businessName.trim() : undefined,
        categoryId: roleType === "vendor" ? selectedCategory : undefined,
        city: roleType === "vendor" ? city.trim() : undefined,
      });

      // Penjaga rute mengarahkan ke beranda sesuai role setelah akun dibuat.
      if (roleType === "vendor") {
        Alert.alert(
          "Pendaftaran Berhasil",
          'Profil usaha Anda berstatus "Menunggu Verifikasi" dan baru tampil ke publik setelah disetujui Admin.',
        );
      }
    } catch (err: any) {
      Alert.alert(
        "Pendaftaran Gagal",
        err.message || "Terjadi kesalahan pada server.",
      );
    } finally {
      setLoading(false);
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
        {/* Top Header */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Kembali ke halaman login"
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.topTitle, { color: colors.text }]}>
            Buat Akun Baru
          </Text>
        </View>

        {/* Role Selection (KF-07: Customer vs Vendor) */}
        <View style={styles.roleCardContainer}>
          <Text
            style={[styles.roleSelectLabel, { color: colors.textSecondary }]}
          >
            Daftar Sebagai: (Admin tidak dapat didaftarkan lewat aplikasi)
          </Text>

          <View style={styles.roleToggleRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setRoleType("customer")}
              style={[
                styles.roleOptionCard,
                {
                  backgroundColor: colors.card,
                  borderColor:
                    roleType === "customer" ? colors.primary : colors.border,
                  borderWidth: roleType === "customer" ? 2 : 1,
                },
              ]}
            >
              <Ionicons
                name="person-circle"
                size={32}
                color={
                  roleType === "customer"
                    ? colors.primary
                    : colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.roleOptionTitle,
                  {
                    color:
                      roleType === "customer" ? colors.primary : colors.text,
                  },
                ]}
              >
                Customer
              </Text>
              <Text
                style={[styles.roleOptionDesc, { color: colors.textSecondary }]}
              >
                Mencari jasa vendor untuk acara
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setRoleType("vendor")}
              style={[
                styles.roleOptionCard,
                {
                  backgroundColor: colors.card,
                  borderColor:
                    roleType === "vendor" ? colors.primary : colors.border,
                  borderWidth: roleType === "vendor" ? 2 : 1,
                },
              ]}
            >
              <Ionicons
                name="briefcase"
                size={32}
                color={
                  roleType === "vendor" ? colors.primary : colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.roleOptionTitle,
                  {
                    color: roleType === "vendor" ? colors.primary : colors.text,
                  },
                ]}
              >
                Vendor Jasa
              </Text>
              <Text
                style={[styles.roleOptionDesc, { color: colors.textSecondary }]}
              >
                Menawarkan jasa / paket acara
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* User Information */}
        <View style={styles.formSection}>
          <Input
            label="Nama Lengkap"
            required
            placeholder="misal: Siti Rahmawati"
            value={fullName}
            onChangeText={setFullName}
            leftIcon="person-outline"
          />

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
            label="Nomor WhatsApp / Telepon"
            required
            placeholder="081234567890"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            leftIcon="call-outline"
          />

          <Input
            label="Kata Sandi"
            required
            placeholder="Minimal 8 karakter"
            value={password}
            onChangeText={setPassword}
            isPassword
            leftIcon="lock-closed-outline"
          />

          <Input
            label="Konfirmasi Kata Sandi"
            required
            placeholder="Ulangi kata sandi"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            isPassword
            leftIcon="shield-checkmark-outline"
          />

          {/* Conditional Vendor Fields (KF-07) */}
          {roleType === "vendor" && (
            <View
              style={[
                styles.vendorExtraBox,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.vendorBoxHeader}>
                <Ionicons
                  name="storefront-outline"
                  size={20}
                  color={colors.primary}
                />
                <Text style={[styles.vendorBoxTitle, { color: colors.text }]}>
                  Data Awal Usaha Vendor
                </Text>
              </View>

              <Input
                label="Nama Usaha Vendor"
                required
                placeholder="misal: Aura Wedding MUA"
                value={businessName}
                onChangeText={setBusinessName}
              />

              <View style={styles.catPickerContainer}>
                <Text style={[styles.catPickerLabel, { color: colors.text }]}>
                  Kategori Layanan * Wajib
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.catChips}
                >
                  {categories.map((c) => {
                    const active = selectedCategory === c.id;
                    return (
                      <TouchableOpacity
                        key={c.id}
                        onPress={() => setSelectedCategory(c.id)}
                        style={[
                          styles.catChip,
                          {
                            backgroundColor: active
                              ? colors.primary
                              : colors.background,
                            borderColor: active
                              ? colors.primary
                              : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.catChipText,
                            { color: active ? "#FFFFFF" : colors.text },
                          ]}
                        >
                          {c.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              <Input
                label="Kota Asal Usaha"
                required
                placeholder="misal: Malang, Surabaya, Jakarta"
                value={city}
                onChangeText={setCity}
              />

              <View
                style={[
                  styles.pendingNotice,
                  { backgroundColor: colors.warningLight },
                ]}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={18}
                  color={colors.warning}
                />
                <Text
                  style={[styles.pendingNoticeText, { color: colors.warning }]}
                >
                  Profil usaha baru akan ditinjau dan diverifikasi oleh Admin
                  sebelum dipublikasikan ke publik.
                </Text>
              </View>
            </View>
          )}

          <Button
            title={
              roleType === "vendor"
                ? "Daftar sebagai Vendor"
                : "Daftar sebagai Customer"
            }
            variant="primary"
            loading={loading}
            onPress={handleRegister}
            style={styles.submitBtn}
          />
        </View>

        {/* Login Redirection */}
        <View style={styles.loginPrompt}>
          <Text
            style={[styles.haveAccountText, { color: colors.textSecondary }]}
          >
            Sudah memiliki akun?
          </Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
            <Text style={[styles.loginLink, { color: colors.primary }]}>
              Masuk ke Akun
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  backBtn: {
    minWidth: TouchTarget.minSize,
    minHeight: TouchTarget.minSize,
    alignItems: "flex-start",
    justifyContent: "center",
    marginRight: 8,
  },
  topTitle: {
    fontSize: Typography.xl,
    fontWeight: "800",
  },
  roleCardContainer: {
    marginBottom: Spacing.md,
  },
  roleSelectLabel: {
    fontSize: Typography.xs,
    fontWeight: "600",
    marginBottom: 8,
  },
  roleToggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  roleOptionCard: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
    marginHorizontal: 4,
  },
  roleOptionTitle: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginTop: 6,
    marginBottom: 2,
  },
  roleOptionDesc: {
    fontSize: Typography.xs,
    textAlign: "center",
  },
  formSection: {
    marginTop: Spacing.xs,
  },
  vendorExtraBox: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginVertical: Spacing.md,
  },
  vendorBoxHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  vendorBoxTitle: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginLeft: 6,
  },
  catPickerContainer: {
    marginBottom: Spacing.md,
  },
  catPickerLabel: {
    fontSize: Typography.sm,
    fontWeight: "600",
    marginBottom: 6,
  },
  catChips: {
    flexDirection: "row",
    alignItems: "center",
  },
  catChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    marginRight: 8,
  },
  catChipText: {
    fontSize: Typography.xs,
    fontWeight: "600",
  },
  pendingNotice: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xs,
  },
  pendingNoticeText: {
    fontSize: Typography.xs,
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  submitBtn: {
    marginTop: Spacing.md,
  },
  loginPrompt: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.xl,
    paddingBottom: Spacing.xl,
  },
  haveAccountText: {
    fontSize: Typography.sm,
    marginRight: 6,
  },
  loginLink: {
    fontSize: Typography.sm,
    fontWeight: "700",
  },
});
