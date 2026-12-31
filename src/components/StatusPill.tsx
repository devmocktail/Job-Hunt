import { StyleSheet, View } from 'react-native';

import type { AppStatus } from '@/lib/types';
import { colors, fonts, radius } from '@/theme';
import { Txt } from './Txt';

export const STATUS_META: Record<AppStatus, { label: string; color: string; icon: 'bookmark' | 'paper-plane' | 'chatbubbles' | 'trophy' | 'archive' }> = {
  saved: { label: 'Saved', color: colors.violet, icon: 'bookmark' },
  applied: { label: 'Applied', color: colors.sky, icon: 'paper-plane' },
  interview: { label: 'Interview', color: colors.mint, icon: 'chatbubbles' },
  offer: { label: 'Offer', color: colors.amber, icon: 'trophy' },
  closed: { label: 'Closed', color: colors.textMute, icon: 'archive' },
};

export const STATUS_ORDER: AppStatus[] = ['saved', 'applied', 'interview', 'offer', 'closed'];

export function StatusPill({ status }: { status: AppStatus }) {
  const m = STATUS_META[status];
  return (
    <View style={[styles.pill, { borderColor: m.color + '55', backgroundColor: m.color + '1A' }]}>
      <View style={[styles.dot, { backgroundColor: m.color }]} />
      <Txt style={[styles.text, { color: m.color }]}>{m.label}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, borderWidth: 1 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontFamily: fonts.bold, fontSize: 11.5 },
});
