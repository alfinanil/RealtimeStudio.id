import React, { useMemo } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

/**
 * Gradien dua warna TANPA paket tambahan: tersusun dari strip warna yang diinterpolasi.
 * Mendukung hex 6 digit (#RRGGBB) dan 8 digit dengan alpha (#RRGGBBAA).
 * Dipakai sebagai latar: taruh isi (children) di dalamnya, atau pakai absoluteFill sebagai lapisan belakang.
 */
type RGBA = [number, number, number, number];

function parseHex(hex: string): RGBA {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
  return [r, g, b, a];
}

function mix(from: RGBA, to: RGBA, t: number): string {
  const c = from.map((v, i) => v + (to[i] - v) * t) as RGBA;
  return `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${c[3].toFixed(3)})`;
}

interface GradientBoxProps {
  colors: [string, string];
  direction?: "horizontal" | "vertical";
  steps?: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export const GradientBox: React.FC<GradientBoxProps> = ({
  colors,
  direction = "horizontal",
  steps = 24,
  style,
  children,
}) => {
  const [from, to] = colors;
  const stripes = useMemo(() => {
    const a = parseHex(from);
    const b = parseHex(to);
    return Array.from({ length: steps }, (_, i) => mix(a, b, i / (steps - 1)));
  }, [from, to, steps]);

  return (
    <View style={[{ overflow: "hidden" }, style]}>
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { flexDirection: direction === "horizontal" ? "row" : "column" },
        ]}
      >
        {stripes.map((color, i) => (
          <View key={i} style={{ flex: 1, backgroundColor: color }} />
        ))}
      </View>
      {children}
    </View>
  );
};
