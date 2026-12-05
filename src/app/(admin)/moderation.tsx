import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Header } from "@/components/common/Header";
import {
  BorderRadius,
  Spacing,
  Typography,
  formatDate
} from "@/constants/theme";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { Profile, Review } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ModerationScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const [activeTab, setActiveTab] = useState<"users" | "reviews">("users");
  const [users, setUsers] = useState<Profile[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [userList, reviewList] = await Promise.all([
        ApiService.getAllUsers(),
        ApiService.getAllReviewsForAdmin(),
      ]);
      setUsers(userList);
      setReviews(reviewList);
    } catch (e) {
      console.warn("Load moderation error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // User status toggle (KF-29)
  const handleToggleUserActive = async (user: Profile) => {
    const actionText = user.is_active ? "Nonaktifkan" : "Aktifkan Kembali";
    Alert.alert(
      `${actionText} Akun?`,
      `Apakah Anda yakin ingin mengubah status akun "${user.full_name}"? Akun nonaktif tidak akan dapat login ke sistem.`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: actionText,
          style: user.is_active ? "destructive" : "default",
          onPress: async () => {
            try {
              await ApiService.toggleUserActive(user.id, !user.is_active);
              loadData();
              Alert.alert(
                "Berhasil",
                `Status akun ${user.full_name} telah diperbarui.`,
              );
            } catch (err: any) {
              Alert.alert("Gagal", err.message);
            }
          },
        },
      ],
    );
  };

  // Review hide/unhide toggle (KF-30)
  const handleToggleReviewHidden = async (review: Review) => {
    const actionText = review.is_hidden
      ? "Tampilkan Kembali ke Publik"
      : "Sembunyikan dari Publik";
    Alert.alert(
      "Moderasi Ulasan",
      `${actionText}? Ulasan yang disembunyikan tidak akan tampil di halaman detail vendor dan tidak dihitung ke rating rata-rata.`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: review.is_hidden ? "Tampilkan" : "Sembunyikan",
          style: review.is_hidden ? "default" : "destructive",
          onPress: async () => {
            try {
              await ApiService.toggleReviewHidden(review.id, !review.is_hidden);
              loadData();
              Alert.alert(
                "Sukses",
                "Status moderasi ulasan berhasil diperbarui.",
              );
            } catch (err: any) {
              Alert.alert("Gagal", err.message);
            }
          },
        },
      ],
    );
  };

  const renderUserItem = ({ item }: { item: Profile }) => (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Image
        source={{
          uri:
            item.avatar_url ||
            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100",
        }}
        style={styles.userAvatar}
      />

      <View style={styles.userContent}>
        <View style={styles.userTop}>
          <Text style={[styles.userName, { color: colors.text }]}>
            {item.full_name}
          </Text>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: item.is_active
                  ? colors.successLight
                  : colors.dangerLight,
              },
            ]}
          >
            <Text
              style={[
                styles.statusPillText,
                { color: item.is_active ? colors.success : colors.danger },
              ]}
            >
              {item.is_active ? "AKTIF" : "NONAKTIF"}
            </Text>
          </View>
        </View>

        <Text style={[styles.userRole, { color: colors.primary }]}>
          Peran: {item.role.toUpperCase()}
        </Text>
        <Text style={[styles.userContact, { color: colors.textSecondary }]}>
          Telp: {item.phone}
        </Text>

        {item.role !== "admin" && (
          <Button
            title={item.is_active ? "Nonaktifkan Akun" : "Aktifkan Akun"}
            size="sm"
            variant={item.is_active ? "danger" : "outline"}
            onPress={() => handleToggleUserActive(item)}
            style={{ marginTop: 8 }}
          />
        )}
      </View>
    </View>
  );

  const renderReviewItem = ({ item }: { item: Review }) => (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={{ flex: 1 }}>
        <View style={styles.reviewHeader}>
          <Text style={[styles.reviewAuthor, { color: colors.text }]}>
            {item.customer?.full_name || "Pelanggan"}
          </Text>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: item.is_hidden
                  ? colors.dangerLight
                  : colors.successLight,
              },
            ]}
          >
            <Text
              style={[
                styles.statusPillText,
                { color: item.is_hidden ? colors.danger : colors.success },
              ]}
            >
              {item.is_hidden ? "DISEMBUNYIKAN" : "TAMPIL"}
            </Text>
          </View>
        </View>

        <View style={styles.ratingStars}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Ionicons
              key={star}
              name={star <= item.rating ? "star" : "star-outline"}
              size={14}
              color={colors.accent}
            />
          ))}
          <Text style={[styles.reviewDate, { color: colors.textMuted }]}>
            • {formatDate(item.created_at)}
          </Text>
        </View>

        <Text style={[styles.commentText, { color: colors.textSecondary }]}>
          "{item.comment}"
        </Text>

        <Button
          title={
            item.is_hidden
              ? "Tampilkan Kembali ke Publik"
              : "Sembunyikan dari Publik"
          }
          size="sm"
          variant={item.is_hidden ? "primary" : "outline"}
          onPress={() => handleToggleReviewHidden(item)}
          style={{ marginTop: 10 }}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      <Header
        title="Kelola Akun & Moderasi"
        showBack
        onBack={() => router.back()}
      />

      {/* Tabs */}
      <View
        style={[
          styles.tabNav,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => setActiveTab("users")}
          style={[
            styles.tabBtn,
            activeTab === "users" && {
              borderBottomColor: colors.primary,
              borderBottomWidth: 2,
            },
          ]}
        >
          <Text
            style={[
              styles.tabLabel,
              {
                color:
                  activeTab === "users" ? colors.primary : colors.textSecondary,
              },
            ]}
          >
            Akun Pengguna ({users.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveTab("reviews")}
          style={[
            styles.tabBtn,
            activeTab === "reviews" && {
              borderBottomColor: colors.primary,
              borderBottomWidth: 2,
            },
          ]}
        >
          <Text
            style={[
              styles.tabLabel,
              {
                color:
                  activeTab === "reviews"
                    ? colors.primary
                    : colors.textSecondary,
              },
            ]}
          >
            Moderasi Ulasan ({reviews.length})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={activeTab === "users" ? (users as any) : (reviews as any)}
        keyExtractor={(item) => item.id}
        renderItem={
          activeTab === "users"
            ? (renderUserItem as any)
            : (renderReviewItem as any)
        }
        contentContainerStyle={[
          styles.listContent,
          { backgroundColor: colors.background },
        ]}
        ListEmptyComponent={
          <EmptyState
            type="empty"
            title={
              activeTab === "users" ? "Tidak Ada Pengguna" : "Tidak Ada Ulasan"
            }
            description="Belum ada data untuk ditampilkan."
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
  tabNav: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
  },
  tabLabel: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
  listContent: {
    padding: Spacing.base,
    flexGrow: 1,
  },
  card: {
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  userContent: {
    flex: 1,
  },
  userTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  userName: {
    fontSize: Typography.base,
    fontWeight: "700",
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: "800",
  },
  userRole: {
    fontSize: Typography.xs,
    fontWeight: "600",
    marginTop: 2,
  },
  userContact: {
    fontSize: Typography.xs,
    marginTop: 2,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  reviewAuthor: {
    fontSize: Typography.base,
    fontWeight: "700",
  },
  ratingStars: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  reviewDate: {
    fontSize: Typography.xs,
    marginLeft: 6,
  },
  commentText: {
    fontSize: Typography.sm,
    lineHeight: 20,
    fontStyle: "italic",
  },
});
