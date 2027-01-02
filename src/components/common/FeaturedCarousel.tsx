import { PressableScale } from "@/components/common/VendorGridCard";
import {
  BorderRadius,
  formatRupiah,
  Spacing,
  Typography,
} from "@/constants/theme";
import { useAppTheme } from "@/context/ThemeContext";
import { Vendor } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { FeaturedBadge, VerifiedCheck } from "./Badge";
import { GradientBox } from "./GradientBox";

const AUTO_SCROLL_MS = 2500;
const RECENTER_DELAY_MS = 600;

// Vendor Pilihan: kartu editorial lebar dengan infinite loop (rolling mulus tanpa rewind)
export function FeaturedCarousel({ vendors }: { vendors: Vendor[] }) {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const width = useWindowDimensions().width * 0.82;
  const step = width + Spacing.md;
  const count = vendors.length;
  const canLoop = count >= 2;

  // Duplikasi 3x agar selalu ada kartu di kiri & kanan saat rolling / swipe
  const loopItems = useMemo(
    () => (canLoop ? [...vendors, ...vendors, ...vendors] : vendors),
    [vendors, canLoop],
  );

  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const rawIndexRef = useRef(canLoop ? count : 0);
  const latestOffsetXRef = useRef(canLoop ? count * step : 0);
  const isDraggingRef = useRef(false);
  const didInitRef = useRef(false);
  const recenterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [active, setActive] = useState(0);
  const [tick, setTick] = useState(0);

  const clearRecenterTimer = useCallback(() => {
    if (recenterTimerRef.current) {
      clearTimeout(recenterTimerRef.current);
      recenterTimerRef.current = null;
    }
  }, []);

  const recenterIfNeeded = useCallback(
    (rawIndex: number) => {
      if (!canLoop) return;
      let normalized = rawIndex;
      if (rawIndex >= count * 2) {
        normalized = rawIndex - count;
      } else if (rawIndex < count) {
        normalized = rawIndex + count;
      }
      if (normalized !== rawIndex) {
        rawIndexRef.current = normalized;
        latestOffsetXRef.current = normalized * step;
        list.current?.scrollTo({ x: normalized * step, animated: false });
      }
    },
    [canLoop, count, step],
  );

  // Sinkronkan posisi awal ke salinan tengah (penting di Android & Web)
  useEffect(() => {
    if (!canLoop) {
      rawIndexRef.current = 0;
      latestOffsetXRef.current = 0;
      setActive(0);
      return;
    }
    const target = didInitRef.current
      ? count + (rawIndexRef.current % count + count) % count
      : count;
    rawIndexRef.current = target;
    latestOffsetXRef.current = target * step;
    const raf = requestAnimationFrame(() => {
      list.current?.scrollTo({ x: target * step, animated: false });
    });
    didInitRef.current = true;
    return () => cancelAnimationFrame(raf);
  }, [canLoop, count, step]);

  // Bersihkan timer recenter saat unmount
  useEffect(() => clearRecenterTimer, [clearRecenterTimer]);

  // Auto-scroll maju terus secara mulus (tidak pernah rewind ke kiri)
  useEffect(() => {
    if (!canLoop) return;
    const timer = setTimeout(() => {
      if (isDraggingRef.current) {
        setTick((t) => t + 1);
        return;
      }
      const nextRaw = rawIndexRef.current + 1;
      rawIndexRef.current = nextRaw;
      setActive(((nextRaw % count) + count) % count);
      list.current?.scrollTo({ x: nextRaw * step, animated: true });

      clearRecenterTimer();
      recenterTimerRef.current = setTimeout(() => {
        if (!isDraggingRef.current && rawIndexRef.current === nextRaw) {
          recenterIfNeeded(nextRaw);
        }
      }, RECENTER_DELAY_MS);
    }, AUTO_SCROLL_MS);

    return () => clearTimeout(timer);
  }, [active, tick, canLoop, count, step, clearRecenterTimer, recenterIfNeeded]);

  const handleLayout = () => {
    if (canLoop && !didInitRef.current) {
      didInitRef.current = true;
      rawIndexRef.current = count;
      list.current?.scrollTo({ x: count * step, animated: false });
    }
  };

  const handleScrollBeginDrag = () => {
    isDraggingRef.current = true;
    clearRecenterTimer();
  };

  const syncFromOffset = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!canLoop) return;
    const raw = Math.round(e.nativeEvent.contentOffset.x / step);
    const clamped = Math.max(0, Math.min(loopItems.length - 1, raw));
    rawIndexRef.current = clamped;
    setActive(((clamped % count) + count) % count);
    recenterIfNeeded(clamped);
    setTick((t) => t + 1);
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    latestOffsetXRef.current = e.nativeEvent.contentOffset.x;
  };

  const handleScrollEndDrag = () => {
    isDraggingRef.current = false;
    // Cadangan untuk Web / drag pelan tanpa momentum; pakai offset terakhir yang sudah berhenti
    clearRecenterTimer();
    recenterTimerRef.current = setTimeout(() => {
      if (!isDraggingRef.current && canLoop) {
        const raw = Math.round(latestOffsetXRef.current / step);
        const clamped = Math.max(0, Math.min(loopItems.length - 1, raw));
        rawIndexRef.current = clamped;
        setActive(((clamped % count) + count) % count);
        recenterIfNeeded(clamped);
      }
    }, 450);
  };

  const handleMomentumScrollEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    isDraggingRef.current = false;
    clearRecenterTimer();
    syncFromOffset(e);
  };

  return (
    <View>
      <ScrollView
        ref={list}
        horizontal
        snapToInterval={step}
        snapToAlignment="start"
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        contentContainerStyle={styles.list}
        contentOffset={canLoop ? { x: count * step, y: 0 } : undefined}
        onLayout={handleLayout}
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBeginDrag}
        onScrollEndDrag={handleScrollEndDrag}
        onMomentumScrollEnd={handleMomentumScrollEnd}
      >
        {loopItems.map((v, idx) => (
          <PressableScale
            key={`${v.id}-${idx}`}
            style={{ width }}
            label={`Vendor pilihan ${v.name}`}
            onPress={() => router.push(`/vendor/${v.id}`)}
          >
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.primaryLight,
                  shadowColor: colors.shadow,
                  shadowOpacity: isDark ? 0.35 : 0.14,
                  borderColor: isDark ? colors.border : "#FFFFFF66",
                },
              ]}
            >
              {v.cover_url ? (
                <Image
                  source={{ uri: v.cover_url }}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.fallbackBg}>
                  <Text
                    style={[
                      styles.fallbackInitials,
                      { color: colors.primary + "55" },
                    ]}
                  >
                    {(v.name || "V")
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase()}
                  </Text>
                </View>
              )}
              <GradientBox
                colors={["#0B162C08", "#0B162C33", "#0B162CE6"]}
                direction="vertical"
                style={StyleSheet.absoluteFill}
              />

              <View style={styles.topRow}>
                <FeaturedBadge />
                <View style={styles.ratingPill}>
                  <Ionicons name="star" size={12} color={colors.star} />
                  <Text style={styles.ratingText}>
                    {(v.rating_avg ?? 0).toFixed(1)}
                  </Text>
                </View>
              </View>

              <View style={styles.info}>
                <View style={styles.nameRow}>
                  <Text numberOfLines={1} style={styles.name}>
                    {v.name}
                  </Text>
                  {v.verification_status === "verified" && (
                    <VerifiedCheck size={16} />
                  )}
                </View>
                <View style={styles.metaRow}>
                  <Text numberOfLines={1} style={styles.meta}>
                    {v.category_name || "Vendor"} • {v.city}
                  </Text>
                  <View style={styles.priceBadge}>
                    <Text style={styles.priceText}>
                      Mulai {formatRupiah(v.price_min)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </PressableScale>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: Spacing.base, gap: Spacing.md, paddingBottom: 4 },
  card: {
    height: 208,
    borderRadius: BorderRadius.xl,
    overflow: "hidden",
    justifyContent: "space-between",
    padding: Spacing.md,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 18,
    elevation: 5,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ratingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#0B162CB3",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
  },
  ratingText: { color: "#FFFFFF", fontSize: Typography.xs, fontWeight: "800" },
  info: {
    gap: 4,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  name: {
    flexShrink: 1,
    color: "#FFFFFF",
    fontSize: Typography.xl,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  meta: {
    flexShrink: 1,
    color: "#E8EEFA",
    fontSize: Typography.xs,
    fontWeight: "500",
  },
  priceBadge: {
    backgroundColor: "#FFFFFF29",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: "#FFFFFF38",
  },
  priceText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  fallbackBg: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  fallbackInitials: {
    fontSize: 64,
    fontWeight: "900",
    letterSpacing: 2,
  },
});
