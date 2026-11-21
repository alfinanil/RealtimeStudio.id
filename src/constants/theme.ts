import { Platform } from 'react-native';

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
}

export const Colors: { light: ThemeColors; dark: ThemeColors } = {
  dark: {
    primary: '#D97757', // Warm Terracotta / Peach Salmon (from Prototype buttons & active pills)
    primaryLight: '#2C1E1A', // Deep bronze card highlight
    primaryDark: '#B85E40',
    accent: '#F59E0B', // Star Gold
    background: '#0A0808', // Pitch dark espresso black (exact prototype canvas)
    card: '#1A1615', // Warm deep stone/charcoal card (exact prototype cards)
    cardElevated: '#241F1D',
    text: '#FFFFFF', // High-contrast crisp white text
    textSecondary: '#A8A29E', // Warm muted gray
    textMuted: '#6B6560',
    border: '#2C2725', // Subtle warm border
    borderLight: '#1E1B19',
    success: '#10B981',
    successLight: '#1C2E24',
    warning: '#F59E0B',
    warningLight: '#33240F',
    danger: '#EF4444',
    dangerLight: '#331414',
    inputBg: '#171413',
    tabBarBg: '#181413', // Floating bottom bar container
    tabBarBorder: '#282321',
    tabActivePill: '#E28766', // Active tab pill color in prototype
    shadow: '#000000',
    bronzeBg: '#442821', // Terracotta thumbnail background
  },
  light: {
    primary: '#C86A4B',
    primaryLight: '#FDF2ED',
    primaryDark: '#9E4E33',
    accent: '#D97706',
    background: '#FAF7F5', // Soft warm porcelain
    card: '#FFFFFF',
    cardElevated: '#F5EFEB',
    text: '#1C1917',
    textSecondary: '#6B6560',
    textMuted: '#A8A29E',
    border: '#E8E2DD',
    borderLight: '#F3EFEA',
    success: '#059669',
    successLight: '#ECFDF5',
    warning: '#D97706',
    warningLight: '#FFFBEB',
    danger: '#DC2626',
    dangerLight: '#FEF2F2',
    inputBg: '#FFFFFF',
    tabBarBg: '#FFFFFF',
    tabBarBorder: '#E8E2DD',
    tabActivePill: '#C86A4B',
    shadow: '#1C1917',
    bronzeBg: '#F0D4CB',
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
  if (isNaN(amount)) return 'Rp 0';
  return 'Rp ' + amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatTime(dateString: string): string {
  try {
    const d = new Date(dateString);
    return d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}
