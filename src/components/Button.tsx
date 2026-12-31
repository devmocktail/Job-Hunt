import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, glow, gradients, radius } from '@/theme';
import { PressableScale } from './PressableScale';
import { Txt } from './Txt';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  title: string;
  onPress?: () => void;
  icon?: IconName;
  iconRight?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost' | 'success';
  size?: 'lg' | 'md' | 'sm';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const HEIGHT = { lg: 56, md: 46, sm: 36 } as const;
const FONT = { lg: 16, md: 15, sm: 13 } as const;

export function Button({ title, onPress, icon, iconRight, variant = 'primary', size = 'lg', disabled, loading, style }: Props) {
  const fg = variant === 'success' ? colors.ink : colors.text;
  const content = (
    <View style={[styles.row, { height: HEIGHT[size], paddingHorizontal: size === 'lg' ? 20 : 12 }]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={FONT[size] + 3} color={fg} /> : null}
          <Txt numberOfLines={1} style={{ fontFamily: fonts.bold, fontSize: FONT[size], color: fg, flexShrink: 1 }}>
            {title}
          </Txt>
          {iconRight ? <Ionicons name={iconRight} size={FONT[size] + 2} color={fg} /> : null}
        </>
      )}
    </View>
  );

  const gradient = variant === 'primary' ? gradients.brand : variant === 'success' ? gradients.mint : null;

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      haptic={variant === 'primary' || variant === 'success' ? 'medium' : 'light'}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={[
        styles.base,
        variant === 'secondary' && styles.secondary,
        gradient ? glow(variant === 'success' ? 'rgba(47,227,165,0.35)' : 'rgba(124,92,255,0.45)') : null,
        style,
      ]}
    >
      {gradient ? (
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.lg, overflow: 'hidden' },
  secondary: { backgroundColor: colors.glassHi, borderWidth: 1, borderColor: colors.borderHi },
  fill: { borderRadius: radius.lg },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});
