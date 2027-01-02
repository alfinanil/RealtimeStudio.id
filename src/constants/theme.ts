export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  accent: string;
  accentLight: string;
  background: string;
  card: string;
  cardElevated: string;
  surfaceMuted: string;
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
  gradientStart: string; // ujung terang gradien utama (tombol, banner, tab aktif)
  gradientEnd: string; // ujung gelap gradien utama
  aiCardStart: string; // gradien pastel kartu Asisten AI
  aiCardMid: string;
  aiCardEnd: string;
  glassBg: string; // latar tombol melayang / kaca
  overlay: string; // backdrop modal
  star: string; // warna bintang rating
}

/**
 * Pilihan tema dark. Preset default ('navy') dirancang ulang agar selaras
 * dengan palet utama Royal Blue (#246BFD) + Warm Coral (#FF705E) tanpa
 * nuansa ungu kusam.
 */
export type DarkPresetName = "navy" | "ember" | "midnight" | "plum";
export const ACTIVE_DARK_PRESET: DarkPresetName = "navy";

const DARK_PRESETS: Record<DarkPresetName, ThemeColors> = {
  navy: {
    primary: "#4C8EFF",
    primaryLight: "#162B54",
    primaryDark: "#246BFD",
    accent: "#FF7E6B",
    accentLight: "#361E22",
    background: "#0B1120",
    card: "#131C30",
    cardElevated: "#1C2944",
    surfaceMuted: "#172238",
    text: "#F3F6FC",
    textSecondary: "#A2B2CC",
    textMuted: "#6F81A0",
    border: "#23324F",
    borderLight: "#1A263D",
    success: "#34D399",
    successLight: "#0E2E26",
    warning: "#FBBF24",
    warningLight: "#332610",
    danger: "#FB7185",
    dangerLight: "#381822",
    inputBg: "#172238",
    tabBarBg: "#111A2E",
    tabBarBorder: "#243554",
    tabActivePill: "#3B82FF",
    shadow: "#020611",
    bronzeBg: "#361E22",
    gradientStart: "#4C8EFF",
    gradientEnd: "#246BFD",
    aiCardStart: "#152B56",
    aiCardMid: "#1B2648",
    aiCardEnd: "#3B2229",
    glassBg: "#131C30E6",
    overlay: "#050914B3",
    star: "#FFC940",
  },
  ember: {
    primary: "#FF7A59",
    primaryLight: "#361F19",
    primaryDark: "#E05A3D",
    accent: "#F7BE55",
    accentLight: "#332812",
    background: "#120F0E",
    card: "#1C1615",
    cardElevated: "#281F1D",
    surfaceMuted: "#211A18",
    text: "#FAF4F1",
    textSecondary: "#C2B1AA",
    textMuted: "#8C7A72",
    border: "#362824",
    borderLight: "#261C1A",
    success: "#34D399",
    successLight: "#0E2E26",
    warning: "#FBBF24",
    warningLight: "#332610",
    danger: "#FB7185",
    dangerLight: "#381822",
    inputBg: "#211A18",
    tabBarBg: "#1A1413",
    tabBarBorder: "#3A2B27",
    tabActivePill: "#FF7A59",
    shadow: "#000000",
    bronzeBg: "#3A241E",
    gradientStart: "#FF9273",
    gradientEnd: "#E05A3D",
    aiCardStart: "#2D1F21",
    aiCardMid: "#36211B",
    aiCardEnd: "#3B2814",
    glassBg: "#1C1615E6",
    overlay: "#090605B3",
    star: "#FFC940",
  },
  midnight: {
    primary: "#5B9BFF",
    primaryLight: "#16294A",
    primaryDark: "#246BFD",
    accent: "#FF846E",
    accentLight: "#332022",
    background: "#090E1A",
    card: "#10192B",
    cardElevated: "#18243D",
    surfaceMuted: "#141F35",
    text: "#F1F5FC",
    textSecondary: "#9FB0CA",
    textMuted: "#6B7E9E",
    border: "#20304C",
    borderLight: "#172338",
    success: "#34D399",
    successLight: "#0E2E26",
    warning: "#FBBF24",
    warningLight: "#332610",
    danger: "#FB7185",
    dangerLight: "#381822",
    inputBg: "#141F35",
    tabBarBg: "#0E1626",
    tabBarBorder: "#20304C",
    tabActivePill: "#3B82FF",
    shadow: "#000000",
    bronzeBg: "#332022",
    gradientStart: "#5B9BFF",
    gradientEnd: "#246BFD",
    aiCardStart: "#132950",
    aiCardMid: "#192445",
    aiCardEnd: "#362028",
    glassBg: "#10192BE6",
    overlay: "#04070FB3",
    star: "#FFC940",
  },
  plum: {
    primary: "#E57A63",
    primaryLight: "#2E1D2C",
    primaryDark: "#C95E47",
    accent: "#F7C873",
    accentLight: "#332813",
    background: "#110D18",
    card: "#1A1424",
    cardElevated: "#261D34",
    surfaceMuted: "#20182C",
    text: "#F6F1FA",
    textSecondary: "#B9ACC9",
    textMuted: "#84759A",
    border: "#342748",
    borderLight: "#241B32",
    success: "#34D399",
    successLight: "#0E2E26",
    warning: "#FBBF24",
    warningLight: "#332610",
    danger: "#FB7185",
    dangerLight: "#381822",
    inputBg: "#20182C",
    tabBarBg: "#181222",
    tabBarBorder: "#3A2C50",
    tabActivePill: "#E57A63",
    shadow: "#000000",
    bronzeBg: "#3A2232",
    gradientStart: "#F08C74",
    gradientEnd: "#D45E48",
    aiCardStart: "#241B3B",
    aiCardMid: "#301E36",
    aiCardEnd: "#3A2424",
    glassBg: "#1A1424E6",
    overlay: "#08060CB3",
    star: "#FFC940",
  },
};

