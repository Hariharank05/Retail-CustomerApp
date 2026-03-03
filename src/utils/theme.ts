// src/utils/theme.ts - Blinkit-inspired design tokens

export const COLORS = {
  primary: '#0C831F',
  primaryLight: '#318616',
  primaryDark: '#064E12',
  accent: '#F8CB46',
  accentLight: '#FFDC73',
  secondary: '#0C831F',
  background: '#F4F6F3',
  backgroundSoft: '#EEF3E8',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  border: '#E8EDE3',
  divider: '#EBF0E4',
  header: '#F8CB46',
  headerTeal: '#C5E1D4',
  headerText: '#1F1F1F',
  blinkitGreen: '#1C8C10',
  lightGrayBg: '#F5F7F9',
  pastel: {
    green: '#E8F5E9',
    orange: '#FFF3E0',
    blue: '#E3F2FD',
    yellow: '#FFF8E1',
    pink: '#FCE4EC',
    purple: '#F3E5F5',
    red: '#FFEBEE',
    teal: '#E0F2F1',
    brown: '#EFEBE9',
  },
  text: {
    primary: '#1A1A1A',
    secondary: '#555555',
    muted: '#8E8E8E',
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
    primary: ['#0C831F', '#30A245'] as const,
    accent: ['#F8CB46', '#FFE28A'] as const,
    header: ['#F8CB46', '#FFD963'] as const,
    headerTeal: ['#B8E0CF', '#D6EFE3'] as const,
    card: ['#FFFFFF', '#F5F9EF'] as const,
    screen: ['#F0F5EC', '#E8F0E0'] as const,
    screenTeal: ['#D9EDE3', '#EDF5F0', '#F4F6F3'] as const,
    sectionMint: ['#E8F5EE', '#F0F8F4'] as const,
  },
};

export const FONTS = {
  extraBold: { fontWeight: '800' as const },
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
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09,
    shadowRadius: 10,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  floating: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 10,
  },
};
