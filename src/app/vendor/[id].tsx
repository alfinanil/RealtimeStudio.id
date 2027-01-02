import {
  FeaturedBadge,
  VerificationBadge,
  VerifiedCheck,
} from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { GradientBox } from "@/components/common/GradientBox";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import {
  BorderRadius,
  Spacing,
  Typography,
  formatDate,
  formatRupiah,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useChat } from "@/context/ChatContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import {
  cancelFavoriteReminder,
  scheduleFavoriteReminder,
} from "@/services/notificationService";
import { Review, Vendor, VendorItem, VendorPhoto } from "@/types/database";
import {
  formatDistance,
  haversineKm,
  isValidCoordinate,
} from "@/utils/distance";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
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
  const { colors, isDark } = useAppTheme();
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
      if (newState) {
        await scheduleFavoriteReminder(user.id, vendor);
      } else {
        await cancelFavoriteReminder(user.id, vendor.id);
      }
    } catch (err: any) {
      Alert.alert("Gagal", err.message);
    }
  };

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

  const toIntlPhone = (raw: string): string => {
    const digits = raw.replace(/\D/g, "");
    if (digits.startsWith("62")) return digits;
    if (digits.startsWith("0")) return "62" + digits.slice(1);
    return "62" + digits;
  };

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

  const galleryCount = photos.length + (vendor.cover_url ? 1 : 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 108 + insets.bottom }}
      >
        {/* Cover Hero */}
        <View
          style={[
            styles.heroContainer,
            { backgroundColor: colors.primaryLight },
          ]}
        >
          {vendor.cover_url ? (
            <Image
              source={{ uri: vendor.cover_url }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.heroPlaceholder}>
              <Text
                style={[styles.heroPlaceholderText, { color: colors.primary }]}
              >
                {(vendor.name || "V")
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase()}
              </Text>
              <Text
                style={[
                  styles.heroPlaceholderSub,
                  { color: colors.textSecondary },
                ]}
              >
                Belum ada foto sampul
              </Text>
            </View>
          )}
          <GradientBox
            colors={["#0B162C55", "#0B162C00", "#0B162C66"]}
            direction="vertical"
            style={StyleSheet.absoluteFill}
          />
          <SafeAreaView edges={["top"]} style={styles.heroOverlay}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={[
                styles.floatingCircleBtn,
                { backgroundColor: colors.glassBg },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
            >
              <Ionicons name="arrow-back" size={21} color={colors.text} />
            </TouchableOpacity>

            <View style={styles.heroRightActions}>
              <TouchableOpacity
                onPress={handleToggleFavorite}
                style={[
                  styles.floatingCircleBtn,
                  { backgroundColor: colors.glassBg },
                ]}
                accessibilityRole="button"
                accessibilityLabel={
                  isFav ? "Hapus dari favorit" : "Simpan ke favorit"
                }
              >
                <Ionicons
                  name={isFav ? "heart" : "heart-outline"}
                  size={21}
                  color={isFav ? colors.accent : colors.text}
                />
              </TouchableOpacity>
              {isValidCoordinate(vendor.latitude, vendor.longitude) && (
                <TouchableOpacity
                  onPress={handleOpenMap}
                  style={[
                    styles.floatingCircleBtn,
                    { backgroundColor: colors.glassBg },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Buka lokasi di peta"
                >
                  <Ionicons
                    name="location-outline"
                    size={21}
                    color={colors.text}
                  />
                </TouchableOpacity>
              )}
            </View>
          </SafeAreaView>

          {galleryCount > 0 && (
            <View style={styles.photoCounter}>
              <Ionicons name="images-outline" size={12} color="#FFFFFF" />
              <Text style={styles.photoCounterText}>1 / {galleryCount}</Text>
            </View>
          )}
        </View>

        {/* Vendor Header Card */}
        <View
          style={[
            styles.headerCard,
            {
              backgroundColor: colors.card,
              borderBottomColor: colors.borderLight,
            },
          ]}
        >
          <View style={styles.titleRow}>
            <Text
              numberOfLines={2}
              style={[styles.vendorTitle, { color: colors.text }]}
            >
              {vendor.name}
            </Text>
            {vendor.verification_status === "verified" && (
              <VerifiedCheck size={22} />
            )}
          </View>

          <Text style={[styles.subMeta, { color: colors.textSecondary }]}>
            {vendor.category_name || "Vendor Acara"} • {vendor.city}
          </Text>

          <View style={styles.ratingBadgeRow}>
            <View style={styles.ratingInline}>
              <Ionicons name="star" size={15} color={colors.star} />
              <Text style={[styles.ratingBold, { color: colors.text }]}>
                {(vendor.rating_avg ?? 0).toFixed(1)}
              </Text>
              <Text
                style={[styles.ratingCount, { color: colors.textSecondary }]}
              >
                ({vendor.review_count || 0} ulasan)
              </Text>
            </View>
            <VerificationBadge status={vendor.verification_status} size="sm" />
            {vendor.is_featured && <FeaturedBadge />}
          </View>

          {/* Price + Lihat Paket button */}
          <View
            style={[
              styles.priceBar,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.borderLight,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.priceBarLabel, { color: colors.textMuted }]}>
                Mulai dari
              </Text>
              <Text style={[styles.priceBarValue, { color: colors.text }]}>
                {formatRupiah(vendor.price_min)}
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setActiveTab("items")}
              style={styles.packageBtn}
            >
              <GradientBox
                colors={[colors.gradientStart, colors.gradientEnd]}
                direction="diagonal"
                style={[
                  StyleSheet.absoluteFill,
                  { borderRadius: BorderRadius.full },
                ]}
              />
              <Text style={styles.packageBtnText}>Lihat Paket</Text>
              <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Stats row */}
          <View
            style={[styles.statsBar, { borderTopColor: colors.borderLight }]}
          >
            <View style={styles.statItem}>
              <Ionicons name="eye-outline" size={16} color={colors.primary} />
              <Text style={[styles.statValue, { color: colors.text }]}>
                {vendor.view_count || 1}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                Dilihat
              </Text>
            </View>
            <View
              style={[styles.statDivider, { backgroundColor: colors.border }]}
            />
            <View style={styles.statItem}>
              <Ionicons
                name="pricetags-outline"
                size={16}
                color={colors.accent}
              />
              <Text style={[styles.statValue, { color: colors.text }]}>
                {items.length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>
                Paket
              </Text>
            </View>
            <View
              style={[styles.statDivider, { backgroundColor: colors.border }]}
            />
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={16} color={colors.success} />
              <Text style={[styles.statValue, { color: colors.text }]}>
                Aktif
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.statLabel, { color: colors.textMuted }]}
              >
                {vendor.opening_hours.split(" ")[0]}
              </Text>
            </View>
          </View>
        </View>

        {/* Underline Tabs */}
        <View
          style={[
            styles.tabBar,
            {
              backgroundColor: colors.card,
              borderBottomColor: colors.border,
            },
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
                      fontWeight: active ? "800" : "600",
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
            <View style={{ gap: Spacing.md }}>
              <View
                style={[
                  styles.sectionCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isDark ? colors.border : colors.borderLight,
                  },
                ]}
              >
                <Text style={[styles.sectionHeading, { color: colors.text }]}>
                  Deskripsi Usaha
                </Text>
                <Text
                  style={[styles.bodyText, { color: colors.textSecondary }]}
                >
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
                <Text
                  style={[styles.bodyText, { color: colors.textSecondary }]}
                >
                  {vendor.specification}
                </Text>
              </View>

              <View
                style={[
                  styles.sectionCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isDark ? colors.border : colors.borderLight,
                  },
                ]}
              >
                <Text style={[styles.sectionHeading, { color: colors.text }]}>
                  Informasi & Kontak
                </Text>
                <View style={styles.infoRow}>
                  <View
                    style={[
                      styles.infoIconBox,
                      { backgroundColor: colors.primaryLight },
                    ]}
                  >
                    <Ionicons
                      name="map-outline"
                      size={16}
                      color={colors.primary}
                    />
                  </View>
                  <Text style={[styles.infoText, { color: colors.text }]}>
                    {vendor.address} • {vendor.service_area}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <View
                    style={[
                      styles.infoIconBox,
                      { backgroundColor: colors.successLight },
                    ]}
                  >
                    <Ionicons
                      name="time-outline"
                      size={16}
                      color={colors.success}
                    />
                  </View>
                  <Text style={[styles.infoText, { color: colors.text }]}>
                    {vendor.opening_hours}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <View
                    style={[
                      styles.infoIconBox,
                      { backgroundColor: colors.accentLight },
                    ]}
                  >
                    <Ionicons
                      name="call-outline"
                      size={16}
                      color={colors.accent}
                    />
                  </View>
                  <Text style={[styles.infoText, { color: colors.text }]}>
                    {vendor.contact_phone}
                  </Text>
                </View>

                {!!vendor.contact_phone && (
                  <View style={styles.contactActions}>
                    <Button
                      title="Telepon"
                      variant="outline"
                      size="sm"
                      icon={
                        <Ionicons
                          name="call-outline"
                          size={16}
                          color={colors.primary}
                        />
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
              </View>

              {isValidCoordinate(vendor.latitude, vendor.longitude) && (
                <View
                  style={[
                    styles.sectionCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: isDark ? colors.border : colors.borderLight,
                    },
                  ]}
                >
                  <View style={[styles.infoRow, { marginTop: 0 }]}>
                    <View
                      style={[
                        styles.infoIconBox,
                        { backgroundColor: colors.primaryLight },
                      ]}
                    >
                      <Ionicons
                        name="location"
                        size={16}
                        color={colors.primary}
                      />
                    </View>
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
                      variant="secondary"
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
                        borderColor: isDark
                          ? colors.border
                          : colors.borderLight,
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
                      <View
                        style={[
                          styles.itemPricePill,
                          { backgroundColor: colors.primaryLight },
                        ]}
                      >
                        <Text
                          style={[styles.itemPrice, { color: colors.primary }]}
                        >
                          {formatRupiah(item.price)}
                        </Text>
                      </View>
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
                          borderColor: isDark
                            ? colors.border
                            : colors.borderLight,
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
                        borderColor: isDark
                          ? colors.border
                          : colors.borderLight,
                      },
                    ]}
                  >
                    <View style={styles.reviewUserRow}>
                      <SmartAvatar
                        uri={rev.customer?.avatar_url}
                        name={rev.customer?.full_name || "Pelanggan"}
                        size={38}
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
                            color={colors.star}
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

      {/* Sticky Bottom Action Bar */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 12),
            shadowColor: colors.shadow,
            shadowOpacity: isDark ? 0.45 : 0.1,
          },
        ]}
      >
        <Button
          title="Chat dengan Vendor"
          variant="primary"
          size="lg"
          icon={
            <Ionicons name="chatbubbles-outline" size={20} color="#FFFFFF" />
          }
          loading={startingChat}
          onPress={handleStartChat}
          style={styles.chatButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  heroContainer: {
    width: "100%",
    height: 290,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  heroPlaceholderText: {
    fontSize: 54,
    fontWeight: "800",
    letterSpacing: 2,
  },
  heroPlaceholderSub: {
    fontSize: Typography.xs,
    fontWeight: "600",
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
  heroRightActions: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  floatingCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  photoCounter: {
    position: "absolute",
    right: Spacing.base,
    bottom: Spacing.base,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#0B162CB3",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
  },
  photoCounterText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  headerCard: {
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    marginTop: -18,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  vendorTitle: {
    fontSize: Typography.xxl,
    fontWeight: "800",
    letterSpacing: -0.4,
    flexShrink: 1,
  },
  subMeta: {
    fontSize: Typography.sm,
    fontWeight: "500",
    marginTop: 4,
  },
  ratingBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: Spacing.sm,
  },
  ratingInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingBold: { fontSize: Typography.sm, fontWeight: "800" },
  ratingCount: { fontSize: Typography.xs },
  priceBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  priceBarLabel: { fontSize: 11, fontWeight: "600" },
  priceBarValue: {
    fontSize: Typography.lg,
    fontWeight: "800",
    marginTop: 1,
  },
  packageBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  packageBtnText: {
    color: "#FFFFFF",
    fontSize: Typography.sm,
    fontWeight: "700",
  },
  statsBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingTop: Spacing.md,
    marginTop: Spacing.md,
    borderTopWidth: 1,
  },
  statItem: { alignItems: "center", gap: 2, flex: 1 },
  statValue: { fontSize: Typography.sm, fontWeight: "800" },
  statLabel: { fontSize: 11 },
  statDivider: { width: 1, height: 28 },
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
  },
  tabLabel: { fontSize: Typography.xs + 0.5 },
  tabContentContainer: { padding: Spacing.base },
  sectionCard: {
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  sectionHeading: {
    fontSize: Typography.base,
    fontWeight: "800",
    marginBottom: 8,
  },
  bodyText: { fontSize: Typography.sm, lineHeight: 22 },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 10,
  },
  infoIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  infoText: {
    flex: 1,
    fontSize: Typography.sm,
    fontWeight: "500",
    lineHeight: 20,
  },
  contactActions: {
    flexDirection: "row",
    marginTop: Spacing.md,
  },
  locError: {
    fontSize: Typography.xs,
    fontWeight: "600",
    marginTop: 8,
  },
  locActions: {
    flexDirection: "row",
    marginTop: Spacing.md,
  },
  itemCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  itemImage: { width: "100%", height: 150 },
  itemInfo: { padding: Spacing.base },
  itemName: {
    fontSize: Typography.base,
    fontWeight: "800",
    marginBottom: 4,
  },
  itemDesc: {
    fontSize: Typography.sm,
    lineHeight: 20,
    marginBottom: 10,
  },
  itemPricePill: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  itemPrice: { fontSize: Typography.sm, fontWeight: "800" },
  galleryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  photoCard: {
    width: "48%",
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Spacing.md,
  },
  photoThumb: { width: "100%", height: 140 },
  photoCaption: { padding: 8, fontSize: Typography.xs },
  reviewHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  reviewCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  reviewUserRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  reviewAvatar: { width: 38, height: 38, borderRadius: 19 },
  reviewUserName: { fontSize: Typography.sm, fontWeight: "800" },
  reviewDate: { fontSize: Typography.xs },
  starsRow: { flexDirection: "row", gap: 2 },
  reviewComment: { fontSize: Typography.sm, lineHeight: 20 },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.base,
    paddingTop: 12,
    borderTopWidth: 1,
    shadowOffset: { width: 0, height: -6 },
    shadowRadius: 14,
    elevation: 10,
  },
  chatButton: {
    width: "100%",
    borderRadius: BorderRadius.full,
  },
});
