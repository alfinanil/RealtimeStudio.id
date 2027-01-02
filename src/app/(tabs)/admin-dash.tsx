import { BatikBackdrop } from "@/components/common/BatikBackdrop";
import { EmptyState } from "@/components/common/EmptyState";
import { GradientBox } from "@/components/common/GradientBox";
import {
  BorderRadius,
  getCategoryPalette,
  Spacing,
  Typography,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
  Platform,
  RefreshControl,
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

export default function AdminDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const { role, user } = useAuth();

  const [pendingCount, setPendingCount] = useState(0);
  const [totalVendors, setTotalVendors] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadMetrics = useCallback(async () => {
    try {
      const [pending, vendors, users, reviews] = await Promise.all([
        ApiService.getPendingVendors(),
        ApiService.getVendors(),
        ApiService.getAllUsers(),
        ApiService.getAllReviewsForAdmin(),
      ]);
      setPendingCount(pending.length);
      setTotalVendors(vendors.length);
      setTotalUsers(users.length);
      setTotalReviews(reviews.length);
    } catch (e) {
      console.warn("Error loading admin metrics:", e);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light");
      loadMetrics();
      return () => setStatusBarStyle(isDark ? "light" : "dark");
    }, [isDark, loadMetrics]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadMetrics();
  };

  if (role !== "admin") {
    return (
      <SafeAreaView
        edges={["top"]}
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <EmptyState
          type="error"
          title="Akses Terbatas"
          description="Halaman ini hanya dapat diakses oleh Administrator sistem."
          actionTitle="Ke Beranda"
          onAction={() => router.replace("/(tabs)")}
        />
      </SafeAreaView>
    );
  }

  const heroColors: [string, string] = isDark
    ? ["#172D56", "#0F1D3A"]
    : ["#246BFD", "#1746B5"];

  const palette = getCategoryPalette(isDark);
  const firstName = user?.full_name?.split(" ")[0];

  const metrics: Array<{
    label: string;
    value: number;
    icon: keyof typeof Ionicons.glyphMap;
    tone: { bg: string; fg: string };
  }> = [
    {
      label: "Pending",
      value: pendingCount,
      icon: "hourglass-outline",
      tone: palette[4],
    },
    {
      label: "Vendor Aktif",
      value: totalVendors,
      icon: "checkmark-circle-outline",
      tone: palette[3],
    },
    {
      label: "Total Akun",
      value: totalUsers,
      icon: "people-outline",
      tone: palette[0],
    },
    {
      label: "Ulasan",
      value: totalReviews,
      icon: "star-outline",
      tone: palette[1],
    },
  ];

  const actions: Array<{
    title: string;
    sub: string;
    icon: keyof typeof Ionicons.glyphMap;
    tone: { bg: string; fg: string };
    badge?: string;
    badgeAccent?: boolean;
    href: string;
  }> = [
    {
      title: "Verifikasi & Kelola Vendor",
      sub: "Setujui, tolak dengan alasan, atau nonaktifkan vendor",
      icon: "shield-checkmark-outline",
      tone: palette[4],
      badge: pendingCount > 0 ? `${pendingCount} antre` : undefined,
      badgeAccent: pendingCount > 0,
      href: "/(admin)/verify-vendors",
    },
    {
      title: "Kelola Kategori Vendor",
      sub: "Tambah, ubah nama/ikon, dan hapus kategori kosong",
      icon: "grid-outline",
      tone: palette[0],
      href: "/(admin)/categories",
    },
    {
      title: "Kelola Akun & Moderasi Ulasan",
      sub: "Atur status akun dan sembunyikan komentar tidak pantas",
      icon: "lock-closed-outline",
      tone: palette[1],
      href: "/(admin)/moderation",
    },
  ];

  return (
    <View style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor="#FFFFFF"
            progressViewOffset={insets.top + 12}
          />
        }
      >
        {/* Header Brand Card senada Customer & Vendor (Batik Kawung merata) */}
        <GradientBox
          colors={heroColors}
          direction="diagonal"
          style={styles.heroCard}
        >
          <BatikBackdrop />
          <View
            style={[
              styles.heroInner,
              { paddingTop: insets.top + Spacing.sm },
            ]}
          >
            <View style={styles.topRow}>
              <View style={styles.brandRow}>
                <Text style={styles.brandMain}>
                  Realtime<Text style={styles.brandDot}>.</Text>
                  <Text style={styles.brandStudio}>Studio</Text>
                </Text>
                <View style={styles.adminTag}>
                  <Text style={styles.adminTagText}>Admin</Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => router.push("/settings")}
                style={styles.glassBtn}
                accessibilityRole="button"
                accessibilityLabel="Pengaturan"
              >
                <Ionicons name="settings-outline" size={19} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <Text style={styles.headline}>
              {firstName ? `Halo, ${firstName}` : "Dashboard Admin"}
            </Text>
            <Text style={styles.subtitle}>
              Pantau aktivitas platform, kurasi vendor, dan jaga kualitas
              ulasan.
            </Text>
          </View>
        </GradientBox>

        {/* Kartu Ringkasan 4 Metrik Mengambang */}
        <View style={styles.kpiWrap}>
          <View
            style={[
              styles.kpiCard,
              {
                backgroundColor: colors.card,
                borderColor: isDark ? colors.border : colors.borderLight,
                shadowColor: colors.shadow,
                shadowOpacity: isDark ? 0.35 : 0.1,
              },
            ]}
          >
            {metrics.map((m, idx) => (
              <View
                key={m.label}
                style={[
                  styles.kpiItem,
                  idx > 0 && {
                    borderLeftWidth: 1,
                    borderLeftColor: colors.borderLight,
                  },
                ]}
              >
                <View
                  style={[
                    styles.kpiIcon,
                    { backgroundColor: m.tone.bg },
                  ]}
                >
                  <Ionicons name={m.icon} size={16} color={m.tone.fg} />
                </View>
                <Text style={[styles.kpiValue, { color: colors.text }]}>
                  {m.value}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.kpiLabel, { color: colors.textSecondary }]}
                >
                  {m.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Banner Peringatan Pending Verification */}
        {pendingCount > 0 && (
          <View style={styles.section}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push("/(admin)/verify-vendors")}
              style={[
                styles.alertCard,
                {
                  backgroundColor: colors.warningLight,
                  borderColor: colors.warning + "66",
                },
              ]}
            >
              <View
                style={[
                  styles.alertIcon,
                  { backgroundColor: colors.warning },
                ]}
              >
                <Ionicons name="time" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.alertContent}>
                <Text style={[styles.alertTitle, { color: colors.text }]}>
                  {pendingCount} vendor menunggu verifikasi
                </Text>
                <Text
                  style={[styles.alertSub, { color: colors.textSecondary }]}
                >
                  Ketuk untuk memeriksa profil & menyetujui pendaftaran baru.
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.warning}
              />
            </TouchableOpacity>
          </View>
        )}

        {/* Menu Administrasi */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Menu Administrasi
          </Text>

          <View style={styles.actionList}>
            {actions.map((item) => (
              <TouchableOpacity
                key={item.title}
                activeOpacity={0.82}
                onPress={() => router.push(item.href as any)}
                style={[
                  styles.menuCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isDark ? colors.border : colors.borderLight,
                    shadowColor: colors.shadow,
                    shadowOpacity: isDark ? 0.25 : 0.06,
                  },
                ]}
              >
                <View
                  style={[
                    styles.menuIconBox,
                    {
                      backgroundColor: item.tone.bg,
                      borderColor: isDark
                        ? item.tone.fg + "33"
                        : item.tone.fg + "18",
                    },
                  ]}
                >
                  <Ionicons name={item.icon} size={22} color={item.tone.fg} />
                </View>

                <View style={styles.menuBody}>
                  <View style={styles.menuTitleRow}>
                    <Text
                      numberOfLines={1}
                      style={[styles.menuTitle, { color: colors.text }]}
                    >
                      {item.title}
                    </Text>
                    {item.badge && (
                      <View
                        style={[
                          styles.badgePill,
                          { backgroundColor: colors.accent },
                        ]}
                      >
                        <Text style={styles.badgeText}>{item.badge}</Text>
                      </View>
                    )}
                  </View>
                  <Text
                    numberOfLines={2}
                    style={[styles.menuSub, { color: colors.textSecondary }]}
                  >
                    {item.sub}
                  </Text>
                </View>

                <View
                  style={[
                    styles.chevronCircle,
                    { backgroundColor: colors.surfaceMuted },
                  ]}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.textSecondary}
                  />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xl },

  heroCard: {
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    position: "relative",
    overflow: "hidden",
  },
  heroInner: {
    paddingHorizontal: Spacing.base,
    paddingBottom: 50,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md + 2,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  brandMain: {
    color: "#FFFFFF",
    fontSize: Typography.lg + 1,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  brandDot: { color: "#FF9F8F", fontWeight: "900" },
  brandStudio: {
    color: "#FFFFFFEB",
    fontFamily: Platform.select({
      ios: "Georgia",
      android: "serif",
      default: "Georgia, serif",
    }),
    fontStyle: "italic",
    fontWeight: "400",
  },
  adminTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    backgroundColor: "#FFFFFF24",
    borderWidth: 1,
    borderColor: "#FFFFFF36",
  },
  adminTagText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  glassBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF22",
    borderWidth: 1,
    borderColor: "#FFFFFF30",
    alignItems: "center",
    justifyContent: "center",
  },
  headline: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  subtitle: {
    color: "#FFFFFFD4",
    fontSize: Typography.xs + 1,
    marginTop: 4,
    lineHeight: 18,
    maxWidth: 320,
  },

  kpiWrap: {
    paddingHorizontal: Spacing.base,
    marginTop: -28,
  },
  kpiCard: {
    flexDirection: "row",
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    paddingVertical: Spacing.md,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 18,
    elevation: 5,
  },
  kpiItem: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 4,
    gap: 2,
  },
  kpiIcon: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  kpiValue: {
    fontSize: Typography.lg,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  kpiLabel: {
    fontSize: 10.5,
    fontWeight: "600",
  },

  section: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: "800",
    letterSpacing: -0.25,
    marginBottom: Spacing.sm + 2,
  },
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md + 2,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  alertContent: { flex: 1 },
  alertTitle: {
    fontSize: Typography.sm + 0.5,
    fontWeight: "800",
  },
  alertSub: {
    fontSize: Typography.xs,
    marginTop: 2,
    lineHeight: 16,
  },
  actionList: {
    gap: Spacing.sm + 2,
  },
  menuCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md + 2,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 12,
    elevation: 2,
  },
  menuIconBox: {
    width: 46,
    height: 46,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  menuBody: {
    flex: 1,
  },
  menuTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  menuTitle: {
    flexShrink: 1,
    fontSize: Typography.base - 0.5,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  badgePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  menuSub: {
    fontSize: Typography.xs,
    marginTop: 2,
    lineHeight: 17,
  },
  chevronCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
});
