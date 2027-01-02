import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import {
  BorderRadius,
  Spacing,
  TouchTarget,
  Typography,
  formatDate,
  formatTime,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useChat } from "@/context/ChatContext";
import { useAppTheme } from "@/context/ThemeContext";
import { Conversation } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChatListScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { user, role } = useAuth();
  const { conversations, refreshConversations } = useChat();
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(isDark ? "light" : "dark");
    }, [isDark]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshConversations();
    setRefreshing(false);
  };

  if (!user || role === "guest") {
    return (
      <SafeAreaView
        edges={["top"]}
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <View style={styles.centerContainer}>
          <EmptyState
            type="empty"
            title="Masuk untuk Melihat Pesan"
            description="Fitur chat realtime memungkinkan Anda berkonsultasi langsung dengan vendor mengenai pricelist dan ketersediaan jadwal."
          />
          <View style={styles.guestActions}>
            <Button
              title="Masuk Sekarang"
              variant="primary"
              onPress={() => router.push("/(auth)/login")}
              style={styles.guestButton}
            />
            <Button
              title="Belum Punya Akun? Daftar"
              variant="outline"
              onPress={() => router.push("/(auth)/register")}
              style={styles.guestButton}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const renderConversationItem = ({ item }: { item: Conversation }) => {
    const isCustomerRole = role === "customer";
    const partnerName = isCustomerRole
      ? item.vendor?.name || "Vendor Acara"
      : item.customer?.full_name || "Pelanggan";

    const partnerAvatar = isCustomerRole
      ? item.vendor?.cover_url
      : item.customer?.avatar_url;

    const hasUnread = (item.unread_count || 0) > 0;

    return (
      <TouchableOpacity
        activeOpacity={0.78}
        onPress={() => router.push(`/chat/${item.id}`)}
        style={[
          styles.chatItem,
          {
            backgroundColor: colors.card,
            borderColor: hasUnread
              ? colors.primary + "66"
              : isDark
                ? colors.border
                : colors.borderLight,
            shadowColor: colors.shadow,
            shadowOpacity: isDark ? 0.2 : 0.05,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Percakapan dengan ${partnerName}`}
      >
        <SmartAvatar
          uri={partnerAvatar}
          name={partnerName}
          size={52}
          style={styles.avatar}
        />

        <View style={styles.contentCol}>
          <View style={styles.topRow}>
            <Text
              numberOfLines={1}
              style={[styles.name, { color: colors.text }]}
            >
              {partnerName}
            </Text>
            <Text
              style={[
                styles.timeText,
                {
                  color: hasUnread ? colors.primary : colors.textMuted,
                  fontWeight: hasUnread ? "700" : "500",
                },
              ]}
            >
              {formatTime(item.last_message_at) ||
                formatDate(item.last_message_at)}
            </Text>
          </View>

          <View style={styles.bottomRow}>
            <Text
              numberOfLines={1}
              style={[
                styles.snippet,
                {
                  color: hasUnread ? colors.text : colors.textSecondary,
                  fontWeight: hasUnread ? "700" : "400",
                },
              ]}
            >
              {item.last_message || "Mulai percakapan baru..."}
            </Text>

            {hasUnread ? (
              <View
                style={[
                  styles.unreadBadge,
                  { backgroundColor: colors.accent },
                ]}
              >
                <Text style={styles.unreadText}>{item.unread_count}</Text>
              </View>
            ) : (
              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.textMuted}
              />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Pesan Masuk
          </Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
            {conversations.length} percakapan aktif
          </Text>
        </View>
        <View
          style={[styles.countChip, { backgroundColor: colors.primaryLight }]}
        >
          <Ionicons
            name="chatbubbles-outline"
            size={15}
            color={colors.primary}
          />
          <Text style={[styles.countChipText, { color: colors.primary }]}>
            {conversations.length}
          </Text>
        </View>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={renderConversationItem}
        contentContainerStyle={[
          styles.listContainer,
          { backgroundColor: colors.background },
        ]}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.sm + 2 }} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            type="empty"
            title="Belum Ada Percakapan"
            description="Temukan vendor yang Anda minati di halaman pencarian dan mulai konsultasi acara Anda!"
            actionTitle="Jelajahi Vendor"
            onAction={() => router.push("/(tabs)/search")}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  guestActions: {
    width: "100%",
    maxWidth: 320,
    gap: 12,
    marginTop: Spacing.sm,
  },
  guestButton: { width: "100%" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: Typography.xxl,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  headerSub: {
    fontSize: Typography.sm,
    marginTop: 2,
  },
  countChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  countChipText: {
    fontSize: Typography.xs + 1,
    fontWeight: "800",
  },
  listContainer: {
    flexGrow: 1,
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.xl,
  },
  chatItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    minHeight: TouchTarget.minSize,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },
  avatar: {
    marginRight: Spacing.md,
  },
  contentCol: {
    flex: 1,
    justifyContent: "center",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  name: {
    fontSize: Typography.base,
    fontWeight: "800",
    flex: 1,
    marginRight: 8,
  },
  timeText: { fontSize: Typography.xs },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  snippet: {
    fontSize: Typography.sm,
    flex: 1,
    marginRight: 8,
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  unreadText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
});
