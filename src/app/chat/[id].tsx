import { GradientBox } from "@/components/common/GradientBox";
import { SmartAvatar } from "@/components/common/SmartAvatar";
import {
  BorderRadius,
  Spacing,
  Typography,
  formatDate,
  formatTime,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useChat } from "@/context/ChatContext";
import { useAppTheme } from "@/context/ThemeContext";
import { usePartnerStatus } from "@/hooks/usePartnerStatus";
import { ApiService } from "@/services/api";
import { setActiveConversation } from "@/services/notificationService";
import { Conversation, Message } from "@/types/database";
import { formatLastSeen } from "@/utils/lastSeen";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const QUICK_REPLIES = [
  "Halo, apakah masih kosong?",
  "Boleh minta pricelist?",
  "Detail paketnya apa saja?",
  "Area layanan sampai mana?",
];

function getDateLabel(dateString: string): string {
  const d = new Date(dateString);
  const now = new Date();
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (sameDay(d, now)) return "Hari ini";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(d, yesterday)) return "Kemarin";
  return formatDate(dateString);
}

export default function ChatRoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { user, role } = useAuth();
  const { sendMessage, refreshConversations } = useChat();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const flatListRef = useRef<FlatList>(null);

  const loadData = useCallback(async () => {
    if (!id || !user) return;
    try {
      const convList = await ApiService.getConversations(user.id, user.role);
      const found = convList.find((c) => c.id === id);
      setConversation(found || null);

      const msgList = await ApiService.getMessages(id, user.id);
      setMessages(msgList);
    } catch (e) {
      console.warn("Load messages error:", e);
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  const markRead = useCallback(async () => {
    if (!id || !user || AppState.currentState !== "active") return;
    try {
      await ApiService.markConversationRead(id, user.id);
      setMessages((prev) =>
        prev.some((m) => m.sender_id !== user.id && !m.is_read)
          ? prev.map((m) =>
              m.sender_id !== user.id ? { ...m, is_read: true } : m,
            )
          : prev,
      );
      refreshConversations();
    } catch (e) {
      console.warn("Mark read failed:", e);
    }
  }, [id, user, refreshConversations]);

  const markReadRef = useRef(markRead);
  useEffect(() => {
    markReadRef.current = markRead;
  }, [markRead]);

  const userIdRef = useRef<string | undefined>(user?.id);
  useEffect(() => {
    userIdRef.current = user?.id;
  }, [user?.id]);

  useEffect(() => {
    loadData();

    if (id) {
      const unsubscribe = ApiService.subscribeToMessages(
        id,
        (newMsg) => {
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
          if (newMsg.sender_id !== userIdRef.current) markReadRef.current();
        },
        (updated) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m)),
          );
        },
      );
      return () => unsubscribe();
    }
  }, [id, loadData]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") markReadRef.current();
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!id) return;
    setActiveConversation(id);
    return () => setActiveConversation(null);
  }, [id]);

  const handleSend = async () => {
    if (!inputText.trim() || !user || !id) return;
    const textToSend = inputText.trim();
    setInputText("");
    setSending(true);

    try {
      const sent = await sendMessage(id, textToSend);
      setMessages((prev) => {
        if (prev.some((m) => m.id === sent.id)) return prev;
        return [...prev, sent];
      });
    } catch (e) {
      console.warn("Send message failed:", e);
    } finally {
      setSending(false);
    }
  };

  const isCustomerRole = role === "customer";
  const partnerName = isCustomerRole
    ? conversation?.vendor?.name || "Vendor Acara"
    : conversation?.customer?.full_name || "Pelanggan";

  const partnerAvatar = isCustomerRole
    ? conversation?.vendor?.cover_url
    : conversation?.customer?.avatar_url;

  const partnerUserId = isCustomerRole
    ? conversation?.vendor?.owner_id
    : conversation?.customer_id;
  const {
    online: partnerOnline,
    lastSeenAt,
    ready: statusReady,
  } = usePartnerStatus(partnerUserId);

  const lastOwnMessageId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].sender_id === user?.id) return messages[i].id;
    }
    return null;
  }, [messages, user?.id]);

  const renderMessageItem = ({
    item,
    index,
  }: {
    item: Message;
    index: number;
  }) => {
    const isMine = item.sender_id === user?.id;
    const currentLabel = getDateLabel(item.created_at);
    const prevLabel =
      index > 0 ? getDateLabel(messages[index - 1].created_at) : null;
    const showDate = currentLabel !== prevLabel;

    return (
      <View>
        {showDate && (
          <View style={styles.dateWrap}>
            <View
              style={[
                styles.datePill,
                {
                  backgroundColor: isDark ? colors.cardElevated : "#E4EAF5CC",
                },
              ]}
            >
              <Text
                style={[styles.dateText, { color: colors.textSecondary }]}
              >
                {currentLabel}
              </Text>
            </View>
          </View>
        )}

        <View
          style={[
            styles.messageRow,
            isMine ? styles.myMessageRow : styles.otherMessageRow,
          ]}
        >
          {isMine ? (
            <GradientBox
              colors={[colors.gradientStart, colors.gradientEnd]}
              direction="diagonal"
              style={[styles.bubble, styles.myBubble]}
            >
              <Text style={[styles.messageText, { color: "#FFFFFF" }]}>
                {item.content}
              </Text>
              <View style={styles.bubbleFooter}>
                <Text style={[styles.timeText, { color: "#FFFFFFCC" }]}>
                  {formatTime(item.created_at)}
                  {item.id === lastOwnMessageId
                    ? item.is_read
                      ? " · Dibaca"
                      : " · Terkirim"
                    : ""}
                </Text>
                <Ionicons
                  name={item.is_read ? "checkmark-done" : "checkmark"}
                  size={14}
                  color={item.is_read ? "#BAE6FD" : "#FFFFFFCC"}
                  style={{ marginLeft: 4 }}
                />
              </View>
            </GradientBox>
          ) : (
            <View
              style={[
                styles.bubble,
                styles.otherBubble,
                {
                  backgroundColor: colors.card,
                  borderColor: isDark ? colors.border : colors.borderLight,
                  shadowColor: colors.shadow,
                  shadowOpacity: isDark ? 0.18 : 0.05,
                },
              ]}
            >
              <Text style={[styles.messageText, { color: colors.text }]}>
                {item.content}
              </Text>
              <View style={styles.bubbleFooter}>
                <Text style={[styles.timeText, { color: colors.textMuted }]}>
                  {formatTime(item.created_at)}
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>
    );
  };

  const canSend = !!inputText.trim() && !sending;

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      {/* Header modern dengan avatar fallback & status */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.borderLight,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={[
            styles.roundBtn,
            { backgroundColor: colors.surfaceMuted },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke daftar pesan"
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.avatarWrap}>
          <SmartAvatar
            uri={partnerAvatar}
            name={partnerName}
            size={42}
          />
          {statusReady && (
            <View
              style={[
                styles.avatarStatusDot,
                {
                  backgroundColor: partnerOnline
                    ? colors.success
                    : colors.textMuted,
                  borderColor: colors.card,
                },
              ]}
            />
          )}
        </View>

        <View style={styles.partnerInfo}>
          <Text
            numberOfLines={1}
            style={[styles.partnerName, { color: colors.text }]}
          >
            {partnerName}
          </Text>
          <Text
            numberOfLines={1}
            style={[
              styles.statusText,
              {
                color: partnerOnline ? colors.success : colors.textMuted,
              },
            ]}
          >
            {!statusReady
              ? isCustomerRole
                ? "Vendor"
                : "Pelanggan"
              : partnerOnline
                ? "Online"
                : formatLastSeen(lastSeenAt)}
          </Text>
        </View>

        {conversation?.vendor_id && isCustomerRole && (
          <TouchableOpacity
            onPress={() => router.push(`/vendor/${conversation.vendor_id}`)}
            style={[
              styles.profilePill,
              {
                backgroundColor: colors.primaryLight,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Lihat profil vendor"
          >
            <Ionicons
              name="storefront-outline"
              size={14}
              color={colors.primary}
            />
            <Text style={[styles.profilePillText, { color: colors.primary }]}>
              Profil
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        style={[
          styles.chatContainer,
          { backgroundColor: isDark ? colors.background : "#EEF2F9" },
        ]}
      >
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessageItem}
            contentContainerStyle={styles.messageList}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
            onLayout={() =>
              flatListRef.current?.scrollToEnd({ animated: false })
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <SmartAvatar
                  uri={partnerAvatar}
                  name={partnerName}
                  size={68}
                />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>
                  {partnerName}
                </Text>
                <Text
                  style={[styles.emptyPrompt, { color: colors.textSecondary }]}
                >
                  Tanyakan ketersediaan tanggal, detail paket, atau harga khusus
                  langsung dari sini.
                </Text>
              </View>
            }
          />
        )}

        {/* Area bawah: chip balasan cepat + input kapsul */}
        <SafeAreaView
          edges={["bottom"]}
          style={[
            styles.bottomArea,
            {
              backgroundColor: colors.card,
              borderTopColor: colors.borderLight,
            },
          ]}
        >
          {isCustomerRole && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.quickRow}
            >
              {QUICK_REPLIES.map((text) => (
                <TouchableOpacity
                  key={text}
                  onPress={() => setInputText(text)}
                  style={[
                    styles.quickChip,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.quickChipText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {text}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          <View style={styles.inputRow}>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.inputBg,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Tulis pesan..."
              placeholderTextColor={colors.textMuted}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={1000}
              accessibilityLabel="Tulis pesan"
            />

            <TouchableOpacity
              onPress={handleSend}
              disabled={!canSend}
              activeOpacity={0.82}
              style={[
                styles.sendButton,
                !canSend && { backgroundColor: colors.border },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Kirim pesan"
            >
              {canSend && (
                <GradientBox
                  colors={[colors.gradientStart, colors.gradientEnd]}
                  direction="diagonal"
                  style={[StyleSheet.absoluteFill, { borderRadius: 24 }]}
                />
              )}
              {sending ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons
                  name="send"
                  size={18}
                  color={canSend ? "#FFFFFF" : colors.textMuted}
                />
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  roundBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarWrap: {
    position: "relative",
  },
  avatarStatusDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: Typography.base,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: "600",
    marginTop: 1,
  },
  profilePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
  },
  profilePillText: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
  chatContainer: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  messageList: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    flexGrow: 1,
  },
  dateWrap: {
    alignItems: "center",
    marginVertical: Spacing.md,
  },
  datePill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  dateText: {
    fontSize: 11,
    fontWeight: "600",
  },
  messageRow: {
    marginBottom: 8,
    flexDirection: "row",
  },
  myMessageRow: { justifyContent: "flex-end" },
  otherMessageRow: { justifyContent: "flex-start" },
  bubble: {
    maxWidth: "80%",
    borderRadius: BorderRadius.lg,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  myBubble: {
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 1,
  },
  messageText: {
    fontSize: Typography.base,
    lineHeight: 21,
  },
  bubbleFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 4,
  },
  timeText: {
    fontSize: 10.5,
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
    marginTop: 56,
  },
  emptyTitle: {
    fontSize: Typography.lg,
    fontWeight: "800",
    marginTop: Spacing.md,
  },
  emptyPrompt: {
    fontSize: Typography.sm,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
    maxWidth: 260,
  },
  bottomArea: {
    borderTopWidth: 1,
    paddingTop: 8,
  },
  quickRow: {
    paddingHorizontal: Spacing.base,
    paddingBottom: 8,
    gap: 8,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  quickChipText: {
    fontSize: Typography.xs,
    fontWeight: "600",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: Spacing.base,
    paddingBottom: 8,
    gap: 8,
  },
  textInput: {
    flex: 1,
    minHeight: 46,
    maxHeight: 110,
    borderRadius: 23,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 11,
    fontSize: Typography.base,
  },
  sendButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});
