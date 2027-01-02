import { ApiService } from "@/services/api";
import {
  cancelFavoriteReminder,
  showLocalNotification,
} from "@/services/notificationService";
import { isSupabaseConfigured } from "@/services/supabase";
import { Conversation, Message } from "@/types/database";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "./AuthContext";

interface ChatContextType {
  conversations: Conversation[];
  unreadCount: number;
  isLoading: boolean;
  refreshConversations: () => Promise<void>;
  startChatWithVendor: (vendorId: string) => Promise<string>;
  sendMessage: (conversationId: string, content: string) => Promise<Message>;
}

const ChatContext = createContext<ChatContextType>({
  conversations: [],
  unreadCount: 0,
  isLoading: false,
  refreshConversations: async () => {},
  startChatWithVendor: async () => "",
  sendMessage: async () => ({}) as Message,
});

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, role } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshConversations = useCallback(async () => {
    if (!user || role === "guest") {
      setConversations([]);
      return;
    }
    setIsLoading(true);
    try {
      const list = await ApiService.getConversations(user.id, user.role);
      setConversations(list);
    } catch (e) {
      console.warn("Error fetching conversations:", e);
    } finally {
      setIsLoading(false);
    }
  }, [user, role]);

  useEffect(() => {
    refreshConversations();
  }, [refreshConversations]);

  const startChatWithVendor = async (vendorId: string): Promise<string> => {
    if (!user)
      throw new Error("Silakan masuk terlebih dahulu untuk mengirim pesan.");
    const conv = await ApiService.getOrCreateConversation(user.id, vendorId);
    await cancelFavoriteReminder(user.id, vendorId);
    await refreshConversations();
    return conv.id;
  };

  const sendMessage = async (
    conversationId: string,
    content: string,
  ): Promise<Message> => {
    if (!user) throw new Error("Silakan masuk terlebih dahulu.");
    const sentMsg = await ApiService.sendMessage(
      conversationId,
      user.id,
      content,
    );
    await refreshConversations();

    // Auto-reply simulation for testing when customer messages a vendor
    if (user.role === "customer") {
      setTimeout(async () => {
        try {
          const targetConv = conversations.find((c) => c.id === conversationId);
          const vendorOwnerId = targetConv?.vendor?.owner_id || "user-vendor-1";
          const replies = [
            "Halo kak! Terima kasih sudah menghubungi kami. Ada yang bisa kami bantu untuk detail paket acaranya?",
            "Selamat siang kak, untuk tanggal tersebut kami masih buka slot pemesanan ya kak.",
            "Halo kak Siti! Paket yang kakak tanyakan sudah termasuk konsultasi konsep dan fitting busana.",
          ];
          const randomReply =
            replies[Math.floor(Math.random() * replies.length)];
          await ApiService.sendMessage(
            conversationId,
            vendorOwnerId,
            randomReply,
          );
          // Mode demo (tanpa server): tiru push "balasan vendor" dengan notifikasi lokal.
          // Dengan Supabase, notifikasi ini datang dari server (Edge Function), bukan dari sini.
          if (!isSupabaseConfigured) {
            await showLocalNotification({
              title: targetConv?.vendor?.name ?? "Vendor",
              body: randomReply,
              data: { screen: `/chat/${conversationId}`, conversationId },
            });
          }
          refreshConversations();
        } catch {
          // ignore background mock auto-reply error
        }
      }, 1500);
    }

    return sentMsg;
  };

  const unreadCount = conversations.reduce(
    (acc, c) => acc + (c.unread_count || 0),
    0,
  );

  return (
    <ChatContext.Provider
      value={{
        conversations,
        unreadCount,
        isLoading,
        refreshConversations,
        startChatWithVendor,
        sendMessage,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
