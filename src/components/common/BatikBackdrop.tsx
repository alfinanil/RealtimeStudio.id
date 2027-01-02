import { useAppTheme } from "@/context/ThemeContext";
import React from "react";
import { Image, StyleSheet, View } from "react-native";

interface BatikBackdropProps {
  /** Override opasitas bila diperlukan */
  opacity?: number;
}

/**
 * Latar motif Batik Kawung yang merata ke seluruh tepi kartu header.
 * Catatan penting: dibungkus View ber-`StyleSheet.absoluteFill` agar tidak
 * terpotong oleh padding parent di Yoga/Android.
 */
export const BatikBackdrop: React.FC<BatikBackdropProps> = ({ opacity }) => {
  const { isDark } = useAppTheme();
  const alpha = opacity ?? (isDark ? 0.14 : 0.16);

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <Image
        source={require("../../../assets/images/batik-kawung-overlay.png")}
        style={[styles.img, { opacity: alpha }]}
        resizeMode="cover"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  img: {
    flex: 1,
    width: undefined,
    height: undefined,
  },
});
