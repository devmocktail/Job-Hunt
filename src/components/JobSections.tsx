import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { Linking, StyleSheet, View } from 'react-native';

import { BREAKDOWN_LABELS, WEIGHTS } from '@/lib/jobs';
import type { Breakdown, Contact, ResumeChange } from '@/lib/types';
import { colors, fonts, gradients, radius } from '@/theme';
import { Button } from './Button';
import { Tag } from './Chip';
import { CompanyAvatar } from './CompanyAvatar';
import { PressableScale } from './PressableScale';
import { useToast } from './Toast';
import { Txt } from './Txt';

export function BreakdownBars({ breakdown }: { breakdown: Breakdown }) {
  return (
    <View style={{ gap: 12 }}>
      {(Object.keys(WEIGHTS) as (keyof Breakdown)[]).map((k) => (
        <View key={k} style={{ gap: 6 }}>
          <View style={styles.barHead}>
            <Txt variant="small" style={{ color: colors.text }}>
              {BREAKDOWN_LABELS[k]}
            </Txt>
            <Txt variant="caption">
              {Math.round(breakdown[k] * 100)}% · weight {Math.round(WEIGHTS[k] * 100)}%
            </Txt>
          </View>
          <View style={styles.barTrack}>
            <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.barFill, { width: `${Math.round(breakdown[k] * 100)}%` }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function BulletList({ items, icon, color }: { items: string[]; icon: React.ComponentProps<typeof Ionicons>['name']; color: string }) {
  return (
    <View style={{ gap: 10 }}>
      {items.map((t) => (
        <View key={t} style={styles.bullet}>
          <Ionicons name={icon} size={17} color={color} style={{ marginTop: 2 }} />
          <Txt variant="body" style={{ flex: 1, color: colors.text }}>
            {t}
          </Txt>
        </View>
      ))}
    </View>
  );
}

const KIND_TONE = { KEYWORD: 'violet', REWRITE: 'mint', STRUCTURE: 'neutral' } as const;
const KIND_LABEL = { KEYWORD: 'Keyword', REWRITE: 'Rewrite', STRUCTURE: 'Reorder' } as const;

export function ChangeItem({ change, done, onToggle }: { change: ResumeChange; done: boolean; onToggle: () => void }) {
  const toast = useToast();
  return (
    <View style={[styles.change, done && styles.changeDone]}>
      <View style={styles.changeHead}>
        <Tag label={KIND_LABEL[change.kind]} tone={KIND_TONE[change.kind]} />
        <View style={{ flex: 1 }} />
        <PressableScale onPress={onToggle} haptic="select" accessibilityRole="checkbox" accessibilityState={{ checked: done }} style={styles.check}>
          <Ionicons name={done ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={done ? colors.mint : colors.textMute} />
          <Txt variant="caption" style={{ color: done ? colors.mint : colors.textDim }}>
            {done ? 'Done' : 'Mark done'}
          </Txt>
        </PressableScale>
      </View>
      <Txt variant="body" style={{ color: colors.text }}>
        {change.text}
      </Txt>
      {change.before && change.after ? (
        <View style={{ gap: 8 }}>
          <View style={styles.before}>
            <Txt variant="overline" style={{ marginBottom: 4 }}>
              Now
            </Txt>
            <Txt variant="small" style={{ color: colors.textMute }}>
              {change.before}
            </Txt>
          </View>
          <View style={styles.after}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Txt variant="overline" style={{ color: colors.mint, flex: 1 }}>
                Change to
              </Txt>
              <PressableScale
                onPress={async () => {
                  await Clipboard.setStringAsync(change.after ?? '');
                  toast('Bullet copied');
                }}
                accessibilityRole="button"
                accessibilityLabel="Copy new bullet"
                style={styles.copy}
              >
                <Ionicons name="copy-outline" size={13} color={colors.mint} />
                <Txt style={styles.copyText}>Copy</Txt>
              </PressableScale>
            </View>
            <Txt variant="small" style={{ color: colors.text }}>
              {change.after}
            </Txt>
          </View>
        </View>
      ) : null}
    </View>
  );
}

export function ContactCard({ contact, backup, onSent, sent }: { contact: Contact; backup?: string; onSent?: () => void; sent?: boolean }) {
  const toast = useToast();
  const n = contact.note.length;
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <CompanyAvatar name={contact.name} size={46} round />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="bodyStrong">{contact.name}</Txt>
          <Txt variant="caption" numberOfLines={2} style={{ color: colors.textDim }}>
            {contact.title}
          </Txt>
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <Tag label={contact.relation} tone="violet" />
        <Tag label={`Hook: ${contact.hook}`} />
      </View>
      <View style={styles.note}>
        <Ionicons name="chatbubble-ellipses" size={16} color={colors.sky} />
        <Txt variant="body" style={{ flex: 1, color: colors.text }}>
          {contact.note}
        </Txt>
      </View>
      <View style={styles.noteFoot}>
        <View style={[styles.count, { borderColor: n <= 200 ? 'rgba(47,227,165,0.35)' : colors.coral }]}>
          <Txt style={[styles.countText, { color: n <= 200 ? colors.mint : colors.coral }]}>{n} / 200</Txt>
        </View>
        <Txt variant="caption" style={{ flex: 1 }}>
          Fits a LinkedIn connection note
        </Txt>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button
          title="Copy note"
          icon="copy-outline"
          variant="secondary"
          size="md"
          style={{ flex: 1 }}
          onPress={async () => {
            await Clipboard.setStringAsync(contact.note);
            toast('Note copied — paste it in LinkedIn');
          }}
        />
        <Button title="Open profile" icon="logo-linkedin" variant="secondary" size="md" style={{ flex: 1 }} onPress={() => Linking.openURL(contact.linkedin)} />
      </View>
      {onSent ? (
        <Button title={sent ? 'Note sent' : 'I sent the note'} icon={sent ? 'checkmark-circle' : 'paper-plane-outline'} variant={sent ? 'success' : 'ghost'} size="md" onPress={onSent} />
      ) : null}
      {backup ? (
        <View style={styles.backup}>
          <Ionicons name="people-outline" size={14} color={colors.textMute} />
          <Txt variant="caption" style={{ flex: 1 }}>
            Backup: {backup}
          </Txt>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  barHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  barTrack: { height: 7, borderRadius: 4, backgroundColor: colors.glassHi, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  bullet: { flexDirection: 'row', gap: 10 },
  change: { gap: 10, padding: 14, borderRadius: radius.lg, backgroundColor: colors.bgSoft, borderWidth: 1, borderColor: colors.border },
  changeDone: { borderColor: 'rgba(47,227,165,0.35)' },
  changeHead: { flexDirection: 'row', alignItems: 'center' },
  check: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  before: { padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed' },
  after: { padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(47,227,165,0.07)', borderWidth: 1, borderColor: 'rgba(47,227,165,0.3)' },
  copy: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: 'rgba(47,227,165,0.12)' },
  copyText: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.mint },
  note: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: radius.lg, backgroundColor: 'rgba(92,200,255,0.07)', borderWidth: 1, borderColor: 'rgba(92,200,255,0.25)' },
  noteFoot: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  count: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, borderWidth: 1 },
  countText: { fontFamily: fonts.bold, fontSize: 11 },
  backup: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
});
