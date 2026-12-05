import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { Header } from "@/components/common/Header";
import { Input } from "@/components/common/Input";
import {
  BorderRadius,
  Spacing,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { VendorCategory } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const AVAILABLE_ICONS = [
  "sparkles",
  "restaurant",
  "flower",
  "camera",
  "musical-notes",
  "business",
  "gift",
  "heart",
  "car-sport",
  "color-palette",
];

export default function CategoryManagementScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const [categories, setCategories] = useState<VendorCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<VendorCategory | null>(
    null,
  );
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("sparkles");
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const cats = await ApiService.getCategories();
      setCategories(cats);
    } catch (e) {
      console.warn("Load categories error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openAdd = () => {
    setEditingCategory(null);
    setName("");
    setIcon("sparkles");
    setModalVisible(true);
  };

  const openEdit = (cat: VendorCategory) => {
    setEditingCategory(cat);
    setName(cat.name);
    setIcon(cat.icon || "sparkles");
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Perhatian", "Nama kategori wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      if (editingCategory) {
        await ApiService.updateCategory(editingCategory.id, name.trim(), icon);
      } else {
        await ApiService.addCategory(name.trim(), icon);
      }
      setModalVisible(false);
      loadCategories();
      Alert.alert("Berhasil", "Data kategori telah disimpan.");
    } catch (err: any) {
      Alert.alert("Gagal", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (cat: VendorCategory) => {
    Alert.alert(
      "Hapus Kategori?",
      `Apakah Anda yakin ingin menghapus kategori "${cat.name}"? Kategori yang masih digunakan oleh vendor tidak dapat dihapus.`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              // Enforces KF-28: Kategori yang masih dipakai vendor tidak dapat dihapus
              await ApiService.deleteCategory(cat.id);
              loadCategories();
              Alert.alert("Sukses", `Kategori "${cat.name}" berhasil dihapus.`);
            } catch (err: any) {
              Alert.alert("Penghapusan Ditolak (KF-28)", err.message);
            }
          },
        },
      ],
    );
  };

  const renderCategoryItem = ({ item }: { item: VendorCategory }) => (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View
        style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}
      >
        <Ionicons
          name={(item.icon as any) || "grid-outline"}
          size={24}
          color={colors.primary}
        />
      </View>

      <View style={styles.contentCol}>
        <Text style={[styles.catName, { color: colors.text }]}>
          {item.name}
        </Text>
        <Text style={[styles.slugText, { color: colors.textSecondary }]}>
          Slug: /{item.slug}
        </Text>
      </View>

      <View style={styles.actionCol}>
        <TouchableOpacity
          onPress={() => openEdit(item)}
          style={[styles.smallIconBtn, { backgroundColor: colors.background }]}
          accessibilityRole="button"
          accessibilityLabel="Ubah kategori"
        >
          <Ionicons name="create-outline" size={18} color={colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleDelete(item)}
          style={[
            styles.smallIconBtn,
            { backgroundColor: colors.dangerLight, marginLeft: 6 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Hapus kategori"
        >
          <Ionicons name="trash-outline" size={18} color={colors.danger} />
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
        title="Kelola Kategori"
        showBack
        onBack={() => router.back()}
        rightAction={
          <Button
            title="+ Kategori"
            size="sm"
            variant="primary"
            onPress={openAdd}
          />
        }
      />

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        renderItem={renderCategoryItem}
        contentContainerStyle={[
          styles.list,
          { backgroundColor: colors.background },
        ]}
        ListEmptyComponent={
          <EmptyState
            type="empty"
            title="Belum Ada Kategori"
            description="Tambahkan kategori awal seperti Katering, Dekorasi, Fotografer, dan MUA."
          />
        }
      />

      {/* Modal Add / Edit Category */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <SafeAreaView style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {editingCategory ? "Ubah Kategori" : "Tambah Kategori Baru"}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <Input
              label="Nama Kategori"
              required
              placeholder="misal: MUA & Rias Pengantin"
              value={name}
              onChangeText={setName}
            />

            <Text style={[styles.iconSelectLabel, { color: colors.text }]}>
              Pilih Ikon Layanan
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.iconPickerRow}
            >
              {AVAILABLE_ICONS.map((ic) => {
                const active = icon === ic;
                return (
                  <TouchableOpacity
                    key={ic}
                    onPress={() => setIcon(ic)}
                    style={[
                      styles.iconChoice,
                      {
                        backgroundColor: active
                          ? colors.primary
                          : colors.background,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={ic as any}
                      size={22}
                      color={active ? "#FFFFFF" : colors.text}
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.modalBtns}>
              <Button
                title="Batal"
                variant="outline"
                onPress={() => setModalVisible(false)}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Simpan Kategori"
                variant="primary"
                loading={saving}
                onPress={handleSave}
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
  list: {
    padding: Spacing.base,
    flexGrow: 1,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
    minHeight: TouchTarget.minSize,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  contentCol: {
    flex: 1,
    marginLeft: 12,
  },
  catName: {
    fontSize: Typography.base,
    fontWeight: "700",
  },
  slugText: {
    fontSize: Typography.xs,
    marginTop: 2,
  },
  actionCol: {
    flexDirection: "row",
    alignItems: "center",
  },
  smallIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "#00000080",
    justifyContent: "flex-end",
  },
  modalCard: {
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
  iconSelectLabel: {
    fontSize: Typography.sm,
    fontWeight: "600",
    marginBottom: 8,
  },
  iconPickerRow: {
    flexDirection: "row",
    marginBottom: Spacing.lg,
  },
  iconChoice: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  modalBtns: {
    flexDirection: "row",
    marginTop: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
});
