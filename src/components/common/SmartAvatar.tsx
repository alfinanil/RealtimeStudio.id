import { useAppTheme } from "@/context/ThemeContext";
import React, { useState } from "react";
import { Image, StyleSheet, Text, View, ViewStyle } from "react-native";

interface SmartAvatarProps {
  uri?: string | null;
  name?: string | null;
  size?: number;
  style?: ViewStyle;
  /** Override warna latar & teks inisial agar selaras dengan header. */
  tintBg?: string;
  tintFg?: string;
}

const FALLBACK_COLORS = [
  { bg: "#E6F0FF", fg: "#246BFD" },
  { bg: "#FFEFE9", fg: "#E05A47" },
  { bg: "#F2EDFF", fg: "#6D4AFF" },
  { bg: "#E7F8F1", fg: "#0F9D75" },
  { bg: "#FFF5E2", fg: "#C97A00" },
];

function getInitials(name?: string | null): string {
  if (!name || !name.trim()) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getToneIndex(name?: string | null): number {
  const s = name || "rt";
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash * 31 + s.charCodeAt(i)) % FALLBACK_COLORS.length;
  }
  return Math.abs(hash) % FALLBACK_COLORS.length;
}

/**
 * Avatar dengan fallback inisial rapi bila URL kosong atau gagal dimuat,
 * sehingga tidak pernah tampil sebagai lingkaran putih kosong.
 */
export const SmartAvatar: React.FC<SmartAvatarProps> = ({
  uri,
  name,
  size = 48,
  style,
  tintBg,
  tintFg,
}) => {
  const { isDark } = useAppTheme();
  const [failed, setFailed] = useState(false);

  const showFallback = !uri || failed;
  const tone = FALLBACK_COLORS[getToneIndex(name)];
  const bg = tintBg ?? (isDark ? tone.fg + "2E" : tone.bg);
  const fg = tintFg ?? (isDark ? "#F3F6FC" : tone.fg);
  const borderCol = tintFg ? tintFg + "22" : isDark ? tone.fg + "4D" : tone.fg + "22";
  const radius = size / 2;

  if (showFallback) {
    return (
      <View
        style={[
          styles.fallback,
          {
            width: size,
            height: size,
            borderRadius: radius,
            backgroundColor: bg,
            borderColor: borderCol,
          },
          style,
        ]}
      >
        <Text
          style={[
            styles.initials,
            {
              color: fg,
              fontSize: Math.max(12, Math.round(size * 0.34)),
            },
          ]}
        >
          {getInitials(name)}
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      onError={() => setFailed(true)}
      style={[
        {
          width: size,
          height: size,
          borderRadius: radius,
        },
        style as any,
      ]}
      resizeMode="cover"
    />
  );
};

const styles = StyleSheet.create({
  fallback: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  initials: {
    fontWeight: "800",
    letterSpacing: 0.4,
  },
});
