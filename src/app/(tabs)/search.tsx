import { EmptyState } from "@/components/common/EmptyState";
import { VendorGridCard } from "@/components/common/VendorGridCard";
import {
  BorderRadius,
  Spacing,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { fetchCityNames, fetchProvinces } from "@/services/wilayah";
import { Province, Vendor, VendorCategory } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

type SortOption = "rating" | "popular" | "price_low" | "price_high";
type LocationStep = "province" | "city";

const SORT_OPTIONS: Array<{
  key: SortOption;
  label: string;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  {
    key: "rating",
    label: "Rating Tertinggi",
    desc: "Vendor dengan ulasan terbaik lebih dulu",
    icon: "star-outline",
  },
  {
    key: "price_low",
    label: "Harga Termurah",
    desc: "Mulai dari harga paket paling terjangkau",
    icon: "pricetag-outline",
  },
  {
    key: "popular",
    label: "Terpopuler",
    desc: "Paling sering dilihat pelanggan",
    icon: "flame-outline",
  },
];

export default function SearchScreen() {
  const params = useLocalSearchParams<{
    categoryId?: string;
    keyword?: string;
  }>();
  const { colors, isDark } = useAppTheme();
  const insets = useSafeAreaInsets();

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(isDark ? "light" : "dark");
    }, [isDark]),
  );

  const [keyword, setKeyword] = useState(params.keyword || "");
  const [selectedCategory, setSelectedCategory] = useState<string>(
    params.categoryId || "all",
  );
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string>("Semua Kota");
  const [sortBy, setSortBy] = useState<SortOption>("rating");

  const [categories, setCategories] = useState<VendorCategory[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  const [provinces, setProvinces] = useState<Province[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [cityLoading, setCityLoading] = useState(false);
  const [cityError, setCityError] = useState(false);

  // Modal Bottom Sheet: Lokasi & Urutkan
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [locationStep, setLocationStep] = useState<LocationStep>("province");
  const [locationQuery, setLocationQuery] = useState("");
  const [draftProvince, setDraftProvince] = useState<string | null>(null);
  const [sortModalVisible, setSortModalVisible] = useState(false);

  useEffect(() => {
    if (params.categoryId) {
      setSelectedCategory(params.categoryId);
    }
  }, [params.categoryId]);

  useEffect(() => {
    ApiService.getCategories().then(setCategories);
    fetchProvinces().then(setProvinces);
  }, []);

  // Muat daftar kota berdasarkan provinsi yang sedang dipilih di sheet (draftProvince)
  const loadCitiesForProvince = useCallback((provinceId: string | null) => {
    if (!provinceId) {
      setCities([]);
      setCityError(false);
      return;
    }
    setCityLoading(true);
    setCityError(false);
    fetchCityNames(provinceId)
      .then((names) => setCities(names))
      .catch(() => setCityError(true))
      .finally(() => setCityLoading(false));
  }, []);

  useEffect(() => {
    loadCitiesForProvince(draftProvince);
  }, [draftProvince, loadCitiesForProvince]);

  const searchVendors = useCallback(async () => {
    setLoading(true);
    try {
      const results = await ApiService.getVendors({
        keyword,
        categoryId: selectedCategory === "all" ? undefined : selectedCategory,
        city: selectedCity === "Semua Kota" ? undefined : selectedCity,
        sort: sortBy,
      });
      setVendors(results);
    } catch (e) {
      console.warn("Search error:", e);
    } finally {
      setLoading(false);
    }
  }, [keyword, selectedCategory, selectedCity, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      searchVendors();
    }, 250);
    return () => clearTimeout(timer);
  }, [searchVendors]);

  const resetFilters = () => {
    setKeyword("");
    setSelectedCategory("all");
    setSelectedProvince(null);
    setDraftProvince(null);
    setSelectedCity("Semua Kota");
    setSortBy("rating");
  };

  const clearLocation = () => {
    setSelectedProvince(null);
    setDraftProvince(null);
    setSelectedCity("Semua Kota");
  };

  const openLocationSheet = () => {
    setLocationQuery("");
    if (selectedProvince) {
      setDraftProvince(selectedProvince);
      setLocationStep("city");
    } else {
      setDraftProvince(null);
      setLocationStep("province");
    }
    setLocationModalVisible(true);
  };

  const handleSelectProvince = (provinceId: string | null) => {
    setLocationQuery("");
    if (!provinceId) {
      setSelectedProvince(null);
      setDraftProvince(null);
      setSelectedCity("Semua Kota");
      setLocationModalVisible(false);
      return;
    }
    setDraftProvince(provinceId);
    setLocationStep("city");
  };

  const handleSelectCity = (city: string) => {
    setSelectedProvince(draftProvince);
    setSelectedCity(city);
    setLocationModalVisible(false);
    setLocationQuery("");
  };

  const selectedProvinceName = useMemo(
    () => provinces.find((p) => p.id === selectedProvince)?.name || null,
    [provinces, selectedProvince],
  );

  const draftProvinceName = useMemo(
    () => provinces.find((p) => p.id === draftProvince)?.name || "",
    [provinces, draftProvince],
  );

  const filteredProvinces = useMemo(() => {
    const q = locationQuery.trim().toLowerCase();
    if (!q) return provinces;
    return provinces.filter((p) => p.name.toLowerCase().includes(q));
  }, [provinces, locationQuery]);

  const filteredCities = useMemo(() => {
    const q = locationQuery.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter((c) => c.toLowerCase().includes(q));
  }, [cities, locationQuery]);

  const activeLocationLabel = useMemo(() => {
    if (selectedCity !== "Semua Kota") return selectedCity;
    if (selectedProvinceName) return selectedProvinceName;
    return "Semua Lokasi";
  }, [selectedCity, selectedProvinceName]);

  const activeSort = useMemo(
    () => SORT_OPTIONS.find((s) => s.key === sortBy) || SORT_OPTIONS[0],
    [sortBy],
  );

  const hasLocationFilter =
    selectedProvince !== null || selectedCity !== "Semua Kota";

  const hasFilters =
    selectedCategory !== "all" || hasLocationFilter || keyword.length > 0;

  const getCategoryIcon = (name: string): keyof typeof Ionicons.glyphMap => {
    if (!name) return "grid-outline";
    const outline = `${name}-outline`;
    return outline in Ionicons.glyphMap
      ? (outline as keyof typeof Ionicons.glyphMap)
      : "grid-outline";
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      {/* Sticky Header: Kolom Cari + Kategori + Toolbar Filter Ringkas */}
      <View
        style={[
          styles.stickyHeader,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.pageTitle, { color: colors.text }]}>
          Cari Vendor
        </Text>

        <View
          style={[
            styles.inputBox,
            {
              backgroundColor: colors.inputBg,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons name="search-outline" size={20} color={colors.primary} />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder="Cari nama vendor atau deskripsi..."
            placeholderTextColor={colors.textMuted}
            value={keyword}
            onChangeText={setKeyword}
            returnKeyType="search"
            accessibilityLabel="Kolom pencarian vendor"
          />
          {keyword.length > 0 && (
            <TouchableOpacity
              onPress={() => setKeyword("")}
              style={styles.clearBtn}
              accessibilityRole="button"
              accessibilityLabel="Hapus kata kunci"
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Kategori Chips (sticky) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.stickyChipRow}
        >
          <TouchableOpacity
            onPress={() => setSelectedCategory("all")}
            style={[
              styles.chip,
              {
                backgroundColor:
                  selectedCategory === "all"
                    ? colors.primary
                    : colors.surfaceMuted,
                borderColor:
                  selectedCategory === "all"
                    ? colors.primary
                    : colors.border,
              },
            ]}
          >
            <Ionicons
              name="apps-outline"
              size={14}
              color={
                selectedCategory === "all" ? "#FFFFFF" : colors.textSecondary
              }
              style={styles.chipIcon}
            />
            <Text
              style={[
                styles.chipText,
                {
                  color: selectedCategory === "all" ? "#FFFFFF" : colors.text,
                },
              ]}
            >
              Semua
            </Text>
          </TouchableOpacity>

          {categories.map((c) => {
            const active = selectedCategory === c.id;
            return (
              <TouchableOpacity
                key={c.id}
                onPress={() => setSelectedCategory(c.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? colors.primary
                      : colors.surfaceMuted,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={getCategoryIcon(c.icon)}
                  size={14}
                  color={active ? "#FFFFFF" : colors.primary}
                  style={styles.chipIcon}
                />
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? "#FFFFFF" : colors.text },
                  ]}
                >
                  {c.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Toolbar Filter Ringkas: Lokasi (Bottom Sheet) & Urutkan (seimbang 50/50) */}
        <View style={styles.filterToolbar}>
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={openLocationSheet}
            style={[
              styles.toolbarBtn,
              {
                backgroundColor: hasLocationFilter
                  ? colors.primaryLight
                  : colors.surfaceMuted,
                borderColor: hasLocationFilter
                  ? colors.primary
                  : colors.border,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Pilih filter lokasi provinsi dan kota"
          >
            <View style={styles.toolbarLeft}>
              <Ionicons
                name={hasLocationFilter ? "location" : "location-outline"}
                size={15}
                color={hasLocationFilter ? colors.primary : colors.textSecondary}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.toolbarText,
                  {
                    color: hasLocationFilter ? colors.primary : colors.text,
                    fontWeight: hasLocationFilter ? "800" : "600",
                  },
                ]}
              >
                {activeLocationLabel}
              </Text>
            </View>
            {hasLocationFilter ? (
              <TouchableOpacity
                hitSlop={8}
                onPress={(e) => {
                  e.stopPropagation();
                  clearLocation();
                }}
                accessibilityRole="button"
                accessibilityLabel="Hapus filter lokasi"
              >
                <Ionicons
                  name="close-circle"
                  size={16}
                  color={colors.primary}
                />
              </TouchableOpacity>
            ) : (
              <Ionicons
                name="chevron-down"
                size={15}
                color={colors.textMuted}
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.82}
            onPress={() => setSortModalVisible(true)}
            style={[
              styles.toolbarBtn,
              {
                backgroundColor:
                  sortBy !== "rating"
                    ? colors.primaryLight
                    : colors.surfaceMuted,
                borderColor:
                  sortBy !== "rating" ? colors.primary : colors.border,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Pilih urutan vendor"
          >
            <View style={styles.toolbarLeft}>
              <Ionicons
                name="swap-vertical-outline"
                size={15}
                color={
                  sortBy !== "rating" ? colors.primary : colors.textSecondary
                }
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.toolbarText,
                  {
                    color: sortBy !== "rating" ? colors.primary : colors.text,
                    fontWeight: sortBy !== "rating" ? "800" : "600",
                  },
                ]}
              >
                {sortBy === "rating"
                  ? "Rating"
                  : sortBy === "price_low"
                    ? "Termurah"
                    : "Populer"}
              </Text>
            </View>
            <Ionicons
              name="chevron-down"
              size={15}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Daftar Hasil Vendor */}
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Spacing.xl }}
      >
        <View style={styles.resultsContainer}>
          <View style={styles.resultsSummary}>
            <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
              Menampilkan{" "}
              <Text style={{ color: colors.text, fontWeight: "800" }}>
                {vendors.length}
              </Text>{" "}
              vendor
              {selectedCity !== "Semua Kota" ? ` di ${selectedCity}` : ""}
            </Text>
            {hasFilters && (
              <TouchableOpacity
                onPress={resetFilters}
                style={[
                  styles.resetPill,
                  { backgroundColor: colors.accentLight },
                ]}
              >
                <Ionicons
                  name="refresh-outline"
                  size={13}
                  color={colors.accent}
                />
                <Text style={[styles.resetText, { color: colors.accent }]}>
                  Reset
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
              style={{ marginVertical: 44 }}
            />
          ) : vendors.length === 0 ? (
            <EmptyState
              type="not-found"
              title="Vendor Tidak Ditemukan"
              description="Coba ubah kata kunci pencarian atau ganti filter lokasi dan kategori."
              actionTitle="Reset Semua Filter"
              onAction={resetFilters}
            />
          ) : (
            <View style={styles.grid}>
              {vendors.map((vendor, i) => (
                <VendorGridCard key={vendor.id} vendor={vendor} index={i} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Sheet Pilih Lokasi (2 Langkah: Provinsi -> Kota) */}
      <Modal
        visible={locationModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLocationModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalWrap}
        >
          <Pressable
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.overlay },
            ]}
            onPress={() => setLocationModalVisible(false)}
          />
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                paddingBottom: Math.max(insets.bottom, Spacing.base),
              },
            ]}
          >
            {/* Drag handle */}
            <View
              style={[styles.handle, { backgroundColor: colors.border }]}
            />

            {/* Header sheet */}
            <View style={styles.sheetHeader}>
              {locationStep === "city" ? (
                <TouchableOpacity
                  onPress={() => {
                    setLocationQuery("");
                    setLocationStep("province");
                  }}
                  style={[
                    styles.sheetIconBtn,
                    { backgroundColor: colors.surfaceMuted },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Kembali ke daftar provinsi"
                >
                  <Ionicons name="arrow-back" size={18} color={colors.text} />
                </TouchableOpacity>
              ) : (
                <View
                  style={[
                    styles.sheetIconBtn,
                    { backgroundColor: colors.primaryLight },
                  ]}
                >
                  <Ionicons name="location" size={18} color={colors.primary} />
                </View>
              )}

              <View style={styles.sheetTitleCol}>
                <Text style={[styles.sheetTitle, { color: colors.text }]}>
                  {locationStep === "province"
                    ? "Pilih Provinsi"
                    : draftProvinceName || "Pilih Kota"}
                </Text>
                <Text
                  style={[styles.sheetSub, { color: colors.textSecondary }]}
                >
                  {locationStep === "province"
                    ? "Langkah 1 dari 2 • Seluruh Indonesia"
                    : "Langkah 2 dari 2 • Pilih kota atau kabupaten"}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => setLocationModalVisible(false)}
                style={[
                  styles.sheetIconBtn,
                  { backgroundColor: colors.surfaceMuted },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Tutup pemilih lokasi"
              >
                <Ionicons name="close" size={18} color={colors.text} />
              </TouchableOpacity>
            </View>

            {/* Pencarian cepat di dalam sheet */}
            <View
              style={[
                styles.sheetSearchBox,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="search-outline"
                size={18}
                color={colors.textMuted}
              />
              <TextInput
                style={[styles.sheetSearchInput, { color: colors.text }]}
                placeholder={
                  locationStep === "province"
                    ? "Cari nama provinsi..."
                    : `Cari kota di ${draftProvinceName}...`
                }
                placeholderTextColor={colors.textMuted}
                value={locationQuery}
                onChangeText={setLocationQuery}
                autoCorrect={false}
              />
              {locationQuery.length > 0 && (
                <TouchableOpacity onPress={() => setLocationQuery("")}>
                  <Ionicons
                    name="close-circle"
                    size={17}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* Daftar Provinsi atau Kota */}
            {locationStep === "province" ? (
              <FlatList
                data={filteredProvinces}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                style={styles.sheetList}
                ListHeaderComponent={
                  !locationQuery.trim() ? (
                    <TouchableOpacity
                      onPress={() => handleSelectProvince(null)}
                      style={[
                        styles.optionRow,
                        {
                          borderBottomColor: colors.borderLight,
                          backgroundColor:
                            selectedProvince === null
                              ? colors.primaryLight
                              : "transparent",
                        },
                      ]}
                    >
                      <View style={styles.optionLeft}>
                        <Ionicons
                          name="globe-outline"
                          size={18}
                          color={
                            selectedProvince === null
                              ? colors.primary
                              : colors.textSecondary
                          }
                        />
                        <Text
                          style={[
                            styles.optionText,
                            {
                              color:
                                selectedProvince === null
                                  ? colors.primary
                                  : colors.text,
                              fontWeight:
                                selectedProvince === null ? "800" : "600",
                            },
                          ]}
                        >
                          Semua Provinsi (Seluruh Indonesia)
                        </Text>
                      </View>
                      {selectedProvince === null && (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color={colors.primary}
                        />
                      )}
                    </TouchableOpacity>
                  ) : undefined
                }
                renderItem={({ item }) => {
                  const active = selectedProvince === item.id;
                  return (
                    <TouchableOpacity
                      onPress={() => handleSelectProvince(item.id)}
                      style={[
                        styles.optionRow,
                        {
                          borderBottomColor: colors.borderLight,
                          backgroundColor: active
                            ? colors.primaryLight
                            : "transparent",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.optionText,
                          {
                            color: active ? colors.primary : colors.text,
                            fontWeight: active ? "800" : "500",
                          },
                        ]}
                      >
                        {item.name}
                      </Text>
                      <Ionicons
                        name="chevron-forward"
                        size={17}
                        color={active ? colors.primary : colors.textMuted}
                      />
                    </TouchableOpacity>
                  );
                }}
                ListEmptyComponent={
                  <Text
                    style={[styles.emptySearch, { color: colors.textMuted }]}
                  >
                    Provinsi &ldquo;{locationQuery}&rdquo; tidak ditemukan.
                  </Text>
                }
              />
            ) : cityLoading ? (
              <View style={styles.sheetLoading}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text
                  style={[
                    styles.sheetLoadingText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Memuat daftar kota di {draftProvinceName}...
                </Text>
              </View>
            ) : cityError ? (
              <View style={styles.sheetLoading}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={36}
                  color={colors.danger}
                />
                <Text
                  style={[
                    styles.sheetLoadingText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Gagal memuat daftar kota.
                </Text>
                <TouchableOpacity
                  onPress={() => loadCitiesForProvince(draftProvince)}
                  style={[
                    styles.retryBtn,
                    { backgroundColor: colors.primaryLight },
                  ]}
                >
                  <Text style={[styles.retryText, { color: colors.primary }]}>
                    Coba Lagi
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList
                data={filteredCities}
                keyExtractor={(item) => item}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                style={styles.sheetList}
                ListHeaderComponent={
                  !locationQuery.trim() ? (
                    <TouchableOpacity
                      onPress={() => handleSelectCity("Semua Kota")}
                      style={[
                        styles.optionRow,
                        {
                          borderBottomColor: colors.borderLight,
                          backgroundColor:
                            selectedProvince === draftProvince &&
                            selectedCity === "Semua Kota"
                              ? colors.primaryLight
                              : "transparent",
                        },
                      ]}
                    >
                      <View style={styles.optionLeft}>
                        <Ionicons
                          name="map-outline"
                          size={18}
                          color={
                            selectedProvince === draftProvince &&
                            selectedCity === "Semua Kota"
                              ? colors.primary
                              : colors.textSecondary
                          }
                        />
                        <Text
                          style={[
                            styles.optionText,
                            {
                              color:
                                selectedProvince === draftProvince &&
                                selectedCity === "Semua Kota"
                                  ? colors.primary
                                  : colors.text,
                              fontWeight:
                                selectedProvince === draftProvince &&
                                selectedCity === "Semua Kota"
                                  ? "800"
                                  : "600",
                            },
                          ]}
                        >
                          Semua Kota di {draftProvinceName}
                        </Text>
                      </View>
                      {selectedProvince === draftProvince &&
                        selectedCity === "Semua Kota" && (
                          <Ionicons
                            name="checkmark-circle"
                            size={20}
                            color={colors.primary}
                          />
                        )}
                    </TouchableOpacity>
                  ) : undefined
                }
                renderItem={({ item }) => {
                  const active =
                    selectedProvince === draftProvince && selectedCity === item;
                  return (
                    <TouchableOpacity
                      onPress={() => handleSelectCity(item)}
                      style={[
                        styles.optionRow,
                        {
                          borderBottomColor: colors.borderLight,
                          backgroundColor: active
                            ? colors.primaryLight
                            : "transparent",
                        },
                      ]}
                    >
                      <View style={styles.optionLeft}>
                        <Ionicons
                          name={active ? "location" : "location-outline"}
                          size={17}
                          color={active ? colors.primary : colors.textMuted}
                        />
                        <Text
                          style={[
                            styles.optionText,
                            {
                              color: active ? colors.primary : colors.text,
                              fontWeight: active ? "800" : "500",
                            },
                          ]}
                        >
                          {item}
                        </Text>
                      </View>
                      {active && (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color={colors.primary}
                        />
                      )}
                    </TouchableOpacity>
                  );
                }}
                ListEmptyComponent={
                  <Text
                    style={[styles.emptySearch, { color: colors.textMuted }]}
                  >
                    Kota &ldquo;{locationQuery}&rdquo; tidak ditemukan.
                  </Text>
                }
              />
            )}

            {/* Footer tombol reset cepat bila ada lokasi aktif */}
            {hasLocationFilter && (
              <View
                style={[
                  styles.sheetFooter,
                  { borderTopColor: colors.borderLight },
                ]}
              >
                <TouchableOpacity
                  onPress={() => {
                    clearLocation();
                    setLocationModalVisible(false);
                  }}
                  style={[
                    styles.sheetResetBtn,
                    { backgroundColor: colors.accentLight },
                  ]}
                >
                  <Ionicons
                    name="trash-outline"
                    size={16}
                    color={colors.accent}
                  />
                  <Text
                    style={[styles.sheetResetText, { color: colors.accent }]}
                  >
                    Reset Filter Lokasi
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Bottom Sheet Pilih Urutan */}
      <Modal
        visible={sortModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSortModalVisible(false)}
      >
        <View style={styles.modalWrap}>
          <Pressable
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.overlay },
            ]}
            onPress={() => setSortModalVisible(false)}
          />
          <View
            style={[
              styles.sortSheet,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                paddingBottom: Math.max(insets.bottom, Spacing.base),
              },
            ]}
          >
            <View
              style={[styles.handle, { backgroundColor: colors.border }]}
            />
            <View style={styles.sheetHeader}>
              <View
                style={[
                  styles.sheetIconBtn,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <Ionicons
                  name="swap-vertical"
                  size={18}
                  color={colors.primary}
                />
              </View>
              <View style={styles.sheetTitleCol}>
                <Text style={[styles.sheetTitle, { color: colors.text }]}>
                  Urutkan Vendor
                </Text>
                <Text
                  style={[styles.sheetSub, { color: colors.textSecondary }]}
                >
                  Saat ini: {activeSort.label}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setSortModalVisible(false)}
                style={[
                  styles.sheetIconBtn,
                  { backgroundColor: colors.surfaceMuted },
                ]}
              >
                <Ionicons name="close" size={18} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.sortOptionList}>
              {SORT_OPTIONS.map((opt) => {
                const active = sortBy === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    onPress={() => {
                      setSortBy(opt.key);
                      setSortModalVisible(false);
                    }}
                    style={[
                      styles.sortOptionCard,
                      {
                        backgroundColor: active
                          ? colors.primaryLight
                          : colors.surfaceMuted,
                        borderColor: active
                          ? colors.primary
                          : colors.borderLight,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.sortIconCircle,
                        {
                          backgroundColor: active
                            ? colors.primary
                            : colors.card,
                        },
                      ]}
                    >
                      <Ionicons
                        name={opt.icon}
                        size={18}
                        color={active ? "#FFFFFF" : colors.primary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.sortOptionTitle,
                          { color: active ? colors.primary : colors.text },
                        ]}
                      >
                        {opt.label}
                      </Text>
                      <Text
                        style={[
                          styles.sortOptionDesc,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {opt.desc}
                      </Text>
                    </View>
                    {active && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color={colors.primary}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  stickyHeader: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm + 2,
    borderBottomWidth: 1,
  },
  pageTitle: {
    fontSize: Typography.xl,
    fontWeight: "800",
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    letterSpacing: -0.3,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    paddingHorizontal: Spacing.base,
    height: TouchTarget.minSize,
  },
  input: {
    flex: 1,
    fontSize: Typography.sm + 1,
    marginLeft: Spacing.sm,
  },
  clearBtn: { padding: 4 },
  stickyChipRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: 2,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    marginRight: 8,
  },
  chipIcon: { marginRight: 5 },
  chipText: { fontSize: Typography.xs, fontWeight: "700" },
  filterToolbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm + 2,
    gap: Spacing.sm,
  },
  toolbarBtn: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    minHeight: 40,
  },
  toolbarLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  toolbarText: {
    fontSize: Typography.xs + 0.5,
    flexShrink: 1,
  },
  resultsContainer: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.md,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: Spacing.md,
  },
  resultsSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  summaryText: { fontSize: Typography.sm, fontWeight: "500", flex: 1 },
  resetPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
  },
  resetText: { fontSize: Typography.xs, fontWeight: "700" },
  // Bottom Sheet
  modalWrap: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    height: "74%",
    borderTopLeftRadius: BorderRadius.xl + 4,
    borderTopRightRadius: BorderRadius.xl + 4,
    borderTopWidth: 1,
    overflow: "hidden",
  },
  sortSheet: {
    borderTopLeftRadius: BorderRadius.xl + 4,
    borderTopRightRadius: BorderRadius.xl + 4,
    borderTopWidth: 1,
    overflow: "hidden",
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  sheetIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetTitleCol: { flex: 1 },
  sheetTitle: { fontSize: Typography.lg, fontWeight: "800" },
  sheetSub: { fontSize: Typography.xs, marginTop: 1 },
  sheetSearchBox: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    height: 44,
    gap: 8,
  },
  sheetSearchInput: {
    flex: 1,
    fontSize: Typography.sm + 1,
    paddingVertical: 6,
  },
  sheetList: {
    flex: 1,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.base,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  optionText: {
    fontSize: Typography.base,
    flexShrink: 1,
  },
  emptySearch: {
    textAlign: "center",
    paddingVertical: Spacing.xxl,
    fontSize: Typography.sm,
  },
  sheetLoading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    padding: Spacing.xl,
  },
  sheetLoadingText: {
    fontSize: Typography.sm,
    textAlign: "center",
  },
  retryBtn: {
    marginTop: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: BorderRadius.full,
  },
  retryText: {
    fontSize: Typography.sm,
    fontWeight: "700",
  },
  sheetFooter: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm + 2,
    borderTopWidth: 1,
  },
  sheetResetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: BorderRadius.full,
  },
  sheetResetText: {
    fontSize: Typography.sm,
    fontWeight: "800",
  },
  sortOptionList: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.md,
    gap: Spacing.sm,
  },
  sortOptionCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  sortIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  sortOptionTitle: {
    fontSize: Typography.base,
    fontWeight: "800",
  },
  sortOptionDesc: {
    fontSize: Typography.xs,
    marginTop: 2,
  },
});
