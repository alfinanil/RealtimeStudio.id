import { VerificationBadge } from "@/components/common/Badge";
import { BorderRadius, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import { ApiService } from "@/services/api";
import { Vendor } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Entry = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  sub: string;
  href: string;
};

const SECTIONS: { heading: string; items: Entry[] }[] = [
  {
    heading: "Informasi Usaha",
    items: [
      {
        icon: "business-outline",
        title: "Detail Usaha",
        sub: "Nama, deskripsi, kategori, dan kontak",
        href: "/(vendor)/edit-profile",
      },
      {
        icon: "location-outline",
        title: "Lokasi & Area Layanan",
        sub: "Atur jangkauan layanan Anda",
        href: "/(vendor)/edit-profile",
      },
      {
        icon: "time-outline",
        title: "Jam Operasional",
        sub: "Atur jadwal buka dan tutup",
        href: "/(vendor)/edit-profile",
      },
    ],
  },
  {
    heading: "Layanan & Produk",
    items: [
      {
        icon: "pricetags-outline",
        title: "Paket / Layanan",
        sub: "Kelola paket dan layanan yang ditawarkan",
        href: "/(vendor)/packages",
      },
      {
        icon: "cash-outline",
        title: "Detail Harga",
        sub: "Daftar harga setiap paket / layanan",
        href: "/(vendor)/packages",
      },
      {
        icon: "images-outline",
        title: "Portofolio",
        sub: "Kelola foto dan video portofolio",
        href: "/(vendor)/portfolio",
      },
    ],
  },
];

export default function ManageScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      setVendor(await ApiService.getVendorByOwnerId(user.id));
    } finally {
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safe, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            colors={[colors.primary]}
          />
        }
      >
        <Text style={[styles.title, { color: colors.text }]}>Kelola Usaha</Text>

        {vendor && (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push("/(vendor)/edit-profile" as any)}
            style={[
              styles.summary,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Ubah informasi utama ${vendor.name}`}
          >
            {vendor.cover_url ? (
              <Image source={{ uri: vendor.cover_url }} style={styles.cover} />
            ) : (
              <View
                style={[styles.cover, { backgroundColor: colors.primaryLight }]}
              />
            )}
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.vendorName, { color: colors.text }]}
                numberOfLines={1}
              >
                {vendor.name}
              </Text>
              <Text
                style={[styles.vendorMeta, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {vendor.city}
              </Text>
              <View style={{ marginTop: 6, alignSelf: "flex-start" }}>
                <VerificationBadge
                  status={vendor.verification_status}
                  size="sm"
                />
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        )}

        {SECTIONS.map((section) => (
          <View key={section.heading} style={{ marginTop: Spacing.lg }}>
            <Text style={[styles.heading, { color: colors.text }]}>
              {section.heading}
            </Text>
            {section.items.map((item) => (
              <TouchableOpacity
                key={item.title}
                activeOpacity={0.8}
                onPress={() => router.push(item.href as any)}
                style={[
                  styles.row,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                accessibilityRole="button"
                accessibilityLabel={item.title}
              >
                <View
                  style={[
                    styles.rowIcon,
                    { backgroundColor: colors.primaryLight },
                  ]}
                >
                  <Ionicons name={item.icon} size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>
                    {item.title}
                  </Text>
                  <Text
                    style={[styles.rowSub, { color: colors.textSecondary }]}
                  >
                    {item.sub}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing.lg },
  title: {
    fontSize: Typography.xxl,
    fontWeight: "800",
    marginBottom: Spacing.md,
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  cover: { width: 64, height: 64, borderRadius: BorderRadius.md },
  vendorName: { fontSize: Typography.base, fontWeight: "700" },
  vendorMeta: { fontSize: Typography.sm, marginTop: 2 },
  heading: {
    fontSize: Typography.base,
    fontWeight: "700",
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: 10,
    minHeight: 56,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { fontSize: Typography.base, fontWeight: "600" },
  rowSub: { fontSize: Typography.xs, marginTop: 2 },
});
