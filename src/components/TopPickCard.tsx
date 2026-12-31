import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { score, TRACK_LABEL } from '@/lib/jobs';
import type { Job } from '@/lib/types';
import { colors, fonts, gradients, matchTone, radius } from '@/theme';
import { CompanyAvatar } from './CompanyAvatar';
import { JobMeta } from './JobMeta';
import { MatchRing } from './MatchRing';
import { PressableScale } from './PressableScale';
import { Txt } from './Txt';

/** Large gradient-bordered card for the "Top picks" carousel. */
export function TopPickCard({ job, rank, width, onPress }: { job: Job; rank: number; width: number; onPress: () => void }) {
  const s = score(job);
  const tone = matchTone(s);
  return (
    <PressableScale onPress={onPress} scaleTo={0.98} style={{ width }} accessibilityRole="button" accessibilityLabel={`Top pick ${rank}: ${job.title} at ${job.company}`}>
      <LinearGradient colors={gradients.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.border}>
        <LinearGradient colors={['#1A1F4A', '#10172E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.inner}>
          <View style={styles.headRow}>
            <CompanyAvatar name={job.company} size={40} />
            <View style={{ flex: 1 }}>
              <Txt variant="bodyStrong" numberOfLines={1}>
                {job.company}
              </Txt>
              <Txt variant="caption">{TRACK_LABEL[job.track]} · {job.experience}</Txt>
            </View>
            <View style={styles.rank}>
              <Ionicons name="sparkles" size={11} color={colors.text} />
              <Txt style={styles.rankText}>#{rank}</Txt>
            </View>
          </View>

          <Txt variant="title" numberOfLines={2} style={styles.title}>
            {job.title}
          </Txt>

          <JobMeta job={job} compact />

          <View style={styles.bottom}>
            <MatchRing score={s} size={58} stroke={6} delay={250 + rank * 120} />
            <View style={{ flex: 1 }}>
              <Txt style={[styles.tone, { color: tone.color }]}>{tone.label}</Txt>
              <Txt variant="caption" numberOfLines={2}>
                {job.why[0]}
              </Txt>
            </View>
            <View style={styles.go}>
              <Ionicons name="arrow-forward" size={18} color={colors.text} />
            </View>
          </View>
        </LinearGradient>
      </LinearGradient>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  border: { borderRadius: radius.xl + 1, padding: 1.2 },
  inner: { borderRadius: radius.xl, padding: 18, gap: 12, minHeight: 236 },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rank: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(139,108,255,0.3)',
  },
  rankText: { fontFamily: fonts.bold, fontSize: 11, color: colors.text },
  title: { fontSize: 21, lineHeight: 27 },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 'auto' },
  tone: { fontFamily: fonts.bold, fontSize: 13 },
  go: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glassHi,
    borderWidth: 1,
    borderColor: colors.borderHi,
  },
});
