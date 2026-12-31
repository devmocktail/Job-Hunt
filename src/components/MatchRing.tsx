import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors, fonts, matchTone } from '@/theme';
import { Txt } from './Txt';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = { score: number; size?: number; stroke?: number; delay?: number };

/** Circular match score that fills in on mount. */
export function MatchRing({ score, size = 52, stroke = 5, delay = 0 }: Props) {
  const tone = matchTone(score);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const progress = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(progress, {
      toValue: score,
      duration: 900,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [score, delay, progress]);

  const offset = progress.interpolate({ inputRange: [0, 1], outputRange: [c, 0] });
  const label = Math.round(score * 100);
  const ring = {
    cx: size / 2,
    cy: size / 2,
    r,
    stroke: tone.color,
    strokeWidth: stroke,
    fill: 'none',
    strokeDasharray: `${c} ${c}`,
    strokeLinecap: 'round' as const,
    transform: `rotate(-90 ${size / 2} ${size / 2})`,
  };

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={`${label}% match`}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none" />
        {Platform.OS === 'web' ? (
          // react-native-svg on web passes Animated's props through to the DOM, so the web build draws the ring without the fill-in.
          <Circle {...ring} strokeDashoffset={c * (1 - score)} />
        ) : (
          <AnimatedCircle {...ring} strokeDashoffset={offset} />
        )}
      </Svg>
      <View style={styles.labelRow}>
        <Txt style={{ fontFamily: fonts.extrabold, fontSize: size * 0.3, lineHeight: size * 0.36, color: colors.text }}>{label}</Txt>
        <Txt style={{ fontFamily: fonts.bold, fontSize: Math.max(8, size * 0.15), lineHeight: size * 0.22, color: colors.textDim }}>%</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labelRow: { flexDirection: 'row', alignItems: 'flex-start' },
});
