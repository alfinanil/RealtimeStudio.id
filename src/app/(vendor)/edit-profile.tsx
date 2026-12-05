import { Button } from "@/components/common/Button";
import { Header } from "@/components/common/Header";
import { Input } from "@/components/common/Input";
import {
  BorderRadius,
  Spacing,
  Typography
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { fetchAllCityNames } from "@/services/wilayah";
import { VendorCategory } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics"; // [HAPTICS] library lain #2
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location"; // [LOKASI] library device access #1
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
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
import { SafeAreaView } from "react-native-safe-area-context";

// [LOKASI] Ubah nilai ini saat modifikasi kode (Lowest, Low, Balanced, High, Highest, BestForNavigation)
const LOCATION_ACCURACY = Location.Accuracy.Balanced;

// Koordinat dianggap valid jika berupa angka dalam rentang bumi dan bukan (0, 0)
const isValidCoordinate = (lat: unknown, lng: unknown): lat is number =>
  typeof lat === "number" &&
  typeof lng === "number" &&
  Number.isFinite(lat) &&
  Number.isFinite(lng) &&
  Math.abs(lat) <= 90 &&
  Math.abs(lng) <= 180 &&
  !(lat === 0 && lng === 0);

export default function EditVendorProfileScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, ownedVendor, refreshVendorProfile } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<VendorCategory[]>([]);

  // Form states
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [specification, setSpecification] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [openingHours, setOpeningHours] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [cityOptions, setCityOptions] = useState<string[]>([]);
  const [cityListComplete, setCityListComplete] = useState(false);
  const [serviceArea, setServiceArea] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [coverUrl, setCoverUrl] = useState("");

  // [LOKASI] state koordinat; null = belum diisi
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const hasCoords = latitude !== null && longitude !== null;

  useEffect(() => {
    const initData = async () => {
      try {
        const cats = await ApiService.getCategories();
        setCategories(cats);

        if (user) {
          const v = await ApiService.getVendorByOwnerId(user.id);
          if (v) {
            setName(v.name);
            setCategoryId(v.category_id);
            setDescription(v.description);
            setSpecification(v.specification);
            setContactPhone(v.contact_phone);
            setOpeningHours(v.opening_hours);
            setAddress(v.address);
            setCity(v.city);
            setServiceArea(v.service_area);
            setPriceMin(v.price_min.toString());
            setPriceMax(v.price_max.toString());
            setCoverUrl(v.cover_url);
            if (isValidCoordinate(v.latitude, v.longitude)) {
              setLatitude(v.latitude);
              setLongitude(v.longitude);
            }
          }
        }
      } catch (e) {
        console.warn("Init edit vendor error:", e);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, [user]);

  // Daftar kota se-Indonesia dari API eksternal (Modul 3) untuk saran pengisian kota.
  useEffect(() => {
    fetchAllCityNames()
      .then(({ names, complete }) => {
        setCityOptions(names);
        setCityListComplete(complete);
      })
      .catch(() => setCityOptions([])); // gagal: kota tetap bisa diketik manual
  }, []);

  const citySuggestions = cityOptions
    .filter(
      (c) =>
        city.trim().length > 0 &&
        c.toLowerCase().includes(city.trim().toLowerCase()) &&
        c.toLowerCase() !== city.trim().toLowerCase(),
    )
    .slice(0, 6);

  const handlePickCover = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Izin Dibutuhkan",
        "Mohon izinkan akses galeri untuk memilih foto sampul usaha.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setCoverUrl(result.assets[0].uri);
    }
  };

  // [LOKASI] Alur: minta izin -> cek GPS -> ambil posisi -> simpan ke state
  const handleUseCurrentLocation = async () => {
    setLocationError(null);
    setLocating(true);
    try {
      // 1. Izin harus diminta SEBELUM membaca lokasi
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== Location.PermissionStatus.GRANTED) {
        setLocationError("Izin lokasi ditolak. Koordinat tidak dapat diambil.");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        if (!permission.canAskAgain) {
          // Sistem tidak akan menampilkan dialog lagi, arahkan ke pengaturan
          Alert.alert(
            "Izin Lokasi Diblokir",
            "Aktifkan izin lokasi untuk aplikasi ini lewat Pengaturan.",
            [
              { text: "Batal", style: "cancel" },
              {
                text: "Buka Pengaturan",
                onPress: () => Linking.openSettings(),
              },
            ],
          );
        }
        return;
      }

      // 2. GPS/layanan lokasi ponsel harus menyala
      const servicesOn = await Location.hasServicesEnabledAsync();
      if (!servicesOn) {
        setLocationError(
          "Layanan lokasi (GPS) di ponsel sedang mati. Aktifkan lalu coba lagi.",
        );
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return;
      }

      // 3. Ambil posisi saat ini
      const position = await Location.getCurrentPositionAsync({
        accuracy: LOCATION_ACCURACY,
      });
      setLatitude(position.coords.latitude);
      setLongitude(position.coords.longitude);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      console.warn("Get location error:", e);
      setLocationError(
        "Gagal mengambil lokasi. Pastikan GPS aktif dan sinyal baik, lalu coba lagi.",
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLocating(false);
    }
  };

  const handleClearLocation = () => {
    setLatitude(null);
    setLongitude(null);
    setLocationError(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSave = async () => {
    if (
      !name.trim() ||
      !contactPhone.trim() ||
      !city.trim() ||
      !address.trim()
    ) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        "Perhatian",
        "Nama usaha, kontak, alamat, dan kota wajib diisi.",
      );
      return;
    }

    if (
      cityListComplete && // hanya menolak bila daftar kota lengkap berhasil dimuat
      !cityOptions.some((c) => c.toLowerCase() === city.trim().toLowerCase())
    ) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        "Perhatian",
        "Kota tidak ditemukan. Pilih salah satu kota dari saran yang muncul.",
      );
      return;
    }

    const min = parseInt(priceMin, 10) || 0;
    const max = parseInt(priceMax, 10) || 0;
    if (min < 0 || max < 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert("Perhatian", "Harga tidak boleh negatif.");
      return;
    }

    setSaving(true);
    try {
      if (!ownedVendor) throw new Error("Data vendor tidak ditemukan");

      await ApiService.updateVendorProfile(ownedVendor.id, {
        name: name.trim(),
        category_id: categoryId,
        description: description.trim(),
        specification: specification.trim(),
        contact_phone: contactPhone.trim(),
        opening_hours: openingHours.trim(),
        address: address.trim(),
        city: city.trim(),
        service_area: serviceArea.trim(),
        price_min: min,
        price_max: max,
        cover_url: coverUrl,
        // [LOKASI] hanya dikirim jika koordinat sudah ada
        ...(latitude !== null && longitude !== null
          ? { latitude, longitude }
          : {}),
      });

      await refreshVendorProfile();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Berhasil Disimpan",
        "Profil usaha Anda telah berhasil diperbarui.",
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Gagal Menyimpan", err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      <Header
        title="Kelola Profil Usaha"
        showBack
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        style={{ backgroundColor: colors.background }}
      >
        {/* Cover Photo Selector (KF-21) */}
        <View style={styles.coverSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Foto Sampul Usaha
          </Text>
          <View
            style={[
              styles.coverBox,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {coverUrl ? (
              <Image
                source={{ uri: coverUrl }}
                style={styles.coverImage}
                resizeMode="cover"
              />
            ) : (
              <Ionicons
                name="image-outline"
                size={48}
                color={colors.textSecondary}
              />
            )}
            <TouchableOpacity
              onPress={handlePickCover}
              style={[
                styles.changeCoverBtn,
                { backgroundColor: colors.primary },
              ]}
            >
              <Ionicons name="camera" size={16} color="#FFFFFF" />
              <Text style={styles.changeCoverText}>Ganti Foto Sampul</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Basic Business Info (KF-21) */}
        <Input
          label="Nama Usaha Vendor"
          required
          value={name}
          onChangeText={setName}
        />

        {/* Category Selector */}
        <View style={styles.fieldContainer}>
          <Text style={[styles.fieldLabel, { color: colors.text }]}>
            Kategori Layanan * Wajib
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catChips}
          >
            {categories.map((c) => {
              const active = categoryId === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setCategoryId(c.id)}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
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
          label="Deskripsi Usaha"
          placeholder="Ringkasan pengalaman, layanan, dan keunggulan usaha Anda..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
        />

        <Input
          label="Spesifikasi & Fasilitas Layanan"
          placeholder="Produk/alat yang dipakai, sertifikasi, freebies, dll..."
          value={specification}
          onChangeText={setSpecification}
          multiline
          numberOfLines={3}
        />

        <Input
          label="Nomor Telepon / WhatsApp Kontak Usaha"
          required
          value={contactPhone}
          onChangeText={setContactPhone}
          keyboardType="phone-pad"
        />

        <Input
          label="Jam Operasional"
          placeholder="misal: Senin - Sabtu: 08:00 - 20:00 WIB"
          value={openingHours}
          onChangeText={setOpeningHours}
        />

        {/* Location & Service Area (KF-22) */}
        <View
          style={[styles.sectionDivider, { borderTopColor: colors.border }]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Lokasi & Area Jangkauan
          </Text>
        </View>

        <Input
          label="Kota Usaha"
          required
          value={city}
          onChangeText={setCity}
        />

        {citySuggestions.length > 0 && (
          <View style={styles.suggestRow}>
            {citySuggestions.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => setCity(c)}
                style={[
                  styles.suggestChip,
                  {
                    backgroundColor: colors.primaryLight,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text style={[styles.suggestText, { color: colors.primary }]}>
                  {c}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Input
          label="Alamat Lengkap Kantor / Studio"
          required
          placeholder="Nama jalan, nomor, kecamatan..."
          value={address}
          onChangeText={setAddress}
          multiline
          numberOfLines={2}
        />

        {/* [LOKASI] Koordinat usaha (KF-22) */}
        <View
          style={[
            styles.locCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.locHeader}>
            <Ionicons name="location" size={18} color={colors.primary} />
            <Text style={[styles.locTitle, { color: colors.text }]}>
              Koordinat Lokasi Usaha
            </Text>
          </View>

          {hasCoords ? (
            <View style={styles.coordRow}>
              <View style={styles.coordItem}>
                <Text
                  style={[styles.coordLabel, { color: colors.textSecondary }]}
                >
                  Latitude
                </Text>
                <Text style={[styles.coordValue, { color: colors.text }]}>
                  {latitude!.toFixed(6)}
                </Text>
              </View>
              <View style={styles.coordItem}>
                <Text
                  style={[styles.coordLabel, { color: colors.textSecondary }]}
                >
                  Longitude
                </Text>
                <Text style={[styles.coordValue, { color: colors.text }]}>
                  {longitude!.toFixed(6)}
                </Text>
              </View>
            </View>
          ) : (
            <Text style={[styles.locHint, { color: colors.textSecondary }]}>
              Koordinat belum diisi. Tanpa koordinat, pelanggan tidak bisa
              melihat jarak ke usaha Anda.
            </Text>
          )}

          {locationError && (
            <Text style={[styles.locError, { color: colors.danger }]}>
              {locationError}
            </Text>
          )}

          <Button
            title={
              locating
                ? "Mengambil lokasi..."
                : hasCoords
                  ? "Perbarui dengan Lokasi Saat Ini"
                  : "Gunakan Lokasi Saat Ini"
            }
            variant="outline"
            loading={locating}
            disabled={locating}
            onPress={handleUseCurrentLocation}
            icon={<Ionicons name="locate" size={18} color={colors.primary} />}
          />

          {hasCoords && (
            <TouchableOpacity
              onPress={handleClearLocation}
              style={styles.clearBtn}
            >
              <Text style={[styles.clearText, { color: colors.danger }]}>
                Hapus Koordinat
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <Input
          label="Cakupan Area Layanan"
          placeholder="misal: Malang Raya, Surabaya, Sidoarjo, Batu"
          value={serviceArea}
          onChangeText={setServiceArea}
        />

        {/* Price Range */}
        <View
          style={[styles.sectionDivider, { borderTopColor: colors.border }]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Estimasi Kisaran Harga (Rupiah)
          </Text>
        </View>

        <View style={styles.priceRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Input
              label="Harga Minimum"
              value={priceMin}
              onChangeText={setPriceMin}
              keyboardType="numeric"
              placeholder="1000000"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Harga Maksimum"
              value={priceMax}
              onChangeText={setPriceMax}
              keyboardType="numeric"
              placeholder="10000000"
            />
          </View>
        </View>

        <Button
          title="Simpan Pembaruan Profil Usaha"
          variant="primary"
          loading={saving}
          onPress={handleSave}
          style={styles.saveBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  suggestRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  suggestChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  suggestText: {
    fontSize: 13,
    fontWeight: "600",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  coverSection: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginBottom: Spacing.sm,
  },
  coverBox: {
    width: "100%",
    height: 160,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  coverImage: {
    width: "100%",
    height: "100%",
  },
  changeCoverBtn: {
    position: "absolute",
    bottom: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  changeCoverText: {
    color: "#FFFFFF",
    fontSize: Typography.xs,
    fontWeight: "700",
    marginLeft: 6,
  },
  fieldContainer: {
    marginBottom: Spacing.md,
  },
  fieldLabel: {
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
  sectionDivider: {
    borderTopWidth: 1,
    paddingTop: Spacing.md,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  priceRow: {
    flexDirection: "row",
  },
  locCard: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  locHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  locTitle: {
    fontSize: Typography.sm,
    fontWeight: "700",
    marginLeft: 6,
  },
  locHint: {
    fontSize: Typography.xs,
    marginBottom: Spacing.sm,
  },
  locError: {
    fontSize: Typography.xs,
    fontWeight: "600",
    marginBottom: Spacing.sm,
  },
  coordRow: {
    flexDirection: "row",
    marginBottom: Spacing.sm,
  },
  coordItem: {
    flex: 1,
  },
  coordLabel: {
    fontSize: Typography.xs,
  },
  coordValue: {
    fontSize: Typography.sm,
    fontWeight: "700",
    marginTop: 2,
  },
  clearBtn: {
    alignSelf: "center",
    paddingVertical: Spacing.sm,
  },
  clearText: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
  saveBtn: {
    marginTop: Spacing.lg,
  },
});
