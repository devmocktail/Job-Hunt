import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';

import { hashIndex, initials } from '@/lib/jobs';
import { avatarPalettes, colors, fonts } from '@/theme';
import { Txt } from './Txt';

export function CompanyAvatar({ name, size = 44, round = false }: { name: string; size?: number; round?: boolean }) {
  const palette = avatarPalettes[hashIndex(name, avatarPalettes.length)];
  const text = initials(name);
  return (
    <LinearGradient
      colors={palette}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.box, { width: size, height: size, borderRadius: round ? size / 2 : size * 0.3 }]}
    >
      <Txt style={{ fontFamily: fonts.extrabold, color: colors.text, fontSize: size * (text.length > 2 ? 0.3 : 0.38), letterSpacing: -0.3 }}>{text}</Txt>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
});
