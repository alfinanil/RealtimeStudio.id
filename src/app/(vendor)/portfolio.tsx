import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Header } from "@/components/common/Header";
import { Input } from "@/components/common/Input";
import {
  BorderRadius,
  Spacing,
  Typography
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { VendorPhoto } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ManagePortfolioScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { ownedVendor } = useAuth();

  const [photos, setPhotos] = useState<VendorPhoto[]>([]);
  const [loading, setLoading] = useState(true);

  // Upload modal state
  const [uploadModal, setUploadModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadPhotos = useCallback(async () => {
    if (!ownedVendor) return;
    try {
      const list = await ApiService.getVendorPhotos(ownedVendor.id);
      setPhotos(list);
    } catch (e) {
      console.warn("Load photos error:", e);
    } finally {
      setLoading(false);
    }
  }, [ownedVendor]);

  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);

  const handlePickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Izin Dibutuhkan",
        "Mohon izinkan akses galeri untuk memilih foto portofolio.",
      );
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!res.canceled && res.assets[0]?.uri) {
      setSelectedImage(res.assets[0].uri);
      setUploadModal(true);
    }
  };

  const handleUploadPhoto = async () => {
    if (!selectedImage) {
      Alert.alert("Perhatian", "Mohon pilih gambar terlebih dahulu.");
      return;
    }
    if (!ownedVendor) return;

    setUploading(true);
    try {
      await ApiService.addVendorPhoto(
        ownedVendor.id,
        selectedImage,
        caption.trim(),
      );
      setUploadModal(false);
      setSelectedImage("");
      setCaption("");
      loadPhotos();
      Alert.alert("Berhasil", "Foto portofolio berhasil ditambahkan.");
    } catch (err: any) {
      Alert.alert("Gagal", err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = (photo: VendorPhoto) => {
    Alert.alert(
      "Hapus Foto?",
      "Apakah Anda yakin ingin menghapus foto ini dari galeri portofolio Anda?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              await ApiService.deleteVendorPhoto(photo.id);
              loadPhotos();
              Alert.alert("Berhasil", "Foto telah dihapus.");
            } catch (err: any) {
              Alert.alert("Gagal", err.message);
            }
          },
        },
      ],
    );
  };

  const renderPhotoCard = ({ item }: { item: VendorPhoto }) => (
    <View
      style={[
        styles.photoCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Image
        source={{ uri: item.image_url }}
        style={styles.photoImg}
        resizeMode="cover"
      />

      <View style={styles.photoInfo}>
        <Text
          numberOfLines={2}
          style={[styles.photoCaption, { color: colors.text }]}
        >
          {item.caption || "Tanpa keterangan"}
        </Text>

        <TouchableOpacity
          onPress={() => handleDeletePhoto(item)}
          style={styles.deleteBtn}
          accessibilityRole="button"
          accessibilityLabel="Hapus foto"
        >
          <Ionicons name="trash-outline" size={18} color={colors.danger} />
          <Text style={[styles.deleteText, { color: colors.danger }]}>
            Hapus
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      <Header
        title="Galeri Portofolio"
        showBack
        onBack={() => router.back()}
        rightAction={
          <Button
            title="+ Unggah Foto"
            size="sm"
            variant="primary"
            icon={
              <Ionicons name="cloud-upload-outline" size={16} color="#FFFFFF" />
            }
            onPress={handlePickFromGallery}
          />
        }
      />

      <FlatList
        data={photos}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={renderPhotoCard}
        contentContainerStyle={[
          styles.listContainer,
          { backgroundColor: colors.background },
        ]}
        ListEmptyComponent={
          <EmptyState
            type="empty"
            title="Belum Ada Foto Portofolio"
            description="Unggah foto hasil riasan, katering, atau dekorasi untuk menarik calon pelanggan."
            actionTitle="+ Unggah Foto Pertama"
            onAction={handlePickFromGallery}
          />
        }
      />

      {/* Upload Modal (KF-24) */}
      <Modal visible={uploadModal} animationType="slide" transparent>
        <SafeAreaView style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Unggah Foto Portofolio
              </Text>
              <TouchableOpacity onPress={() => setUploadModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            {selectedImage ? (
              <Image
                source={{ uri: selectedImage }}
                style={styles.previewImage}
                resizeMode="cover"
              />
            ) : null}

            <Input
              label="Keterangan Foto (Caption)"
              placeholder="misal: Riasan pengantin adat Sunda Siger di Malang"
              value={caption}
              onChangeText={setCaption}
              multiline
              numberOfLines={3}
            />

            <View style={styles.modalButtons}>
              <Button
                title="Batal"
                variant="outline"
                onPress={() => setUploadModal(false)}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Unggah Sekarang"
                variant="primary"
                loading={uploading}
                onPress={handleUploadPhoto}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  listContainer: {
    padding: Spacing.sm,
    flexGrow: 1,
  },
  photoCard: {
    flex: 0.5,
    margin: Spacing.xs,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: "hidden",
  },
  photoImg: {
    width: "100%",
    height: 140,
  },
  photoInfo: {
    padding: Spacing.sm,
  },
  photoCaption: {
    fontSize: Typography.xs,
    minHeight: 28,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    paddingVertical: 4,
  },
  deleteText: {
    fontSize: Typography.xs,
    fontWeight: "700",
    marginLeft: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "#00000080",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.xl,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: Typography.lg,
    fontWeight: "800",
  },
  previewImage: {
    width: "100%",
    height: 180,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  modalButtons: {
    flexDirection: "row",
    marginTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
});
