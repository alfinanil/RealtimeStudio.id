import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Vendor } from '@/types/database';
import { useAppTheme } from '@/context/ThemeContext';
import { VerificationBadge, FeaturedBadge } from './Badge';
import { BorderRadius, Spacing, Typography, formatRupiah, TouchTarget } from '@/constants/theme';

interface VendorCardProps {
  vendor: Vendor;
  horizontal?: boolean;
}

export const VendorCard: React.FC<VendorCardProps> = ({ vendor, horizontal }) => {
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
          source={{ uri: vendor.cover_url || 'https://images.unsplash.com/photo-1519741497674-611481863552?w=300' }}
          style={styles.horizontalImage}
          resizeMode="cover"
        />
        <View style={styles.horizontalContent}>
          <View style={styles.badgeRow}>
            {vendor.is_featured && <FeaturedBadge />}
            <Text style={[styles.categoryText, { color: colors.primary }]}>
              {vendor.category_name || 'Vendor Acara'}
            </Text>
          </View>
          <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
            {vendor.name}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
            <Text numberOfLines={1} style={[styles.cityText, { color: colors.textSecondary }]}>
              {vendor.city}
            </Text>
            <View style={styles.dotSeparator} />
            <Ionicons name="star" size={13} color={colors.accent} />
            <Text style={[styles.ratingText, { color: colors.text }]}>
              {(vendor.rating_avg ?? 0).toFixed(1)}
            </Text>
          </View>
          <Text style={[styles.priceText, { color: colors.primaryDark || colors.primary }]}>
            {formatRupiah(vendor.price_min)} - {formatRupiah(vendor.price_max)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={handlePress}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Vendor ${vendor.name}, Kategori ${vendor.category_name}, Kota ${vendor.city}`}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: vendor.cover_url || 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600' }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.floatingBadges}>
          {vendor.is_featured && <FeaturedBadge />}
          <VerificationBadge status={vendor.verification_status} size="sm" />
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.categoryText, { color: colors.primary }]}>
            {vendor.category_name}
          </Text>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={14} color={colors.accent} />
            <Text style={[styles.ratingNumber, { color: colors.text }]}>
              {(vendor.rating_avg ?? 0).toFixed(1)}
            </Text>
            <Text style={[styles.reviewCount, { color: colors.textMuted }]}>
              ({vendor.review_count || 0})
            </Text>
          </View>
        </View>

        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {vendor.name}
        </Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={15} color={colors.textSecondary} />
          <Text numberOfLines={1} style={[styles.locationText, { color: colors.textSecondary }]}>
            {vendor.city} • Area {vendor.service_area}
          </Text>
        </View>

        <View style={styles.priceContainer}>
          <Text style={[styles.priceLabel, { color: colors.textMuted }]}>Mulai dari</Text>
          <Text style={[styles.priceRange, { color: colors.primary }]}>
            {formatRupiah(vendor.price_min)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  imageContainer: {
    height: 160,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  floatingBadges: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    right: Spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  content: {
    padding: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  categoryText: {
    fontSize: Typography.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingNumber: {
    fontSize: Typography.sm,
    fontWeight: '700',
    marginLeft: 3,
  },
  reviewCount: {
    fontSize: Typography.xs,
    marginLeft: 3,
  },
  title: {
    fontSize: Typography.lg,
    fontWeight: '700',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  locationText: {
    fontSize: Typography.sm,
    marginLeft: 4,
    flex: 1,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E2E8F0',
    paddingTop: 8,
  },
  priceLabel: {
    fontSize: Typography.xs,
    marginRight: 6,
  },
  priceRange: {
    fontSize: Typography.base,
    fontWeight: '700',
  },

  // Horizontal Card
  horizontalCard: {
    width: 250,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
    marginRight: Spacing.md,
  },
  horizontalImage: {
    width: '100%',
    height: 120,
  },
  horizontalContent: {
    padding: Spacing.sm,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    backgroundColor: '#94A3B8',
    marginHorizontal: 6,
  },
  ratingText: {
    fontSize: Typography.xs,
    fontWeight: '700',
    marginLeft: 2,
  },
  priceText: {
    fontSize: Typography.xs,
    fontWeight: '700',
  },
});