import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { ApiService } from '@/services/api';
import { Vendor, VendorCategory } from '@/types/database';
import { VendorCard } from '@/components/common/VendorCard';
import { Spacing, Typography, BorderRadius } from '@/constants/theme';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, role } = useAuth();

  const [categories, setCategories] = useState<VendorCategory[]>([]);
  const [featuredVendors, setFeaturedVendors] = useState<Vendor[]>([]);
  const [allVendors, setAllVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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
      console.warn('Load home data error:', e);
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

  const getCategoryIcon = (iconName: string): keyof typeof Ionicons.glyphMap => {
    switch (iconName) {
      case 'sparkles':
        return 'sparkles';
      case 'restaurant':
        return 'restaurant';
      case 'flower':
        return 'flower';
      case 'camera':
        return 'camera';
      case 'musical-notes':
        return 'musical-notes';
      case 'business':
        return 'business';
      case 'gift':
        return 'gift';
      default:
        return 'grid-outline';
    }
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.card }]}>
      {/* Dev Role Switcher */}

      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header (Branding & Greeting) */}
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View>
            <Text style={[styles.brandText, { color: colors.primary }]}>Realtime.Studio</Text>
            <Text style={[styles.welcomeText, { color: colors.textSecondary }]}>
              {user ? `Halo, ${user.full_name} 👋` : 'Temukan Vendor Acara Terbaik'}
            </Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity
              onPress={() => router.push('/about')}
              style={[styles.iconButton, { backgroundColor: colors.background }]}
              accessibilityRole="button"
              accessibilityLabel="Bantuan dan Tentang Aplikasi"
            >
              <Ionicons name="help-circle-outline" size={22} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/settings')}
              style={[styles.iconButton, { backgroundColor: colors.background }]}
              accessibilityRole="button"
              accessibilityLabel="Pengaturan Aplikasi"
            >
              <Ionicons name="settings-outline" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar Trigger (KF-01, KF-03) */}
        <View style={styles.searchSection}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/(tabs)/search')}
            style={[
              styles.searchBar,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
            accessibilityRole="search"
            accessibilityLabel="Cari vendor, katering, MUA, dekorasi, fotografer"
          >
            <Ionicons name="search-outline" size={20} color={colors.textMuted} />
            <Text style={[styles.searchPlaceholder, { color: colors.textMuted }]}>
              Cari katering, MUA, dekorasi, fotografer...
            </Text>
            <Ionicons name="options-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Categories Section (KF-01, KF-04) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Kategori Layanan</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/search')}>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => router.push({ pathname: '/(tabs)/search', params: { categoryId: cat.id } })}
                style={[styles.categoryItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                accessibilityRole="button"
                accessibilityLabel={`Kategori ${cat.name}`}
              >
                <View style={[styles.categoryIconCircle, { backgroundColor: colors.primaryLight }]}>
                  <Ionicons name={getCategoryIcon(cat.icon)} size={22} color={colors.primary} />
                </View>
                <Text numberOfLines={2} style={[styles.categoryName, { color: colors.text }]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Hero Promo Banner */}
        <View style={styles.bannerContainer}>
          <View style={[styles.banner, { backgroundColor: colors.primary }]}>
            <View style={styles.bannerTextContainer}>
              <Text style={styles.bannerBadge}>KONSULTASI MUDAH</Text>
              <Text style={styles.bannerTitle}>Chat Langsung dengan Vendor Terpercaya</Text>
              <Text style={styles.bannerDesc}>Tanya paket pernikahan, request pricelist, & dapatkan respon cepat.</Text>
            </View>
            <Ionicons name="chatbubbles" size={60} color="#FFFFFF25" style={styles.bannerBgIcon} />
          </View>
        </View>

        {/* Featured Vendors (Vendor Pilihan is_featured) (KF-01) */}
        {featuredVendors.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.titleWithIcon}>
                <Ionicons name="ribbon-outline" size={20} color={colors.accent} />
                <Text style={[styles.sectionTitle, { color: colors.text, marginLeft: 6 }]}>
                  Vendor Pilihan
                </Text>
              </View>
              <TouchableOpacity onPress={() => router.push('/(tabs)/search')}>
                <Text style={[styles.seeAllText, { color: colors.primary }]}>Semua</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredScroll}>
              {featuredVendors.map((vendor) => (
                <VendorCard key={vendor.id} vendor={vendor} horizontal />
              ))}
            </ScrollView>
          </View>
        )}

        {/* All Verified Vendors List (KF-02) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Vendor Terverifikasi</Text>
            <Text style={[styles.countBadge, { color: colors.textSecondary }]}>
              {allVendors.length} Vendor
            </Text>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 32 }} />
          ) : (
            allVendors.map((vendor) => (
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  brandText: {
    fontSize: Typography.xl,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  welcomeText: {
    fontSize: Typography.sm,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
  searchSection: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  searchPlaceholder: {
    flex: 1,
    marginLeft: 8,
    fontSize: Typography.sm,
  },
  section: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: Typography.sm,
    fontWeight: '600',
  },
  countBadge: {
    fontSize: Typography.xs,
    fontWeight: '600',
  },
  categoryScroll: {
    paddingBottom: Spacing.xs,
  },
  categoryItem: {
    width: 86,
    padding: 8,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginRight: Spacing.sm,
    borderWidth: 1,
  },
  categoryIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  categoryName: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14,
  },
  bannerContainer: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.md,
  },
  banner: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    position: 'relative',
    overflow: 'hidden',
  },
  bannerTextContainer: {
    zIndex: 1,
    maxWidth: '85%',
  },
  bannerBadge: {
    color: '#FCD34D',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: Typography.base,
    fontWeight: '700',
    marginBottom: 4,
  },
  bannerDesc: {
    color: '#E0E7FF',
    fontSize: Typography.xs,
    lineHeight: 16,
  },
  bannerBgIcon: {
    position: 'absolute',
    right: -10,
    bottom: -10,
  },
  featuredScroll: {
    paddingBottom: Spacing.sm,
  },
});
