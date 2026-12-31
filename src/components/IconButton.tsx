import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme';
import { PressableScale } from './PressableScale';

type Props = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  onPress?: () => void;
  color?: string;
  size?: number;
  label: string;
  style?: StyleProp<ViewStyle>;
  active?: boolean;
};

export function IconButton({ icon, onPress, color = colors.text, size = 42, label, style, active }: Props) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={[
        styles.base,
        { width: size, height: size, borderRadius: size / 2 },
        active ? { backgroundColor: 'rgba(139,108,255,0.18)', borderColor: 'rgba(139,108,255,0.5)' } : null,
        style,
      ]}
    >
      <Ionicons name={icon} size={size * 0.46} color={active ? colors.violet : color} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassHi,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
