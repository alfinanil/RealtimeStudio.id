import { VerificationBadge } from "@/components/common/Badge";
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
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { Vendor } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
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

export default function VerifyVendorsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const [activeTab, setActiveTab] = useState<"pending" | "all">("pending");
  const [pendingVendors, setPendingVendors] = useState<Vendor[]>([]);
  const [allVendors, setAllVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  // Inspector & Reject modal
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [inspectModal, setInspectModal] = useState(false);
  const [rejectModal, setRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [processing, setProcessing] = useState(false);

  const loadVendors = useCallback(async () => {
    try {
      const [pending, all] = await Promise.all([
        ApiService.getPendingVendors(),
        ApiService.getVendors(),
      ]);
      setPendingVendors(pending);
      setAllVendors(all);
    } catch (e) {
      console.warn("Error loading vendors for admin:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const handleApprove = async (vendor: Vendor) => {
    Alert.alert(
      "Konfirmasi Verifikasi",
      `Setujui pendaftaran vendor "${vendor.name}"? Vendor ini akan langsung tampil di halaman pencarian publik.`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Setujui & Verifikasi",
          onPress: async () => {
            setProcessing(true);
            try {
              await ApiService.verifyVendor(vendor.id, "verified");
              setInspectModal(false);
              loadVendors();
              Alert.alert(
                "Sukses",
                `Vendor "${vendor.name}" berhasil diverifikasi.`,
              );
            } catch (err: any) {
              Alert.alert("Gagal", err.message);
            } finally {
              setProcessing(false);
            }
          },
        },
      ],
    );
  };

  const handleRejectConfirm = async () => {
    if (!selectedVendor) return;
    if (!rejectionReason.trim()) {
      Alert.alert(
        "Perhatian",
        "Mohon isi alasan penolakan agar vendor dapat memperbaiki profilnya.",
      );
      return;
    }

    setProcessing(true);
    try {
      await ApiService.verifyVendor(
        selectedVendor.id,
        "rejected",
        rejectionReason.trim(),
      );
      setRejectModal(false);
      setInspectModal(false);
      setRejectionReason("");
      loadVendors();
      Alert.alert(
        "Vendor Ditolak",
        `Status vendor "${selectedVendor.name}" diubah menjadi ditolak.`,
      );
    } catch (err: any) {
      Alert.alert("Gagal", err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteVendor = (vendor: Vendor) => {
    Alert.alert(
      "Hapus / Nonaktifkan Vendor?",
      `Apakah Anda yakin ingin menghapus data usaha "${vendor.name}"?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus Vendor",
          style: "destructive",
          onPress: async () => {
            try {
              await ApiService.deleteVendor(vendor.id);
              setInspectModal(false);
              loadVendors();
              Alert.alert("Berhasil", "Vendor telah dihapus dari platform.");
            } catch (err: any) {
              Alert.alert("Gagal", err.message);
            }
          },
        },
      ],
    );
  };

  const renderVendorCard = ({ item }: { item: Vendor }) => (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Image
        source={{ uri: item.cover_url }}
        style={styles.cardCover}
        resizeMode="cover"
      />

      <View style={styles.cardContent}>
        <View style={styles.topRow}>
          <VerificationBadge status={item.verification_status} size="sm" />
          <Text style={[styles.catName, { color: colors.primary }]}>
            {item.category_name}
          </Text>
        </View>

        <Text style={[styles.cardTitle, { color: colors.text }]}>
          {item.name}
        </Text>
        <Text style={[styles.cityText, { color: colors.textSecondary }]}>
          📍 {item.city} • {item.address}
        </Text>

        <View style={styles.actionRow}>
          <Button
            title="Periksa Detail"
            size="sm"
            variant="outline"
            onPress={() => {
              setSelectedVendor(item);
              setInspectModal(true);
            }}
            style={{ flex: 1, marginRight: 8 }}
          />

          {item.verification_status === "pending" && (
            <Button
              title="Verifikasi"
              size="sm"
              variant="primary"
              onPress={() => handleApprove(item)}
              style={{ flex: 1 }}
            />
          )}
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]}
    >
      <Header title="Verifikasi Vendor" showBack onBack={() => router.back()} />

      {/* Tabs */}
      <View
        style={[
          styles.tabs,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => setActiveTab("pending")}
          style={[
            styles.tab,
            activeTab === "pending" && {
              borderBottomColor: colors.primary,
              borderBottomWidth: 2,
            },
          ]}
        >
          <Text
            style={[
              styles.tabText,
              {
                color:
                  activeTab === "pending"
                    ? colors.primary
                    : colors.textSecondary,
              },
            ]}
          >
            Menunggu Verifikasi ({pendingVendors.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab("all")}
          style={[
            styles.tab,
            activeTab === "all" && {
              borderBottomColor: colors.primary,
              borderBottomWidth: 2,
            },
          ]}
        >
          <Text
            style={[
              styles.tabText,
              {
                color:
                  activeTab === "all" ? colors.primary : colors.textSecondary,
              },
            ]}
          >
            Semua Terverifikasi ({allVendors.length})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={activeTab === "pending" ? pendingVendors : allVendors}
        keyExtractor={(item) => item.id}
        renderItem={renderVendorCard}
        contentContainerStyle={[
          styles.list,
          { backgroundColor: colors.background },
        ]}
        ListEmptyComponent={
          <EmptyState
            type="empty"
            title={
              activeTab === "pending"
                ? "Tidak Ada Antrean Verifikasi"
                : "Belum Ada Vendor"
            }
            description={
              activeTab === "pending"
                ? "Semua vendor yang mendaftar telah selesai diproses."
                : "Belum ada vendor terverifikasi di platform."
            }
          />
        }
      />

      {/* Inspector Modal (KF-27) */}
      <Modal visible={inspectModal} animationType="slide" transparent>
        <SafeAreaView style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Detail Pemeriksaan Vendor
              </Text>
              <TouchableOpacity onPress={() => setInspectModal(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            {selectedVendor && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Image
                  source={{ uri: selectedVendor.cover_url }}
                  style={styles.modalCover}
                  resizeMode="cover"
                />

                <Text style={[styles.detailName, { color: colors.text }]}>
                  {selectedVendor.name}
                </Text>
                <View style={styles.badgeLine}>
                  <VerificationBadge
                    status={selectedVendor.verification_status}
                    size="md"
                  />
                  <Text
                    style={[styles.badgeLineCat, { color: colors.primary }]}
                  >
                    {selectedVendor.category_name}
                  </Text>
                </View>

                <View
                  style={[styles.infoBlock, { borderColor: colors.border }]}
                >
                  <Text
                    style={[
                      styles.infoBlockLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Deskripsi Usaha:
                  </Text>
                  <Text style={[styles.infoBlockVal, { color: colors.text }]}>
                    {selectedVendor.description}
                  </Text>

                  <Text
                    style={[
                      styles.infoBlockLabel,
                      { color: colors.textSecondary, marginTop: 8 },
                    ]}
                  >
                    Spesifikasi Layanan:
                  </Text>
                  <Text style={[styles.infoBlockVal, { color: colors.text }]}>
                    {selectedVendor.specification}
                  </Text>

                  <Text
                    style={[
                      styles.infoBlockLabel,
                      { color: colors.textSecondary, marginTop: 8 },
                    ]}
                  >
                    Kontak:
                  </Text>
                  <Text style={[styles.infoBlockVal, { color: colors.text }]}>
                    {selectedVendor.contact_phone}
                  </Text>

                  <Text
                    style={[
                      styles.infoBlockLabel,
                      { color: colors.textSecondary, marginTop: 8 },
                    ]}
                  >
                    Lokasi:
                  </Text>
                  <Text style={[styles.infoBlockVal, { color: colors.text }]}>
                    {selectedVendor.address}, {selectedVendor.city}
                  </Text>

                  <Text
                    style={[
                      styles.infoBlockLabel,
                      { color: colors.textSecondary, marginTop: 8 },
                    ]}
                  >
                    Kisaran Harga:
                  </Text>
                  <Text
                    style={[
                      styles.infoBlockVal,
                      { color: colors.primary, fontWeight: "700" },
                    ]}
                  >
                    {formatRupiah(selectedVendor.price_min)} -{" "}
                    {formatRupiah(selectedVendor.price_max)}
                  </Text>
                </View>

                {/* Verification Actions */}
                <View style={styles.modalActions}>
                  {selectedVendor.verification_status === "pending" ? (
                    <>
                      <Button
                        title="Tolak Pendaftaran"
                        variant="danger"
                        onPress={() => setRejectModal(true)}
                        style={{ flex: 1, marginRight: 8 }}
                      />
                      <Button
                        title="Setujui & Verifikasi"
                        variant="primary"
                        loading={processing}
                        onPress={() => handleApprove(selectedVendor)}
                        style={{ flex: 1 }}
                      />
                    </>
                  ) : (
                    <Button
                      title="Hapus / Nonaktifkan Vendor"
                      variant="danger"
                      onPress={() => handleDeleteVendor(selectedVendor)}
                      style={{ width: "100%" }}
                    />
                  )}
                </View>
              </ScrollView>
            )}
          </View>
        </SafeAreaView>
      </Modal>

      {/* Reject Reason Modal (KF-27, KF-36) */}
      <Modal visible={rejectModal} animationType="fade" transparent>
        <View style={styles.rejectBackdrop}>
          <View style={[styles.rejectCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.rejectTitle, { color: colors.text }]}>
              Alasan Penolakan Vendor
            </Text>
            <Text style={[styles.rejectSub, { color: colors.textSecondary }]}>
              Tuliskan alasan spesifik agar vendor dapat memperbaiki kelengkapan
              usahanya.
            </Text>

            <Input
              label="Alasan Penolakan"
              required
              placeholder="misal: Foto identitas usaha belum lengkap atau deskripsi tidak jelas..."
              value={rejectionReason}
              onChangeText={setRejectionReason}
              multiline
              numberOfLines={3}
            />

            <View style={styles.rejectBtns}>
              <Button
                title="Batal"
                variant="outline"
                onPress={() => setRejectModal(false)}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Kirim Penolakan"
                variant="danger"
                loading={processing}
                onPress={handleRejectConfirm}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  tabs: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
  },
  tabText: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
  list: {
    padding: Spacing.base,
    flexGrow: 1,
  },
  card: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: Spacing.md,
  },
  cardCover: {
    width: "100%",
    height: 120,
  },
  cardContent: {
    padding: Spacing.md,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  catName: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
  cardTitle: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginBottom: 2,
  },
  cityText: {
    fontSize: Typography.xs,
    marginBottom: Spacing.md,
  },
  actionRow: {
    flexDirection: "row",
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
  modalCover: {
    width: "100%",
    height: 160,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  detailName: {
    fontSize: Typography.xl,
    fontWeight: "800",
    marginBottom: 4,
  },
  badgeLine: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
    gap: 8,
  },
  badgeLineCat: {
    fontSize: Typography.xs,
    fontWeight: "700",
  },
  infoBlock: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  infoBlockLabel: {
    fontSize: Typography.xs,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  infoBlockVal: {
    fontSize: Typography.sm,
    marginTop: 2,
    lineHeight: 18,
  },
  modalActions: {
    flexDirection: "row",
    paddingBottom: Spacing.xl,
  },
  rejectBackdrop: {
    flex: 1,
    backgroundColor: "#00000080",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.base,
  },
  rejectCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
  },
  rejectTitle: {
    fontSize: Typography.lg,
    fontWeight: "800",
    marginBottom: 4,
  },
  rejectSub: {
    fontSize: Typography.xs,
    marginBottom: Spacing.md,
    lineHeight: 18,
  },
  rejectBtns: {
    flexDirection: "row",
    marginTop: Spacing.md,
  },
});
