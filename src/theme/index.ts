import { Platform } from 'react-native';

/** Orbit design tokens: a deep-space dark theme with violet → blue light. */
export const colors = {
  bg: '#070A14',
  bgSoft: '#0B1020',
  surface: '#10172E',
  surfaceHi: '#162042',
  glass: 'rgba(255,255,255,0.045)',
  glassHi: 'rgba(255,255,255,0.08)',
  border: 'rgba(255,255,255,0.08)',
  borderHi: 'rgba(255,255,255,0.16)',
  text: '#F3F5FF',
  textDim: '#A9B1CF',
  textMute: '#6C7597',
  violet: '#8B6CFF',
  blue: '#3D8BFF',
  mint: '#2FE3A5',
  amber: '#FFB547',
  coral: '#FF6B81',
  sky: '#5CC8FF',
  ink: '#05130E',
} as const;

export const gradients = {
  brand: ['#8B6CFF', '#3D8BFF'] as const,
  aurora: ['#8B6CFF', '#3D8BFF', '#2FE3A5'] as const,
  mint: ['#3BF0B2', '#14B8A6'] as const,
  hero: ['#1D1F52', '#0F1736', '#0A1128'] as const,
  card: ['rgba(139,108,255,0.55)', 'rgba(61,139,255,0.15)', 'rgba(255,255,255,0.06)'] as const,
};

/** Gradient pairs for company avatars, chosen by a hash of the name. */
export const avatarPalettes = [
  ['#8B6CFF', '#5B3DF5'],
  ['#3D8BFF', '#1D5BD8'],
  ['#2FE3A5', '#0E9F7E'],
  ['#FF8A5C', '#F0466E'],
  ['#FFB547', '#F07B1D'],
  ['#5CC8FF', '#2E7BD6'],
  ['#E66CFF', '#8B3DF5'],
  ['#FF6B81', '#C2366B'],
] as const;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const radius = { sm: 10, md: 14, lg: 20, xl: 26, pill: 999 } as const;

export const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/** Space under scroll content so the floating tab bar never covers it. */
export const TAB_BAR_SPACE = 118;

export type Tone = { color: string; soft: string; label: string };

export function matchTone(score: number): Tone {
  if (score >= 0.85) return { color: colors.mint, soft: 'rgba(47,227,165,0.14)', label: 'Strong match' };
  if (score >= 0.75) return { color: colors.sky, soft: 'rgba(92,200,255,0.14)', label: 'Good match' };
  return { color: colors.amber, soft: 'rgba(255,181,71,0.14)', label: 'Stretch' };
}

export const glow = (color = 'rgba(124,92,255,0.45)') =>
  ({ boxShadow: `0px 12px 32px ${color}` }) as const;
