import { BorderRadius, Spacing, Typography } from "@/constants/theme";
import { useAppTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { GradientBox } from "./GradientBox";

let alreadyShown = false;

interface AgentPopupProps {
  visible?: boolean;
  onClose?: () => void;
}

const FEATURES: Array<{
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  desc: string;
}> = [
  {
    icon: "search-outline",
    title: "Rekomendasi Cerdas",
    desc: "Cari vendor sesuai tema & budget acaramu",
  },
  {
    icon: "calendar-outline",
    title: "Cek Ketersediaan",
    desc: "Segera hadir: cek jadwal vendor otomatis",
  },
  {
    icon: "chatbubbles-outline",
    title: "Chat Langsung",
    desc: "Konsultasi paket & pricelist realtime",
  },
];

export function AgentPopup({ visible: controlledVisible, onClose }: AgentPopupProps = {}) {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const [internalVisible, setInternalVisible] = useState(!alreadyShown);

  const isControlled = controlledVisible !== undefined;
  const visible = isControlled ? controlledVisible : internalVisible;

  const close = () => {
    alreadyShown = true;
    if (isControlled) {
      onClose?.();
    } else {
      setInternalVisible(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={close}
      >
        <Pressable
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: isDark ? colors.border : "#FFFFFF",
              shadowColor: colors.shadow,
            },
          ]}
        >
          <GradientBox
            colors={[colors.aiCardStart, colors.aiCardMid, colors.aiCardEnd]}
            direction="diagonal"
            style={styles.heroBanner}
          >
            <View pointerEvents="none" style={styles.orbBlue} />
            <View pointerEvents="none" style={styles.orbCoral} />

            <TouchableOpacity
              onPress={close}
              style={[styles.closeBtn, { backgroundColor: colors.glassBg }]}
              accessibilityRole="button"
              accessibilityLabel="Tutup pop up asisten AI"
            >
              <Ionicons name="close" size={18} color={colors.text} />
            </TouchableOpacity>

            <View
              style={[
                styles.iconOuter,
                {
                  backgroundColor: isDark ? "#FFFFFF14" : "#FFFFFFB8",
                  borderColor: isDark ? "#FFFFFF26" : "#FFFFFF",
                },
              ]}
            >
              <GradientBox
                colors={[colors.gradientStart, colors.gradientEnd]}
                direction="diagonal"
                style={styles.iconCircle}
              >
                <Ionicons name="sparkles" size={30} color="#FFFFFF" />
              </GradientBox>
              <View
                style={[
                  styles.sparkDot,
                  { backgroundColor: colors.accent, borderColor: colors.card },
                ]}
              />
            </View>

            <View
              style={[
                styles.pill,
                {
                  backgroundColor: isDark ? "#FFFFFF18" : "#FFFFFFCC",
                },
              ]}
            >
              <Text style={[styles.pillText, { color: colors.accent }]}>
                REALTIME.STUDIO AI
              </Text>
            </View>

            <Text style={[styles.title, { color: colors.text }]}>
              Halo! Ada yang bisa dibantu?
            </Text>
            <Text style={[styles.desc, { color: colors.textSecondary }]}>
              Asisten AI sedang disiapkan untuk bantu rekomendasikan vendor
              terbaik sesuai tanggal & konsep acaramu.
            </Text>
          </GradientBox>

          <View style={styles.body}>
            <View style={styles.featureList}>
              {FEATURES.map((item) => (
                <View
                  key={item.title}
                  style={[
                    styles.featureRow,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.borderLight,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.featureIcon,
                      { backgroundColor: colors.primaryLight },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={colors.primary}
                    />
                  </View>
                  <View style={styles.featureText}>
                    <Text style={[styles.featureTitle, { color: colors.text }]}>
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.featureDesc,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {item.desc}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                close();
                router.push("/(tabs)/search");
              }}
              style={[styles.button, { shadowColor: colors.primary }]}
            >
              <GradientBox
                colors={[colors.gradientStart, colors.gradientEnd]}
                direction="diagonal"
                style={[StyleSheet.absoluteFill, { borderRadius: BorderRadius.lg }]}
              />
              <Text style={styles.buttonText}>Jelajahi Vendor Sekarang</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.later} onPress={close}>
              <Text style={[styles.laterText, { color: colors.textMuted }]}>
                Nanti saja
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: Spacing.lg,
  },
  card: {
    borderRadius: BorderRadius.xl + 2,
    overflow: "hidden",
    borderWidth: 1,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.25,
    shadowRadius: 30,
    elevation: 16,
  },
  heroBanner: {
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    alignItems: "center",
    position: "relative",
  },
  orbBlue: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#246BFD20",
    top: -45,
    left: -35,
  },
  orbCoral: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#FF705E26",
    bottom: -40,
    right: -25,
  },
  closeBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  iconOuter: {
    width: 78,
    height: 78,
    borderRadius: 26,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  sparkDot: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2.5,
  },
  pill: {
    marginTop: Spacing.md,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  pillText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.9,
  },
  title: {
    fontSize: Typography.xl,
    fontWeight: "800",
    marginTop: Spacing.sm,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  desc: {
    fontSize: Typography.sm,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 6,
  },
  body: {
    padding: Spacing.lg,
  },
  featureList: {
    gap: Spacing.sm,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.md,
  },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: Typography.sm,
    fontWeight: "800",
  },
  featureDesc: {
    fontSize: Typography.xs,
    marginTop: 1,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.lg,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: Typography.base,
  },
  later: {
    alignItems: "center",
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xs,
  },
  laterText: {
    fontSize: Typography.sm,
    fontWeight: "600",
  },
});
