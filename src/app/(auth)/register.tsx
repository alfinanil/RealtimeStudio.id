import { Button } from "@/components/common/Button";
import { GradientBox } from "@/components/common/GradientBox";
import { Input } from "@/components/common/Input";
import { BorderRadius, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { VendorCategory } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const { register } = useAuth();

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light");
      return () => setStatusBarStyle(isDark ? "light" : "dark");
    }, [isDark]),
  );

  const [roleType, setRoleType] = useState<"customer" | "vendor">("customer");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Field tambahan untuk Vendor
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
    if (!fullName.trim() || !email.trim() || !password.trim()) {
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
        phone: "",
        password,
        role: roleType,
        businessName: roleType === "vendor" ? businessName.trim() : undefined,
        categoryId: roleType === "vendor" ? selectedCategory : undefined,
        city: roleType === "vendor" ? city.trim() : undefined,
      });

      if (roleType === "vendor") {
        Alert.alert(
          "Pendaftaran Berhasil",
          'Profil usaha Anda berstatus "Menunggu Verifikasi" dan baru tampil ke publik setelah disetujui Admin. Lengkapi nomor WhatsApp di menu profil.',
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
        {/* Header Hero seragam dengan halaman Login */}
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
                style={styles.backBtn}
                accessibilityRole="button"
                accessibilityLabel="Kembali ke halaman login"
              >
                <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.brandWordmark}>
                Realtime<Text style={styles.brandDot}>.</Text>
                <Text style={styles.brandItalic}>Studio</Text>
              </Text>
              <View style={styles.topSpacer} />
            </View>

            <View style={styles.heroCopy}>
              <Text style={styles.heroTitle}>Buat Akun Baru</Text>
              <Text style={styles.heroSubtitle}>
                Daftar gratis sebagai Customer atau mitra Vendor Jasa. Nomor
                telepon bisa dilengkapi nanti di profil.
              </Text>
            </View>
          </View>
        </GradientBox>

        {/* Form Card Mengambang */}
        <View style={styles.cardWrap}>
          {/* Pilihan Peran */}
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
            <Text style={[styles.sectionLabel, { color: colors.text }]}>
              Daftar Sebagai
            </Text>
            <View style={styles.roleRow}>
              {(
                [
                  {
                    key: "customer" as const,
                    title: "Customer",
                    desc: "Cari & chat vendor",
                    icon: "person-outline" as const,
                  },
                  {
                    key: "vendor" as const,
                    title: "Vendor Jasa",
                    desc: "Tawarkan jasamu",
                    icon: "briefcase-outline" as const,
                  },
                ] as const
              ).map((item) => {
                const active = roleType === item.key;
                return (
                  <TouchableOpacity
                    key={item.key}
                    activeOpacity={0.82}
                    onPress={() => setRoleType(item.key)}
                    style={[
                      styles.roleCard,
                      {
                        backgroundColor: active
                          ? colors.primaryLight
                          : colors.surfaceMuted,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.roleIconBox,
                        {
                          backgroundColor: active
                            ? colors.primary
                            : colors.card,
                        },
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={19}
                        color={active ? "#FFFFFF" : colors.textSecondary}
                      />
                    </View>
                    <Text
                      style={[
                        styles.roleTitle,
                        { color: active ? colors.primary : colors.text },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.roleDesc,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {item.desc}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Input Utama (tanpa nomor telepon) */}
            <View style={styles.formFields}>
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
            </View>

            {/* Data Awal Usaha untuk Vendor */}
            {roleType === "vendor" && (
              <View
                style={[
                  styles.vendorBox,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.vendorHeader}>
                  <Ionicons
                    name="storefront-outline"
                    size={18}
                    color={colors.primary}
                  />
                  <Text style={[styles.vendorTitle, { color: colors.text }]}>
                    Data Awal Usaha
                  </Text>
                </View>

                <Input
                  label="Nama Usaha Vendor"
                  required
                  placeholder="misal: Aura Wedding MUA"
                  value={businessName}
                  onChangeText={setBusinessName}
                />

                <View style={styles.catWrap}>
                  <Text style={[styles.catLabel, { color: colors.text }]}>
                    Kategori Layanan{" "}
                    <Text style={{ color: colors.accent }}>* Wajib</Text>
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
                                : colors.card,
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
                    styles.pendingNote,
                    { backgroundColor: colors.warningLight },
                  ]}
                >
                  <Ionicons
                    name="time-outline"
                    size={16}
                    color={colors.warning}
                  />
                  <Text
                    style={[styles.pendingText, { color: colors.warning }]}
                  >
                    Usaha baru akan ditinjau Admin sebelum tampil ke publik.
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

          {/* Kembali ke Login */}
          <View
            style={[
              styles.switchBox,
              {
                backgroundColor: colors.card,
                borderColor: isDark ? colors.border : colors.borderLight,
              },
            ]}
          >
            <Text style={[styles.haveText, { color: colors.textSecondary }]}>
              Sudah punya akun?
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(auth)/login")}
              accessibilityRole="button"
            >
              <Text style={[styles.loginLink, { color: colors.primary }]}>
                Masuk Sekarang
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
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
    paddingBottom: 56,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  backBtn: {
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
  brandDot: { color: "#FF9F8F", fontWeight: "900" },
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
  heroCopy: { paddingHorizontal: Spacing.xs },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: Typography.xxl + 1,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  heroSubtitle: {
    color: "#FFFFFFD4",
    fontSize: Typography.sm,
    lineHeight: 19,
    marginTop: 5,
    maxWidth: 330,
  },
  cardWrap: {
    paddingHorizontal: Spacing.base,
    marginTop: -34,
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
  sectionLabel: {
    fontSize: Typography.sm,
    fontWeight: "800",
    marginBottom: Spacing.sm,
  },
  roleRow: {
    flexDirection: "row",
    gap: Spacing.sm + 2,
    marginBottom: Spacing.lg,
  },
  roleCard: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    padding: Spacing.md,
    alignItems: "center",
    gap: 3,
  },
  roleIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  roleTitle: {
    fontSize: Typography.sm + 1,
    fontWeight: "800",
  },
  roleDesc: {
    fontSize: 11,
    fontWeight: "500",
  },
  formFields: {
    marginTop: 2,
  },
  vendorBox: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  vendorHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: Spacing.md,
  },
  vendorTitle: {
    fontSize: Typography.sm + 1,
    fontWeight: "800",
  },
  catWrap: { marginBottom: Spacing.md },
  catLabel: {
    fontSize: Typography.sm,
    fontWeight: "700",
    marginBottom: 6,
  },
  catChips: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  catChip: {
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
  pendingNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: BorderRadius.md,
  },
  pendingText: {
    fontSize: Typography.xs,
    flex: 1,
    lineHeight: 17,
    fontWeight: "600",
  },
  submitBtn: {
    marginTop: 4,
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
  haveText: { fontSize: Typography.sm },
  loginLink: { fontSize: Typography.sm, fontWeight: "800" },
});
