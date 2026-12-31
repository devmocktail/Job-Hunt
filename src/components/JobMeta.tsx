import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { ago, isFresh } from '@/lib/jobs';
import type { Job } from '@/lib/types';
import { colors, fonts } from '@/theme';
import { Txt } from './Txt';

const MODE_ICON = { Office: 'business', Hybrid: 'git-compare', Remote: 'globe' } as const;

/** Location · work mode · age row shown on cards and the job page. */
export function JobMeta({ job, compact }: { job: Job; compact?: boolean }) {
  const fresh = isFresh(job);
  return (
    <View style={styles.row}>
      <Item icon="location" text={job.city} />
      <Item icon={MODE_ICON[job.workMode]} text={compact || !job.workModeDetail ? job.workMode : `${job.workMode} · ${job.workModeDetail}`} />
      {fresh ? (
        <View style={styles.fresh}>
          <View style={styles.freshDot} />
          <Txt style={styles.freshText}>New · {ago(job.postedAt)}</Txt>
        </View>
      ) : (
        <Item icon="time" text={ago(job.postedAt)} />
      )}
      <Item icon="newspaper" text={job.source ?? 'LinkedIn'} />
    </View>
  );
}

function Item({ icon, text }: { icon: React.ComponentProps<typeof Ionicons>['name']; text: string }) {
  return (
    <View style={styles.item}>
      <Ionicons name={`${icon}-outline` as React.ComponentProps<typeof Ionicons>['name']} size={13} color={colors.textMute} />
      <Txt variant="caption" style={{ color: colors.textDim }}>
        {text}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 6 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  fresh: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  freshDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.mint, boxShadow: `0px 0px 8px ${colors.mint}` },
  freshText: { fontFamily: fonts.bold, fontSize: 12, color: colors.mint },
});
