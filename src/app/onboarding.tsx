import Ionicons from '@expo/vector-icons/Ionicons';
import * as DocumentPicker from 'expo-document-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/Backdrop';
import { StatusScrim } from '@/components/StatusScrim';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Tag } from '@/components/Chip';
import { CompanyAvatar } from '@/components/CompanyAvatar';
import { FadeIn } from '@/components/FadeIn';
import { Logo } from '@/components/Logo';
import { PrefsEditor } from '@/components/PrefsEditor';
import { ProfileEditor } from '@/components/ProfileEditor';
import { RadarGraphic } from '@/components/RadarGraphic';
import { Txt } from '@/components/Txt';
import { SAMPLE_PROFILE } from '@/data/seed';
import { isDemoMode, RESUME_TYPES, uploadResume } from '@/lib/api';
import { tap } from '@/lib/haptics';
import { experienceLabel } from '@/lib/jobs';
import { DEFAULT_PREFS, useStore } from '@/lib/store';
import type { Preferences, Profile } from '@/lib/types';
import { colors, fonts, gradients, radius, USE_NATIVE_DRIVER } from '@/theme';

type Phase = 'welcome' | 'scanning' | 'review' | 'edit';

const SCAN_STEPS = ['Reading your experience', 'Pulling out your skills', 'Working out target roles', 'Tuning your radar'];

const FEATURES = [
  { icon: 'radio' as const, title: 'Fresh jobs every morning', text: 'Posts from the last 24 hours, re-checked by their real post date.' },
  { icon: 'analytics' as const, title: 'Honest match scores', text: 'Title, skills, domain and location — weighted, never inflated.' },
  { icon: 'rocket' as const, title: 'An application kit per job', text: 'Resume tweaks and a recruiter note. You review and hit submit.' },
];

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { dispatch } = useStore();
  const [phase, setPhase] = useState<Phase>('welcome');
  const [fileName, setFileName] = useState('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS);
  const [error, setError] = useState<string | null>(null);
  const goReview = useCallback(() => setPhase('review'), []);

  async function pick() {
    setError(null);
    const res = await DocumentPicker.getDocumentAsync({
      type: RESUME_TYPES,
      copyToCacheDirectory: true,
    });
    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    setFileName(asset.name);
    setPhase('scanning');
    try {
      setProfile(await uploadResume(asset));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that file');
      setPhase('welcome');
    }
  }

  function pickSample() {
    setFileName('sample-resume.pdf');
    setPhase('scanning');
    setTimeout(() => setProfile({ ...SAMPLE_PROFILE, resumeFile: { name: 'sample-resume.pdf', uploadedAt: new Date().toISOString() } }), 2600);
  }

  function finish() {
    if (!profile) return;
    tap('success');
    dispatch({ type: 'onboard', profile, prefs });
    router.replace('/');
  }

  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.brand}>
          <Logo size={34} />
          <Txt style={styles.brandText}>JobOrbit</Txt>
        </View>

        {phase === 'welcome' ? <Welcome onPick={pick} onSample={pickSample} error={error} /> : null}
        {phase === 'scanning' ? <Scanning fileName={fileName} done={!!profile} onDone={goReview} /> : null}
        {phase === 'review' && profile ? <Review profile={profile} prefs={prefs} setPrefs={setPrefs} onFinish={finish} onEdit={() => setPhase('edit')} /> : null}
        {phase === 'edit' && profile ? <ProfileEditor profile={profile} onSaved={(p) => { setProfile(p); setPrefs({ ...prefs, roles: [] }); goReview(); }} onCancel={goReview} /> : null}
      </ScrollView>
      <StatusScrim />
    </View>
  );
}

