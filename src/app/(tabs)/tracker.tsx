import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/Backdrop';
import { StatusScrim } from '@/components/StatusScrim';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { CompanyAvatar } from '@/components/CompanyAvatar';
import { FadeIn } from '@/components/FadeIn';
import { IconButton } from '@/components/IconButton';
import { PressableScale } from '@/components/PressableScale';
import { RadarGraphic } from '@/components/RadarGraphic';
import { StatusSheet } from '@/components/StatusSheet';
import { STATUS_META, StatusPill } from '@/components/StatusPill';
import { useToast } from '@/components/Toast';
import { Txt } from '@/components/Txt';
import { ago, FOLLOW_UP_DAYS, followUpDue, shortDate } from '@/lib/jobs';
import { useStore, useTrackedJobs } from '@/lib/store';
import type { AppStatus, Application, Job } from '@/lib/types';
import { colors, fonts, radius, TAB_BAR_SPACE } from '@/theme';

type Filter = 'all' | AppStatus;
const FUNNEL: AppStatus[] = ['saved', 'applied', 'interview', 'offer'];

export default function Tracker() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { dispatch } = useStore();
  const tracked = useTrackedJobs();
  const [filter, setFilter] = useState<Filter>('all');
  const [editing, setEditing] = useState<string | null>(null);

  const rows = useMemo(() => [...tracked].sort((a, b) => b.app.updatedAt.localeCompare(a.app.updatedAt)), [tracked]);
  const count = (s: AppStatus) => rows.filter((r) => r.app.status === s).length;
  const shown = filter === 'all' ? rows : rows.filter((r) => r.app.status === filter);
  const due = rows.filter((r) => followUpDue(r.app)?.overdue);
  const editingRow = rows.find((r) => r.app.jobId === editing);

  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 12, paddingBottom: TAB_BAR_SPACE + insets.bottom }]} showsVerticalScrollIndicator={false}>
        <FadeIn style={{ gap: 2 }}>
          <Txt variant="small">Your pipeline</Txt>
          <Txt variant="title">Applications</Txt>
        </FadeIn>

        {/* Funnel */}
        <FadeIn delay={60} style={styles.funnel}>
          {FUNNEL.map((s, i) => {
            const m = STATUS_META[s];
            const selected = filter === s;
            return (
              <View key={s} style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                <PressableScale
                  haptic="select"
                  onPress={() => setFilter(selected ? 'all' : s)}
                  style={[styles.stage, selected && { backgroundColor: m.color + '1F', borderColor: m.color + '77' }]}
                  accessibilityRole="button"
                  accessibilityLabel={`${m.label}: ${count(s)}`}
                >
                  <Txt style={[styles.stageNum, { color: count(s) ? colors.text : colors.textMute }]}>{count(s)}</Txt>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <View style={[styles.dot, { backgroundColor: m.color }]} />
                    <Txt variant="caption" numberOfLines={1}>
                      {m.label}
                    </Txt>
                  </View>
                </PressableScale>
                {i < FUNNEL.length - 1 ? <Ionicons name="chevron-forward" size={14} color={colors.textMute} style={{ marginHorizontal: 1 }} /> : null}
              </View>
            );
          })}
        </FadeIn>

        {due.length ? (
          <FadeIn delay={100} style={styles.due}>
            <Ionicons name="alarm" size={18} color={colors.amber} />
            <View style={{ flex: 1 }}>
              <Txt variant="bodyStrong">Follow up today</Txt>
              <Txt variant="caption" style={{ color: '#E3C38A' }}>
                {due.map((d) => d.job.company).join(', ')} — no reply for {FOLLOW_UP_DAYS}+ days
              </Txt>
            </View>
          </FadeIn>
        ) : null}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={{ marginHorizontal: -20 }}>
          <Chip label="All" count={rows.length} selected={filter === 'all'} onPress={() => setFilter('all')} />
          {(['saved', 'applied', 'interview', 'offer', 'closed'] as AppStatus[]).map((s) => (
            <Chip key={s} label={STATUS_META[s].label} count={count(s)} selected={filter === s} onPress={() => setFilter(s)} />
          ))}
        </ScrollView>

        {shown.length === 0 ? (
          <View style={styles.empty}>
            <RadarGraphic size={130} blips={[]} />
            <Txt variant="h3">{rows.length ? 'Nothing in this stage' : 'Nothing here yet'}</Txt>
            <Txt variant="small" style={{ textAlign: 'center' }}>
              Save a job from Today or start an application — it shows up here so you can track replies and follow-ups.
            </Txt>
            {!rows.length ? <Button title="Find jobs" icon="planet" size="md" onPress={() => router.navigate('/')} /> : null}
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {shown.map(({ app, job }, i) => {
              const fu = followUpDue(app);
              return (
                <FadeIn key={app.jobId} delay={Math.min(i, 6) * 50}>
                  <PressableScale scaleTo={0.985} onPress={() => router.push({ pathname: '/job/[id]', params: { id: job.id } })} style={styles.card}>
                    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                      <CompanyAvatar name={job.company} size={44} />
                      <View style={{ flex: 1, gap: 2 }}>
                        <Txt variant="bodyStrong" numberOfLines={1}>
                          {job.title}
                        </Txt>
                        <Txt variant="caption" numberOfLines={1}>
                          {job.company} · {job.city}
                        </Txt>
                      </View>
                      <IconButton icon="ellipsis-horizontal" label="Change stage" size={36} onPress={() => setEditing(app.jobId)} />
                    </View>
                    <View style={styles.cardFoot}>
                      <StatusPill status={app.status} />
                      <Txt variant="caption" style={{ flex: 1 }} numberOfLines={1}>
                        {app.appliedAt ? `Applied ${ago(app.appliedAt)}` : `Saved ${ago(app.savedAt)}`}
                        {app.noteSentAt ? ' · note sent' : ''}
                      </Txt>
                    </View>
                    <NextStep app={app} job={job} due={fu} onOpenKit={() => router.push({ pathname: '/apply/[id]', params: { id: job.id } })} />
                  </PressableScale>
                </FadeIn>
              );
            })}
          </View>
        )}
      </ScrollView>

      <StatusSheet
        visible={!!editingRow}
        title={editingRow ? `${editingRow.job.company} · ${editingRow.job.title}` : ''}
        current={editingRow?.app.status}
        onClose={() => setEditing(null)}
        onPick={(s) => {
          if (editing) dispatch({ type: 'status', jobId: editing, status: s });
          setEditing(null);
          toast(`Moved to ${STATUS_META[s].label}`);
        }}
        onRemove={() => {
          if (editing) dispatch({ type: 'remove', jobId: editing });
          setEditing(null);
          toast('Removed', 'trash-outline');
        }}
      />
      <StatusScrim />
    </View>
  );
}

