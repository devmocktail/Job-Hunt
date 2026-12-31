import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/Backdrop';
import { Button } from '@/components/Button';
import { Card, SectionCard } from '@/components/Card';
import { Tag } from '@/components/Chip';
import { CompanyAvatar } from '@/components/CompanyAvatar';
import { FadeIn } from '@/components/FadeIn';
import { IconButton } from '@/components/IconButton';
import { JobMeta } from '@/components/JobMeta';
import { BreakdownBars, BulletList, ChangeItem, ContactCard } from '@/components/JobSections';
import { MatchRing } from '@/components/MatchRing';
import { StatusPill } from '@/components/StatusPill';
import { useToast } from '@/components/Toast';
import { Txt } from '@/components/Txt';
import { ago, score, shortDate, TRACK_LABEL } from '@/lib/jobs';
import { openJobPost } from '@/lib/openPost';
import { useJob, useStore } from '@/lib/store';
import { colors, fonts, matchTone, radius } from '@/theme';

export default function JobScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { state, dispatch } = useStore();
  const job = useJob(id);
  const app = id ? state.apps[id] : undefined;

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!job) {
    return (
      <View style={[styles.missing, { paddingTop: insets.top + 40 }]}>
        <Backdrop />
        <Txt variant="h3">This job is no longer on your radar</Txt>
        <Button title="Back to Today" variant="secondary" onPress={back} />
      </View>
    );
  }

  const s = score(job);
  const tone = matchTone(s);
  const doneCount = job.changes.filter((c) => app?.resumeDone.includes(c.id)).length;

  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <LinearGradient colors={['rgba(7,10,20,0.97)', 'rgba(7,10,20,0.85)', 'rgba(7,10,20,0)']} locations={[0, 0.6, 1]} style={styles.topScrim} />
        <IconButton icon="chevron-back" label="Back" onPress={back} />
        <View style={{ flex: 1 }} />
        <IconButton icon="open-outline" label="Open job post" onPress={() => openJobPost(job)} />
        <IconButton
          icon={app ? 'bookmark' : 'bookmark-outline'}
          label={app ? 'Remove from saved' : 'Save job'}
          active={!!app}
          onPress={() => {
            if (app && app.status !== 'saved') return toast(`Already in Applications · ${app.status}`, 'information-circle');
            dispatch({ type: 'toggleSave', jobId: job.id });
            toast(app ? 'Removed from saved' : 'Saved to Applications', app ? 'bookmark-outline' : 'bookmark');
          }}
        />
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 120 }]} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <FadeIn style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <CompanyAvatar name={job.company} size={60} />
            <View style={{ flex: 1 }}>
              <Txt variant="bodyStrong">{job.company}</Txt>
              <Txt variant="caption" numberOfLines={2}>
                {job.companyInfo}
              </Txt>
            </View>
          </View>
          <Txt variant="title">{job.title}</Txt>
          <JobMeta job={job} />
          <View style={styles.tagRow}>
            <Tag label={TRACK_LABEL[job.track]} tone="violet" />
            <Tag label={job.experience} />
            <Tag label={`Posted ${shortDate(job.postedAt)}`} />
            {job.salary ? <Tag label={job.salary} tone="mint" /> : null}
            {app ? <StatusPill status={app.status} /> : null}
          </View>
        </FadeIn>

        {/* Match */}
        <FadeIn delay={80}>
          <Card style={{ gap: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <MatchRing score={s} size={92} stroke={9} delay={150} />
              <View style={{ flex: 1, gap: 4 }}>
                <Txt style={{ fontFamily: fonts.extrabold, fontSize: 20, color: tone.color }}>{tone.label}</Txt>
                <Txt variant="small">Weighted from your title and level, skills, domain, and location fit.</Txt>
              </View>
            </View>
            <BreakdownBars breakdown={job.breakdown} />
          </Card>
        </FadeIn>

        <FadeIn delay={140}>
          <SectionCard icon="checkmark-done" iconColor={colors.mint} title="Why you match">
            <BulletList items={job.why} icon="checkmark-circle" color={colors.mint} />
            <View style={[styles.tagRow, { marginTop: 14 }]}>
              {job.matched.map((m) => (
                <Tag key={m} label={m} tone="mint" />
              ))}
            </View>
          </SectionCard>
        </FadeIn>

        {job.watchOuts.length ? (
          <FadeIn delay={180}>
            <SectionCard icon="alert-circle" iconColor={colors.amber} title="Watch-outs">
              <BulletList items={job.watchOuts} icon="warning" color={colors.amber} />
            </SectionCard>
          </FadeIn>
        ) : null}

        <FadeIn delay={220}>
          <SectionCard
            icon="create"
            title="Tune your resume"
            right={
              <Txt variant="caption" style={{ color: doneCount === job.changes.length ? colors.mint : colors.textDim }}>
                {doneCount}/{job.changes.length} done
              </Txt>
            }
          >
            <View style={{ gap: 10 }}>
              {job.changes.map((c) => (
                <ChangeItem key={c.id} change={c} done={!!app?.resumeDone.includes(c.id)} onToggle={() => dispatch({ type: 'toggleChange', jobId: job.id, changeId: c.id })} />
              ))}
            </View>
            {job.gaps.length ? (
              <View style={{ gap: 8, marginTop: 14 }}>
                <Txt variant="overline">Real gaps — leave these off</Txt>
                <View style={styles.tagRow}>
                  {job.gaps.map((g) => (
                    <Tag key={g} label={g} tone="coral" />
                  ))}
                </View>
              </View>
            ) : null}
          </SectionCard>
        </FadeIn>

        <FadeIn delay={260}>
          <SectionCard icon="chatbubbles" iconColor={colors.sky} title="Warm intro">
            {job.contact ? (
              <ContactCard contact={job.contact} backup={job.backup} />
            ) : (
              <Txt variant="body">This post does not name a recruiter or hiring manager. Apply directly and follow the company page.</Txt>
            )}
          </SectionCard>
        </FadeIn>

        {job.secondUrl ? (
          <FadeIn delay={300}>
            <Button title="See the 2–5 yrs posting too" icon="git-branch-outline" variant="secondary" size="md" onPress={() => openJobPost(job, job.secondUrl!)} />
          </FadeIn>
        ) : null}
      </ScrollView>

      {/* Sticky action bar */}
      <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
        {app && app.status !== 'saved' ? (
          <View style={{ flex: 1 }}>
            <Txt variant="bodyStrong">{app.appliedAt ? `Applied ${ago(app.appliedAt)}` : 'In progress'}</Txt>
            <Txt variant="caption">Track it in Applications</Txt>
          </View>
        ) : null}
        <Button
          title={app && app.status !== 'saved' ? 'Open kit' : 'Start application'}
          iconRight="arrow-forward"
          style={app && app.status !== 'saved' ? undefined : { flex: 1 }}
          onPress={() => router.push({ pathname: '/apply/[id]', params: { id: job.id } })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 18 },
  topScrim: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  scroll: { paddingHorizontal: 20, paddingTop: 110, gap: 14 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
  missing: { flex: 1, alignItems: 'center', gap: 16, paddingHorizontal: 30 },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: 'rgba(9,13,28,0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
});
