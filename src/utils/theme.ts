// src/utils/theme.ts - Blinkit-inspired design tokens

export const COLORS = {
  primary: '#0C831F',
  primaryLight: '#318616',
  primaryDark: '#064E12',
  accent: '#F8CB46',
  accentLight: '#FFDC73',
  secondary: '#0C831F',
  background: '#F7F7F7',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  border: '#E8E8E8',
  divider: '#F0F0F0',
  header: '#F8CB46',
  headerText: '#1F1F1F',
  text: {
    primary: '#1F1F1F',
    secondary: '#666666',
    muted: '#999999',
    white: '#FFFFFF',
    accent: '#0C831F',
  },
  status: {
    success: '#0C831F',
    warning: '#F57C00',
    error: '#D32F2F',
    info: '#1565C0',
  },
  gradient: {
    primary: ['#0C831F', '#318616'] as const,
    accent: ['#F8CB46', '#FFDC73'] as const,
    header: ['#F8CB46', '#F5C03C'] as const,
    card: ['#F7F7F7', '#F0F0F0'] as const,
  },
};

export const FONTS = {
  bold: { fontWeight: '700' as const },
  semiBold: { fontWeight: '600' as const },
  medium: { fontWeight: '500' as const },
  regular: { fontWeight: '400' as const },
  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    base: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 30,
    display: 38,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const RADIUS = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 999,
};

export const SHADOW = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
};