function Welcome({ onPick, onSample, error }: { onPick: () => void; onSample: () => void; error: string | null }) {
  return (
    <View style={{ gap: 26 }}>
      <FadeIn style={styles.radarWrap}>
        <View style={styles.radarGlow} />
        <RadarGraphic size={250} />
      </FadeIn>
      <FadeIn delay={120} style={{ gap: 12 }}>
        <Txt variant="display">
          Your job hunt,{'\n'}
          <Txt variant="display" style={{ color: '#B6A6FF' }}>
            in orbit.
          </Txt>
        </Txt>
        <Txt variant="body">Upload your resume once. Every morning JobOrbit finds fresh jobs, scores them against you and preps each application — you stay in control and hit submit.</Txt>
      </FadeIn>
      <View style={{ gap: 14 }}>
        {FEATURES.map((f, i) => (
          <FadeIn key={f.title} delay={220 + i * 90} style={styles.feature}>
            <View style={styles.featureIcon}>
              <Ionicons name={f.icon} size={18} color={colors.violet} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt variant="bodyStrong">{f.title}</Txt>
              <Txt variant="small">{f.text}</Txt>
            </View>
          </FadeIn>
        ))}
      </View>
      <FadeIn delay={520} style={{ gap: 12 }}>
        {error ? (
          <Txt variant="small" style={{ color: colors.coral }}>
            {error}
          </Txt>
        ) : null}
        <Button title="Upload your resume" icon="document-attach" onPress={onPick} />
        {isDemoMode ? <Button title="Use a sample profile" variant="ghost" size="md" onPress={onSample} /> : null}
        <Txt variant="caption" style={{ textAlign: 'center' }}>
          {isDemoMode ? 'PDF or Word. Demo mode: nothing leaves your phone.' : 'PDF or Word (.docx). Your JobOrbit server reads it.'}
        </Txt>
      </FadeIn>
    </View>
  );
}

function Scanning({ fileName, done, onDone }: { fileName: string; done: boolean; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const bar = useState(() => new Animated.Value(0))[0];
  const spin = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const id = setInterval(() => setStep((s) => Math.min(s + 1, SCAN_STEPS.length - 1)), 650);
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: USE_NATIVE_DRIVER }));
    loop.start();
    return () => {
      clearInterval(id);
      loop.stop();
    };
  }, [spin]);

  const complete = done && step === SCAN_STEPS.length - 1;
  useEffect(() => {
    Animated.timing(bar, { toValue: complete ? 1 : (step + 1) / (SCAN_STEPS.length + 1), duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    if (complete) {
      const t = setTimeout(onDone, 650);
      return () => clearTimeout(t);
    }
  }, [step, complete, bar, onDone]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <FadeIn style={{ gap: 26, paddingTop: 30 }}>
      <View style={styles.radarWrap}>
        <View style={styles.radarGlow} />
        <RadarGraphic size={200} speed={1800} />
      </View>
      <View style={{ gap: 6, alignItems: 'center' }}>
        <Txt variant="title">{complete ? 'All set' : 'Reading your resume'}</Txt>
        <Txt variant="small">{fileName}</Txt>
      </View>
      <View style={styles.track}>
        <Animated.View style={{ width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }), height: '100%' }}>
          <LinearGradient colors={gradients.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, borderRadius: 4 }} />
        </Animated.View>
      </View>
      <Card style={{ gap: 14 }}>
        {SCAN_STEPS.map((s, i) => {
          const state = i < step || complete ? 'done' : i === step ? 'active' : 'todo';
          return (
            <View key={s} style={styles.stepRow}>
              {state === 'done' ? (
                <Ionicons name="checkmark-circle" size={20} color={colors.mint} />
              ) : state === 'active' ? (
                <Animated.View style={{ transform: [{ rotate }] }}>
                  <Ionicons name="sync" size={20} color={colors.violet} />
                </Animated.View>
              ) : (
                <Ionicons name="ellipse-outline" size={20} color={colors.textMute} />
              )}
              <Txt variant={state === 'todo' ? 'body' : 'bodyStrong'} style={state === 'todo' ? { color: colors.textMute } : null}>
                {s}
              </Txt>
            </View>
          );
        })}
      </Card>
    </FadeIn>
  );
}

