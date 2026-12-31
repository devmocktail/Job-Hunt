import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import { colors, USE_NATIVE_DRIVER } from '@/theme';

type Blip = { angle: number; r: number; color?: string };

const DEFAULT_BLIPS: Blip[] = [
  { angle: -30, r: 0.62, color: colors.mint },
  { angle: 40, r: 0.38 },
  { angle: 130, r: 0.78, color: colors.sky },
  { angle: 205, r: 0.5 },
  { angle: 285, r: 0.84, color: colors.mint },
];

/** Concentric rings with a rotating sweep — the Orbit "radar". */
export function RadarGraphic({ size = 140, blips = DEFAULT_BLIPS, speed = 4200 }: { size?: number; blips?: Blip[]; speed?: number }) {
  const spin = useState(() => new Animated.Value(0))[0];
  const pulse = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: speed, easing: Easing.linear, useNativeDriver: USE_NATIVE_DRIVER }));
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(pulse, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: USE_NATIVE_DRIVER }),
      ]),
    );
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [spin, pulse, speed]);

  const c = size / 2;
  const R = c - 2;
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const pt = (deg: number, r: number) => [c + r * Math.cos(rad(deg)), c + r * Math.sin(rad(deg))] as const;
  const [ax, ay] = pt(-55, R);
  const [gx1, gy1] = pt(-55, R * 0.6);
  const [gx2, gy2] = pt(0, R * 0.6);
  const wedge = `M ${c} ${c} L ${ax} ${ay} A ${R} ${R} 0 0 1 ${c + R} ${c} Z`;
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const blipOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        {[1, 0.7, 0.42].map((f) => (
          <Circle key={f} cx={c} cy={c} r={R * f} stroke="rgba(160,170,255,0.16)" strokeWidth={1} fill="none" />
        ))}
        <Circle cx={c} cy={c} r={R} fill="rgba(139,108,255,0.05)" />
        <Line x1={c - R} y1={c} x2={c + R} y2={c} stroke="rgba(160,170,255,0.09)" strokeWidth={1} />
        <Line x1={c} y1={c - R} x2={c} y2={c + R} stroke="rgba(160,170,255,0.09)" strokeWidth={1} />
      </Svg>

      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]}>
        <Svg width={size} height={size}>
          <Defs>
            <LinearGradient id="sweep" x1={gx1} y1={gy1} x2={gx2} y2={gy2} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={colors.violet} stopOpacity="0" />
              <Stop offset="1" stopColor={colors.sky} stopOpacity="0.45" />
            </LinearGradient>
          </Defs>
          <Path d={wedge} fill="url(#sweep)" />
          <Line x1={c} y1={c} x2={c + R} y2={c} stroke={colors.sky} strokeOpacity={0.9} strokeWidth={1.5} />
        </Svg>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, { opacity: blipOpacity }]}>
        <Svg width={size} height={size}>
          {blips.map((b, i) => {
            const [x, y] = pt(b.angle, R * b.r);
            const col = b.color ?? colors.violet;
            const s = Math.max(2.5, size / 48);
            return [
              <Circle key={`g${i}`} cx={x} cy={y} r={s * 2.6} fill={col} fillOpacity={0.18} />,
              <Circle key={`d${i}`} cx={x} cy={y} r={s} fill={col} />,
            ];
          })}
          <Circle cx={c} cy={c} r={Math.max(3, size / 40)} fill={colors.text} />
        </Svg>
      </Animated.View>
    </View>
  );
}
