import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius } from '@/theme';
import { PressableScale } from './PressableScale';
import { Txt } from './Txt';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

/** Selectable filter / preference chip. */
export function Chip({
  label,
  selected,
  onPress,
  icon,
  count,
  style,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  count?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <PressableScale
      onPress={onPress}
      haptic="select"
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={[styles.chip, selected && styles.selected, style]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? colors.text : colors.textDim} /> : null}
      <Txt style={[styles.label, { color: selected ? colors.text : colors.textDim }]}>{label}</Txt>
      {count !== undefined ? (
        <View style={[styles.count, selected && { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Txt style={styles.countText}>{count}</Txt>
        </View>
      ) : null}
    </PressableScale>
  );
}

/** Small read-only tag, e.g. a matched skill. */
export function Tag({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'mint' | 'amber' | 'coral' | 'violet' }) {
  const t = TAG_TONES[tone];
  return (
    <View style={[styles.tag, { backgroundColor: t.bg, borderColor: t.border }]}>
      <Txt style={[styles.tagText, { color: t.fg }]}>{label}</Txt>
    </View>
  );
}

const TAG_TONES = {
  neutral: { bg: colors.glass, border: colors.border, fg: colors.textDim },
  mint: { bg: 'rgba(47,227,165,0.1)', border: 'rgba(47,227,165,0.28)', fg: colors.mint },
  amber: { bg: 'rgba(255,181,71,0.1)', border: 'rgba(255,181,71,0.3)', fg: colors.amber },
  coral: { bg: 'rgba(255,107,129,0.1)', border: 'rgba(255,107,129,0.3)', fg: colors.coral },
  violet: { bg: 'rgba(139,108,255,0.14)', border: 'rgba(139,108,255,0.35)', fg: '#B9A8FF' },
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selected: { backgroundColor: 'rgba(139,108,255,0.22)', borderColor: 'rgba(139,108,255,0.65)' },
  label: { fontFamily: fonts.semibold, fontSize: 13 },
  count: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.glassHi },
  countText: { fontFamily: fonts.bold, fontSize: 11, color: colors.text },
  tag: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill, borderWidth: 1 },
  tagText: { fontFamily: fonts.semibold, fontSize: 11.5 },
});