function Review({ profile, prefs, setPrefs, onFinish, onEdit }: { profile: Profile; prefs: Preferences; setPrefs: (p: Preferences) => void; onFinish: () => void; onEdit: () => void }) {
  const skills = profile.skills.flatMap((g) => g.items);
  return (
    <View style={{ gap: 22 }}>
      <FadeIn style={{ gap: 6 }}>
        <Txt variant="title">Looks right?</Txt>
        <Txt variant="body">This is what JobOrbit read from your resume. Fix anything it got wrong, now or later in Profile.</Txt>
      </FadeIn>

      <FadeIn delay={80}>
        <LinearGradient colors={gradients.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl + 1, padding: 1.2 }}>
          <View style={styles.profileCard}>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <CompanyAvatar name={profile.name} size={56} round />
              <View style={{ flex: 1 }}>
                <Txt variant="h3">{profile.name}</Txt>
                <Txt variant="small">{profile.headline}</Txt>
              </View>
            </View>
            <View style={styles.factRow}>
              <Fact icon="briefcase" text={[(profile.startedAt || profile.years !== undefined) && experienceLabel(profile), profile.currentRole.split('·')[1]?.trim() ?? profile.currentRole].filter(Boolean).join(' · ') || 'Not stated'} />
              <Fact icon="school" text={profile.education.split('·')[0].trim() || 'Not stated'} />
            </View>
            <View style={styles.skillWrap}>
              {skills.slice(0, 12).map((s) => (
                <Tag key={s} label={s} tone="violet" />
              ))}
              {skills.length > 12 ? <Tag label={`+${skills.length - 12} more`} /> : null}
            </View>
            <Button title="Fix something" size="sm" variant="secondary" icon="create-outline" onPress={onEdit} />
          </View>
        </LinearGradient>
      </FadeIn>

      {isDemoMode ? (
        <FadeIn delay={140} style={styles.demo}>
          <Ionicons name="flask" size={16} color={colors.amber} />
          <Txt variant="caption" style={{ flex: 1, color: '#E3C38A' }}>
            Demo mode: this is a made-up profile. Once the backend is connected, JobOrbit reads any resume you upload.
          </Txt>
        </FadeIn>
      ) : null}

      <FadeIn delay={200} style={{ gap: 6 }}>
        <Txt variant="h3">What are you looking for?</Txt>
        <Txt variant="small">Picked from your resume and your Bengaluru priority.</Txt>
      </FadeIn>
      <FadeIn delay={260}>
        <PrefsEditor prefs={prefs} profile={profile} onChange={(p) => setPrefs({ ...prefs, ...p })} />
      </FadeIn>

      <FadeIn delay={320}>
        <Button title="Start my radar" iconRight="arrow-forward" onPress={onFinish} />
      </FadeIn>
    </View>
  );
}

function Fact({ icon, text }: { icon: 'briefcase' | 'school'; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 }}>
      <Ionicons name={`${icon}-outline`} size={14} color={colors.textMute} />
      <Txt variant="caption" style={{ color: colors.textDim }} numberOfLines={1}>
        {text}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 22, gap: 18, maxWidth: 560, width: '100%', alignSelf: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandText: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.text, letterSpacing: -0.4 },
  radarWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  radarGlow: { position: 'absolute', width: 210, height: 210, borderRadius: 105, backgroundColor: 'rgba(124,92,255,0.22)', boxShadow: '0px 0px 90px rgba(124,92,255,0.55)' },
  feature: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  featureIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(139,108,255,0.14)', borderWidth: 1, borderColor: 'rgba(139,108,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.glassHi, overflow: 'hidden' },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  profileCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: 18, gap: 16 },
  factRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  skillWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  demo: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: radius.lg, backgroundColor: 'rgba(255,181,71,0.08)', borderWidth: 1, borderColor: 'rgba(255,181,71,0.25)' },
});
