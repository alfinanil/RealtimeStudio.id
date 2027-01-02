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

export const TAB_BAR_HEIGHT = 64;

export function useTabBarBottomOffset(): number {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, 10) + 6;
}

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
            shadowOpacity: isDark ? 0.55 : 0.14,
          },
        ]}
      >
        {visibleRoutes.map(
          (route: { key: string; name: string; params?: any }) => {
            const isFocused = state.routes[state.index]?.key === route.key;
            const config = TAB_CONFIGS[route.name as TabName];
            if (!config) return null;

            const nav = descriptors?.[route.key]?.navigation ?? navigation;

            const onPress = () => {
              const event = nav?.emit?.({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event?.defaultPrevented) {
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
                activeOpacity={0.82}
                style={[
                  styles.tabButton,
                  isFocused && [
                    styles.activeTabPill,
                    {
                      shadowColor: colors.tabActivePill,
                      shadowOpacity: isDark ? 0.5 : 0.28,
                    },
                  ],
                ]}
              >
                {isFocused && (
                  <GradientBox
                    colors={[colors.gradientStart, colors.gradientEnd]}
                    direction="diagonal"
                    style={[StyleSheet.absoluteFill, { borderRadius: 24 }]}
                  />
                )}
                <View style={styles.iconContainer}>
                  <Ionicons
                    name={isFocused ? config.activeIcon : config.inactiveIcon}
                    size={isFocused ? 18 : 22}
                    color={isFocused ? "#FFFFFF" : colors.textMuted}
                  />

                  {showBadge && (
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: colors.accent,
                          borderColor: isFocused
                            ? colors.gradientEnd
                            : colors.tabBarBg,
                        },
                      ]}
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
    borderRadius: 32,
    paddingHorizontal: 10,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 22,
    elevation: 12,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 24,
    minHeight: 44,
    minWidth: 44,
    overflow: "hidden",
  },
  activeTabPill: {
    paddingHorizontal: 18,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 5,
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
    marginLeft: 7,
    letterSpacing: 0.2,
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -9,
    borderRadius: 9,
    minWidth: 17,
    height: 17,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderWidth: 1.5,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
  },
});
