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
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FeaturedBadge, VerificationBadge } from "./Badge";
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
  const { colors } = useAppTheme();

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
            borderColor: colors.border,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Vendor ${vendor.name}, Kategori ${vendor.category_name}, Kota ${vendor.city}`}
      >
        <Image
          source={{
            uri:
              vendor.cover_url ||
              "https://images.unsplash.com/photo-1519741497674-611481863552?w=300",
          }}
          style={styles.horizontalImage}
          resizeMode="cover"
        />
        <GradientBox
          colors={["#00000000", "#000000B3"]}
          direction="vertical"
          style={styles.horizontalFade}
        />
        <View style={styles.ratingChip}>
          <Ionicons name="star" size={12} color="#F7BE55" />
          <Text style={styles.ratingChipText}>
            {(vendor.rating_avg ?? 0).toFixed(1)}
          </Text>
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
              color={colors.textSecondary}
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
          borderColor: colors.border,
          shadowColor: colors.shadow,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Vendor ${vendor.name}, Kategori ${vendor.category_name}, Kota ${vendor.city}`}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{
            uri:
              vendor.cover_url ||
              "https://images.unsplash.com/photo-1519741497674-611481863552?w=600",
          }}
          style={styles.image}
          resizeMode="cover"
        />
        {/* Bayangan bawah supaya chip rating selalu terbaca */}
        <GradientBox
          colors={["#00000000", "#000000B3"]}
          direction="vertical"
          style={styles.imageFade}
        />
        <View style={styles.floatingBadges}>
          {vendor.is_featured && <FeaturedBadge />}
          <VerificationBadge status={vendor.verification_status} size="sm" />
        </View>
        <View style={styles.ratingChip}>
          <Ionicons name="star" size={13} color="#F7BE55" />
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

        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {vendor.name}
        </Text>

        <View style={styles.locationRow}>
          <Ionicons name="location" size={14} color={colors.primary} />
          <Text
            numberOfLines={1}
            style={[styles.locationText, { color: colors.textSecondary }]}
          >
            {vendor.city} • Area {vendor.service_area}
          </Text>
        </View>

        <View
          style={[styles.priceContainer, { borderTopColor: colors.border }]}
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
            style={styles.goButton}
          >
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </GradientBox>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Spacing.md,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 3,
  },
  imageFade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 90,
  },
  ratingChip: {
    position: "absolute",
    left: 12,
    bottom: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#00000066",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  ratingChipText: {
    color: "#FFFFFF",
    fontSize: Typography.sm,
    fontWeight: "800",
    marginLeft: 4,
  },
  ratingChipCount: {
    color: "#FFFFFFB3",
    fontSize: Typography.xs,
    marginLeft: 3,
  },
  categoryPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    marginBottom: 6,
  },
  categoryPillText: {
    fontSize: Typography.xs,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  goButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  horizontalFade: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 70,
    height: 60,
  },
  imageContainer: {
    height: 172,
    width: "100%",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  floatingBadges: {
    position: "absolute",
    top: Spacing.sm,
    left: Spacing.sm,
    right: Spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  content: {
    padding: Spacing.md,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  categoryText: {
    fontSize: Typography.xs,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingNumber: {
    fontSize: Typography.sm,
    fontWeight: "700",
    marginLeft: 3,
  },
  reviewCount: {
    fontSize: Typography.xs,
    marginLeft: 3,
  },
  title: {
    fontSize: Typography.lg,
    fontWeight: "700",
    marginBottom: 4,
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
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
  },
  priceLabel: {
    fontSize: Typography.xs,
  },
  priceRange: {
    fontSize: Typography.lg,
    fontWeight: "800",
  },

  // Horizontal Card
  horizontalCard: {
    width: 250,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: "hidden",
    marginRight: Spacing.md,
  },
  horizontalImage: {
    width: "100%",
    height: 130,
  },
  horizontalContent: {
    padding: Spacing.sm,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
    marginBottom: 4,
  },
  cityText: {
    fontSize: Typography.xs,
    marginLeft: 2,
    maxWidth: 90,
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: "#80808099",
    marginHorizontal: 6,
  },
  ratingText: {
    fontSize: Typography.xs,
    fontWeight: "700",
    marginLeft: 2,
  },
  priceText: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
});
