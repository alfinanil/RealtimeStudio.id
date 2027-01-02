import { BatikBackdrop } from "@/components/common/BatikBackdrop";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { GradientBox } from "@/components/common/GradientBox";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import {
  BorderRadius,
  formatRupiah,
  getCategoryPalette,
  Spacing,
  Typography,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useChat } from "@/context/ChatContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { Vendor } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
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

export default function VendorDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const { user, role, refreshVendorProfile } = useAuth();
  const { unreadCount } = useChat();

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [packageCount, setPackageCount] = useState<number>(0);
  const [photoCount, setPhotoCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const v = await ApiService.getVendorByOwnerId(user.id);
      setVendor(v);
      if (v) {
        const [items, photos] = await Promise.all([
          ApiService.getVendorItems(v.id),
          ApiService.getVendorPhotos(v.id),
        ]);
        setPackageCount(items.length);
        setPhotoCount(photos.length);
      }
    } catch (e) {
      console.warn("Error loading vendor dashboard:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light");
      loadData();
      return () => setStatusBarStyle(isDark ? "light" : "dark");
    }, [isDark, loadData]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    refreshVendorProfile();
    loadData();
  };

  if (role !== "vendor") {
    return (
      <SafeAreaView
        edges={["top"]}
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <EmptyState
          type="error"
          title="Akses Terbatas"
          description="Halaman ini hanya dapat diakses oleh akun dengan peran Vendor."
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
  const statusConfig =
    vendor?.verification_status === "verified"
      ? {
          label: "Terverifikasi",
          icon: "checkmark-circle" as const,
          bg: "#FFFFFF24",
          border: "#FFFFFF38",
          color: "#FFFFFF",
        }
      : vendor?.verification_status === "rejected"
        ? {
            label: "Perlu Perbaikan",
            icon: "alert-circle" as const,
            bg: "#FB718533",
            border: "#FB718566",
            color: "#FFE4E6",
          }
        : {
            label: "Menunggu Verifikasi",
            icon: "time" as const,
            bg: "#FBBF2433",
            border: "#FBBF2466",
            color: "#FEF3C7",
          };

  const quickActions: Array<{
    title: string;
    sub: string;
    icon: keyof typeof Ionicons.glyphMap;
    tone: { bg: string; fg: string };
    badge?: string;
    badgeAccent?: boolean;
    onPress: () => void;
  }> = [
    {
      title: "Profil & Lokasi",
      sub: "Nama, area & jam buka",
      icon: "business-outline",
      tone: palette[0],
      onPress: () => router.push("/(vendor)/edit-profile"),
    },
    {
      title: "Menu & Paket",
      sub: "Harga & detail layanan",
      icon: "pricetags-outline",
      tone: palette[3],
      badge: `${packageCount} paket`,
      onPress: () => router.push("/(vendor)/packages"),
    },
    {
      title: "Galeri Portofolio",
      sub: "Foto hasil dokumentasi",
      icon: "images-outline",
      tone: palette[4],
      badge: `${photoCount} foto`,
      onPress: () => router.push("/(vendor)/portfolio"),
    },
    {
      title: "Pesan Klien",
      sub: "Balas chat pelanggan",
      icon: "chatbubbles-outline",
      tone: palette[1],
      badge: unreadCount > 0 ? `${unreadCount} baru` : undefined,
      badgeAccent: unreadCount > 0,
      onPress: () => router.push("/(tabs)/chats"),
    },
  ];

  const isIncomplete =
    !!vendor &&
    (!vendor.cover_url ||
      !vendor.description ||
      packageCount === 0 ||
      photoCount === 0);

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
        {/* Header Brand Card senada dengan Beranda Customer (Batik Kawung merata) */}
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

          {/* Top Bar */}
          <View style={styles.topRow}>
            <View style={styles.brandRow}>
              <Text style={styles.brandMain}>
                Realtime<Text style={styles.brandDot}>.</Text>
                <Text style={styles.brandStudio}>Studio</Text>
              </Text>
              <View style={styles.partnerTag}>
                <Text style={styles.partnerTagText}>Mitra</Text>
              </View>
            </View>

            <View style={styles.headerBtns}>
              {vendor && (
                <TouchableOpacity
                  onPress={() => router.push(`/vendor/${vendor.id}`)}
                  style={styles.glassBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Lihat profil publik saya"
                >
                  <Ionicons name="eye-outline" size={19} color="#FFFFFF" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => router.push("/settings")}
                style={styles.glassBtn}
                accessibilityRole="button"
                accessibilityLabel="Pengaturan"
              >
                <Ionicons name="settings-outline" size={19} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Identitas Usaha */}
          <View style={styles.identityRow}>
            <View style={styles.avatarRing}>
              <SmartAvatar
                uri={vendor?.cover_url}
                name={vendor?.name || user?.full_name || "Vendor"}
                size={56}
              />
            </View>

            <View style={styles.identityText}>
              <Text numberOfLines={1} style={styles.vendorName}>
                {vendor?.name || "Profil Usaha"}
              </Text>
              <Text numberOfLines={1} style={styles.vendorMeta}>
                {vendor
                  ? `${vendor.category_name || "Vendor Acara"} • ${vendor.city}`
                  : "Kelola profil dan layanan usahamu"}
              </Text>
              {vendor && (
                <View
                  style={[
                    styles.statusChip,
                    {
                      backgroundColor: statusConfig.bg,
                      borderColor: statusConfig.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={statusConfig.icon}
                    size={12}
                    color={statusConfig.color}
                  />
                  <Text
                    style={[
                      styles.statusChipText,
                      { color: statusConfig.color },
                    ]}
                  >
                    {statusConfig.label}
                  </Text>
                </View>
              )}
            </View>
          </View>
          </View>
        </GradientBox>

        {/* Kartu Ringkasan Kinerja (mengambang di tepi bawah header) */}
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
            <View style={styles.kpiItem}>
              <View
                style={[
                  styles.kpiIconCircle,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <Ionicons
                  name="eye-outline"
                  size={17}
                  color={colors.primary}
                />
              </View>
              <Text style={[styles.kpiValue, { color: colors.text }]}>
                {vendor?.view_count || 0}
              </Text>
              <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
                Dilihat
              </Text>
            </View>

            <View
              style={[
                styles.kpiDivider,
                { backgroundColor: colors.borderLight },
              ]}
            />

            <View style={styles.kpiItem}>
              <View
                style={[
                  styles.kpiIconCircle,
                  { backgroundColor: colors.warningLight },
                ]}
              >
                <Ionicons name="star" size={16} color={colors.star} />
              </View>
              <Text style={[styles.kpiValue, { color: colors.text }]}>
                {(vendor?.rating_avg ?? 0).toFixed(1)}
              </Text>
              <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
                Rating
              </Text>
            </View>

            <View
              style={[
                styles.kpiDivider,
                { backgroundColor: colors.borderLight },
              ]}
            />

            <View style={styles.kpiItem}>
              <View
                style={[
                  styles.kpiIconCircle,
                  { backgroundColor: colors.successLight },
                ]}
              >
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={16}
                  color={colors.success}
                />
              </View>
              <Text style={[styles.kpiValue, { color: colors.text }]}>
                {vendor?.review_count || 0}
              </Text>
              <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
                Ulasan
              </Text>
            </View>
          </View>
        </View>

        {loading && !vendor ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginVertical: 32 }}
          />
        ) : (
          <>
            {/* Banner peringatan hanya muncul saat pending / ditolak */}
            {vendor && vendor.verification_status !== "verified" && (
              <View style={styles.section}>
                <View
                  style={[
                    styles.noticeCard,
                    {
                      backgroundColor:
                        vendor.verification_status === "rejected"
                          ? colors.dangerLight
                          : colors.warningLight,
                      borderColor:
                        vendor.verification_status === "rejected"
                          ? colors.danger + "55"
                          : colors.warning + "55",
                    },
                  ]}
                >
                  <Ionicons
                    name={
                      vendor.verification_status === "rejected"
                        ? "alert-circle"
                        : "time"
                    }
                    size={22}
                    color={
                      vendor.verification_status === "rejected"
                        ? colors.danger
                        : colors.warning
                    }
                  />
                  <View style={styles.noticeBody}>
                    <Text
                      style={[styles.noticeTitle, { color: colors.text }]}
                    >
                      {vendor.verification_status === "rejected"
                        ? "Pengajuan Perlu Diperbaiki"
                        : "Profil Sedang Ditinjau"}
                    </Text>
                    <Text
                      style={[
                        styles.noticeText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {vendor.verification_status === "rejected"
                        ? vendor.rejection_reason ||
                          "Mohon lengkapi kembali data dan foto profil usahamu."
                        : "Tim Realtime.Studio sedang memeriksa profil usahamu agar segera tampil di pencarian."}
                    </Text>
                    {vendor.verification_status === "rejected" && (
                      <Button
                        title="Perbaiki Profil Usaha"
                        size="sm"
                        variant="danger"
                        onPress={() => router.push("/(vendor)/edit-profile")}
                        style={{ marginTop: 10, alignSelf: "flex-start" }}
                      />
                    )}
                  </View>
                </View>
              </View>
            )}

            {/* Menu Kelola Usaha — Grid 2x2 lebih hidup & rapi */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Kelola Usaha
                </Text>
                <TouchableOpacity
                  onPress={() => router.push("/(tabs)/manage")}
                  style={styles.seeAllRow}
                >
                  <Text
                    style={[styles.seeAllText, { color: colors.primary }]}
                  >
                    Semua
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={13}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.menuGrid}>
                {quickActions.map((item) => (
                  <TouchableOpacity
                    key={item.title}
                    activeOpacity={0.82}
                    onPress={item.onPress}
                    style={[
                      styles.gridTile,
                      {
                        backgroundColor: colors.card,
                        borderColor: isDark
                          ? colors.border
                          : colors.borderLight,
                        shadowColor: colors.shadow,
                        shadowOpacity: isDark ? 0.25 : 0.06,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={item.title}
                  >
                    <View style={styles.tileTopRow}>
                      <View
                        style={[
                          styles.tileIconBox,
                          {
                            backgroundColor: item.tone.bg,
                            borderColor: isDark
                              ? item.tone.fg + "33"
                              : item.tone.fg + "18",
                          },
                        ]}
                      >
                        <Ionicons
                          name={item.icon}
                          size={21}
                          color={item.tone.fg}
                        />
                      </View>
                      {item.badge && (
                        <View
                          style={[
                            styles.tileBadge,
                            {
                              backgroundColor: item.badgeAccent
                                ? colors.accent
                                : colors.surfaceMuted,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.tileBadgeText,
                              {
                                color: item.badgeAccent
                                  ? "#FFFFFF"
                                  : colors.textSecondary,
                              },
                            ]}
                          >
                            {item.badge}
                          </Text>
                        </View>
                      )}
                    </View>

                    <Text
                      numberOfLines={1}
                      style={[styles.tileTitle, { color: colors.text }]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.tileSub,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {item.sub}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Kartu Pratinjau Profil Publik */}
            {vendor && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Pratinjau Profil Publik
                </Text>

                <View
                  style={[
                    styles.previewCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: isDark
                        ? colors.border
                        : colors.borderLight,
                      shadowColor: colors.shadow,
                      shadowOpacity: isDark ? 0.28 : 0.07,
                    },
                  ]}
                >
                  <View style={styles.previewTop}>
                    {vendor.cover_url ? (
                      <Image
                        source={{ uri: vendor.cover_url }}
                        style={styles.previewCover}
                        resizeMode="cover"
                      />
                    ) : (
                      <View
                        style={[
                          styles.previewCover,
                          styles.previewCoverEmpty,
                          { backgroundColor: colors.primaryLight },
                        ]}
                      >
                        <Ionicons
                          name="image-outline"
                          size={24}
                          color={colors.primary}
                        />
                      </View>
                    )}

                    <View style={styles.previewInfo}>
                      <Text
                        numberOfLines={1}
                        style={[styles.previewName, { color: colors.text }]}
                      >
                        {vendor.name}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.previewPrice,
                          { color: colors.primary },
                        ]}
                      >
                        {vendor.price_min > 0
                          ? `Mulai ${formatRupiah(vendor.price_min)}`
                          : "Harga belum diatur"}
                      </Text>

                      <View style={styles.previewMetaRow}>
                        <Ionicons
                          name="location-outline"
                          size={13}
                          color={colors.textMuted}
                        />
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.previewMetaText,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {vendor.service_area || vendor.city}
                        </Text>
                      </View>
                      <View style={styles.previewMetaRow}>
                        <Ionicons
                          name="time-outline"
                          size={13}
                          color={colors.textMuted}
                        />
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.previewMetaText,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {vendor.opening_hours || "Jam belum diatur"}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.previewActions,
                      { borderTopColor: colors.borderLight },
                    ]}
                  >
                    <Button
                      title="Ubah Profil"
                      size="sm"
                      variant="outline"
                      icon={
                        <Ionicons
                          name="create-outline"
                          size={15}
                          color={colors.primary}
                        />
                      }
                      onPress={() => router.push("/(vendor)/edit-profile")}
                      style={{ flex: 1 }}
                    />
                    <Button
                      title="Lihat Publik"
                      size="sm"
                      variant="primary"
                      icon={
                        <Ionicons
                          name="eye-outline"
                          size={15}
                          color="#FFFFFF"
                        />
                      }
                      onPress={() => router.push(`/vendor/${vendor.id}`)}
                      style={{ flex: 1 }}
                    />
                  </View>
                </View>
              </View>
            )}

            {/* Tips singkat bila profil usaha belum lengkap */}
            {isIncomplete && (
              <View style={styles.section}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() =>
                    router.push(
                      packageCount === 0
                        ? "/(vendor)/packages"
                        : photoCount === 0
                          ? "/(vendor)/portfolio"
                          : "/(vendor)/edit-profile",
                    )
                  }
                  style={[
                    styles.tipCard,
                    {
                      backgroundColor: colors.primaryLight,
                      borderColor: colors.primary + "33",
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.tipIcon,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Ionicons name="bulb-outline" size={18} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.tipTitle, { color: colors.text }]}>
                      Lengkapi profil usahamu
                    </Text>
                    <Text
                      style={[
                        styles.tipDesc,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Tambahkan paket & foto portofolio agar makin dipercaya
                      calon klien.
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xl },

  // Header Brand Card dengan motif Batik Kawung merata ke seluruh tepi
  heroCard: {
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    position: "relative",
    overflow: "hidden",
  },
  heroInner: {
    paddingHorizontal: Spacing.base,
    paddingBottom: 48,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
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
  },
  partnerTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    backgroundColor: "#FFFFFF24",
    borderWidth: 1,
    borderColor: "#FFFFFF36",
  },
  partnerTagText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  headerBtns: {
    flexDirection: "row",
    gap: 8,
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
  identityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  avatarRing: {
    padding: 2.5,
    borderRadius: 32,
    backgroundColor: "#FFFFFF33",
    borderWidth: 1,
    borderColor: "#FFFFFF55",
  },
  identityText: {
    flex: 1,
    gap: 2,
  },
  vendorName: {
    color: "#FFFFFF",
    fontSize: Typography.xl,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  vendorMeta: {
    color: "#FFFFFFD1",
    fontSize: Typography.xs + 0.5,
    fontWeight: "500",
  },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    marginTop: 4,
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: "700",
  },

  // Floating KPI Card
  kpiWrap: {
    paddingHorizontal: Spacing.base,
    marginTop: -28,
  },
  kpiCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.sm,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 18,
    elevation: 5,
  },
  kpiItem: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  kpiIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  kpiValue: {
    fontSize: Typography.lg + 1,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  kpiLabel: {
    fontSize: 11.5,
    fontWeight: "600",
  },
  kpiDivider: {
    width: 1,
    height: 44,
  },

  // Sections
  section: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: "800",
    letterSpacing: -0.25,
    marginBottom: Spacing.sm + 2,
  },
  seeAllRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginBottom: Spacing.sm + 2,
  },
  seeAllText: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },

  // Pending / Rejected Banner
  noticeCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.md,
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  noticeBody: { flex: 1 },
  noticeTitle: {
    fontSize: Typography.sm + 1,
    fontWeight: "800",
  },
  noticeText: {
    fontSize: Typography.xs + 0.5,
    lineHeight: 19,
    marginTop: 2,
  },

  // 2x2 Action Grid
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: Spacing.md,
  },
  gridTile: {
    width: "48%",
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md + 2,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 2,
  },
  tileTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  tileIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tileBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  tileBadgeText: {
    fontSize: 10.5,
    fontWeight: "700",
  },
  tileTitle: {
    fontSize: Typography.base - 0.5,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  tileSub: {
    fontSize: Typography.xs,
    marginTop: 2,
  },

  // Preview Card
  previewCard: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.md + 2,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 14,
    elevation: 3,
  },
  previewTop: {
    flexDirection: "row",
    gap: Spacing.md,
    alignItems: "center",
  },
  previewCover: {
    width: 78,
    height: 78,
    borderRadius: BorderRadius.md,
  },
  previewCoverEmpty: {
    alignItems: "center",
    justifyContent: "center",
  },
  previewInfo: {
    flex: 1,
    gap: 2,
  },
  previewName: {
    fontSize: Typography.base,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  previewPrice: {
    fontSize: Typography.sm,
    fontWeight: "800",
  },
  previewMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  previewMetaText: {
    fontSize: Typography.xs,
    flex: 1,
  },
  previewActions: {
    flexDirection: "row",
    gap: Spacing.sm,
    borderTopWidth: 1,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
  },

  // Tips Card
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  tipIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  tipTitle: {
    fontSize: Typography.sm + 0.5,
    fontWeight: "800",
  },
  tipDesc: {
    fontSize: Typography.xs,
    lineHeight: 17,
    marginTop: 2,
  },
});
