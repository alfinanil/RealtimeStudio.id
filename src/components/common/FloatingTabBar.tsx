import { ROLE_TABS, TabName } from "@/config/roles";
import { useAuth } from "@/context/AuthContext";
import { useChat } from "@/context/ChatContext";
import { useAppTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GradientBox } from "./GradientBox";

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
  index: { label: "Beranda", activeIcon: "home", inactiveIcon: "home-outline" },
  search: {
    label: "Cari",
    activeIcon: "search",
    inactiveIcon: "search-outline",
  },
  "vendor-dash": {
    label: "Beranda",
    activeIcon: "home",
    inactiveIcon: "home-outline",
  },
  manage: { label: "Kelola", activeIcon: "grid", inactiveIcon: "grid-outline" },
  "admin-dash": {
    label: "Dashboard",
    activeIcon: "shield-checkmark",
    inactiveIcon: "shield-checkmark-outline",
  },
  chats: {
    label: "Chat",
    activeIcon: "chatbubbles",
    inactiveIcon: "chatbubbles-outline",
  },
  profile: {
    label: "Akun",
    activeIcon: "person",
    inactiveIcon: "person-outline",
  },
};

/** Tinggi batang navbar dan jarak ke tepi bawah layar. */
export const TAB_BAR_HEIGHT = 60;

/** Jarak navbar dari tepi bawah: menghormati gesture bar / tombol navigasi Android & iOS. */
export function useTabBarBottomOffset(): number {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, 10) + 6;
}

/** Ruang yang harus dikosongkan di bawah konten agar tidak tertutup navbar. */
export function useTabBarSpace(): number {
  return TAB_BAR_HEIGHT + useTabBarBottomOffset() + 8;
}

export const FloatingTabBar: React.FC<FloatingTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { role } = useAuth();
  const { unreadCount } = useChat();
  const bottomOffset = useTabBarBottomOffset();

  // Urutan & isi tab mengikuti role (satu sumber: ROLE_TABS).
  const visibleRoutes = ROLE_TABS[role]
    .map((name) => state.routes.find((r) => r.name === name))
    .filter((r): r is { key: string; name: string; params?: any } => !!r);

  return (
    <View
      style={[styles.floatingWrapper, { paddingBottom: bottomOffset }]}
      pointerEvents="box-none"
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.tabBarBg,
            borderColor: colors.tabBarBorder,
            shadowColor: colors.shadow,
          },
        ]}
      >
        {visibleRoutes.map(
          (route: { key: string; name: string; params?: any }) => {
            const isFocused = state.routes[state.index]?.key === route.key;
            const config = TAB_CONFIGS[route.name as TabName];
            if (!config) return null;

            // `navigation` bisa undefined pada versi react-navigation baru; ambil dari
            // descriptors, dan jika tetap tidak ada pindah tab lewat expo-router.
            const nav = descriptors?.[route.key]?.navigation ?? navigation;

            const onPress = () => {
              const event = nav?.emit?.({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event?.defaultPrevented) {
                // Tanpa params lama agar tab selalu terbuka dalam keadaan awal.
                if (nav?.navigate) {
                  nav.navigate(route.name);
                } else {
                  router.navigate(
                    (route.name === "index"
                      ? "/(tabs)"
                      : `/(tabs)/${route.name}`) as any,
                  );
                }
              }
            };

            const onLongPress = () => {
              nav?.emit?.({
                type: "tabLongPress",
                target: route.key,
              });
            };

            const isChatTab = route.name === "chats";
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
                    {
                      backgroundColor: colors.tabActivePill,
                      shadowColor: colors.tabActivePill,
                      shadowOpacity: isDark ? 0.55 : 0.35,
                    },
                  ],
                ]}
              >
                {isFocused && (
                  <GradientBox
                    colors={[colors.gradientStart, colors.gradientEnd]}
                    style={[StyleSheet.absoluteFill, { borderRadius: 22 }]}
                  />
                )}
                <View style={styles.iconContainer}>
                  <Ionicons
                    name={isFocused ? config.activeIcon : config.inactiveIcon}
                    size={isFocused ? 18 : 22}
                    color={isFocused ? "#FFFFFF" : colors.textSecondary}
                  />

                  {showBadge && (
                    <View
                      style={[styles.badge, { borderColor: colors.tabBarBg }]}
                    >
                      <Text style={styles.badgeText}>
                        {unreadCount > 9 ? "9+" : unreadCount}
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
          },
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  floatingWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 16,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    height: TAB_BAR_HEIGHT,
    width: "100%",
    maxWidth: 440,
    borderRadius: 30,
    paddingHorizontal: 8,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 10,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 22,
    minHeight: 40,
  },
  activeTabPill: {
    paddingHorizontal: 16,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  iconContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  activeLabel: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
    marginLeft: 6,
    letterSpacing: 0.2,
  },
  badge: {
    position: "absolute",
    top: -5,
    right: -8,
    backgroundColor: "#EF4444",
    borderRadius: 9,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 1.5,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
  },
});
