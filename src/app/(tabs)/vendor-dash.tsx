import { VerificationBadge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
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
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function VendorDashboardScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, role, refreshVendorProfile } = useAuth();

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const v = await ApiService.getVendorByOwnerId(user.id);
      setVendor(v);
    } catch (e) {
      console.warn("Error loading vendor dashboard:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          style={[
            styles.header,
            { backgroundColor: colors.card, borderBottomColor: colors.border },
          ]}
        >
          <View>
            <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
              Dashboard Mitra Vendor
            </Text>
            <Text style={[styles.vendorTitle, { color: colors.text }]}>
              {vendor?.name || "Profil Usaha"}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/settings")}
            style={[styles.settingsBtn, { backgroundColor: colors.background }]}
          >
            <Ionicons name="settings-outline" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Verification Status Card (KF-20, KF-36) */}
        {vendor && (
          <View style={styles.sectionContainer}>
            <View
              style={[
                styles.statusBanner,
                {
                  backgroundColor:
                    vendor.verification_status === "verified"
                      ? colors.successLight
                      : vendor.verification_status === "rejected"
                        ? colors.dangerLight
                        : colors.warningLight,
                  borderColor:
                    vendor.verification_status === "verified"
                      ? colors.success
                      : vendor.verification_status === "rejected"
                        ? colors.danger
                        : colors.warning,
                },
              ]}
            >
              <View style={styles.statusHeaderRow}>
                <Text style={[styles.statusTitleLabel, { color: colors.text }]}>
                  STATUS AKUN USAHA:
                </Text>
                <VerificationBadge
                  status={vendor.verification_status}
                  size="md"
                />
              </View>

              <Text style={[styles.statusDescription, { color: colors.text }]}>
                {vendor.verification_status === "verified" &&
                  "Profil usaha Anda sudah diverifikasi aktif oleh Admin dan tampil di pencarian publik."}
                {vendor.verification_status === "pending" &&
                  "Profil usaha Anda sedang dalam antrean pemeriksaan oleh Administrator Realtime.Studio."}
                {vendor.verification_status === "rejected" &&
                  `Pengajuan ditolak. Alasan: "${vendor.rejection_reason || "Mohon lengkapi profil usaha Anda."}". Silakan perbarui profil Anda.`}
              </Text>

              {vendor.verification_status === "rejected" && (
                <Button
                  title="Perbaiki Profil Usaha"
                  size="sm"
                  variant="primary"
                  onPress={() => router.push("/(vendor)/edit-profile")}
                  style={{ marginTop: 8 }}
                />
              )}
            </View>
          </View>
        )}

        {/* Vendor Statistics Cards (KF-25) */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionHeading, { color: colors.text }]}>
            Ringkasan Kinerja Usaha
          </Text>
          <View style={styles.statsGrid}>
            <View
              style={[
                styles.statCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.statIconBox,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <Ionicons name="eye" size={22} color={colors.primary} />
              </View>
              <Text style={[styles.statNumber, { color: colors.text }]}>
                {vendor?.view_count || 0}
              </Text>
              <Text style={[styles.statTitle, { color: colors.textSecondary }]}>
                Total Dilihat
              </Text>
            </View>

            <View
              style={[
                styles.statCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.statIconBox,
                  { backgroundColor: colors.accent + "20" },
                ]}
              >
                <Ionicons name="star" size={22} color={colors.accent} />
              </View>
              <Text style={[styles.statNumber, { color: colors.text }]}>
                {(vendor?.rating_avg ?? 0).toFixed(1)}
              </Text>
              <Text style={[styles.statTitle, { color: colors.textSecondary }]}>
                Rating Usaha
              </Text>
            </View>

            <View
              style={[
                styles.statCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.statIconBox,
                  { backgroundColor: colors.successLight },
                ]}
              >
                <Ionicons name="chatbubbles" size={22} color={colors.success} />
              </View>
              <Text style={[styles.statNumber, { color: colors.text }]}>
                {vendor?.review_count || 0}
              </Text>
              <Text style={[styles.statTitle, { color: colors.textSecondary }]}>
                Ulasan Klien
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Management Actions (KF-20) */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionHeading, { color: colors.text }]}>
            Kelola Profil & Layanan
          </Text>

          {/* Action 1: Edit Profile & Location (H-12) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push("/(vendor)/edit-profile")}
            style={[
              styles.actionRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.actionIcon,
                { backgroundColor: colors.primaryLight },
              ]}
            >
              <Ionicons
                name="business-outline"
                size={24}
                color={colors.primary}
              />
            </View>
            <View style={styles.actionTextCol}>
              <Text style={[styles.actionTitle, { color: colors.text }]}>
                Profil Usaha & Lokasi (H-12)
              </Text>
              <Text style={[styles.actionSub, { color: colors.textSecondary }]}>
                Nama, deskripsi, spesifikasi, area layanan & jam buka
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          {/* Action 2: Manage Packages & Menus (H-13) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push("/(vendor)/packages")}
            style={[
              styles.actionRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.actionIcon,
                { backgroundColor: colors.successLight },
              ]}
            >
              <Ionicons
                name="pricetags-outline"
                size={24}
                color={colors.success}
              />
            </View>
            <View style={styles.actionTextCol}>
              <Text style={[styles.actionTitle, { color: colors.text }]}>
                Daftar Menu & Paket (H-13)
              </Text>
              <Text style={[styles.actionSub, { color: colors.textSecondary }]}>
                Atur paket rias, menu katering, harga Rupiah, dan foto
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          {/* Action 3: Manage Portfolio Photos (H-14) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push("/(vendor)/portfolio")}
            style={[
              styles.actionRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.actionIcon,
                { backgroundColor: colors.warningLight },
              ]}
            >
              <Ionicons
                name="images-outline"
                size={24}
                color={colors.warning}
              />
            </View>
            <View style={styles.actionTextCol}>
              <Text style={[styles.actionTitle, { color: colors.text }]}>
                Foto Galeri Portofolio (H-14)
              </Text>
              <Text style={[styles.actionSub, { color: colors.textSecondary }]}>
                Unggah dokumentasi hasil kerja dan testimoni acara
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          {/* Action 4: Chat Masuk (H-07) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push("/(tabs)/chats")}
            style={[
              styles.actionRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.actionIcon,
                { backgroundColor: colors.primaryLight },
              ]}
            >
              <Ionicons
                name="chatbubbles-outline"
                size={24}
                color={colors.primary}
              />
            </View>
            <View style={styles.actionTextCol}>
              <Text style={[styles.actionTitle, { color: colors.text }]}>
                Pesan Masuk Klien (H-07)
              </Text>
              <Text style={[styles.actionSub, { color: colors.textSecondary }]}>
                Balas pesan dan pertanyaan calon pelanggan realtime
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {/* View Public Profile Link */}
        {vendor && (
          <View style={styles.bottomLinkContainer}>
            <Button
              title="Lihat Tampilan Publik Profil Saya (H-04)"
              variant="outline"
              icon={
                <Ionicons name="eye-outline" size={18} color={colors.primary} />
              }
              onPress={() => router.push(`/vendor/${vendor.id}`)}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerSub: {
    fontSize: Typography.xs,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  vendorTitle: {
    fontSize: Typography.xl,
    fontWeight: "800",
    marginTop: 2,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionContainer: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.md,
  },
  statusBanner: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
  },
  statusHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  statusTitleLabel: {
    fontSize: Typography.xs,
    fontWeight: "800",
  },
  statusDescription: {
    fontSize: Typography.sm,
    lineHeight: 20,
  },
  sectionHeading: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginBottom: Spacing.sm,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginHorizontal: 4,
    alignItems: "center",
  },
  statIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  statNumber: {
    fontSize: Typography.lg,
    fontWeight: "800",
  },
  statTitle: {
    fontSize: Typography.xs,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
    minHeight: TouchTarget.minSize,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTextCol: {
    flex: 1,
    marginLeft: 12,
  },
  actionTitle: {
    fontSize: Typography.base,
    fontWeight: "700",
  },
  actionSub: {
    fontSize: Typography.xs,
    marginTop: 2,
  },
  bottomLinkContainer: {
    padding: Spacing.base,
    marginBottom: Spacing.xxl,
  },
});
