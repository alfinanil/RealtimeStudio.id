
export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  accent: string;
  background: string;
  card: string;
  cardElevated: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderLight: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  danger: string;
  dangerLight: string;
  inputBg: string;
  tabBarBg: string;
  tabBarBorder: string;
  tabActivePill: string;
  shadow: string;
  bronzeBg: string;
  gradientStart: string; // ujung terang gradien koral (tombol, banner, tab aktif)
  gradientEnd: string; // ujung gelap gradien koral
}

/**
 * Pilihan tema dark (semuanya beraksen koral). Ganti satu kata di ACTIVE_DARK_PRESET:
 *  - 'ember'    : espresso hangat + koral menyala (default, paling dekat dengan identitas aplikasi)
 *  - 'midnight' : biru malam + koral (kontras tinggi, terasa modern)
 *  - 'plum'     : ungu terong + koral/emas (elegan)
 */
export type DarkPresetName = "ember" | "midnight" | "plum";
export const ACTIVE_DARK_PRESET: DarkPresetName = "ember";

const DARK_PRESETS: Record<DarkPresetName, ThemeColors> = {
  ember: {
    primary: "#E8654A",
    primaryLight: "#3A2019",
    primaryDark: "#C9553A",
    accent: "#F7BE55",
    background: "#140F0E",
    card: "#1F1715",
    cardElevated: "#2B201D",
    text: "#FBF4F0",
    textSecondary: "#C4B2AA",
    textMuted: "#8C7A72",
    border: "#3B2B27",
    borderLight: "#2A1F1C",
    success: "#4ADE9A",
    successLight: "#12291F",
    warning: "#F7BE55",
    warningLight: "#33260F",
    danger: "#FF7A7A",
    dangerLight: "#361818",
    inputBg: "#191211",
    tabBarBg: "#241A18",
    tabBarBorder: "#45322D",
    tabActivePill: "#E8654A",
    shadow: "#000000",
    bronzeBg: "#4A2A20",
    gradientStart: "#F58A66",
    gradientEnd: "#E05A3D",
  },
  midnight: {
    primary: "#E5694A",
    primaryLight: "#2A1E26",
    primaryDark: "#C9533A",
    accent: "#F6C25B",
    background: "#0B1220",
    card: "#131C2E",
    cardElevated: "#1B2740",
    text: "#F1F5FB",
    textSecondary: "#A9B6CE",
    textMuted: "#72829F",
    border: "#25324D",
    borderLight: "#1A2438",
    success: "#3DDC97",
    successLight: "#0F2A27",
    warning: "#F6C25B",
    warningLight: "#2B2512",
    danger: "#FF7A85",
    dangerLight: "#301820",
    inputBg: "#0F1729",
    tabBarBg: "#16213A",
    tabBarBorder: "#2C3A59",
    tabActivePill: "#E5694A",
    shadow: "#000000",
    bronzeBg: "#3A2530",
    gradientStart: "#F58A66",
    gradientEnd: "#E05A3D",
  },
  plum: {
    primary: "#E2705B",
    primaryLight: "#2E1D2C",
    primaryDark: "#C4573F",
    accent: "#F7C873",
    background: "#130D1B",
    card: "#1C1427",
    cardElevated: "#291D38",
    text: "#F6F1FA",
    textSecondary: "#BBAECB",
    textMuted: "#86769D",
    border: "#3A2A4F",
    borderLight: "#261B34",
    success: "#4ADE9A",
    successLight: "#10281F",
    warning: "#F7C873",
    warningLight: "#2C2310",
    danger: "#FF7B8A",
    dangerLight: "#32161E",
    inputBg: "#171021",
    tabBarBg: "#211830",
    tabBarBorder: "#41305A",
    tabActivePill: "#E2705B",
    shadow: "#000000",
    bronzeBg: "#40253A",
    gradientStart: "#EE8268",
    gradientEnd: "#D95E48",
  },
};

export const Colors: { light: ThemeColors; dark: ThemeColors } = {
  dark: DARK_PRESETS[ACTIVE_DARK_PRESET],
  light: {
    primary: "#C86A4B",
    primaryLight: "#FDF2ED",
    primaryDark: "#9E4E33",
    accent: "#D97706",
    background: "#FAF7F5", // Soft warm porcelain
    card: "#FFFFFF",
    cardElevated: "#F5EFEB",
    text: "#1C1917",
    textSecondary: "#6B6560",
    textMuted: "#A8A29E",
    border: "#E8E2DD",
    borderLight: "#F3EFEA",
    success: "#059669",
    successLight: "#ECFDF5",
    warning: "#D97706",
    warningLight: "#FFFBEB",
    danger: "#DC2626",
    dangerLight: "#FEF2F2",
    inputBg: "#FFFFFF",
    tabBarBg: "#FFFFFF",
    tabBarBorder: "#E8E2DD",
    tabActivePill: "#C86A4B",
    shadow: "#1C1917",
    bronzeBg: "#F0D4CB",
    gradientStart: "#D9805F",
    gradientEnd: "#BD5A3C",
  },
};

export const Typography = {
  xs: 12,
  sm: 13,
  base: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 28,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const TouchTarget = {
  minSize: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 26,
  full: 9999,
};

export function formatRupiah(amount: number): string {
  if (isNaN(amount)) return "Rp 0";
  return "Rp " + amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
}

export function formatTime(dateString: string): string {
  try {
    const d = new Date(dateString);
    return d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}
