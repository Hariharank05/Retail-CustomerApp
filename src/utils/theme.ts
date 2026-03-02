// src/utils/theme.ts

export const COLORS = {
  primary: '#1B5E20',
  primaryLight: '#2E7D32',
  primaryDark: '#0A3D1F',
  accent: '#FF6F00',
  accentLight: '#FFB300',
  secondary: '#00796B',
  background: '#F9FAF7',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  border: '#E8EDE6',
  divider: '#F0F4EE',
  text: {
    primary: '#1A2315',
    secondary: '#4A5C42',
    muted: '#8A9E84',
    white: '#FFFFFF',
    accent: '#FF6F00',
  },
  status: {
    success: '#388E3C',
    warning: '#F57C00',
    error: '#D32F2F',
    info: '#1565C0',
  },
  gradient: {
    primary: ['#1B5E20', '#2E7D32'] as const,
    accent: ['#FF6F00', '#FFB300'] as const,
    card: ['#F9FAF7', '#F0F4EE'] as const,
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
    shadowColor: '#1B5E20',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#1B5E20',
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
