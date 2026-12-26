import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleProp, ViewStyle } from "react-native";

/**
 * Gradien dua warna memakai gradien native (expo-linear-gradient): mulus, tanpa garis antar strip.
 * API sama dengan versi sebelumnya, jadi semua pemanggil (Button, tab bar, kartu vendor, beranda)
 * tidak perlu diubah. Mendukung hex 6 digit (#RRGGBB) dan 8 digit dengan alpha (#RRGGBBAA).
 */
interface GradientBoxProps {
  colors: [string, string];
  direction?: "horizontal" | "vertical";
  steps?: number; // diabaikan; dipertahankan agar pemanggil lama tidak error
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export const GradientBox: React.FC<GradientBoxProps> = ({
  colors,
  direction = "horizontal",
  style,
  children,
}) => (
  <LinearGradient
    colors={colors}
    start={{ x: 0, y: 0 }}
    end={direction === "horizontal" ? { x: 1, y: 0 } : { x: 0, y: 1 }}
    style={[{ overflow: "hidden" }, style]}
  >
    {children}
  </LinearGradient>
);
