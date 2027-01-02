import { BorderRadius, Typography } from "@/constants/theme";
import { useAppTheme } from "@/context/ThemeContext";
import { VerificationStatus } from "@/types/database";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface VerificationBadgeProps {
  status: VerificationStatus;
  size?: "sm" | "md";
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  status,
  size = "sm",
}) => {
  const { colors } = useAppTheme();

  const config = {
    verified: {
      label: "Terverifikasi",
      icon: "checkmark-circle" as const,
      bg: colors.primaryLight,
      color: colors.primary,
    },
    pending: {
      label: "Menunggu Verifikasi",
      icon: "time" as const,
      bg: colors.warningLight,
      color: colors.warning,
    },
    rejected: {
      label: "Ditolak",
      icon: "close-circle" as const,
      bg: colors.dangerLight,
      color: colors.danger,
    },
  }[status] || {
    label: status,
    icon: "help-circle" as const,
    bg: colors.borderLight,
    color: colors.textSecondary,
  };

  const isSmall = size === "sm";

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.bg,
          paddingVertical: isSmall ? 3 : 5,
          paddingHorizontal: isSmall ? 8 : 10,
        },
      ]}
    >
      <Ionicons
        name={config.icon}
        size={isSmall ? 12 : 14}
        color={config.color}
        style={styles.icon}
      />
      <Text
        style={[
          styles.badgeText,
          { color: config.color, fontSize: isSmall ? 11 : Typography.xs },
        ]}
      >
        {config.label}
      </Text>
    </View>
  );
};

/** Ikon centang biru ringkas di samping nama vendor terverifikasi */
export const VerifiedCheck: React.FC<{ size?: number }> = ({ size = 16 }) => {
  const { colors } = useAppTheme();
  return (
    <Ionicons name="checkmark-circle" size={size} color={colors.primary} />
  );
};

export const CategoryBadge: React.FC<{
  name: string;
  active?: boolean;
  onPress?: () => void;
}> = ({ name, active }) => {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: active ? colors.primary : colors.card,
          borderColor: active ? colors.primary : colors.border,
          borderWidth: 1,
        },
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          {
            color: active ? "#FFFFFF" : colors.text,
            fontWeight: active ? "700" : "500",
          },
        ]}
      >
        {name}
      </Text>
    </View>
  );
};

export const FeaturedBadge: React.FC = () => {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.badge, { backgroundColor: colors.accent }]}>
      <Ionicons name="sparkles" size={11} color="#FFFFFF" style={styles.icon} />
      <Text style={[styles.badgeText, styles.featuredText]}>PILIHAN</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.full,
    paddingHorizontal: 9,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  icon: {
    marginRight: 4,
  },
  badgeText: {
    fontWeight: "700",
    fontSize: 11,
    letterSpacing: 0.2,
  },
  featuredText: {
    color: "#FFFFFF",
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
