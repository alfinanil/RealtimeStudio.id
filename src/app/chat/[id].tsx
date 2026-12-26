import {
  BorderRadius,
  Spacing,
  TouchTarget,
  Typography,
  formatTime,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useChat } from "@/context/ChatContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { usePartnerStatus } from "@/hooks/usePartnerStatus";
import { setActiveConversation } from "@/services/notificationService";
import { formatLastSeen } from "@/utils/lastSeen";
import { Conversation, Message } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChatRoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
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

  // Tandai pesan lawan bicara sebagai dibaca. Hanya saat aplikasi di layar depan,
  // supaya pesan yang tiba ketika aplikasi di latar belakang tidak langsung "dibaca".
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

  useEffect(() => {
    loadData();

    // Subscribe to real-time messages for this conversation (KF-16)
    if (id) {
      const unsubscribe = ApiService.subscribeToMessages(
        id,
        (newMsg) => {
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
          // Pesan masuk saat chat terbuka = langsung dibaca.
          if (newMsg.sender_id !== userIdRef.current) markReadRef.current();
        },
        // Perubahan pesan (is_read) dari sisi lawan bicara -> centang berubah seketika.
        (updated) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m)),
          );
        },
      );
      return () => unsubscribe();
    }
  }, [id, loadData]);

  const userIdRef = useRef<string | undefined>(user?.id);
  useEffect(() => {
    userIdRef.current = user?.id;
  }, [user?.id]);

  // Kembali ke aplikasi saat chat masih terbuka: tandai pesan yang menumpuk sebagai dibaca.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") markReadRef.current();
    });
    return () => sub.remove();
  }, []);

  // Saat chat ini terbuka, banner untuk percakapan yang sama disembunyikan.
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
    ? conversation?.vendor?.cover_url ||
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=120"
    : conversation?.customer?.avatar_url ||
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120";

  const partnerUserId = isCustomerRole
    ? conversation?.vendor?.owner_id
    : conversation?.customer_id;
  const {
    online: partnerOnline,
    lastSeenAt,
    ready: statusReady,
  } = usePartnerStatus(partnerUserId);

  // Pesan terakhir milik sendiri: di situ ditampilkan teks "Dibaca" / "Terkirim".
  const lastOwnMessageId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].sender_id === user?.id) return messages[i].id;
    }
    return null;
  }, [messages, user?.id]);

  const renderMessageBubble = ({ item }: { item: Message }) => {
    const isMine = item.sender_id === user?.id;

    return (
      <View
        style={[
          styles.messageRow,
          isMine ? styles.myMessageRow : styles.otherMessageRow,
        ]}
      >
        <View
          style={[
            styles.bubble,
            isMine
              ? [styles.myBubble, { backgroundColor: colors.primary }]
              : [
                  styles.otherBubble,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ],
          ]}
        >
          <Text
            style={[
              styles.messageText,
              { color: isMine ? "#FFFFFF" : colors.text },
            ]}
          >
            {item.content}
          </Text>

          <View style={styles.bubbleFooter}>
            <Text
              style={[
                styles.timeText,
                { color: isMine ? "#E0E7FF" : colors.textMuted },
              ]}
            >
              {formatTime(item.created_at)}
              {isMine && item.id === lastOwnMessageId
                ? item.is_read
                  ? " · Dibaca"
                  : " · Terkirim"
                : ""}
            </Text>

            {isMine && (
              <Ionicons
                name={item.is_read ? "checkmark-done" : "checkmark"}
                size={14}
                color={item.is_read ? "#38BDF8" : "#E0E7FF"}
                style={{ marginLeft: 4 }}
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      {/* Top Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke daftar pesan"
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>

        <Image source={{ uri: partnerAvatar }} style={styles.partnerAvatar} />

        <View style={styles.partnerInfo}>
          <Text
            numberOfLines={1}
            style={[styles.partnerName, { color: colors.text }]}
          >
            {partnerName}
          </Text>
          <View style={styles.onlineStatusRow}>
            {statusReady && (
              <View
                style={[
                  styles.onlineDot,
                  !partnerOnline && { backgroundColor: colors.textMuted },
                ]}
              />
            )}
            <Text
              style={[
                styles.statusText,
                { color: partnerOnline ? colors.success : colors.textMuted },
              ]}
            >
              {!statusReady
                ? ""
                : partnerOnline
                  ? "Online"
                  : formatLastSeen(lastSeenAt)}
            </Text>
          </View>
        </View>

        {conversation?.vendor_id && isCustomerRole && (
          <TouchableOpacity
            onPress={() => router.push(`/vendor/${conversation.vendor_id}`)}
            style={styles.viewVendorBtn}
            accessibilityRole="button"
            accessibilityLabel="Lihat profil vendor"
          >
            <Ionicons
              name="information-circle-outline"
              size={22}
              color={colors.primary}
            />
          </TouchableOpacity>
        )}
      </View>

      {/*
        PERBAIKAN keyboard menutupi kolom ketik:
        behavior="padding" dipakai di SEMUA platform. Sebelumnya di Android
        bernilai undefined, padahal mode edge-to-edge Expo terbaru tidak lagi
        mengecilkan layar otomatis saat keyboard muncul.
      */}
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        style={[styles.chatContainer, { backgroundColor: colors.background }]}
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
            renderItem={renderMessageBubble}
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
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={48}
                  color={colors.textMuted}
                />
                <Text
                  style={[styles.emptyPrompt, { color: colors.textSecondary }]}
                >
                  Mulai percakapan dengan {partnerName}. Tanyakan ketersediaan
                  tanggal, detail paket, dan harga khusus!
                </Text>
              </View>
            }
          />
        )}

        {/* Input Bar */}
        <SafeAreaView
          edges={["bottom"]}
          style={[
            styles.inputBar,
            { backgroundColor: colors.card, borderTopColor: colors.border },
          ]}
        >
          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: colors.background,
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
            disabled={!inputText.trim() || sending}
            style={[
              styles.sendButton,
              {
                backgroundColor: inputText.trim()
                  ? colors.primary
                  : colors.border,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Kirim pesan"
          >
            {sending ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="send" size={18} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  partnerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginHorizontal: 8,
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: Typography.base,
    fontWeight: "700",
  },
  onlineStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#10B981",
    marginRight: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  viewVendorBtn: {
    padding: 8,
  },
  chatContainer: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  messageList: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  messageRow: {
    marginBottom: 10,
    flexDirection: "row",
  },
  myMessageRow: {
    justifyContent: "flex-end",
  },
  otherMessageRow: {
    justifyContent: "flex-start",
  },
  bubble: {
    maxWidth: "78%",
    borderRadius: BorderRadius.lg,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  myBubble: {
    borderBottomRightRadius: 2,
  },
  otherBubble: {
    borderBottomLeftRadius: 2,
  },
  messageText: {
    fontSize: Typography.base,
    lineHeight: 22,
  },
  bubbleFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 4,
  },
  timeText: {
    fontSize: 10,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
    marginTop: 60,
  },
  emptyPrompt: {
    fontSize: Typography.sm,
    textAlign: "center",
    marginTop: Spacing.md,
    lineHeight: 20,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.base,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  textInput: {
    flex: 1,
    minHeight: TouchTarget.minSize,
    maxHeight: 100,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: Typography.base,
    marginRight: 8,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
});
