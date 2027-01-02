import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleProp, ViewStyle } from "react-native";

/**
 * Gradien native (expo-linear-gradient): mendukung 2 atau 3 warna dan arah
 * horizontal, vertikal, maupun diagonal.
 */
interface GradientBoxProps {
  colors: readonly [string, string, ...string[]];
  direction?: "horizontal" | "vertical" | "diagonal";
  steps?: number; // dipertahankan demi kompatibilitas pemanggil lama
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export const GradientBox: React.FC<GradientBoxProps> = ({
  colors,
  direction = "horizontal",
  style,
  children,
}) => {
  const end =
    direction === "vertical"
      ? { x: 0, y: 1 }
      : direction === "diagonal"
        ? { x: 1, y: 1 }
        : { x: 1, y: 0 };

  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={end}
      style={[{ overflow: "hidden" }, style]}
    >
      {children}
    </LinearGradient>
  );
};
