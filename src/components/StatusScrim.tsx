import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Fades scrolled content out under the transparent status bar. */
export function StatusScrim() {
  const insets = useSafeAreaInsets();
  if (!insets.top) return null;
  return (
    <LinearGradient
      colors={['rgba(7,10,20,0.96)', 'rgba(7,10,20,0.7)', 'rgba(7,10,20,0)']}
      locations={[0, 0.55, 1]}
      style={[styles.scrim, { height: insets.top + 14 }]}
    />
  );
}

const styles = StyleSheet.create({
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none' },
});
