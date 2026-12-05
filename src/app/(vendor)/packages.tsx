import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Header } from "@/components/common/Header";
import { Input } from "@/components/common/Input";
import {
  BorderRadius,
  Spacing,
  Typography,
  formatRupiah
} from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { VendorItem } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ManagePackagesScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { ownedVendor } = useAuth();

  const [items, setItems] = useState<VendorItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<VendorItem | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const loadItems = useCallback(async () => {
    if (!ownedVendor) return;
    try {
      const data = await ApiService.getVendorItems(ownedVendor.id);
      setItems(data);
    } catch (e) {
      console.warn("Error loading items:", e);
    } finally {
      setLoading(false);
    }
  }, [ownedVendor]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const openAddModal = () => {
    setEditingItem(null);
    setName("");
    setDescription("");
    setPrice("");
    setImageUrl(
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400",
    );
    setModalVisible(true);
  };

  const openEditModal = (item: VendorItem) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description);
    setPrice(item.price.toString());
    setImageUrl(item.image_url || "");
    setModalVisible(true);
  };

  const handlePickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Izin Dibutuhkan",
        "Mohon izinkan akses galeri untuk memilih foto paket.",
      );
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!res.canceled && res.assets[0]?.uri) {
      setImageUrl(res.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Perhatian", "Nama menu atau paket wajib diisi.");
      return;
    }

    const priceNum = parseInt(price, 10);
    if (isNaN(priceNum) || priceNum < 0) {
      Alert.alert(
        "Perhatian",
        "Harga tidak boleh negatif dan harus berupa angka.",
      );
      return;
    }

    if (!ownedVendor) return;

    setSaving(true);
    try {
      if (editingItem) {
        await ApiService.updateVendorItem(editingItem.id, {
          name: name.trim(),
          description: description.trim(),
          price: priceNum,
          image_url: imageUrl,
        });
      } else {
        await ApiService.addVendorItem({
          vendor_id: ownedVendor.id,
          name: name.trim(),
          description: description.trim(),
          price: priceNum,
          image_url: imageUrl,
        });
      }
      setModalVisible(false);
      loadItems();
      Alert.alert("Berhasil", "Paket layanan berhasil disimpan.");
    } catch (err: any) {
      Alert.alert("Gagal", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item: VendorItem) => {
    Alert.alert(
      "Hapus Paket Layanan?",
      `Apakah Anda yakin ingin menghapus "${item.name}"?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              await ApiService.deleteVendorItem(item.id);
              loadItems();
              Alert.alert("Berhasil", "Paket telah dihapus.");
            } catch (err: any) {
              Alert.alert("Gagal", err.message);
            }
          },
        },
      ],
    );
  };

  const renderItemCard = ({ item }: { item: VendorItem }) => (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {item.image_url ? (
        <Image
          source={{ uri: item.image_url }}
          style={styles.cardImage}
          resizeMode="cover"
        />
      ) : null}

      <View style={styles.cardBody}>
        <View style={styles.cardHeaderRow}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            {item.name}
          </Text>
          <Text style={[styles.cardPrice, { color: colors.primary }]}>
            {formatRupiah(item.price)}
          </Text>
        </View>

        <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
          {item.description}
        </Text>

        <View style={styles.cardActions}>
          <Button
            title="Ubah"
            size="sm"
            variant="outline"
            icon={
              <Ionicons
                name="create-outline"
                size={16}
                color={colors.primary}
              />
            }
            onPress={() => openEditModal(item)}
            style={{ marginRight: 8, flex: 1 }}
          />
          <Button
            title="Hapus"
            size="sm"
            variant="danger"
            icon={<Ionicons name="trash-outline" size={16} color="#FFFFFF" />}
            onPress={() => handleDelete(item)}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      <Header
        title="Kelola Menu / Paket"
        showBack
        onBack={() => router.back()}
        rightAction={
          <Button
            title="+ Tambah"
            size="sm"
            variant="primary"
            onPress={openAddModal}
          />
        }
      />

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItemCard}
        contentContainerStyle={[
          styles.listContainer,
          { backgroundColor: colors.background },
        ]}
        ListEmptyComponent={
          <EmptyState
            type="empty"
            title="Belum Ada Menu / Paket"
            description="Tambahkan penawaran paket rias, katering, atau dokumentasi acara Anda."
            actionTitle="+ Tambah Paket Pertama"
            onAction={openAddModal}
          />
        }
      />

      {/* Modal Add / Edit Package (KF-23) */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <SafeAreaView style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {editingItem ? "Ubah Paket Layanan" : "Tambah Paket Baru"}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Image Preview & Picker */}
              <View style={styles.imagePickerBox}>
                {imageUrl ? (
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.imagePreview}
                    resizeMode="cover"
                  />
                ) : null}
                <Button
                  title="Pilih Gambar Paket"
                  size="sm"
                  variant="outline"
                  icon={
                    <Ionicons
                      name="image-outline"
                      size={16}
                      color={colors.primary}
                    />
                  }
                  onPress={handlePickImage}
                  style={{ marginTop: 8 }}
                />
              </View>

              <Input
                label="Nama Paket / Menu"
                required
                placeholder="misal: Paket Rias Akad Nikah Silver"
                value={name}
                onChangeText={setName}
              />

              <Input
                label="Harga Paket (Rupiah)"
                required
                placeholder="misal: 3500000"
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
              />

              <Input
                label="Deskripsi & Rincian Fasilitas"
                placeholder="Tuliskan item apa saja yang termasuk dalam paket ini..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
              />

              <View style={styles.modalBtnRow}>
                <Button
                  title="Batal"
                  variant="outline"
                  onPress={() => setModalVisible(false)}
                  style={{ flex: 1, marginRight: 8 }}
                />
                <Button
                  title="Simpan Paket"
                  variant="primary"
                  loading={saving}
                  onPress={handleSave}
                  style={{ flex: 1 }}
                />
              </View>
            </ScrollView>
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
    padding: Spacing.base,
    flexGrow: 1,
  },
  card: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Spacing.md,
  },
  cardImage: {
    width: "100%",
    height: 140,
  },
  cardBody: {
    padding: Spacing.md,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: Typography.base,
    fontWeight: "700",
    flex: 1,
    marginRight: 8,
  },
  cardPrice: {
    fontSize: Typography.base,
    fontWeight: "800",
  },
  cardDesc: {
    fontSize: Typography.sm,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  cardActions: {
    flexDirection: "row",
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
    maxHeight: "90%",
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
  imagePickerBox: {
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  imagePreview: {
    width: "100%",
    height: 150,
    borderRadius: BorderRadius.md,
  },
  modalBtnRow: {
    flexDirection: "row",
    marginTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
});
