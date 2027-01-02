import { BorderRadius, Spacing, Typography } from "@/constants/theme";
import { useAppTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "./Button";

interface EmptyStateProps {
  type?: "empty" | "no-connection" | "error" | "not-found";
  title?: string;
  description?: string;
  actionTitle?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  type = "empty",
  title,
  description,
  actionTitle,
  onAction,
}) => {
  const { colors } = useAppTheme();

  const getDefaults = () => {
    switch (type) {
      case "no-connection":
        return {
          icon: "cloud-offline-outline" as const,
          title: "Tidak Ada Koneksi Internet",
          description:
            "Pastikan perangkat terhubung ke Wi-Fi atau data seluler lalu coba kembali.",
          action: "Coba Lagi",
        };
      case "error":
        return {
          icon: "alert-circle-outline" as const,
          title: "Terjadi Kendala Sistem",
          description:
            "Sistem sedang memproses permintaan. Silakan muat ulang halaman.",
          action: "Muat Ulang",
        };
      case "not-found":
        return {
          icon: "search-outline" as const,
          title: "Vendor Tidak Ditemukan",
          description:
            "Tidak ada vendor yang cocok dengan filter atau kata kunci yang dimasukkan.",
          action: "Atur Ulang Filter",
        };
      case "empty":
      default:
        return {
          icon: "file-tray-outline" as const,
          title: "Belum Ada Data",
          description: "Data pada daftar ini masih kosong untuk saat ini.",
          action: undefined,
        };
    }
  };

  const defaults = getDefaults();
  const finalTitle = title || defaults.title;
  const finalDesc = description || defaults.description;
  const finalAction = actionTitle || defaults.action;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: colors.primaryLight,
            borderColor: colors.primary + "33",
          },
        ]}
      >
        <Ionicons name={defaults.icon} size={38} color={colors.primary} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{finalTitle}</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        {finalDesc}
      </Text>
      {finalAction && onAction && (
        <Button
          title={finalAction}
          variant="primary"
          size="sm"
          onPress={onAction}
          style={styles.actionButton}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.xl,
    marginVertical: Spacing.lg,
  },
  iconCircle: {
    width: 82,
    height: 82,
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
    borderWidth: 1,
  },
  title: {
    fontSize: Typography.lg,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: Spacing.xs,
  },
  description: {
    fontSize: Typography.sm,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 280,
    marginBottom: Spacing.md,
  },
  actionButton: {
    minWidth: 150,
  },
});
