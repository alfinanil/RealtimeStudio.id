import { FeaturedBadge, VerificationBadge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import {
  BorderRadius,
  Spacing,
  Typography,
  formatDate,
  formatRupiah
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useChat } from "@/context/ChatContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { Review, Vendor, VendorItem, VendorPhoto } from "@/types/database";
import {
  formatDistance,
  haversineKm,
  isValidCoordinate,
} from "@/utils/distance";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics"; // [HAPTICS] library lain #2
import * as Location from "expo-location"; // [LOKASI] library device access #1
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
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

type TabKey = "about" | "items" | "portfolio" | "reviews";

export default function VendorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const { user, role } = useAuth();
  const { startChatWithVendor } = useChat();

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [items, setItems] = useState<VendorItem[]>([]);
  const [photos, setPhotos] = useState<VendorPhoto[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isFav, setIsFav] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("about");
  const [loading, setLoading] = useState(true);
  const [startingChat, setStartingChat] = useState(false);

  // [LOKASI] jarak customer ke vendor; null = belum dihitung
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const loadVendorData = useCallback(async () => {
    if (!id) return;
    try {
      const [v, itemList, photoList, reviewList] = await Promise.all([
        ApiService.getVendorDetail(id),
        ApiService.getVendorItems(id),
        ApiService.getVendorPhotos(id),
        ApiService.getVendorReviews(id),
      ]);
      setVendor(v);
      setItems(itemList);
      setPhotos(photoList);
      setReviews(reviewList);

      if (user) {
        const favorited = await ApiService.isFavorited(user.id, id);
        setIsFav(favorited);
      }
    } catch (e) {
      console.warn("Load vendor detail error:", e);
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    loadVendorData();
  }, [loadVendorData]);

  const handleToggleFavorite = async () => {
    if (!user || role === "guest") {
      Alert.alert(
        "Perlu Masuk Akun",
        "Silakan masuk akun terlebih dahulu untuk menyimpan vendor ke daftar favorit Anda.",
        [
          { text: "Batal", style: "cancel" },
          { text: "Masuk Akun", onPress: () => router.push("/(auth)/login") },
        ],
      );
      return;
    }
    if (!vendor) return;

    try {
      const newState = await ApiService.toggleFavorite(user.id, vendor.id);
      setIsFav(newState);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (err: any) {
      Alert.alert("Gagal", err.message);
    }
  };

  // [LOKASI] Alur: minta izin -> ambil posisi pengguna -> hitung jarak (Haversine)
  const handleCheckDistance = async () => {
    if (!vendor || !isValidCoordinate(vendor.latitude, vendor.longitude))
      return;
    setLocationError(null);
    setLocating(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        setLocationError("Izin lokasi ditolak. Jarak tidak dapat dihitung.");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setDistanceKm(
        haversineKm(
          position.coords.latitude,
          position.coords.longitude,
          vendor.latitude,
          vendor.longitude,
        ),
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      console.warn("Check distance error:", e);
      setLocationError(
        "Gagal mengambil lokasi. Pastikan GPS aktif lalu coba lagi.",
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLocating(false);
    }
  };

  // [TELEPHONY] Normalisasi nomor Indonesia: 0812... / +62812... / 62812... -> 62812...
  const toIntlPhone = (raw: string): string => {
    const digits = raw.replace(/\D/g, "");
    if (digits.startsWith("62")) return digits;
    if (digits.startsWith("0")) return "62" + digits.slice(1);
    return "62" + digits;
  };

  // Buka aplikasi telepon (dialer) dengan nomor terisi; pengguna yang menekan "panggil".
  const handleCall = () => {
    if (!vendor?.contact_phone) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`tel:+${toIntlPhone(vendor.contact_phone)}`).catch(() =>
      Alert.alert(
        "Gagal",
        "Perangkat ini tidak dapat melakukan panggilan telepon.",
      ),
    );
  };

  const handleWhatsApp = () => {
    if (!vendor?.contact_phone) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const text = encodeURIComponent(
      `Halo, saya melihat ${vendor.name} di Realtime.Studio dan ingin bertanya.`,
    );
    Linking.openURL(
      `https://wa.me/${toIntlPhone(vendor.contact_phone)}?text=${text}`,
    ).catch(() => Alert.alert("Gagal", "Tidak dapat membuka WhatsApp."));
  };

  const handleOpenMap = () => {
    if (!vendor) return;
    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${vendor.latitude},${vendor.longitude}`,
    ).catch(() => Alert.alert("Gagal", "Tidak dapat membuka aplikasi peta."));
  };

  const handleStartChat = async () => {
    if (!user || role === "guest") {
      Alert.alert(
        "Perlu Masuk Akun",
        "Silakan masuk sebagai Customer terlebih dahulu untuk menghubungi vendor via chat realtime.",
        [
          { text: "Batal", style: "cancel" },
          { text: "Masuk Akun", onPress: () => router.push("/(auth)/login") },
        ],
      );
      return;
    }

    if (!vendor) return;

    setStartingChat(true);
    try {
      const convId = await startChatWithVendor(vendor.id);
      router.push(`/chat/${convId}`);
    } catch (err: any) {
      Alert.alert("Kesalahan", err.message);
    } finally {
      setStartingChat(false);
    }
  };

  const handleAddReview = () => {
    if (!user || role === "guest") {
      Alert.alert(
        "Perlu Masuk Akun",
        "Silakan masuk sebagai Customer untuk memberikan ulasan dan rating pada vendor ini.",
        [
          { text: "Batal", style: "cancel" },
          { text: "Masuk Akun", onPress: () => router.push("/(auth)/login") },
        ],
      );
      return;
    }
    if (!vendor) return;
    router.push(`/review/${vendor.id}`);
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!vendor) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <EmptyState
          type="error"
          title="Vendor Tidak Ditemukan"
          description="Profil vendor ini tidak tersedia atau sudah tidak aktif."
          actionTitle="Kembali"
          onAction={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
      >
        {/* Cover Hero with Floating Controls */}
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: vendor.cover_url }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <SafeAreaView edges={["top"]} style={styles.heroOverlay}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={[
                styles.floatingCircleBtn,
                { backgroundColor: "#00000070" },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
            >
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleToggleFavorite}
              style={[
                styles.floatingCircleBtn,
                { backgroundColor: "#00000070" },
              ]}
              accessibilityRole="button"
              accessibilityLabel={
                isFav ? "Hapus dari favorit" : "Simpan ke favorit"
              }
            >
              <Ionicons
                name={isFav ? "heart" : "heart-outline"}
                size={24}
                color={isFav ? colors.danger : "#FFFFFF"}
              />
            </TouchableOpacity>
          </SafeAreaView>
        </View>

        {/* Vendor Header Information */}
        <View
          style={[
            styles.headerCard,
            { backgroundColor: colors.card, borderBottomColor: colors.border },
          ]}
        >
          <View style={styles.badgeRow}>
            <VerificationBadge status={vendor.verification_status} size="md" />
            {vendor.is_featured && <FeaturedBadge />}
            <Text
              style={[
                styles.categoryTag,
                { color: colors.primary, backgroundColor: colors.primaryLight },
              ]}
            >
              {vendor.category_name}
            </Text>
          </View>

          <Text style={[styles.vendorTitle, { color: colors.text }]}>
            {vendor.name}
          </Text>

          <View style={styles.metaRow}>
            <Ionicons name="location" size={16} color={colors.primary} />
            <Text
              style={[styles.locationText, { color: colors.textSecondary }]}
            >
              {vendor.city} • {vendor.address}
            </Text>
          </View>

          <View style={styles.statsBar}>
            <View style={styles.statItem}>
              <View style={styles.statIconRow}>
                <Ionicons name="star" size={16} color={colors.accent} />
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {(vendor.rating_avg ?? 0).toFixed(1)}
                </Text>
              </View>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                {vendor.review_count || 0} Ulasan
              </Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <View style={styles.statIconRow}>
                <Ionicons name="eye-outline" size={16} color={colors.primary} />
                <Text style={[styles.statValue, { color: colors.text }]}>
                  {vendor.view_count || 1}
                </Text>
              </View>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Dilihat
              </Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <View style={styles.statIconRow}>
                <Ionicons
                  name="time-outline"
                  size={16}
                  color={colors.success}
                />
                <Text style={[styles.statValue, { color: colors.text }]}>
                  Aktif
                </Text>
              </View>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                {vendor.opening_hours.split(":")[0]}
              </Text>
            </View>
          </View>
        </View>

        {/* Tab Navigation */}
        <View
          style={[
            styles.tabBar,
            { backgroundColor: colors.card, borderBottomColor: colors.border },
          ]}
        >
          {[
            { key: "about", label: "Tentang" },
            { key: "items", label: `Paket (${items.length})` },
            { key: "portfolio", label: `Galeri (${photos.length})` },
            { key: "reviews", label: `Ulasan (${reviews.length})` },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setActiveTab(tab.key as TabKey)}
                style={[
                  styles.tabButton,
                  active && {
                    borderBottomColor: colors.primary,
                    borderBottomWidth: 2.5,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: active ? colors.primary : colors.textSecondary,
                      fontWeight: active ? "700" : "500",
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Tab Content */}
        <View style={styles.tabContentContainer}>
          {activeTab === "about" && (
            <View
              style={[
                styles.sectionCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sectionHeading, { color: colors.text }]}>
                Deskripsi Usaha
              </Text>
              <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
                {vendor.description}
              </Text>

              <Text
                style={[
                  styles.sectionHeading,
                  { color: colors.text, marginTop: Spacing.md },
                ]}
              >
                Spesifikasi Layanan
              </Text>
              <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
                {vendor.specification}
              </Text>

              <Text
                style={[
                  styles.sectionHeading,
                  { color: colors.text, marginTop: Spacing.md },
                ]}
              >
                Area Layanan & Jam Operasional
              </Text>
              <View style={styles.infoRow}>
                <Ionicons name="map-outline" size={18} color={colors.primary} />
                <Text style={[styles.infoText, { color: colors.text }]}>
                  Area: {vendor.service_area}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons
                  name="time-outline"
                  size={18}
                  color={colors.primary}
                />
                <Text style={[styles.infoText, { color: colors.text }]}>
                  {vendor.opening_hours}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons
                  name="call-outline"
                  size={18}
                  color={colors.primary}
                />
                <Text style={[styles.infoText, { color: colors.text }]}>
                  Kontak: {vendor.contact_phone}
                </Text>
              </View>
              {!!vendor.contact_phone && (
                <View style={styles.contactActions}>
                  <Button
                    title="Telepon"
                    variant="outline"
                    size="sm"
                    icon={
                      <Ionicons name="call" size={16} color={colors.primary} />
                    }
                    onPress={handleCall}
                    style={{ flex: 1, marginRight: 8 }}
                  />
                  <Button
                    title="WhatsApp"
                    variant="outline"
                    size="sm"
                    icon={
                      <Ionicons
                        name="logo-whatsapp"
                        size={16}
                        color={colors.primary}
                      />
                    }
                    onPress={handleWhatsApp}
                    style={{ flex: 1 }}
                  />
                </View>
              )}

              {/* [LOKASI] Jarak dari customer ke vendor, hanya jika vendor sudah mengisi koordinat */}
              {isValidCoordinate(vendor.latitude, vendor.longitude) && (
                <View
                  style={[
                    styles.locCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.infoRow}>
                    <Ionicons
                      name="location"
                      size={18}
                      color={colors.primary}
                    />
                    <Text style={[styles.infoText, { color: colors.text }]}>
                      {distanceKm !== null
                        ? `± ${formatDistance(distanceKm)} dari lokasi Anda`
                        : "Lokasi usaha tersedia di peta"}
                    </Text>
                  </View>
                  {locationError && (
                    <Text style={[styles.locError, { color: colors.danger }]}>
                      {locationError}
                    </Text>
                  )}
                  <View style={styles.locActions}>
                    <Button
                      title={locating ? "Menghitung..." : "Hitung Jarak"}
                      variant="outline"
                      size="sm"
                      loading={locating}
                      disabled={locating}
                      onPress={handleCheckDistance}
                      style={{ flex: 1, marginRight: 8 }}
                    />
                    <Button
                      title="Buka di Peta"
                      variant="outline"
                      size="sm"
                      onPress={handleOpenMap}
                      style={{ flex: 1 }}
                    />
                  </View>
                </View>
              )}
            </View>
          )}

          {activeTab === "items" && (
            <View>
              {items.length === 0 ? (
                <EmptyState
                  title="Belum Ada Paket"
                  description="Vendor belum menambahkan daftar paket atau menu."
                />
              ) : (
                items.map((item) => (
                  <View
                    key={item.id}
                    style={[
                      styles.itemCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    {item.image_url ? (
                      <Image
                        source={{ uri: item.image_url }}
                        style={styles.itemImage}
                        resizeMode="cover"
                      />
                    ) : null}
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemName, { color: colors.text }]}>
                        {item.name}
                      </Text>
                      <Text
                        style={[
                          styles.itemDesc,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {item.description}
                      </Text>
                      <Text
                        style={[styles.itemPrice, { color: colors.primary }]}
                      >
                        {formatRupiah(item.price)}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}

          {activeTab === "portfolio" && (
            <View>
              {photos.length === 0 ? (
                <EmptyState
                  title="Belum Ada Portofolio"
                  description="Foto galeri belum diunggah oleh vendor ini."
                />
              ) : (
                <View style={styles.galleryGrid}>
                  {photos.map((p) => (
                    <View
                      key={p.id}
                      style={[
                        styles.photoCard,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Image
                        source={{ uri: p.image_url }}
                        style={styles.photoThumb}
                        resizeMode="cover"
                      />
                      {p.caption ? (
                        <Text
                          numberOfLines={2}
                          style={[
                            styles.photoCaption,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {p.caption}
                        </Text>
                      ) : null}
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {activeTab === "reviews" && (
            <View>
              <View style={styles.reviewHeaderRow}>
                <Text style={[styles.sectionHeading, { color: colors.text }]}>
                  Ulasan Pelanggan
                </Text>
                <Button
                  title="+ Tulis Ulasan"
                  size="sm"
                  variant="outline"
                  onPress={handleAddReview}
                />
              </View>

              {reviews.length === 0 ? (
                <EmptyState
                  title="Belum Ada Ulasan"
                  description="Jadilah yang pertama memberikan ulasan untuk vendor ini!"
                  actionTitle="Tulis Ulasan Sekarang"
                  onAction={handleAddReview}
                />
              ) : (
                reviews.map((rev) => (
                  <View
                    key={rev.id}
                    style={[
                      styles.reviewCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View style={styles.reviewUserRow}>
                      <Image
                        source={{
                          uri:
                            rev.customer?.avatar_url ||
                            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100",
                        }}
                        style={styles.reviewAvatar}
                      />
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text
                          style={[
                            styles.reviewUserName,
                            { color: colors.text },
                          ]}
                        >
                          {rev.customer?.full_name || "Pelanggan"}
                        </Text>
                        <Text
                          style={[
                            styles.reviewDate,
                            { color: colors.textMuted },
                          ]}
                        >
                          {formatDate(rev.created_at)}
                        </Text>
                      </View>
                      <View style={styles.starsRow}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Ionicons
                            key={star}
                            name={star <= rev.rating ? "star" : "star-outline"}
                            size={14}
                            color={colors.accent}
                          />
                        ))}
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.reviewComment,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {rev.comment}
                    </Text>
                  </View>
                ))
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar (KF-15) */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <View style={styles.priceColumn}>
          <Text style={[styles.bottomPriceLabel, { color: colors.textMuted }]}>
            Kisaran Harga
          </Text>
          <Text style={[styles.bottomPriceValue, { color: colors.primary }]}>
            {formatRupiah(vendor.price_min)}
          </Text>
        </View>
        <Button
          title="Chat Vendor"
          variant="primary"
          icon={<Ionicons name="chatbubbles" size={18} color="#FFFFFF" />}
          loading={startingChat}
          onPress={handleStartChat}
          style={styles.chatButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contactActions: {
    flexDirection: "row",
    marginTop: 4,
    marginBottom: 12,
  },
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  heroContainer: {
    width: "100%",
    height: 260,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
  },
  floatingCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCard: {
    padding: Spacing.base,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: Spacing.xs,
  },
  categoryTag: {
    fontSize: Typography.xs,
    fontWeight: "700",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    textTransform: "uppercase",
  },
  vendorTitle: {
    fontSize: Typography.xxl,
    fontWeight: "800",
    marginTop: 4,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  locationText: {
    fontSize: Typography.sm,
    marginLeft: 4,
    flex: 1,
  },
  statsBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E2E8F0",
  },
  statItem: {
    alignItems: "center",
  },
  statIconRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  statValue: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginLeft: 4,
  },
  statLabel: {
    fontSize: Typography.xs,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: "#E2E8F0",
  },
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
  },
  tabLabel: {
    fontSize: Typography.sm,
  },
  tabContentContainer: {
    padding: Spacing.base,
  },
  sectionCard: {
    padding: Spacing.base,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  sectionHeading: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginBottom: 6,
  },
  bodyText: {
    fontSize: Typography.sm,
    lineHeight: 22,
  },
  locCard: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    marginTop: Spacing.md,
  },
  locError: {
    fontSize: Typography.xs,
    fontWeight: "600",
    marginTop: 6,
  },
  locActions: {
    flexDirection: "row",
    marginTop: Spacing.sm,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  infoText: {
    fontSize: Typography.sm,
    marginLeft: 8,
    fontWeight: "500",
  },
  itemCard: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  itemImage: {
    width: "100%",
    height: 140,
  },
  itemInfo: {
    padding: Spacing.md,
  },
  itemName: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginBottom: 4,
  },
  itemDesc: {
    fontSize: Typography.sm,
    lineHeight: 20,
    marginBottom: 8,
  },
  itemPrice: {
    fontSize: Typography.base,
    fontWeight: "700",
  },
  galleryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  photoCard: {
    width: "48%",
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Spacing.md,
  },
  photoThumb: {
    width: "100%",
    height: 130,
  },
  photoCaption: {
    padding: 6,
    fontSize: Typography.xs,
  },
  reviewHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  reviewCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  reviewUserRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  reviewUserName: {
    fontSize: Typography.sm,
    fontWeight: "700",
  },
  reviewDate: {
    fontSize: Typography.xs,
  },
  starsRow: {
    flexDirection: "row",
  },
  reviewComment: {
    fontSize: Typography.sm,
    lineHeight: 20,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.base,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  priceColumn: {
    flex: 1,
  },
  bottomPriceLabel: {
    fontSize: Typography.xs,
  },
  bottomPriceValue: {
    fontSize: Typography.lg,
    fontWeight: "800",
  },
  chatButton: {
    minWidth: 150,
  },
});
