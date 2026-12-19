/**
 * Backup Buddy Light Design Tokens
 * Warm Ivory & Forest Green minimalist palette designed for easy
 * 1:1 recreation in Flutter ThemeData / ColorScheme.
 */

export const BBColors = {
  // Core Canvas & Surfaces
  canvas: '#F7F8F5',
  surface: '#FFFFFF',
  surfaceSage: '#DDEBE3',
  surfaceBeige: '#E8E2D8',
  border: '#E5E9E5',
  borderStrong: '#CFD8D1',

  // Typography
  textPrimary: '#263B32',
  textSecondary: '#56635C',
  textMuted: '#7B827D',

  // Brand Accents
  forestGreen: '#527C68',
  forestGreenDark: '#416554',
  sageGreen: '#DDEBE3',
  softMint: '#B8D8CB',

  // Semantic
  success: '#3D7A5B',
  warning: '#B4792B',
  danger: '#B84A43',
} as const;

export const BBSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const BBRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 9999,
} as const;

export const BBTypography = {
  displayFont: 'Inter',
  bodyFont: 'Inter',
  monoFont: 'Inter',
} as const;
