import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/Backdrop';
import { Button } from '@/components/Button';
import { CompanyAvatar } from '@/components/CompanyAvatar';
import { FadeIn } from '@/components/FadeIn';
import { IconButton } from '@/components/IconButton';
import { ContactCard } from '@/components/JobSections';
import { PressableScale } from '@/components/PressableScale';
import { useToast } from '@/components/Toast';
import { Txt } from '@/components/Txt';
import { tap } from '@/lib/haptics';
import { addDays, FOLLOW_UP_DAYS, shortDate } from '@/lib/jobs';
import { applyStep, openJobPost } from '@/lib/openPost';
import { useJob, useStore } from '@/lib/store';
import { colors, fonts, gradients, radius } from '@/theme';

export default function ApplyKit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { state, dispatch } = useStore();
  const job = useJob(id);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!job) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <Backdrop />
        <Txt variant="h3">Job not found</Txt>
        <Button title="Close" variant="secondary" onPress={close} />
      </View>
    );
  }

  const app = state.apps[job.id];
  const resumeDone = job.changes.every((c) => app?.resumeDone.includes(c.id));
  const applied = !!app && app.status !== 'saved';
  const step = applyStep(job);
  const noteDone = !job.contact || !!app?.noteSentAt;
  const steps = [resumeDone, applied, noteDone, applied && noteDone];
  const progress = steps.filter(Boolean).length;
  const allDone = applied && noteDone;

  return (
    <View style={{ flex: 1 }}>
      <Backdrop tint={allDone ? 'mint' : 'violet'} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 110 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <CompanyAvatar name={job.company} size={44} />
          <View style={{ flex: 1 }}>
            <Txt variant="overline">Application kit</Txt>
            <Txt variant="h3" numberOfLines={1}>
              {job.company}
            </Txt>
            <Txt variant="caption" numberOfLines={1}>
              {job.title}
            </Txt>
          </View>
          <IconButton icon="close" label="Close" onPress={close} />
        </View>

        <View style={styles.progress}>
          {steps.map((done, i) => (
            <View key={i} style={styles.segment}>
              {done ? <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} /> : null}
            </View>
          ))}
        </View>
        <Txt variant="caption">
          {progress} of 4 steps · JobOrbit never submits for you — you review the form and press submit yourself.
        </Txt>

        {allDone ? (
          <FadeIn>
            <LinearGradient colors={['rgba(47,227,165,0.25)', 'rgba(61,139,255,0.12)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.celebrate}>
              <View style={styles.celebrateIcon}>
                <Ionicons name="rocket" size={22} color={colors.ink} />
              </View>
              <View style={{ flex: 1 }}>
                <Txt variant="h3">Launched!</Txt>
                <Txt variant="small">
                  {job.contact ? 'Application and note are out.' : 'Your application is out.'}
                  {app?.status === 'applied' && app.appliedAt ? ` From ${shortDate(addDays(app.appliedAt, FOLLOW_UP_DAYS))}, Applications will show it as due for a follow-up.` : ''}
                </Txt>
              </View>
            </LinearGradient>
          </FadeIn>
        ) : null}

        <Step n={1} title="Tune your resume" done={resumeDone} subtitle={`${job.changes.filter((c) => app?.resumeDone.includes(c.id)).length} of ${job.changes.length} changes made`}>
          {job.changes.map((c) => {
            const checked = !!app?.resumeDone.includes(c.id);
            return (
              <PressableScale key={c.id} haptic="select" onPress={() => dispatch({ type: 'toggleChange', jobId: job.id, changeId: c.id })} style={styles.checkRow} accessibilityRole="checkbox" accessibilityState={{ checked }}>
                <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={20} color={checked ? colors.mint : colors.textMute} />
                <Txt variant="small" style={{ flex: 1, color: checked ? colors.textDim : colors.text, textDecorationLine: checked ? 'line-through' : 'none' }}>
                  {c.after ? `Rewrite: ${c.after}` : c.text}
                </Txt>
              </PressableScale>
            );
          })}
        </Step>

        <Step n={2} title={step.title} done={applied} subtitle={applied && app?.appliedAt ? `Applied on ${shortDate(app.appliedAt)}` : step.subtitle}>
          <Txt variant="small">{step.body}</Txt>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button title={step.button} icon="open-outline" variant="secondary" size="md" style={{ flex: 1 }} onPress={() => openJobPost(job)} />
            <Button
              title={applied ? 'Logged' : 'I applied'}
              icon={applied ? 'checkmark-circle' : 'paper-plane'}
              variant={applied ? 'success' : 'primary'}
              size="md"
              style={{ flex: 1 }}
              onPress={() => {
                if (applied) return;
                tap('success');
                dispatch({ type: 'status', jobId: job.id, status: 'applied' });
                toast('Application logged');
              }}
            />
          </View>
        </Step>

        <Step n={3} title="Send your intro note" done={noteDone} subtitle={job.contact ? `To ${job.contact.name}` : 'No contact found'}>
          {job.contact ? (
            <ContactCard
              contact={job.contact}
              backup={job.backup}
              sent={!!app?.noteSentAt}
              onSent={() => {
                tap('select');
                dispatch({ type: 'noteSent', jobId: job.id });
              }}
            />
          ) : (
            <Txt variant="small">Apply directly and follow the company page.</Txt>
          )}
        </Step>

        <Step n={4} title="Follow up" done={applied && noteDone} subtitle={applied && app?.appliedAt ? `Due ${shortDate(addDays(app.appliedAt, FOLLOW_UP_DAYS))}` : 'Unlocks after you apply'}>
          <Txt variant="small">
            No reply in {FOLLOW_UP_DAYS} days? Send one short, friendly follow-up. If that gets nothing, move on — fresh jobs land every morning.
          </Txt>
        </Step>
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
        <Button title={allDone ? 'Done' : 'Save and close'} variant={allDone ? 'success' : 'secondary'} onPress={close} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

function Step({ n, title, subtitle, done, children }: { n: number; title: string; subtitle: string; done: boolean; children: ReactNode }) {
  return (
    <FadeIn delay={n * 70} style={[styles.step, done && styles.stepDone]}>
      <View style={styles.stepHead}>
        {done ? (
          <LinearGradient colors={gradients.mint} style={styles.num}>
            <Ionicons name="checkmark" size={16} color={colors.ink} />
          </LinearGradient>
        ) : (
          <View style={[styles.num, styles.numTodo]}>
            <Txt style={styles.numText}>{n}</Txt>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Txt variant="h3">{title}</Txt>
          <Txt variant="caption">{subtitle}</Txt>
        </View>
      </View>
      <View style={{ gap: 12 }}>{children}</View>
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  progress: { flexDirection: 'row', gap: 6, marginTop: 6 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.glassHi, overflow: 'hidden' },
  celebrate: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radius.xl, borderWidth: 1, borderColor: 'rgba(47,227,165,0.4)' },
  celebrateIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  step: { gap: 14, padding: 16, borderRadius: radius.xl, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  stepDone: { borderColor: 'rgba(47,227,165,0.3)' },
  stepHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  num: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  numTodo: { backgroundColor: colors.glassHi, borderWidth: 1, borderColor: colors.borderHi },
  numText: { fontFamily: fonts.extrabold, fontSize: 13, color: colors.text },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: 'rgba(9,13,28,0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
