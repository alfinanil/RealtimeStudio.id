import { EmptyState } from "@/components/common/EmptyState";
import { VendorCard } from "@/components/common/VendorCard";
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
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type SortOption = "rating" | "popular" | "price_low" | "price_high";

export default function SearchScreen() {
  const params = useLocalSearchParams<{
    categoryId?: string;
    keyword?: string;
  }>();
  const { colors } = useAppTheme();

  const [keyword, setKeyword] = useState(params.keyword || "");
  const [selectedCategory, setSelectedCategory] = useState<string>(
    params.categoryId || "all",
  );
  const [selectedCity, setSelectedCity] = useState<string>("Semua Kota");
  const [sortBy, setSortBy] = useState<SortOption>("rating");
  const [categories, setCategories] = useState<VendorCategory[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [cities, setCities] = useState<string[]>([]);
  const [cityLoading, setCityLoading] = useState(false);
  const [cityError, setCityError] = useState(false);

  // Sync route params
  useEffect(() => {
    if (params.categoryId) {
      setSelectedCategory(params.categoryId);
    }
  }, [params.categoryId]);

  useEffect(() => {
    ApiService.getCategories().then(setCategories);
  }, []);

  // Provinsi se-Indonesia dari API eksternal (Modul 3); ada daftar cadangan bila API tidak terjangkau.
  useEffect(() => {
    fetchProvinces().then(setProvinces);
  }, []);

  // Kota dimuat per provinsi yang dipilih.
  const loadCities = useCallback(() => {
    if (!selectedProvince) {
      setCities([]);
      setCityError(false);
      return;
    }
    setCityLoading(true);
    setCityError(false);
    fetchCityNames(selectedProvince)
      .then((names) => setCities(names))
      .catch(() => setCityError(true))
      .finally(() => setCityLoading(false));
  }, [selectedProvince]);

  useEffect(() => {
    setSelectedCity("Semua Kota");
    loadCities();
  }, [loadCities]);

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
    setSelectedCity("Semua Kota");
    setSelectedProvince(null);
    setSortBy("rating");
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      {/* Search Bar Header */}
      <View
        style={[
          styles.searchHeader,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <View
          style={[
            styles.inputBox,
            { backgroundColor: colors.background, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search" size={20} color={colors.textSecondary} />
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
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Category Filter Chips (KF-04) */}
        <View style={styles.filterSection}>
          <Text style={[styles.filterTitle, { color: colors.textSecondary }]}>
            Kategori:
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            <TouchableOpacity
              onPress={() => setSelectedCategory("all")}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    selectedCategory === "all" ? colors.primary : colors.card,
                  borderColor:
                    selectedCategory === "all" ? colors.primary : colors.border,
                },
              ]}
            >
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
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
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
        </View>

        {/* Province Filter Chips: seluruh Indonesia */}
        <View style={styles.filterSection}>
          <Text style={[styles.filterTitle, { color: colors.textSecondary }]}>
            Provinsi:
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {[{ id: "", name: "Semua Provinsi" }, ...provinces].map((prov) => {
              const active = (selectedProvince ?? "") === prov.id;
              return (
                <TouchableOpacity
                  key={prov.id || "all"}
                  onPress={() => setSelectedProvince(prov.id || null)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? "#FFFFFF" : colors.text },
                    ]}
                  >
                    {prov.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* City Filter Chips (KF-05): muncul setelah provinsi dipilih */}
        {selectedProvince && (
          <View style={styles.filterSection}>
            <Text style={[styles.filterTitle, { color: colors.textSecondary }]}>
              Kota / Lokasi:
            </Text>
            {cityLoading && (
              <ActivityIndicator
                size="small"
                color={colors.primary}
                style={{ alignSelf: "flex-start", marginLeft: 16 }}
              />
            )}
            {cityError && (
              <TouchableOpacity onPress={loadCities}>
                <Text
                  style={{
                    color: "#DC2626",
                    fontSize: 12,
                    marginLeft: 16,
                    marginBottom: 6,
                  }}
                >
                  Gagal memuat daftar kota. Ketuk untuk Coba Lagi.
                </Text>
              </TouchableOpacity>
            )}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {["Semua Kota", ...cities].map((city) => {
                const active = selectedCity === city;
                return (
                  <TouchableOpacity
                    key={city}
                    onPress={() => setSelectedCity(city)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.card,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="location-outline"
                      size={13}
                      color={active ? "#FFFFFF" : colors.textSecondary}
                      style={{ marginRight: 4 }}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? "#FFFFFF" : colors.text },
                      ]}
                    >
                      {city}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Sort Pills */}
        <View style={styles.sortRow}>
          <Text style={[styles.sortLabel, { color: colors.textSecondary }]}>
            Urutkan:
          </Text>
          <TouchableOpacity
            onPress={() => setSortBy("rating")}
            style={[
              styles.sortPill,
              sortBy === "rating" && {
                backgroundColor: colors.primaryLight,
                borderColor: colors.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.sortText,
                {
                  color:
                    sortBy === "rating" ? colors.primary : colors.textSecondary,
                },
              ]}
            >
              ⭐ Rating
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSortBy("price_low")}
            style={[
              styles.sortPill,
              sortBy === "price_low" && {
                backgroundColor: colors.primaryLight,
                borderColor: colors.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.sortText,
                {
                  color:
                    sortBy === "price_low"
                      ? colors.primary
                      : colors.textSecondary,
                },
              ]}
            >
              💰 Harga Termurah
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setSortBy("popular")}
            style={[
              styles.sortPill,
              sortBy === "popular" && {
                backgroundColor: colors.primaryLight,
                borderColor: colors.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.sortText,
                {
                  color:
                    sortBy === "popular"
                      ? colors.primary
                      : colors.textSecondary,
                },
              ]}
            >
              🔥 Terpopuler
            </Text>
          </TouchableOpacity>
        </View>

        {/* Result List */}
        <View style={styles.resultsContainer}>
          <View style={styles.resultsSummary}>
            <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
              Menampilkan {vendors.length} vendor ditemukan
            </Text>
            {(selectedCategory !== "all" ||
              selectedProvince !== null ||
              selectedCity !== "Semua Kota" ||
              keyword.length > 0) && (
              <TouchableOpacity onPress={resetFilters}>
                <Text style={[styles.resetText, { color: colors.primary }]}>
                  Reset Filter
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
              style={{ marginVertical: 40 }}
            />
          ) : vendors.length === 0 ? (
            <EmptyState
              type="not-found"
              title="Vendor Tidak Ditemukan"
              description="Coba ubah kata kunci pencarian atau ganti filter kota dan kategori."
              actionTitle="Reset Semua Filter"
              onAction={resetFilters}
            />
          ) : (
            vendors.map((vendor) => (
              <VendorCard key={vendor.id} vendor={vendor} />
            ))
          )}
        </View>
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
  searchHeader: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    height: TouchTarget.minSize,
  },
  input: {
    flex: 1,
    fontSize: Typography.base,
    marginLeft: Spacing.sm,
  },
  clearBtn: {
    padding: 4,
  },
  filterSection: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.base,
  },
  filterTitle: {
    fontSize: Typography.xs,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 4,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    marginRight: 8,
  },
  chipText: {
    fontSize: Typography.xs,
    fontWeight: "600",
  },
  sortRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.md,
    flexWrap: "wrap",
  },
  sortLabel: {
    fontSize: Typography.xs,
    fontWeight: "600",
    marginRight: 6,
  },
  sortPill: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    marginRight: 6,
    marginBottom: 4,
  },
  sortText: {
    fontSize: Typography.xs,
    fontWeight: "600",
  },
  resultsContainer: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  resultsSummary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  summaryText: {
    fontSize: Typography.xs,
    fontWeight: "600",
  },
  resetText: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
});
