export const Colors = {
  // Brand
  primary: '#FF6B35',      // Vibrant orange (Swiggy-inspired)
  primaryLight: '#FF8C5A',
  primaryDark: '#E85520',
  secondary: '#1A1A2E',    // Deep navy
  accent: '#FFD700',       // Gold for ratings

  // Backgrounds
  background: '#F8F9FA',
  backgroundDark: '#0F0F1A',
  surface: '#FFFFFF',
  surfaceDark: '#1E1E2E',
  card: '#FFFFFF',
  cardDark: '#252535',

  // Text
  text: '#1E293B',
  textDark: '#F1F5F9',
  textSecondary: '#64748B',
  textSecondaryDark: '#94A3B8',
  textMuted: '#94A3B8',
  textMutedDark: '#64748B',

  // Status
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',

  // UI
  border: '#E2E8F0',
  borderDark: '#2D2D3D',
  divider: '#F1F5F9',
  overlay: 'rgba(0,0,0,0.5)',
  skeleton: '#E2E8F0',
  skeletonDark: '#2D2D3D',

  // Tags
  vegGreen: '#16A34A',
  nonVegRed: '#DC2626',
  mustTryOrange: '#FF6B35',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 48,
};

export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  display: 34,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  card: {
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const Animation = {
  fast: 150,
  normal: 250,
  slow: 350,
  spring: { damping: 15, stiffness: 200 },
};
