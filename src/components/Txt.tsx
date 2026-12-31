import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fonts } from '@/theme';

export type TxtVariant = 'display' | 'title' | 'h3' | 'body' | 'bodyStrong' | 'small' | 'caption' | 'overline';

export function Txt({ variant = 'body', color, style, ...rest }: TextProps & { variant?: TxtVariant; color?: string }) {
  return <Text {...rest} style={[styles.base, styles[variant], color ? { color } : null, style]} />;
}

const styles = StyleSheet.create({
  base: { color: colors.text },
  display: { fontFamily: fonts.extrabold, fontSize: 32, lineHeight: 38, letterSpacing: -0.8 },
  title: { fontFamily: fonts.extrabold, fontSize: 24, lineHeight: 30, letterSpacing: -0.5 },
  h3: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 23, letterSpacing: -0.2 },
  body: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: colors.textDim },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 },
  small: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.textDim },
  caption: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, color: colors.textMute },
  overline: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, letterSpacing: 1.4, color: colors.textMute, textTransform: 'uppercase' },
});
