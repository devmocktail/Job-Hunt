import { useState, type ReactNode } from 'react';
import { Animated, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { tap, type HapticKind } from '@/lib/haptics';
import { USE_NATIVE_DRIVER } from '@/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  haptic?: HapticKind;
  scaleTo?: number;
};

/** A Pressable that springs down slightly and gives a haptic tick on press. */
export function PressableScale({ children, style, haptic = 'light', scaleTo = 0.97, onPress, disabled, ...rest }: Props) {
  const scale = useState(() => new Animated.Value(1))[0];
  const spring = (toValue: number) =>
    Animated.spring(scale, { toValue, useNativeDriver: USE_NATIVE_DRIVER, speed: 40, bounciness: 5 }).start();

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={() => spring(scaleTo)}
      onPressOut={() => spring(1)}
      onPress={(e) => {
        tap(haptic);
        onPress?.(e);
      }}
      style={[style, { transform: [{ scale }] }, disabled ? { opacity: 0.45 } : null]}
    >
      {children}
    </AnimatedPressable>
  );
}
