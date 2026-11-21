import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAppTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { ApiService } from '@/services/api';
import { Vendor } from '@/types/database';
import { VendorCard } from '@/components/common/VendorCard';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { BorderRadius, Spacing, Typography, TouchTarget } from '@/constants/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, role, logout, updateProfile } = useAuth();

  const [favorites, setFavorites] = useState<Vendor[]>([]);
  const [activeTab, setActiveTab] = useState<'profile' | 'favorites'>('profile');
  const [loadingFavs, setLoadingFavs] = useState(false);

  // Edit profile modal
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadFavorites = useCallback(async () => {
    if (!user) return;
    setLoadingFavs(true);
    try {
      const favList = await ApiService.getFavorites(user.id);
      setFavorites(favList);
    } catch (e) {
      console.warn('Error loading favorites:', e);
    } finally {
      setLoadingFavs(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadFavorites();
      setEditName(user.full_name);
      setEditPhone(user.phone);
      setEditAvatar(user.avatar_url || '');
    }
  }, [user, loadFavorites]);

  const handlePickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Izin Ditolak', 'Aplikasi memerlukan izin galeri untuk memilih foto profil.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setEditAvatar(result.assets[0].uri);
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim() || !editPhone.trim()) {
      Alert.alert('Perhatian', 'Nama dan nomor telepon wajib diisi.');
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({
        full_name: editName.trim(),
        phone: editPhone.trim(),
        avatar_url: editAvatar || undefined,
      });
      setEditModalVisible(false);
      Alert.alert('Berhasil', 'Profil Anda telah diperbarui.');
    } catch (err: any) {
      Alert.alert('Gagal', err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Konfirmasi Keluar',
      'Apakah Anda yakin ingin keluar dari akun Realtime.Studio?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(tabs)');
          },
        },
      ]
    );
  };

  // Guest View
  if (!user || role === 'guest') {
    return (
      <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.guestContainer}>
          <View style={[styles.guestIconCircle, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="person-outline" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.guestTitle, { color: colors.text }]}>Halo, Pengunjung!</Text>
          <Text style={[styles.guestDesc, { color: colors.textSecondary }]}>
            Masuk atau daftar untuk mengakses fitur pesan realtime dengan vendor, menyimpan vendor favorit, dan mengelola profil Anda.
          </Text>

          <Button
            title="Masuk ke Akun"
            variant="primary"
            onPress={() => router.push('/(auth)/login')}
            style={styles.guestBtn}
          />

          <Button
            title="Daftar Akun Baru"
            variant="outline"
            onPress={() => router.push('/(auth)/register')}
            style={{ ...styles.guestBtn, marginTop: 10 }}
          />

          <View style={styles.guestMenuSection}>
            <TouchableOpacity
              onPress={() => router.push('/settings')}
              style={[styles.menuRow, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Ionicons name="settings-outline" size={20} color={colors.text} />
              <Text style={[styles.menuRowText, { color: colors.text }]}>Pengaturan & Tema Tampilan</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/about')}
              style={[styles.menuRow, { backgroundColor: colors.card, borderColor: colors.border, marginTop: 8 }]}
            >
              <Ionicons name="information-circle-outline" size={20} color={colors.text} />
              <Text style={[styles.menuRowText, { color: colors.text }]}>Tentang Aplikasi & Bantuan</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.card }]}>
      <ScrollView style={{ backgroundColor: colors.background }} showsVerticalScrollIndicator={false}>
        {/* Profile Card Header */}
        <View style={[styles.profileHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Image
            source={{
              uri:
                user.avatar_url ||
                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
            }}
            style={styles.avatarLarge}
          />
          <Text style={[styles.userName, { color: colors.text }]}>{user.full_name}</Text>
          <View style={[styles.roleBadge, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.roleBadgeText, { color: colors.primary }]}>
              {user.role.toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.userContact, { color: colors.textSecondary }]}>{user.phone}</Text>

          <Button
            title="Ubah Profil"
            size="sm"
            variant="outline"
            icon={<Ionicons name="create-outline" size={16} color={colors.primary} />}
            onPress={() => setEditModalVisible(true)}
            style={styles.editBtn}
          />
        </View>

        {/* Tabs: Info / Favorit */}
        <View style={[styles.tabNav, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity
            onPress={() => setActiveTab('profile')}
            style={[styles.tabItem, activeTab === 'profile' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          >
            <Text style={[styles.tabText, { color: activeTab === 'profile' ? colors.primary : colors.textSecondary }]}>
              Menu & Akun
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setActiveTab('favorites');
              loadFavorites();
            }}
            style={[styles.tabItem, activeTab === 'favorites' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          >
            <Text style={[styles.tabText, { color: activeTab === 'favorites' ? colors.primary : colors.textSecondary }]}>
              Favorit Saya ({favorites.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab 1: Menu Akun */}
        {activeTab === 'profile' && (
          <View style={styles.menuContainer}>
            {/* If vendor role, show shortcut to vendor dashboard */}
            {role === 'vendor' && (
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/vendor-dash')}
                style={[styles.specialCard, { backgroundColor: colors.warningLight, borderColor: colors.warning }]}
              >
                <Ionicons name="briefcase" size={24} color={colors.warning} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.specialTitle, { color: colors.text }]}>Dashboard Usaha Vendor</Text>
                  <Text style={[styles.specialSub, { color: colors.textSecondary }]}>
                    Kelola profil usaha, paket/menu, portofolio & statistik
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={20} color={colors.warning} />
              </TouchableOpacity>
            )}

            {/* If admin role, show shortcut to admin dashboard */}
            {role === 'admin' && (
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/admin-dash')}
                style={[styles.specialCard, { backgroundColor: colors.dangerLight, borderColor: colors.danger }]}
              >
                <Ionicons name="shield-checkmark" size={24} color={colors.danger} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.specialTitle, { color: colors.text }]}>Dashboard Administrator</Text>
                  <Text style={[styles.specialSub, { color: colors.textSecondary }]}>
                    Verifikasi vendor baru, kelola kategori & moderasi
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={20} color={colors.danger} />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => router.push('/settings')}
              style={[styles.menuRow, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Ionicons name="settings-outline" size={20} color={colors.text} />
              <Text style={[styles.menuRowText, { color: colors.text }]}>Pengaturan & Mode Tema</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/about')}
              style={[styles.menuRow, { backgroundColor: colors.card, borderColor: colors.border, marginTop: 8 }]}
            >
              <Ionicons name="information-circle-outline" size={20} color={colors.text} />
              <Text style={[styles.menuRowText, { color: colors.text }]}>Tentang Aplikasi Realtime.Studio</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              style={[styles.logoutRow, { backgroundColor: colors.dangerLight, borderColor: colors.danger, marginTop: 24 }]}
            >
              <Ionicons name="log-out-outline" size={20} color={colors.danger} />
              <Text style={[styles.logoutText, { color: colors.danger }]}>Keluar dari Akun</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Tab 2: Favorit */}
        {activeTab === 'favorites' && (
          <View style={styles.favContainer}>
            {favorites.length === 0 ? (
              <EmptyState
                type="empty"
                title="Belum Ada Vendor Favorit"
                description="Simpan vendor yang menarik bagi Anda dengan menekan ikon hati di halaman detail vendor."
                actionTitle="Cari Vendor Sekarang"
                onAction={() => router.push('/(tabs)/search')}
              />
            ) : (
              favorites.map((v) => <VendorCard key={v.id} vendor={v} />)
            )}
          </View>
        )}
      </ScrollView>

      {/* Edit Profile Modal (KF-12) */}
      <Modal visible={editModalVisible} animationType="slide" transparent>
        <SafeAreaView style={styles.editModalContainer}>
          <View style={[styles.editModalCard, { backgroundColor: colors.card }]}>
            <View style={styles.editModalHeader}>
              <Text style={[styles.editModalTitle, { color: colors.text }]}>Ubah Data Profil</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Avatar picker */}
              <View style={styles.avatarPickerContainer}>
                <Image
                  source={{
                    uri:
                      editAvatar ||
                      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
                  }}
                  style={styles.avatarPreview}
                />
                <Button
                  title="Pilih Foto dari Galeri"
                  size="sm"
                  variant="outline"
                  icon={<Ionicons name="camera-outline" size={16} color={colors.primary} />}
                  onPress={handlePickAvatar}
                  style={{ marginTop: 8 }}
                />
              </View>

              <Input
                label="Nama Lengkap"
                required
                value={editName}
                onChangeText={setEditName}
              />

              <Input
                label="Nomor Telepon / WhatsApp"
                required
                value={editPhone}
                onChangeText={setEditPhone}
                keyboardType="phone-pad"
              />

              <View style={styles.editModalButtons}>
                <Button
                  title="Batal"
                  variant="outline"
                  onPress={() => setEditModalVisible(false)}
                  style={{ flex: 1, marginRight: 8 }}
                />
                <Button
                  title="Simpan"
                  variant="primary"
                  loading={savingProfile}
                  onPress={handleSaveProfile}
                  style={{ flex: 1 }}
                />
              </View>
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  guestContainer: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  guestTitle: {
    fontSize: Typography.xxl,
    fontWeight: '800',
    marginBottom: 6,
  },
  guestDesc: {
    fontSize: Typography.sm,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.xl,
    maxWidth: 320,
  },
  guestBtn: {
    width: '100%',
    maxWidth: 300,
  },
  guestMenuSection: {
    width: '100%',
    maxWidth: 340,
    marginTop: Spacing.xxl,
  },
  profileHeader: {
    padding: Spacing.xl,
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  avatarLarge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: Spacing.sm,
  },
  userName: {
    fontSize: Typography.xl,
    fontWeight: '800',
    marginBottom: 4,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    marginBottom: 6,
  },
  roleBadgeText: {
    fontSize: Typography.xs,
    fontWeight: '700',
  },
  userContact: {
    fontSize: Typography.sm,
    marginBottom: Spacing.md,
  },
  editBtn: {
    minWidth: 130,
  },
  tabNav: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  tabText: {
    fontSize: Typography.sm,
    fontWeight: '600',
  },
  menuContainer: {
    padding: Spacing.base,
  },
  specialCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  specialTitle: {
    fontSize: Typography.base,
    fontWeight: '700',
    marginBottom: 2,
  },
  specialSub: {
    fontSize: Typography.xs,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    minHeight: TouchTarget.minSize,
  },
  menuRowText: {
    fontSize: Typography.base,
    fontWeight: '600',
    flex: 1,
    marginLeft: 12,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    minHeight: TouchTarget.minSize,
  },
  logoutText: {
    fontSize: Typography.base,
    fontWeight: '700',
    marginLeft: 8,
  },
  favContainer: {
    padding: Spacing.base,
  },
  editModalContainer: {
    flex: 1,
    backgroundColor: '#00000080',
    justifyContent: 'flex-end',
  },
  editModalCard: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.xl,
    maxHeight: '85%',
  },
  editModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  editModalTitle: {
    fontSize: Typography.xl,
    fontWeight: '800',
  },
  avatarPickerContainer: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatarPreview: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  editModalButtons: {
    flexDirection: 'row',
    marginTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
});
