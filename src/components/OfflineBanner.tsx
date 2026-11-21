import { useAppTheme } from "@/context/ThemeContext";
import { useConnectivity } from "@/hooks/useConnectivity";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Banner "tidak ada koneksi" di atas layar; ketuk untuk cek ulang. Hilang otomatis saat tersambung. */
export function OfflineBanner() {
  const { isOnline, recheck } = useConnectivity();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();

  if (isOnline) return null;

  return (
    <TouchableOpacity
      accessibilityRole="alert"
      accessibilityLabel="Tidak ada koneksi internet. Ketuk untuk mencoba lagi."
      activeOpacity={0.85}
      onPress={recheck}
      style={[
        styles.banner,
        { top: insets.top, backgroundColor: colors.danger },
      ]}
    >
      <Ionicons name="cloud-offline-outline" size={16} color="#FFFFFF" />
      <Text style={styles.text}>
        Tidak ada koneksi internet. Ketuk untuk coba lagi.
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: "absolute",
    left: 12,
    right: 12,
    zIndex: 999,
    elevation: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  text: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
});
