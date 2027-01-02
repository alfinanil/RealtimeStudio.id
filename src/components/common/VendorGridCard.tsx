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
import { ReactNode, useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { VerifiedCheck } from "./Badge";
import { GradientBox } from "./GradientBox";

// Muncul pelan dari bawah, lalu memantul halus saat ditekan
export function PressableScale({
  children,
  onPress,
  style,
  delay = 0,
  label,
}: {
  children: ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  delay?: number;
  label?: string;
}) {
  const enter = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 420,
      delay,
      useNativeDriver: true,
    }).start();
  }, [enter, delay]);

  const press = (to: number) =>
    Animated.spring(scale, {
      toValue: to,
      useNativeDriver: true,
      speed: 24,
      bounciness: 6,
    }).start();

  const translateY = enter.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });

  return (
    <Animated.View
      style={[
        style,
        { opacity: enter, transform: [{ translateY }, { scale }] },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => press(0.96)}
        onPressOut={() => press(1)}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

export function VendorGridCard({
  vendor,
  index = 0,
}: {
  vendor: Vendor;
  index?: number;
}) {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const [imgFailed, setImgFailed] = useState(false);

  const initials = (vendor.name || "V")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const hasImage = !!vendor.cover_url && !imgFailed;

  return (
    <PressableScale
      style={styles.wrap}
      delay={Math.min(index, 5) * 65}
      label={`Vendor ${vendor.name}, ${vendor.city}`}
      onPress={() => router.push(`/vendor/${vendor.id}`)}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: isDark ? colors.border : colors.borderLight,
            shadowColor: colors.shadow,
            shadowOpacity: isDark ? 0.3 : 0.08,
          },
        ]}
      >
        <View
          style={[
            styles.imageWrap,
            { backgroundColor: colors.primaryLight },
          ]}
        >
          {hasImage ? (
            <Image
              source={{ uri: vendor.cover_url }}
              onError={() => setImgFailed(true)}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.placeholder}>
              <Text style={[styles.placeholderInitials, { color: colors.primary }]}>
                {initials}
              </Text>
              <Text style={[styles.placeholderLabel, { color: colors.textMuted }]}>
                Belum ada foto
              </Text>
            </View>
          )}
          <GradientBox
            colors={["#00000000", hasImage ? "#0B162C88" : "#0B162C1A"]}
            direction="vertical"
            style={styles.imageFade}
          />
          <View style={styles.rating}>
            <Ionicons name="star" size={11} color={colors.star} />
            <Text style={styles.ratingText}>
              {(vendor.rating_avg ?? 0).toFixed(1)}
            </Text>
          </View>
          <View
            style={[
              styles.categoryBadge,
              {
                backgroundColor: colors.glassBg,
                borderColor: isDark ? colors.border : "#FFFFFF80",
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[styles.categoryText, { color: colors.primary }]}
            >
              {vendor.category_name || "Vendor"}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.nameRow}>
            <Text
              numberOfLines={1}
              style={[styles.name, { color: colors.text }]}
            >
              {vendor.name}
            </Text>
            {vendor.verification_status === "verified" && (
              <VerifiedCheck size={14} />
            )}
          </View>

          <View style={styles.cityRow}>
            <Ionicons
              name="location-outline"
              size={12}
              color={colors.textMuted}
            />
            <Text
              numberOfLines={1}
              style={[styles.city, { color: colors.textSecondary }]}
            >
              {vendor.city}
            </Text>
          </View>

          <View
            style={[
              styles.priceBox,
              {
                backgroundColor: colors.primaryLight,
              },
            ]}
          >
            <Text style={[styles.priceLabel, { color: colors.textMuted }]}>
              Mulai
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.price, { color: colors.primary }]}
            >
              {formatRupiah(vendor.price_min)}
            </Text>
          </View>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: { width: "48%" },
  card: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 3,
  },
  imageWrap: {
    position: "relative",
    width: "100%",
    aspectRatio: 0.96,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  placeholderInitials: {
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: 1,
  },
  placeholderLabel: {
    fontSize: 10.5,
    fontWeight: "600",
  },
  imageFade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 52,
  },
  rating: {
    position: "absolute",
    top: 8,
    right: 8,
    flexDirection: "row",
    gap: 3,
    alignItems: "center",
    backgroundColor: "#0B162CB3",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  ratingText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  categoryBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    maxWidth: "85%",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    borderWidth: 0.5,
  },
  categoryText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.2 },
  content: { padding: Spacing.sm + 2, gap: 3 },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  name: {
    flexShrink: 1,
    fontSize: Typography.sm + 1,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  cityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 1,
  },
  city: { fontSize: Typography.xs, flex: 1 },
  priceBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: BorderRadius.sm + 2,
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginTop: 6,
  },
  priceLabel: { fontSize: 10, fontWeight: "600" },
  price: {
    fontSize: Typography.xs,
    fontWeight: "800",
    flexShrink: 1,
    marginLeft: 4,
  },
});
