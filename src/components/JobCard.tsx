import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { score } from '@/lib/jobs';
import type { Application, Job } from '@/lib/types';
import { colors, fonts, gradients, matchTone, radius } from '@/theme';
import { Tag } from './Chip';
import { CompanyAvatar } from './CompanyAvatar';
import { IconButton } from './IconButton';
import { JobMeta } from './JobMeta';
import { MatchRing } from './MatchRing';
import { PressableScale } from './PressableScale';
import { StatusPill } from './StatusPill';
import { Txt } from './Txt';

export function JobCard({
  job,
  app,
  onPress,
  onToggleSave,
  delay = 0,
}: {
  job: Job;
  app?: Application;
  onPress: () => void;
  onToggleSave: () => void;
  delay?: number;
}) {
  const s = score(job);
  const tone = matchTone(s);
  return (
    <PressableScale onPress={onPress} scaleTo={0.985} style={styles.card} accessibilityLabel={`${job.title} at ${job.company}`}>
      <View style={styles.top}>
        <CompanyAvatar name={job.company} size={46} />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="h3" numberOfLines={2}>
            {job.title}
          </Txt>
          <Txt variant="small" numberOfLines={1}>
            {job.company}
          </Txt>
        </View>
        <MatchRing score={s} size={50} delay={delay} />
      </View>

      <JobMeta job={job} compact />

      <View style={styles.tags}>
        {job.matched.slice(0, 3).map((m) => (
          <Tag key={m} label={m} />
        ))}
        {job.matched.length > 3 ? <Tag label={`+${job.matched.length - 3}`} /> : null}
      </View>

      {job.watchOuts[0] ? (
        <View style={styles.watch}>
          <Ionicons name="alert-circle" size={14} color={colors.amber} />
          <Txt variant="caption" numberOfLines={1} style={{ flex: 1, color: '#E3C38A' }}>
            {job.watchOuts[0]}
          </Txt>
        </View>
      ) : null}

      <View style={styles.footer}>
        <View style={[styles.matchLabel, { backgroundColor: tone.soft }]}>
          <Txt style={[styles.matchText, { color: tone.color }]}>{tone.label}</Txt>
        </View>
        {app && app.status !== 'saved' ? <StatusPill status={app.status} /> : null}
        <View style={{ flex: 1 }} />
        <IconButton
          icon={app ? 'bookmark' : 'bookmark-outline'}
          label={app ? 'Remove from saved' : 'Save job'}
          size={36}
          active={!!app}
          onPress={onToggleSave}
        />
      </View>
      {app?.status === 'saved' ? <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.savedBar} /> : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
    overflow: 'hidden',
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  watch: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  matchLabel: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  matchText: { fontFamily: fonts.bold, fontSize: 11.5 },
  savedBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
});
