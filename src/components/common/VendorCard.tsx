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
import React, { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FeaturedBadge, VerificationBadge, VerifiedCheck } from "./Badge";
import { GradientBox } from "./GradientBox";

interface VendorCardProps {
  vendor: Vendor;
  horizontal?: boolean;
}

export const VendorCard: React.FC<VendorCardProps> = ({
  vendor,
  horizontal,
}) => {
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

  const handlePress = () => {
    router.push(`/vendor/${vendor.id}`);
  };

  if (horizontal) {
    return (
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={handlePress}
        style={[
          styles.horizontalCard,
          {
            backgroundColor: colors.card,
            borderColor: isDark ? colors.border : colors.borderLight,
            shadowColor: colors.shadow,
            shadowOpacity: isDark ? 0.3 : 0.08,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Vendor ${vendor.name}, Kategori ${vendor.category_name}, Kota ${vendor.city}`}
      >
        <View style={{ backgroundColor: colors.primaryLight }}>
          {hasImage ? (
            <Image
              source={{ uri: vendor.cover_url }}
              onError={() => setImgFailed(true)}
              style={styles.horizontalImage}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.horizontalImage, styles.placeholder]}>
              <Text style={[styles.placeholderInitials, { color: colors.primary }]}>
                {initials}
              </Text>
            </View>
          )}
          <GradientBox
            colors={["#00000000", "#0B162CB3"]}
            direction="vertical"
            style={styles.horizontalFade}
          />
          <View style={styles.ratingChip}>
            <Ionicons name="star" size={12} color={colors.star} />
            <Text style={styles.ratingChipText}>
              {(vendor.rating_avg ?? 0).toFixed(1)}
            </Text>
          </View>
        </View>
        <View style={styles.horizontalContent}>
          <View style={styles.badgeRow}>
            {vendor.is_featured && <FeaturedBadge />}
            <Text style={[styles.categoryText, { color: colors.primary }]}>
              {vendor.category_name || "Vendor Acara"}
            </Text>
          </View>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: colors.text }]}
          >
            {vendor.name}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons
              name="location-outline"
              size={14}
              color={colors.textMuted}
            />
            <Text
              numberOfLines={1}
              style={[styles.cityText, { color: colors.textSecondary }]}
            >
              {vendor.city}
            </Text>
          </View>
          <Text style={[styles.priceText, { color: colors.primary }]}>
            {formatRupiah(vendor.price_min)} - {formatRupiah(vendor.price_max)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={handlePress}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: isDark ? colors.border : colors.borderLight,
          shadowColor: colors.shadow,
          shadowOpacity: isDark ? 0.3 : 0.08,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Vendor ${vendor.name}, Kategori ${vendor.category_name}, Kota ${vendor.city}`}
    >
      <View
        style={[
          styles.imageContainer,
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
          </View>
        )}
        <GradientBox
          colors={["#00000000", "#0B162CB3"]}
          direction="vertical"
          style={styles.imageFade}
        />
        <View style={styles.floatingBadges}>
          {vendor.is_featured ? <FeaturedBadge /> : <View />}
          <VerificationBadge status={vendor.verification_status} size="sm" />
        </View>
        <View style={styles.ratingChip}>
          <Ionicons name="star" size={13} color={colors.star} />
          <Text style={styles.ratingChipText}>
            {(vendor.rating_avg ?? 0).toFixed(1)}
          </Text>
          <Text style={styles.ratingChipCount}>
            ({vendor.review_count || 0})
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <View
          style={[
            styles.categoryPill,
            { backgroundColor: colors.primaryLight },
          ]}
        >
          <Text style={[styles.categoryPillText, { color: colors.primary }]}>
            {vendor.category_name || "Vendor Acara"}
          </Text>
        </View>

        <View style={styles.titleRow}>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: colors.text, flexShrink: 1 }]}
          >
            {vendor.name}
          </Text>
          {vendor.verification_status === "verified" && (
            <VerifiedCheck size={16} />
          )}
        </View>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={14} color={colors.primary} />
          <Text
            numberOfLines={1}
            style={[styles.locationText, { color: colors.textSecondary }]}
          >
            {vendor.city} • Area {vendor.service_area}
          </Text>
        </View>

        <View
          style={[
            styles.priceContainer,
            { borderTopColor: colors.borderLight },
          ]}
        >
          <View>
            <Text style={[styles.priceLabel, { color: colors.textMuted }]}>
              Mulai dari
            </Text>
            <Text style={[styles.priceRange, { color: colors.primary }]}>
              {formatRupiah(vendor.price_min)}
            </Text>
          </View>
          <GradientBox
            colors={[colors.gradientStart, colors.gradientEnd]}
            direction="diagonal"
            style={styles.goButton}
          >
            <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
          </GradientBox>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Spacing.base,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 4,
  },
  imageFade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 86,
  },
  ratingChip: {
    position: "absolute",
    left: 12,
    bottom: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0B162CB3",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  ratingChipText: {
    color: "#FFFFFF",
    fontSize: Typography.xs,
    fontWeight: "800",
    marginLeft: 4,
  },
  ratingChipCount: {
    color: "#FFFFFFB8",
    fontSize: 11,
    marginLeft: 3,
  },
  categoryPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    marginBottom: 6,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  goButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  horizontalFade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 54,
  },
  imageContainer: {
    height: 178,
    width: "100%",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderInitials: {
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: 1,
  },
  floatingBadges: {
    position: "absolute",
    top: Spacing.sm + 2,
    left: Spacing.sm + 2,
    right: Spacing.sm + 2,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  content: {
    padding: Spacing.base,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  title: {
    fontSize: Typography.lg,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  locationText: {
    fontSize: Typography.sm,
    marginLeft: 4,
    flex: 1,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    borderTopWidth: 1,
    paddingTop: 12,
  },
  priceLabel: {
    fontSize: 11,
    fontWeight: "500",
  },
  priceRange: {
    fontSize: Typography.lg,
    fontWeight: "800",
  },
  horizontalCard: {
    width: 250,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
    marginRight: Spacing.md,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 3,
  },
  horizontalImage: {
    width: "100%",
    height: 130,
  },
  horizontalContent: {
    padding: Spacing.md,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
    marginBottom: 4,
  },
  cityText: {
    fontSize: Typography.xs,
    marginLeft: 3,
    flex: 1,
  },
  priceText: {
    fontSize: Typography.xs,
    fontWeight: "800",
  },
});
