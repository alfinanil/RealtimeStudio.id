import { Button } from "@/components/common/Button";
import { Header } from "@/components/common/Header";
import {
  BorderRadius,
  Spacing,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { Review, Vendor } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ReviewFormScreen() {
  const { vendorId } = useLocalSearchParams<{ vendorId: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user } = useAuth();

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [existingReview, setExistingReview] = useState<Review | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!vendorId) return;
      try {
        const v = await ApiService.getVendorDetail(vendorId);
        setVendor(v);

        if (user) {
          const rev = await ApiService.getCustomerReviewForVendor(
            user.id,
            vendorId,
          );
          if (rev) {
            setExistingReview(rev);
            setRating(rev.rating);
            setComment(rev.comment);
          }
        }
      } catch (e) {
        console.warn("Error loading review data:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [vendorId, user]);

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert("Perhatian", "Silakan masuk akun terlebih dahulu.");
      return;
    }
    if (!comment.trim()) {
      Alert.alert(
        "Perhatian",
        "Mohon tulis ulasan atau testimoni pengalaman Anda.",
      );
      return;
    }
    if (!vendorId) return;

    setSubmitting(true);
    try {
      await ApiService.submitReview(user.id, vendorId, rating, comment.trim());
      Alert.alert(
        "Ulasan Berhasil Disimpan",
        existingReview
          ? "Ulasan Anda telah diperbarui."
          : "Terima kasih atas ulasan dan rating yang Anda berikan!",
        [{ text: "OK", onPress: () => router.back() }],
      );
    } catch (err: any) {
      Alert.alert("Gagal", err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!existingReview) return;
    Alert.alert(
      "Hapus Ulasan?",
      "Apakah Anda yakin ingin menghapus ulasan ini? Tindakan ini tidak dapat dibatalkan.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            setSubmitting(true);
            try {
              await ApiService.deleteReview(existingReview.id);
              Alert.alert("Berhasil", "Ulasan Anda telah dihapus.");
              router.back();
            } catch (err: any) {
              Alert.alert("Gagal", err.message);
            } finally {
              setSubmitting(false);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      <Header
        title={existingReview ? "Ubah Ulasan" : "Beri Ulasan & Rating"}
        showBack
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        style={{ backgroundColor: colors.background }}
      >
        {vendor && (
          <View
            style={[
              styles.vendorSummary,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.targetLabel, { color: colors.textSecondary }]}>
              Vendor yang Diulas:
            </Text>
            <Text style={[styles.vendorName, { color: colors.text }]}>
              {vendor.name}
            </Text>
            <Text style={[styles.vendorCity, { color: colors.textSecondary }]}>
              {vendor.category_name} • {vendor.city}
            </Text>
          </View>
        )}

        {/* Rating Star Selector (KF-19: rating 1 sampai 5) */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.ratingPrompt, { color: colors.text }]}>
            Berapa bintang kepuasan Anda?
          </Text>
          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => setRating(star)}
                style={styles.starTouch}
                accessibilityRole="button"
                accessibilityLabel={`Beri bintang ${star}`}
              >
                <Ionicons
                  name={star <= rating ? "star" : "star-outline"}
                  size={38}
                  color={colors.accent}
                />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[styles.ratingDesc, { color: colors.primary }]}>
            {rating === 5 && "Luar Biasa Sempurna! (5/5)"}
            {rating === 4 && "Sangat Baik & Memuaskan (4/5)"}
            {rating === 3 && "Cukup Baik (3/5)"}
            {rating === 2 && "Kurang Memuaskan (2/5)"}
            {rating === 1 && "Sangat Mengecewakan (1/5)"}
          </Text>
        </View>

        {/* Comment Textarea (KF-19) */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.inputLabel, { color: colors.text }]}>
            Tulis Komentar / Ulasan *
          </Text>
          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: colors.background,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            placeholder="Ceritakan pengalaman Anda menggunakan jasa vendor ini (misal: kerapian riasan, ketepatan waktu, keramahan tim, rasa makanan)..."
            placeholderTextColor={colors.textMuted}
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />
        </View>

        <Button
          title={
            existingReview ? "Simpan Pembaruan Ulasan" : "Kirim Ulasan Sekarang"
          }
          variant="primary"
          loading={submitting}
          onPress={handleSubmit}
          style={styles.submitBtn}
        />

        {existingReview && (
          <Button
            title="Hapus Ulasan Saya"
            variant="danger"
            onPress={handleDelete}
            style={styles.deleteBtn}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: Spacing.base,
  },
  vendorSummary: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  targetLabel: {
    fontSize: Typography.xs,
    textTransform: "uppercase",
    fontWeight: "700",
    marginBottom: 4,
  },
  vendorName: {
    fontSize: Typography.lg,
    fontWeight: "700",
  },
  vendorCity: {
    fontSize: Typography.sm,
    marginTop: 2,
  },
  card: {
    padding: Spacing.base,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.md,
    alignItems: "center",
  },
  ratingPrompt: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginBottom: Spacing.md,
  },
  starRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  starTouch: {
    minWidth: TouchTarget.minSize,
    minHeight: TouchTarget.minSize,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 4,
  },
  ratingDesc: {
    fontSize: Typography.sm,
    fontWeight: "700",
  },
  inputLabel: {
    fontSize: Typography.sm,
    fontWeight: "700",
    alignSelf: "flex-start",
    marginBottom: Spacing.sm,
  },
  textArea: {
    width: "100%",
    minHeight: 120,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.md,
    fontSize: Typography.base,
  },
  submitBtn: {
    marginTop: Spacing.sm,
  },
  deleteBtn: {
    marginTop: Spacing.md,
  },
});
