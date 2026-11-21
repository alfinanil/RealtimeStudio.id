import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useChat } from '@/context/ChatContext';
import { Conversation } from '@/types/database';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/common/Button';
import { BorderRadius, Spacing, Typography, TouchTarget, formatTime, formatDate } from '@/constants/theme';

export default function ChatListScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, role } = useAuth();
  const { conversations, isLoading, refreshConversations } = useChat();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshConversations();
    setRefreshing(false);
  };

  if (!user || role === 'guest') {
    return (
      <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.centerContainer}>
          <EmptyState
            type="empty"
            title="Masuk untuk Melihat Pesan"
            description="Fitur chat realtime memungkinkan Anda berkonsultasi langsung dengan vendor mengenai pricelist dan ketersediaan jadwal."
            actionTitle="Masuk Sekarang"
            onAction={() => router.push('/(auth)/login')}
          />
          <Button
            title="Belum Punya Akun? Daftar"
            variant="outline"
            onPress={() => router.push('/(auth)/register')}
            style={{ marginTop: 12 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const renderConversationItem = ({ item }: { item: Conversation }) => {
    // Determine chat counterpart
    const isCustomerRole = role === 'customer';
    const partnerName = isCustomerRole
      ? item.vendor?.name || 'Vendor Acara'
      : item.customer?.full_name || 'Pelanggan';

    const partnerAvatar = isCustomerRole
      ? item.vendor?.cover_url || 'https://images.unsplash.com/photo-1519741497674-611481863552?w=120'
      : item.customer?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120';

    const hasUnread = (item.unread_count || 0) > 0;

    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => router.push(`/chat/${item.id}`)}
        style={[
          styles.chatItem,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Percakapan dengan ${partnerName}`}
      >
        <Image source={{ uri: partnerAvatar }} style={styles.avatar} />

        <View style={styles.contentCol}>
          <View style={styles.topRow}>
            <Text numberOfLines={1} style={[styles.name, { color: colors.text }]}>
              {partnerName}
            </Text>
            <Text style={[styles.timeText, { color: hasUnread ? colors.primary : colors.textMuted }]}>
              {formatTime(item.last_message_at) || formatDate(item.last_message_at)}
            </Text>
          </View>

          <View style={styles.bottomRow}>
            <Text
              numberOfLines={1}
              style={[
                styles.snippet,
                {
                  color: hasUnread ? colors.text : colors.textSecondary,
                  fontWeight: hasUnread ? '700' : '400',
                },
              ]}
            >
              {item.last_message || 'Mulai percakapan baru...'}
            </Text>

            {hasUnread && (
              <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.unreadText}>{item.unread_count}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: colors.card }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Pesan Masuk</Text>
        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
          {conversations.length} Percakapan Aktif
        </Text>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={renderConversationItem}
        contentContainerStyle={[styles.listContainer, { backgroundColor: colors.background }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
        ListEmptyComponent={
          <EmptyState
            type="empty"
            title="Belum Ada Percakapan"
            description="Temukan vendor yang Anda minati di halaman pencarian dan mulai konsultasi acara Anda!"
            actionTitle="Jelajahi Vendor"
            onAction={() => router.push('/(tabs)/search')}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  header: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: Typography.xl,
    fontWeight: '800',
  },
  headerSub: {
    fontSize: Typography.xs,
    marginTop: 2,
  },
  listContainer: {
    flexGrow: 1,
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: TouchTarget.minSize,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: Spacing.md,
  },
  contentCol: {
    flex: 1,
    justifyContent: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: Typography.base,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  timeText: {
    fontSize: Typography.xs,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  snippet: {
    fontSize: Typography.sm,
    flex: 1,
    marginRight: 8,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
