import { AnimatedChatBubbleIcon } from "@/components/common/AnimatedChatBubbleIcon";
import { BatikBackdrop } from "@/components/common/BatikBackdrop";
import { FeaturedCarousel } from "@/components/common/FeaturedCarousel";
import { GradientBox } from "@/components/common/GradientBox";
import {
  PressableScale,
  VendorGridCard,
} from "@/components/common/VendorGridCard";
import {
  BorderRadius,
  getCategoryPalette,
  Spacing,
  Typography,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { Vendor, VendorCategory } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const BRAND_BAR_HEIGHT = 54;
const GREETING_HEIGHT = 68;

const SEARCH_HINTS = [
  "Cari fotografer wedding...",
  "Makeup wisuda Malang...",
  "Dekorasi lamaran estetik...",
  "Katering prasmanan...",
  "MC acara formal & santai...",
  "Video cinematic prewed...",
  "Sewa transportasi acara...",
];

function RotatingSearchHint({ color }: { color: string }) {
  const [index, setIndex] = useState(0);
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -12,
          duration: 240,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setIndex((prev) => (prev + 1) % SEARCH_HINTS.length);
        translateY.setValue(12);
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 0,
            duration: 260,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 240,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, 2600);

    return () => clearInterval(interval);
  }, [translateY, opacity]);

  return (
    <View style={styles.hintClip}>
      <Animated.Text
        numberOfLines={1}
        style={[
          styles.searchText,
          { color, opacity, transform: [{ translateY }] },
        ]}
      >
        {SEARCH_HINTS[index]}
      </Animated.Text>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const { user } = useAuth();

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle("light");
      return () => setStatusBarStyle(isDark ? "light" : "dark");
    }, [isDark]),
  );

  const [categories, setCategories] = useState<VendorCategory[]>([]);
  const [featuredVendors, setFeaturedVendors] = useState<Vendor[]>([]);
  const [allVendors, setAllVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stickyHeight, setStickyHeight] = useState(198);

  const scrollY = useRef(new Animated.Value(0)).current;

  const loadData = useCallback(async () => {
    try {
      const [cats, featured, list] = await Promise.all([
        ApiService.getCategories(),
        ApiService.getFeaturedVendors(),
        ApiService.getVendors(),
      ]);
      setCategories(cats);
      setFeaturedVendors(featured);
      setAllVendors(list);
    } catch (e) {
      console.warn("Load home data error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const getCategoryIcon = (name: string): keyof typeof Ionicons.glyphMap => {
    if (!name) return "grid-outline";
    if (name in Ionicons.glyphMap) {
      const outline = `${name}-outline`;
      return outline in Ionicons.glyphMap
        ? (outline as keyof typeof Ionicons.glyphMap)
        : (name as keyof typeof Ionicons.glyphMap);
    }
    const outline = `${name}-outline`;
    return outline in Ionicons.glyphMap
      ? (outline as keyof typeof Ionicons.glyphMap)
      : "grid-outline";
  };

  const palette = getCategoryPalette(isDark);
  const firstName = user?.full_name?.split(" ")[0];
  const heroColors: [string, string] = isDark
    ? ["#172D56", "#0F1D3A"]
    : ["#246BFD", "#1746B5"];

  const fullHeaderHeight = insets.top + BRAND_BAR_HEIGHT + GREETING_HEIGHT;

  const headerTranslateY = scrollY.interpolate({
    inputRange: [0, GREETING_HEIGHT],
    outputRange: [0, -GREETING_HEIGHT],
    extrapolate: "clamp",
  });

  const brandRowCounterY = scrollY.interpolate({
    inputRange: [0, GREETING_HEIGHT],
    outputRange: [0, GREETING_HEIGHT],
    extrapolate: "clamp",
  });

  const greetingOpacity = scrollY.interpolate({
    inputRange: [0, GREETING_HEIGHT * 0.65],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Animated.ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
            progressViewOffset={fullHeaderHeight + stickyHeight - 24}
          />
        }
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: fullHeaderHeight + stickyHeight - 24 },
        ]}
      >
        {/* Vendor Pilihan */}
        {featuredVendors.length > 0 && (
          <View style={styles.sectionCompact}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Vendor Pilihan
                </Text>
                <Text
                  style={[styles.sectionSub, { color: colors.textSecondary }]}
                >
                  Rekomendasi terbaik minggu ini
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/search")}
                style={styles.seeAllRow}
              >
                <Text style={[styles.link, { color: colors.primary }]}>
                  Semua
                </Text>
              </TouchableOpacity>
            </View>
            <FeaturedCarousel vendors={featuredVendors} />
          </View>
        )}

        {/* Kartu Konsultasi Vendor — rapat & rapi */}
        <PressableScale
          style={[
            styles.chatWrap,
            featuredVendors.length === 0 && { marginTop: Spacing.sm + 2 },
          ]}
          label="Cari vendor untuk dichat"
          onPress={() => router.push("/(tabs)/search")}
        >
          <View
            style={[
              styles.consultCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                shadowColor: colors.shadow,
                shadowOpacity: isDark ? 0.25 : 0.06,
              },
            ]}
          >
            <View style={styles.consultMain}>
              <View
                style={[
                  styles.consultIconBox,
                  { backgroundColor: colors.primaryLight },
                ]}
              >
                <AnimatedChatBubbleIcon
                  size={23}
                  color={colors.primary}
                  dotColor={colors.primary}
                  maskColor={colors.primaryLight}
                />
              </View>

              <View style={styles.consultTextCol}>
                <Text style={[styles.consultTitle, { color: colors.text }]}>
                  Lagi nyiapin acara?
                </Text>
                <Text
                  style={[styles.consultDesc, { color: colors.textSecondary }]}
                >
                  Tanya jadwal, paket & pricelist langsung ke vendor.
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.consultFooter,
                { borderTopColor: colors.borderLight },
              ]}
            >
              <View style={styles.consultMeta}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={14}
                  color={colors.primary}
                />
                <Text
                  style={[
                    styles.consultMetaText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Chat langsung & gratis
                </Text>
              </View>

              <View
                style={[
                  styles.consultBtn,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={15}
                  color="#FFFFFF"
                />
                <Text style={styles.consultBtnText}>Mulai Chat</Text>
              </View>
            </View>
          </View>
        </PressableScale>

        {/* Vendor Terverifikasi: Grid 2 Kolom */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Vendor Terverifikasi
              </Text>
              <Text
                style={[styles.sectionSub, { color: colors.textSecondary }]}
              >
                Sudah dicek oleh tim Realtime.Studio
              </Text>
            </View>
            <View
              style={[
                styles.countPill,
                { backgroundColor: colors.primaryLight },
              ]}
            >
              <Text style={[styles.countText, { color: colors.primary }]}>
                {allVendors.length} Vendor
              </Text>
            </View>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={colors.primary}
              style={{ marginVertical: 28 }}
            />
          ) : (
            <View style={styles.grid}>
              {allVendors.map((vendor, i) => (
                <VendorGridCard key={vendor.id} vendor={vendor} index={i} />
              ))}
            </View>
          )}
        </View>
      </Animated.ScrollView>

      {/* Blok Sticky Search + Kartu Kategori */}
      <Animated.View
        onLayout={(e) => {
          const h = e.nativeEvent.layout.height;
          if (h > 40 && Math.abs(h - stickyHeight) > 2) setStickyHeight(h);
        }}
        style={[
          styles.stickyBlock,
          {
            top: fullHeaderHeight - 24,
            paddingTop: 24 + Spacing.sm + 2,
            backgroundColor: colors.background,
            borderBottomColor: colors.borderLight,
            transform: [{ translateY: headerTranslateY }],
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.86}
          onPress={() => router.push("/(tabs)/search")}
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              shadowColor: colors.shadow,
              shadowOpacity: isDark ? 0.25 : 0.07,
            },
          ]}
          accessibilityRole="search"
          accessibilityLabel="Cari vendor"
        >
          <Ionicons name="search-outline" size={20} color={colors.primary} />
          <RotatingSearchHint color={colors.textMuted} />
          <GradientBox
            colors={[colors.gradientStart, colors.gradientEnd]}
            direction="diagonal"
            style={styles.filterButton}
          >
            <Ionicons name="options-outline" size={18} color="#FFFFFF" />
          </GradientBox>
        </TouchableOpacity>

        {/* Kategori dibungkus dalam satu card bersih & rapat */}
        <View
          style={[
            styles.categoryCard,
            {
              backgroundColor: colors.card,
              borderColor: isDark ? colors.border : colors.borderLight,
              shadowColor: colors.shadow,
              shadowOpacity: isDark ? 0.22 : 0.05,
            },
          ]}
        >
          <View style={styles.catHeader}>
            <Text style={[styles.catLabel, { color: colors.text }]}>
              Kategori Populer
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/search")}
              style={styles.seeAllRow}
            >
              <Text style={[styles.seeAllText, { color: colors.primary }]}>
                Semua
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categories}
          >
            {categories.map((cat, i) => {
              const tone = palette[i % palette.length];
              return (
                <PressableScale
                  key={cat.id}
                  delay={i * 40}
                  label={`Kategori ${cat.name}`}
                  onPress={() =>
                    router.push({
                      pathname: "/(tabs)/search",
                      params: { categoryId: cat.id },
                    })
                  }
                >
                  <View style={styles.category}>
                    <View
                      style={[
                        styles.categoryIcon,
                        {
                          backgroundColor: tone.bg,
                          borderColor: isDark ? tone.fg + "33" : tone.fg + "18",
                        },
                      ]}
                    >
                      <Ionicons
                        name={getCategoryIcon(cat.icon)}
                        size={21}
                        color={tone.fg}
                      />
                    </View>
                    <Text
                      numberOfLines={1}
                      style={[styles.categoryName, { color: colors.text }]}
                    >
                      {cat.name}
                    </Text>
                  </View>
                </PressableScale>
              );
            })}
            <PressableScale
              label="Lihat semua kategori"
              onPress={() => router.push("/(tabs)/search")}
            >
              <View style={styles.category}>
                <View
                  style={[
                    styles.categoryIcon,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="grid-outline"
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <Text
                  style={[styles.categoryName, { color: colors.textSecondary }]}
                >
                  Lainnya
                </Text>
              </View>
            </PressableScale>
          </ScrollView>
        </View>
      </Animated.View>

      {/* SATU Header melengkung utuh dengan Batik Kawung merata */}
      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.heroAbsolute,
          {
            height: fullHeaderHeight,
            transform: [{ translateY: headerTranslateY }],
          },
        ]}
      >
        <GradientBox
          colors={heroColors}
          direction="diagonal"
          style={styles.heroCard}
        >
          <BatikBackdrop />

          {/* Baris wordmark + ikon */}
          <Animated.View
            style={[
              styles.brandBar,
              {
                marginTop: insets.top,
                height: BRAND_BAR_HEIGHT,
                transform: [{ translateY: brandRowCounterY }],
              },
            ]}
          >
            <Text style={styles.brandMain}>
              Realtime<Text style={styles.brandDot}>.</Text>
              <Text style={styles.brandStudio}>Studio</Text>
            </Text>

            <View style={styles.heroActions}>
              {(
                [
                  [
                    "help-circle-outline",
                    "/about",
                    "Bantuan dan Tentang Aplikasi",
                  ],
                  ["settings-outline", "/settings", "Pengaturan Aplikasi"],
                ] as const
              ).map(([icon, path, label]) => (
                <TouchableOpacity
                  key={path}
                  style={styles.glassBtn}
                  onPress={() => router.push(path)}
                  accessibilityRole="button"
                  accessibilityLabel={label}
                >
                  <Ionicons name={icon} size={19} color="#FFFFFF" />
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>

          {/* Sapaan ringan & lega (tidak menumpuk) */}
          <Animated.View
            pointerEvents="none"
            style={[styles.greetingWrap, { opacity: greetingOpacity }]}
          >
            <Text style={styles.headline}>
              {firstName ? `Halo, ${firstName}!!` : "Halo!!"}
            </Text>
            <Text style={styles.subtitle}>
              Temukan vendor terbaik untuk momen spesialmu.
            </Text>
          </Animated.View>
        </GradientBox>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xl },

  heroAbsolute: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    elevation: 6,
  },
  heroCard: {
    flex: 1,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
    position: "relative",
  },
  brandBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    zIndex: 2,
  },
  brandMain: {
    color: "#FFFFFF",
    fontSize: Typography.xl + 1,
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
    letterSpacing: 0.2,
  },
  heroActions: { flexDirection: "row", gap: 8 },
  glassBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF24",
    borderWidth: 1,
    borderColor: "#FFFFFF33",
    alignItems: "center",
    justifyContent: "center",
  },
  greetingWrap: {
    paddingHorizontal: Spacing.base,
    justifyContent: "center",
    height: GREETING_HEIGHT,
    paddingBottom: Spacing.sm + 2,
  },
  headline: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  subtitle: {
    color: "#FFFFFFD4",
    fontSize: Typography.xs + 1,
    fontWeight: "400",
    marginTop: 4,
    lineHeight: 18,
  },

  stickyBlock: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 10,
    paddingBottom: Spacing.xs + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: Spacing.base,
    paddingLeft: Spacing.base,
    paddingRight: 5,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  hintClip: {
    flex: 1,
    height: 22,
    justifyContent: "center",
    overflow: "hidden",
    marginLeft: 10,
    marginRight: 6,
  },
  searchText: {
    fontSize: Typography.sm,
    fontWeight: "500",
  },
  filterButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },

  // Kategori dalam card yang rapat & rapi
  categoryCard: {
    marginHorizontal: Spacing.base,
    marginTop: Spacing.sm + 2,
    paddingTop: Spacing.sm + 2,
    paddingBottom: Spacing.sm + 2,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  catHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  catLabel: {
    fontSize: Typography.sm + 1,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  seeAllRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  seeAllText: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
  categories: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm + 2,
  },
  category: {
    alignItems: "center",
    minWidth: 58,
    paddingHorizontal: 2,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryName: {
    fontSize: 11.5,
    fontWeight: "700",
    marginTop: 5,
    textAlign: "center",
  },

  // Sections (jarak lebih rapat & proporsional)
  sectionCompact: { marginTop: Spacing.sm + 2 },
  section: { marginTop: Spacing.md + 2 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm + 2,
  },
  sectionTitle: {
    fontSize: Typography.lg + 1,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  sectionSub: {
    fontSize: Typography.xs,
    marginTop: 1,
  },
  link: { fontSize: Typography.xs + 1, fontWeight: "700" },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  countText: {
    fontSize: Typography.xs,
    fontWeight: "800",
  },

  chatWrap: {
    marginTop: Spacing.md + 2,
    marginHorizontal: Spacing.base,
  },
  consultCard: {
    padding: Spacing.md + 2,
    borderRadius: BorderRadius.lg + 2,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 12,
    elevation: 2,
  },
  consultMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  consultIconBox: {
    width: 46,
    height: 46,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  consultTextCol: { flex: 1 },
  consultTitle: {
    fontSize: Typography.base,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  consultDesc: {
    fontSize: Typography.xs + 0.5,
    lineHeight: 17,
    marginTop: 2,
  },
  consultFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    marginTop: Spacing.sm + 2,
    paddingTop: Spacing.sm + 2,
    gap: Spacing.sm,
  },
  consultMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flexShrink: 1,
  },
  consultMetaText: {
    fontSize: Typography.xs,
    fontWeight: "600",
  },
  consultBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
  },
  consultBtnText: {
    color: "#FFFFFF",
    fontSize: Typography.xs + 0.5,
    fontWeight: "700",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.base,
    rowGap: Spacing.md,
  },
});