function NextStep({ app, job, due, onOpenKit }: { app: Application; job: Job; due: ReturnType<typeof followUpDue>; onOpenKit: () => void }) {
  let icon: React.ComponentProps<typeof Ionicons>['name'] = 'arrow-forward-circle';
  let text = '';
  let color: string = colors.textDim;
  if (app.status === 'saved') {
    text = `Next: tune ${job.changes.length} resume line${job.changes.length > 1 ? 's' : ''} and apply`;
  } else if (app.status === 'applied') {
    if (job.contact && !app.noteSentAt) text = `Next: send your note to ${job.contact.name.split(' ')[0]}`;
    else if (due) {
      text = due.overdue ? 'Follow up now — no reply yet' : `Follow up on ${shortDate(due.due)} if no reply`;
      icon = 'alarm-outline';
      color = due.overdue ? colors.amber : colors.textDim;
    }
  } else if (app.status === 'interview') {
    text = 'Prep: revise C#, LINQ, EF Core, SQL and your recent projects';
    icon = 'school-outline';
    color = colors.mint;
  } else if (app.status === 'offer') {
    text = 'Congrats! Compare the offer before you reply';
    icon = 'trophy-outline';
    color = colors.amber;
  }
  if (!text) return null;
  return (
    <PressableScale onPress={app.status === 'saved' || app.status === 'applied' ? onOpenKit : undefined} style={styles.next}>
      <Ionicons name={icon} size={16} color={color} />
      <Txt variant="caption" style={{ flex: 1, color }}>
        {text}
      </Txt>
      {app.status === 'saved' || app.status === 'applied' ? <Ionicons name="chevron-forward" size={14} color={colors.textMute} /> : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, gap: 16 },
  funnel: { flexDirection: 'row', alignItems: 'center' },
  stage: { flex: 1, paddingVertical: 12, paddingHorizontal: 6, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', gap: 4 },
  stageNum: { fontFamily: fonts.extrabold, fontSize: 24, lineHeight: 28 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  due: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 14, borderRadius: radius.lg, backgroundColor: 'rgba(255,181,71,0.08)', borderWidth: 1, borderColor: 'rgba(255,181,71,0.3)' },
  chips: { gap: 8, paddingHorizontal: 20 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 36, paddingHorizontal: 10 },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 12 },
  cardFoot: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
});
