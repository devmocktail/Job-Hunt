import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { colors, radius, USE_NATIVE_DRIVER } from '@/theme';

/** Pulsing placeholder cards while jobs load. */
export function JobSkeleton({ count = 3 }: { count?: number }) {
  const v = useState(() => new Animated.Value(0.4))[0];
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(v, { toValue: 0.4, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: USE_NATIVE_DRIVER }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);

  return (
    <View style={{ gap: 12 }}>
      {Array.from({ length: count }, (_, i) => (
        <Animated.View key={i} style={[styles.card, { opacity: v }]}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <View style={[styles.block, { width: 46, height: 46, borderRadius: 14 }]} />
            <View style={{ flex: 1, gap: 8 }}>
              <View style={[styles.block, { width: '75%', height: 14 }]} />
              <View style={[styles.block, { width: '40%', height: 11 }]} />
            </View>
            <View style={[styles.block, { width: 50, height: 50, borderRadius: 25 }]} />
          </View>
          <View style={[styles.block, { width: '60%', height: 11 }]} />
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {[60, 80, 54].map((w) => (
              <View key={w} style={[styles.block, { width: w, height: 22, borderRadius: 11 }]} />
            ))}
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 14 },
  block: { backgroundColor: colors.glassHi, borderRadius: 6 },
});
