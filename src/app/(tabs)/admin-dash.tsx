import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { ApiService } from '@/services/api';
import { EmptyState } from '@/components/common/EmptyState';
import { BorderRadius, Spacing, Typography, TouchTarget } from '@/constants/theme';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { role } = useAuth();

  const [pendingCount, setPendingCount] = useState(0);
  const [totalVendors, setTotalVendors] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const loadMetrics = useCallback(async () => {
    try {
      const [pending, vendors, users, reviews] = await Promise.all([
        ApiService.getPendingVendors(),
        ApiService.getVendors(),
        ApiService.getAllUsers(),
        ApiService.getAllReviewsForAdmin(),
      ]);
      setPendingCount(pending.length);
      setTotalVendors(vendors.length);
      setTotalUsers(users.length);
      setTotalReviews(reviews.length);
    } catch (e) {
      console.warn('Error loading admin metrics:', e);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  const onRefresh = () => {
    setRefreshing(true);
    loadMetrics();
  };

  if (role !== 'admin') {
    return (
      <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <EmptyState
          type="error"
          title="Akses Terbatas"
          description="Halaman ini hanya dapat diakses oleh Administrator sistem."
          actionTitle="Ke Beranda"
          onAction={() => router.replace('/(tabs)')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.card }]}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <View>
            <Text style={[styles.headerSub, { color: colors.danger }]}>Platform Control Center</Text>
            <Text style={[styles.title, { color: colors.text }]}>Dashboard Administrator</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/settings')}
            style={[styles.settingsBtn, { backgroundColor: colors.background }]}
          >
            <Ionicons name="settings-outline" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Pending Verification Notice Card (KF-26, KF-27) */}
        {pendingCount > 0 && (
          <View style={styles.section}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push('/(admin)/verify-vendors')}
              style={[styles.alertCard, { backgroundColor: colors.warningLight, borderColor: colors.warning }]}
            >
              <View style={[styles.alertIconCircle, { backgroundColor: colors.warning }]}>
                <Ionicons name="time" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.alertContent}>
                <Text style={[styles.alertTitle, { color: colors.warning }]}>
                  {pendingCount} Vendor Menunggu Verifikasi
                </Text>
                <Text style={[styles.alertSub, { color: colors.text }]}>
                  Ketuk di sini untuk memeriksa kelayakan profil dan data pendaftaran vendor baru.
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color={colors.warning} />
            </TouchableOpacity>
          </View>
        )}

        {/* Platform Overview Metrics Grid (KF-26) */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeading, { color: colors.text }]}>Metrik Platform Realtime.Studio</Text>
          <View style={styles.metricsGrid}>
            <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.metricIconBox, { backgroundColor: colors.warningLight }]}>
                <Ionicons name="hourglass-outline" size={20} color={colors.warning} />
              </View>
              <Text style={[styles.metricValue, { color: colors.text }]}>{pendingCount}</Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Pending Verifikasi</Text>
            </View>

            <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.metricIconBox, { backgroundColor: colors.successLight }]}>
                <Ionicons name="checkmark-done-circle-outline" size={20} color={colors.success} />
              </View>
              <Text style={[styles.metricValue, { color: colors.text }]}>{totalVendors}</Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Vendor Terverifikasi</Text>
            </View>
          </View>

          <View style={[styles.metricsGrid, { marginTop: 8 }]}>
            <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.metricIconBox, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name="people-outline" size={20} color={colors.primary} />
              </View>
              <Text style={[styles.metricValue, { color: colors.text }]}>{totalUsers}</Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Total Akun Terdaftar</Text>
            </View>

            <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.metricIconBox, { backgroundColor: colors.accent + '20' }]}>
                <Ionicons name="star-outline" size={20} color={colors.accent} />
              </View>
              <Text style={[styles.metricValue, { color: colors.text }]}>{totalReviews}</Text>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Total Ulasan Klien</Text>
            </View>
          </View>
        </View>

        {/* Administrative Actions (KF-26, KF-27, KF-28, KF-29, KF-30) */}
        <View style={styles.section}>
          <Text style={[styles.sectionHeading, { color: colors.text }]}>Menu Administrasi Platform</Text>

          {/* Action 1: Verifikasi Vendor (H-16) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(admin)/verify-vendors')}
            style={[styles.menuTile, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={[styles.menuTileIcon, { backgroundColor: colors.warningLight }]}>
              <Ionicons name="shield-checkmark-outline" size={24} color={colors.warning} />
            </View>
            <View style={styles.menuTileContent}>
              <Text style={[styles.menuTileTitle, { color: colors.text }]}>Verifikasi & Kelola Vendor (H-16)</Text>
              <Text style={[styles.menuTileSub, { color: colors.textSecondary }]}>
                Setujui, tolak dengan alasan, atau nonaktifkan vendor bermasalah
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          {/* Action 2: Kelola Kategori (H-17) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(admin)/categories')}
            style={[styles.menuTile, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={[styles.menuTileIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="grid-outline" size={24} color={colors.primary} />
            </View>
            <View style={styles.menuTileContent}>
              <Text style={[styles.menuTileTitle, { color: colors.text }]}>Kelola Kategori Vendor (H-17)</Text>
              <Text style={[styles.menuTileSub, { color: colors.textSecondary }]}>
                Tambah, ubah nama/ikon, & hapus kategori tanpa vendor
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          {/* Action 3: Kelola Akun & Moderasi Ulasan (H-18) */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(admin)/moderation')}
            style={[styles.menuTile, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={[styles.menuTileIcon, { backgroundColor: colors.dangerLight }]}>
              <Ionicons name="lock-closed-outline" size={24} color={colors.danger} />
            </View>
            <View style={styles.menuTileContent}>
              <Text style={[styles.menuTileTitle, { color: colors.text }]}>Kelola Akun & Moderasi Ulasan (H-18)</Text>
              <Text style={[styles.menuTileSub, { color: colors.textSecondary }]}>
                Aktifkan/nonaktifkan akun dan sembunyikan komentar tidak pantas
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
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
  headerSub: {
    fontSize: Typography.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  title: {
    fontSize: Typography.xl,
    fontWeight: '800',
    marginTop: 2,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.md,
  },
  sectionHeading: {
    fontSize: Typography.base,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
  },
  alertIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertContent: {
    flex: 1,
    marginHorizontal: 12,
  },
  alertTitle: {
    fontSize: Typography.sm,
    fontWeight: '700',
  },
  alertSub: {
    fontSize: Typography.xs,
    marginTop: 2,
    lineHeight: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  metricIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: Typography.xl,
    fontWeight: '800',
  },
  metricLabel: {
    fontSize: Typography.xs,
    textAlign: 'center',
    marginTop: 2,
  },
  menuTile: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
    minHeight: TouchTarget.minSize,
  },
  menuTileIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTileContent: {
    flex: 1,
    marginLeft: 12,
  },
  menuTileTitle: {
    fontSize: Typography.base,
    fontWeight: '700',
  },
  menuTileSub: {
    fontSize: Typography.xs,
    marginTop: 2,
  },
});
