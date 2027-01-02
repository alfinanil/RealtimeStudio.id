import { BatikBackdrop } from "@/components/common/BatikBackdrop";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { GradientBox } from "@/components/common/GradientBox";
import { Input } from "@/components/common/Input";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import { VendorCard } from "@/components/common/VendorCard";
import {
  BorderRadius,
  Spacing,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { Vendor } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useRouter } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const { user, role, logout, updateProfile } = useAuth();

  const isLoggedIn = Boolean(user && role !== "guest");
  const heroColors: [string, string] = isDark
    ? ["#172D56", "#0F1D3A"]
    : ["#246BFD", "#1746B5"];

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(isLoggedIn || isDark ? "light" : "dark");
      return () => setStatusBarStyle(isDark ? "light" : "dark");
    }, [isLoggedIn, isDark]),
  );

  const [favorites, setFavorites] = useState<Vendor[]>([]);
  const [activeTab, setActiveTab] = useState<"profile" | "favorites">(
    "profile",
  );
  const [loadingFavs, setLoadingFavs] = useState(false);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const loadFavorites = useCallback(async () => {
    if (!user) return;
    setLoadingFavs(true);
    try {
      const favList = await ApiService.getFavorites(user.id);
      setFavorites(favList);
    } catch (e) {
      console.warn("Error loading favorites:", e);
    } finally {
      setLoadingFavs(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadFavorites();
      setEditName(user.full_name);
      setEditPhone(user.phone);
      setEditAvatar(user.avatar_url || "");
    }
  }, [user, loadFavorites]);

  const handlePickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Izin Ditolak",
        "Aplikasi memerlukan izin galeri untuk memilih foto profil.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setEditAvatar(result.assets[0].uri);
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert("Perhatian", "Nama lengkap wajib diisi.");
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({
        full_name: editName.trim(),
        phone: editPhone.trim(),
        avatar_url: editAvatar || undefined,
      });
      setEditModalVisible(false);
      Alert.alert("Berhasil", "Profil Anda telah diperbarui.");
    } catch (err: any) {
      Alert.alert("Gagal", err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Konfirmasi Keluar",
      "Apakah Anda yakin ingin keluar dari akun Realtime.Studio?",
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

  if (!user || role === "guest") {
    return (
      <SafeAreaView
        edges={["top"]}
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <View style={styles.guestContainer}>
          <GradientBox
            colors={heroColors}
            direction="diagonal"
            style={[
              styles.guestIconCircle,
              {
                shadowColor: colors.primary,
                shadowOpacity: isDark ? 0.35 : 0.25,
              },
            ]}
          >
            <Ionicons name="person-outline" size={44} color="#FFFFFF" />
          </GradientBox>
          <Text style={[styles.guestTitle, { color: colors.text }]}>
            Halo, Pengunjung!
          </Text>
          <Text style={[styles.guestDesc, { color: colors.textSecondary }]}>
            Masuk atau daftar untuk mengakses fitur pesan realtime dengan
            vendor, menyimpan vendor favorit, dan mengelola profil Anda.
          </Text>

          <Button
            title="Masuk ke Akun"
            variant="primary"
            onPress={() => router.push("/(auth)/login")}
            style={styles.guestBtn}
          />

          <Button
            title="Daftar Akun Baru"
            variant="outline"
            onPress={() => router.push("/(auth)/register")}
            style={{ ...styles.guestBtn, marginTop: 10 }}
          />

          <View style={styles.guestMenuSection}>
            <TouchableOpacity
              onPress={() => router.push("/settings")}
              style={[
                styles.menuRow,
                {
                  backgroundColor: colors.card,
                  borderColor: isDark ? colors.border : colors.borderLight,
                },
              ]}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <Ionicons
                  name="settings-outline"
                  size={19}
                  color={colors.primary}
                />
              </View>
              <Text style={[styles.menuRowText, { color: colors.text }]}>
                Pengaturan & Tema Tampilan
              </Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/about")}
              style={[
                styles.menuRow,
                {
                  backgroundColor: colors.card,
                  borderColor: isDark ? colors.border : colors.borderLight,
                  marginTop: 10,
                },
              ]}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={19}
                  color={colors.primary}
                />
              </View>
              <Text style={[styles.menuRowText, { color: colors.text }]}>
                Tentang Aplikasi & Bantuan
              </Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const roleLabel =
    user.role === "admin"
      ? "ADMIN"
      : user.role === "vendor"
        ? "MITRA VENDOR"
        : "CUSTOMER";

  return (
    <View style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        style={{ backgroundColor: colors.background }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Spacing.xxl }}
      >
        {/* Hero Header biru selaras dengan Beranda, Vendor & Admin */}
        <GradientBox
          colors={heroColors}
          direction="diagonal"
          style={styles.heroBanner}
        >
          <BatikBackdrop />
          <View style={[styles.heroInner, { paddingTop: insets.top + 12 }]}>
            <View style={styles.heroTopRow}>
              <Text style={styles.brandMain}>
                Realtime<Text style={styles.brandDot}>.</Text>
                <Text style={styles.brandStudio}>Studio</Text>
              </Text>
              <View style={styles.roleBadgeHero}>
                <Text style={styles.roleBadgeHeroText}>{roleLabel}</Text>
              </View>
            </View>

            <View style={styles.heroProfileRow}>
              <View style={styles.avatarRingHero}>
                <SmartAvatar
                  uri={user.avatar_url}
                  name={user.full_name}
                  size={74}
                  tintBg={isDark ? "#233A68" : "#E6F0FF"}
                  tintFg={isDark ? "#F3F6FC" : "#1746B5"}
                />
              </View>

              <View style={styles.heroInfoCol}>
                <Text numberOfLines={1} style={styles.userNameHero}>
                  {user.full_name}
                </Text>
                <Text numberOfLines={1} style={styles.userContactHero}>
                  {user.phone?.trim()
                    ? user.phone
                    : "Nomor telepon belum diisi"}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setEditModalVisible(true)}
                  style={[
                    styles.editPillBtn,
                    {
                      backgroundColor: isDark ? "#FFFFFF1F" : "#FFFFFF",
                      borderColor: isDark ? "#FFFFFF38" : "transparent",
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Ubah Profil"
                >
                  <Ionicons
                    name="create-outline"
                    size={14}
                    color={isDark ? "#FFFFFF" : "#1746B5"}
                  />
                  <Text
                    style={[
                      styles.editPillText,
                      { color: isDark ? "#FFFFFF" : "#1746B5" },
                    ]}
                  >
                    Ubah Profil
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </GradientBox>

        {/* Segmented Tabs — rapi & selaras biru */}
        <View
          style={[
            styles.tabWrap,
            {
              backgroundColor: colors.card,
              borderColor: isDark ? colors.border : colors.borderLight,
              shadowColor: colors.shadow,
              shadowOpacity: isDark ? 0.25 : 0.08,
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => setActiveTab("profile")}
            style={[
              styles.tabItem,
              activeTab === "profile" && {
                backgroundColor: colors.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    activeTab === "profile" ? "#FFFFFF" : colors.textSecondary,
                  fontWeight: activeTab === "profile" ? "700" : "600",
                },
              ]}
            >
              Menu & Akun
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setActiveTab("favorites");
              loadFavorites();
            }}
            style={[
              styles.tabItem,
              activeTab === "favorites" && {
                backgroundColor: colors.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    activeTab === "favorites"
                      ? "#FFFFFF"
                      : colors.textSecondary,
                  fontWeight: activeTab === "favorites" ? "700" : "600",
                },
              ]}
            >
              Favorit Saya ({favorites.length})
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === "profile" && (
          <View style={styles.menuContainer}>
            {role === "vendor" && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.push("/(tabs)/vendor-dash")}
                style={[
                  styles.specialCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isDark
                      ? colors.primary + "55"
                      : colors.primary + "33",
                    shadowColor: colors.shadow,
                    shadowOpacity: isDark ? 0.2 : 0.06,
                  },
                ]}
              >
                <View
                  style={[
                    styles.menuIconBox,
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <Ionicons name="briefcase" size={19} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.specialTitle, { color: colors.text }]}>
                    Dashboard Usaha Vendor
                  </Text>
                  <Text
                    style={[
                      styles.specialSub,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Kelola profil usaha, paket/menu, portofolio & statistik
                  </Text>
                </View>
                <View
                  style={[
                    styles.chevronCircle,
                    { backgroundColor: colors.primaryLight },
                  ]}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.primary}
                  />
                </View>
              </TouchableOpacity>
            )}

            {role === "admin" && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.push("/(tabs)/admin-dash")}
                style={[
                  styles.specialCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isDark
                      ? colors.primary + "55"
                      : colors.primary + "33",
                    shadowColor: colors.shadow,
                    shadowOpacity: isDark ? 0.2 : 0.06,
                  },
                ]}
              >
                <View
                  style={[
                    styles.menuIconBox,
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <Ionicons name="shield-checkmark" size={19} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.specialTitle, { color: colors.text }]}>
                    Dashboard Administrator
                  </Text>
                  <Text
                    style={[
                      styles.specialSub,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Verifikasi vendor baru, kelola kategori & moderasi
                  </Text>
                </View>
                <View
                  style={[
                    styles.chevronCircle,
                    { backgroundColor: colors.primaryLight },
                  ]}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.primary}
                  />
                </View>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/settings")}
              style={[
                styles.menuRow,
                {
                  backgroundColor: colors.card,
                  borderColor: isDark ? colors.border : colors.borderLight,
                },
              ]}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <Ionicons
                  name="settings-outline"
                  size={19}
                  color={colors.primary}
                />
              </View>
              <Text style={[styles.menuRowText, { color: colors.text }]}>
                Pengaturan & Mode Tema
              </Text>
              <View
                style={[
                  styles.chevronCircle,
                  { backgroundColor: colors.surfaceMuted },
                ]}
              >
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={colors.textMuted}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/about")}
              style={[
                styles.menuRow,
                {
                  backgroundColor: colors.card,
                  borderColor: isDark ? colors.border : colors.borderLight,
                  marginTop: 10,
                },
              ]}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={19}
                  color={colors.primary}
                />
              </View>
              <Text style={[styles.menuRowText, { color: colors.text }]}>
                Tentang Aplikasi Realtime.Studio
              </Text>
              <View
                style={[
                  styles.chevronCircle,
                  { backgroundColor: colors.surfaceMuted },
                ]}
              >
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={colors.textMuted}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleLogout}
              style={[
                styles.logoutRow,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.danger + "40",
                  marginTop: 22,
                },
              ]}
            >
              <Ionicons
                name="log-out-outline"
                size={19}
                color={colors.danger}
              />
              <Text style={[styles.logoutText, { color: colors.danger }]}>
                Keluar dari Akun
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === "favorites" && (
          <View style={styles.favContainer}>
            {loadingFavs ? null : favorites.length === 0 ? (
              <EmptyState
                type="empty"
                title="Belum Ada Vendor Favorit"
                description="Simpan vendor yang menarik bagi Anda dengan menekan ikon hati di halaman detail vendor."
                actionTitle="Cari Vendor Sekarang"
                onAction={() => router.push("/(tabs)/search")}
              />
            ) : (
              favorites.map((v) => <VendorCard key={v.id} vendor={v} />)
            )}
          </View>
        )}
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editModalVisible} animationType="slide" transparent>
        <SafeAreaView
          style={[
            styles.editModalContainer,
            { backgroundColor: colors.overlay },
          ]}
        >
          <View
            style={[
              styles.editModalCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.editModalHeader}>
              <Text style={[styles.editModalTitle, { color: colors.text }]}>
                Ubah Data Profil
              </Text>
              <TouchableOpacity
                onPress={() => setEditModalVisible(false)}
                style={[
                  styles.modalCloseBtn,
                  { backgroundColor: colors.surfaceMuted },
                ]}
              >
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.avatarPickerContainer}>
                <SmartAvatar
                  uri={editAvatar}
                  name={editName || user.full_name}
                  size={84}
                  tintBg={isDark ? "#233A68" : "#E6F0FF"}
                  tintFg={isDark ? "#F3F6FC" : "#1746B5"}
                />
                <Button
                  title="Pilih Foto dari Galeri"
                  size="sm"
                  variant="outline"
                  icon={
                    <Ionicons
                      name="camera-outline"
                      size={16}
                      color={colors.primary}
                    />
                  }
                  onPress={handlePickAvatar}
                  style={{ marginTop: 10 }}
                />
              </View>

              <Input
                label="Nama Lengkap"
                required
                value={editName}
                onChangeText={setEditName}
              />

              <Input
                label="Nomor Telepon / WhatsApp"
                placeholder="misal: 081234567890"
                value={editPhone}
                onChangeText={setEditPhone}
                keyboardType="phone-pad"
              />

              <View style={styles.editModalButtons}>
                <Button
                  title="Batal"
                  variant="outline"
                  onPress={() => setEditModalVisible(false)}
                  style={{ flex: 1, marginRight: 8 }}
                />
                <Button
                  title="Simpan"
                  variant="primary"
                  loading={savingProfile}
                  onPress={handleSaveProfile}
                  style={{ flex: 1 }}
                />
              </View>
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  guestContainer: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: "center",
    alignItems: "center",
  },
  guestIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 4,
  },
  guestTitle: {
    fontSize: Typography.xxl,
    fontWeight: "800",
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  guestDesc: {
    fontSize: Typography.sm,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: Spacing.xl,
    maxWidth: 320,
  },
  guestBtn: { width: "100%", maxWidth: 320 },
  guestMenuSection: {
    width: "100%",
    maxWidth: 360,
    marginTop: Spacing.xxl,
  },
  heroBanner: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
    position: "relative",
  },
  heroInner: {
    paddingHorizontal: Spacing.base,
    paddingBottom: 42,
    zIndex: 2,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  brandMain: {
    color: "#FFFFFF",
    fontSize: Typography.lg + 1,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  brandDot: {
    color: "#FF9F8F",
    fontWeight: "900",
  },
  brandStudio: {
    color: "#FFFFFFEB",
    fontFamily: Platform.select({
      ios: "Georgia",
      android: "serif",
      default: "Georgia, serif",
    }),
    fontStyle: "italic",
    fontWeight: "400",
    letterSpacing: 0.2,
  },
  roleBadgeHero: {
    backgroundColor: "#FFFFFF24",
    borderWidth: 1,
    borderColor: "#FFFFFF3A",
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  roleBadgeHeroText: {
    color: "#FFFFFF",
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  heroProfileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md + 2,
  },
  avatarRingHero: {
    padding: 3,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: "#FFFFFF66",
  },
  heroInfoCol: {
    flex: 1,
    alignItems: "flex-start",
  },
  userNameHero: {
    color: "#FFFFFF",
    fontSize: Typography.xl,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  userContactHero: {
    color: "#FFFFFFCC",
    fontSize: Typography.xs + 1,
    marginTop: 2,
    marginBottom: 10,
  },
  editPillBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  editPillText: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
  tabWrap: {
    flexDirection: "row",
    marginHorizontal: Spacing.base,
    marginTop: -22,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    padding: 4,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 3,
    zIndex: 5,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: BorderRadius.full,
    alignItems: "center",
  },
  tabText: { fontSize: Typography.sm },
  menuContainer: { padding: Spacing.base },
  specialCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  specialTitle: {
    fontSize: Typography.base - 0.5,
    fontWeight: "800",
    marginBottom: 2,
  },
  specialSub: { fontSize: Typography.xs, lineHeight: 16 },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    minHeight: TouchTarget.minSize,
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  menuRowText: {
    fontSize: Typography.base - 0.5,
    fontWeight: "700",
    flex: 1,
    marginLeft: 12,
  },
  chevronCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    minHeight: TouchTarget.minSize,
  },
  logoutText: {
    fontSize: Typography.base,
    fontWeight: "800",
    marginLeft: 8,
  },
  favContainer: { padding: Spacing.base },
  editModalContainer: {
    flex: 1,
    justifyContent: "flex-end",
  },
  editModalCard: {
    borderTopLeftRadius: BorderRadius.xl + 4,
    borderTopRightRadius: BorderRadius.xl + 4,
    borderTopWidth: 1,
    padding: Spacing.xl,
    maxHeight: "85%",
  },
  editModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  editModalTitle: { fontSize: Typography.xl, fontWeight: "800" },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarPickerContainer: {
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  avatarPreview: { width: 84, height: 84, borderRadius: 42 },
  editModalButtons: {
    flexDirection: "row",
    marginTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
});