export const Colors: { light: ThemeColors; dark: ThemeColors } = {
  dark: DARK_PRESETS[ACTIVE_DARK_PRESET],
  light: {
    primary: "#246BFD",
    primaryLight: "#E6F0FF",
    primaryDark: "#1A56D6",
    accent: "#FF705E",
    accentLight: "#FFF0EC",
    background: "#F8F8F4", // Cream
    card: "#FFFFFF",
    cardElevated: "#F0F5FF",
    surfaceMuted: "#F1F5FB",
    text: "#172B4D",
    textSecondary: "#52607A",
    textMuted: "#8492A6",
    border: "#E3EAF5",
    borderLight: "#EEF2F9",
    success: "#059669",
    successLight: "#E9FAF3",
    warning: "#D97706",
    warningLight: "#FFF6E6",
    danger: "#E11D48",
    dangerLight: "#FFF0F3",
    inputBg: "#F1F5FB",
    tabBarBg: "#FFFFFF",
    tabBarBorder: "#E5ECF7",
    tabActivePill: "#246BFD",
    shadow: "#172B4D",
    bronzeBg: "#FFE6E0",
    gradientStart: "#4285FF",
    gradientEnd: "#1E5BF2",
    aiCardStart: "#DCEAFF",
    aiCardMid: "#ECE6FF",
    aiCardEnd: "#FFE4DE",
    glassBg: "#FFFFFFEB",
    overlay: "#0E1A3080",
    star: "#FFB800",
  },
};

/** Pasangan warna lembut (bg + ikon) untuk tile kategori di mode terang & gelap */
export function getCategoryPalette(isDark: boolean): Array<{ bg: string; fg: string }> {
  if (isDark) {
    return [
      { bg: "#162B54", fg: "#6EA6FF" }, // Royal Blue
      { bg: "#381F23", fg: "#FF8978" }, // Coral
      { bg: "#291E45", fg: "#B197FC" }, // Soft Violet
      { bg: "#102E28", fg: "#4ADE9A" }, // Mint
      { bg: "#362712", fg: "#FBBF24" }, // Amber
      { bg: "#381D30", fg: "#F472B6" }, // Rose
    ];
  }
  return [
    { bg: "#E6F0FF", fg: "#246BFD" }, // Soft Blue
    { bg: "#FFEFE9", fg: "#FF705E" }, // Soft Coral
    { bg: "#F2EDFF", fg: "#7C4DFF" }, // Soft Lavender
    { bg: "#E7F8F1", fg: "#0F9D75" }, // Soft Mint
    { bg: "#FFF5E2", fg: "#E58A00" }, // Soft Amber
    { bg: "#FDECF4", fg: "#DF4E92" }, // Soft Rose
  ];
}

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
