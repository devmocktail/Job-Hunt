import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

/** Soft aurora glow at the top of a screen. */
export function Backdrop({ tint = 'violet' }: { tint?: 'violet' | 'mint' }) {
  const top = tint === 'mint' ? 'rgba(47,227,165,0.16)' : 'rgba(139,108,255,0.24)';
  const mid = tint === 'mint' ? 'rgba(61,139,255,0.06)' : 'rgba(61,139,255,0.07)';
  return (
    <View style={[StyleSheet.absoluteFill, styles.root]}>
      <LinearGradient colors={[top, mid, 'rgba(7,10,20,0)']} locations={[0, 0.45, 1]} start={{ x: 0.1, y: 0 }} end={{ x: 0.7, y: 1 }} style={styles.glow} />
      {/* On a wide screen the diagonal glow is still bright at its bottom edge: fade it out so no line shows. */}
      <LinearGradient colors={['rgba(7,10,20,0)', colors.bg]} locations={[0.35, 1]} style={styles.glow} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: colors.bg, pointerEvents: 'none' },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: 460 },
});
