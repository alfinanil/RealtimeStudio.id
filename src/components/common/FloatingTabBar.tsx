import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useChat } from '@/context/ChatContext';
import { ROLE_TABS, TabName } from '@/config/roles';

export interface FloatingTabBarProps {
  state: {
    index: number;
    routes: Array<{
      key: string;
      name: string;
      params?: any;
    }>;
  };
  descriptors: Record<string, any>;
  navigation?: {
    emit: (event: any) => any;
    navigate: (name: string, params?: any) => void;
  };
}

interface TabItemConfig {
  label: string;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
}

// Tampilan tiap tab. Tab mana yang muncul untuk tiap role ditentukan di src/config/roles.ts.
const TAB_CONFIGS: Record<TabName, TabItemConfig> = {
  index: { label: 'Beranda', activeIcon: 'home', inactiveIcon: 'home-outline' },
  search: { label: 'Cari', activeIcon: 'search', inactiveIcon: 'search-outline' },
  'vendor-dash': { label: 'Beranda', activeIcon: 'home', inactiveIcon: 'home-outline' },
  manage: { label: 'Kelola', activeIcon: 'grid', inactiveIcon: 'grid-outline' },
  'admin-dash': { label: 'Dashboard', activeIcon: 'shield-checkmark', inactiveIcon: 'shield-checkmark-outline' },
  chats: { label: 'Chat', activeIcon: 'chatbubbles', inactiveIcon: 'chatbubbles-outline' },
  profile: { label: 'Akun', activeIcon: 'person', inactiveIcon: 'person-outline' },
};

export const FloatingTabBar: React.FC<FloatingTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { role } = useAuth();
  const { unreadCount } = useChat();

  // Urutan & isi tab mengikuti role (satu sumber: ROLE_TABS).
  const visibleRoutes = ROLE_TABS[role]
    .map((name) => state.routes.find((r) => r.name === name))
    .filter((r): r is { key: string; name: string; params?: any } => !!r);

  return (
    <View style={styles.floatingWrapper} pointerEvents="box-none">
      <View
        style={[
          styles.container,
          {
            backgroundColor: isDark ? '#191413' : '#FFFFFF',
            borderColor: isDark ? '#2D2421' : '#E8E2DD',
            shadowColor: isDark ? '#000000' : '#1C1917',
          },
        ]}
      >
        {visibleRoutes.map((route: { key: string; name: string; params?: any }) => {
          const isFocused = state.routes[state.index]?.key === route.key;
          const config = TAB_CONFIGS[route.name as TabName];
          if (!config) return null;

          // `navigation` bisa undefined pada versi react-navigation baru; ambil dari
          // descriptors, dan jika tetap tidak ada pindah tab lewat expo-router.
          const nav = descriptors?.[route.key]?.navigation ?? navigation;

          const onPress = () => {
            const event = nav?.emit?.({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event?.defaultPrevented) {
              // Tanpa params lama agar tab selalu terbuka dalam keadaan awal.
              if (nav?.navigate) {
                nav.navigate(route.name);
              } else {
                router.navigate((route.name === 'index' ? '/(tabs)' : `/(tabs)/${route.name}`) as any);
              }
            }
          };

          const onLongPress = () => {
            nav?.emit?.({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const isChatTab = route.name === 'chats';
          const showBadge = isChatTab && unreadCount > 0;

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={config.label}
              testID={`tab-${route.name}`}
              onPress={onPress}
              onLongPress={onLongPress}
              activeOpacity={0.8}
              style={[
                styles.tabButton,
                isFocused && [
                  styles.activeTabPill,
                  { backgroundColor: colors.tabActivePill || '#E28766' },
                ],
              ]}
            >
              <View style={styles.iconContainer}>
                <Ionicons
                  name={isFocused ? config.activeIcon : config.inactiveIcon}
                  size={isFocused ? 18 : 22}
                  color={isFocused ? '#FFFFFF' : isDark ? '#9E8D88' : '#736B66'}
                />

                {showBadge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Text>
                  </View>
                )}
              </View>

              {isFocused && (
                <Text style={styles.activeLabel} numberOfLines={1}>
                  {config.label}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  floatingWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 24 : 14,
    paddingHorizontal: 16,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 60,
    width: '100%',
    maxWidth: 440,
    borderRadius: 30,
    paddingHorizontal: 8,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 8,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 22,
    minHeight: 40,
  },
  activeTabPill: {
    paddingHorizontal: 16,
    shadowColor: '#E28766',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
    letterSpacing: 0.2,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -8,
    backgroundColor: '#EF4444',
    borderRadius: 9,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#191413',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
});