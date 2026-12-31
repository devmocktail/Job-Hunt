import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { AppStatus } from '@/lib/types';
import { colors, radius } from '@/theme';
import { PressableScale } from './PressableScale';
import { STATUS_META, STATUS_ORDER } from './StatusPill';
import { Txt } from './Txt';

/** Bottom sheet to move an application between stages. */
export function StatusSheet({
  visible,
  title,
  current,
  onPick,
  onRemove,
  onClose,
}: {
  visible: boolean;
  title: string;
  current?: AppStatus;
  onPick: (s: AppStatus) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 18 }]}>
        <View style={styles.handle} />
        <Txt variant="overline">Move to</Txt>
        <Txt variant="h3" numberOfLines={1} style={{ marginBottom: 6 }}>
          {title}
        </Txt>
        {STATUS_ORDER.map((s) => {
          const m = STATUS_META[s];
          const active = s === current;
          return (
            <PressableScale key={s} haptic="select" onPress={() => onPick(s)} style={[styles.row, active && { borderColor: m.color + '88', backgroundColor: m.color + '14' }]}>
              <View style={[styles.icon, { backgroundColor: m.color + '22' }]}>
                <Ionicons name={m.icon} size={16} color={m.color} />
              </View>
              <Txt variant="bodyStrong" style={{ flex: 1 }}>
                {m.label}
              </Txt>
              {active ? <Ionicons name="checkmark-circle" size={20} color={m.color} /> : null}
            </PressableScale>
          );
        })}
        <PressableScale haptic="medium" onPress={onRemove} style={[styles.row, { borderColor: 'transparent' }]}>
          <View style={[styles.icon, { backgroundColor: 'rgba(255,107,129,0.15)' }]}>
            <Ionicons name="trash-outline" size={16} color={colors.coral} />
          </View>
          <Txt variant="bodyStrong" style={{ color: colors.coral }}>
            Remove from Applications
          </Txt>
        </PressableScale>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(3,5,12,0.6)' },
  sheet: {
    backgroundColor: '#0F1530',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: colors.borderHi,
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 8,
  },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: colors.borderHi, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  icon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
