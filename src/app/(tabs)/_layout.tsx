import React from 'react';
import { Tabs } from 'expo-router';
import { FloatingTabBar } from '@/components/common/FloatingTabBar';

/**
 * Semua file tab didaftarkan di sini; tab yang tampil untuk tiap role
 * ditentukan oleh ROLE_TABS (src/config/roles.ts) di FloatingTabBar, dan akses
 * rutenya dijaga di src/app/_layout.tsx.
 */
export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <FloatingTabBar {...(props as any)} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Beranda' }} />
      <Tabs.Screen name="search" options={{ title: 'Cari' }} />
      <Tabs.Screen name="vendor-dash" options={{ title: 'Beranda Vendor' }} />
      <Tabs.Screen name="manage" options={{ title: 'Kelola' }} />
      <Tabs.Screen name="admin-dash" options={{ title: 'Dashboard Admin' }} />
      <Tabs.Screen name="chats" options={{ title: 'Chat' }} />
      <Tabs.Screen name="profile" options={{ title: 'Akun' }} />
    </Tabs>
  );
}
