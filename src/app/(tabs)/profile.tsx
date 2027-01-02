import Ionicons from '@expo/vector-icons/Ionicons';
import * as DocumentPicker from 'expo-document-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/Backdrop';
import { StatusScrim } from '@/components/StatusScrim';
import { Button } from '@/components/Button';
import { Card, SectionCard } from '@/components/Card';
import { Tag } from '@/components/Chip';
import { CompanyAvatar } from '@/components/CompanyAvatar';
import { FadeIn } from '@/components/FadeIn';
import { PrefsEditor } from '@/components/PrefsEditor';
import { useToast } from '@/components/Toast';
import { Txt } from '@/components/Txt';
import { dataSourceLabel, isDemoMode, RESUME_TYPES, uploadResume } from '@/lib/api';
import { experienceLabel, shortDate } from '@/lib/jobs';
import { clearStorage, useStore } from '@/lib/store';
import { colors, fonts, gradients, radius, TAB_BAR_SPACE } from '@/theme';

function confirm(title: string, message: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    const ask = (globalThis as { confirm?: (m: string) => boolean }).confirm;
    if (!ask || ask(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Start over', style: 'destructive', onPress: onYes },
  ]);
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { state, dispatch } = useStore();
  const [uploading, setUploading] = useState(false);
  const profile = state.profile;

  async function replaceResume() {
    const res = await DocumentPicker.getDocumentAsync({
      type: RESUME_TYPES,
      copyToCacheDirectory: true,
    });
    if (res.canceled || !res.assets?.[0]) return;
    setUploading(true);
    try {
      dispatch({ type: 'setProfile', profile: await uploadResume(res.assets[0]) });
      toast('Resume updated'); // the store reloads jobs for the new resume
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Upload failed', 'alert-circle');
    } finally {
      setUploading(false);
    }
  }

  function startOver() {
    confirm('Start over?', 'This clears your profile, saved jobs and application history on this device.' + (isDemoMode ? '' : ' Your JobOrbit server keeps its copy of your resume.'), async () => {
      await clearStorage();
      dispatch({ type: 'reset' });
      router.replace('/onboarding');
    });
  }

  if (!profile) return null;

  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 12, paddingBottom: TAB_BAR_SPACE + insets.bottom }]} showsVerticalScrollIndicator={false}>
        <FadeIn style={{ gap: 2 }}>
          <Txt variant="small">You</Txt>
          <Txt variant="title">Profile</Txt>
        </FadeIn>

        <FadeIn delay={60}>
          <LinearGradient colors={gradients.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl + 1, padding: 1.2 }}>
            <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <View style={styles.avatarRing}>
                  <CompanyAvatar name={profile.name} size={60} round />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt variant="h3">{profile.name}</Txt>
                  <Txt variant="small">{profile.headline}</Txt>
                </View>
              </View>
              <Txt variant="small">{profile.summary}</Txt>
              <View style={styles.facts}>
                <Fact icon="briefcase-outline" label="Experience" value={experienceLabel(profile)} />
                <Fact icon="business-outline" label="Now at" value={(profile.currentRole.split('·')[1]?.trim() ?? profile.currentRole) || 'Not stated'} />
                <Fact icon="school-outline" label="Degree" value={profile.education.split('·')[0].trim() || 'Not stated'} />
              </View>
            </LinearGradient>
          </LinearGradient>
        </FadeIn>

        <FadeIn delay={100}>
          <Card style={styles.resume}>
            <View style={styles.fileIcon}>
              <Ionicons name="document-text" size={22} color={colors.violet} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt variant="bodyStrong" numberOfLines={1}>
                {profile.resumeFile?.name ?? 'Resume'}
              </Txt>
              <Txt variant="caption">{profile.resumeFile ? `Uploaded ${shortDate(profile.resumeFile.uploadedAt)}` : 'Not uploaded'}</Txt>
            </View>
            <Button title="Replace" size="sm" variant="secondary" icon="cloud-upload-outline" loading={uploading} onPress={replaceResume} />
          </Card>
        </FadeIn>

        <FadeIn delay={140}>
          <SectionCard icon="layers" title="Skills JobOrbit matches on">
            <View style={{ gap: 14 }}>
              {profile.skills.map((g) => (
                <View key={g.group} style={{ gap: 8 }}>
                  <Txt variant="overline">{g.group}</Txt>
                  <View style={styles.wrap}>
                    {g.items.map((s) => (
                      <Tag key={s} label={s} tone="violet" />
                    ))}
                  </View>
                </View>
              ))}
              <Button title="Edit skills, experience or job titles" size="sm" variant="secondary" icon="create-outline" onPress={() => router.push('/edit-profile')} />
            </View>
          </SectionCard>
        </FadeIn>

        <FadeIn delay={180}>
          <SectionCard icon="options" iconColor={colors.sky} title="Job search">
            <PrefsEditor prefs={state.prefs} profile={profile} onChange={(p) => dispatch({ type: 'setPrefs', prefs: p })} />
            <Txt variant="caption" style={{ marginTop: 14 }}>
              {isDemoMode ? 'Changes apply to Today straight away.' : 'JobOrbit looks for new matches when you change these. New cities can take a few minutes.'}
            </Txt>
          </SectionCard>
        </FadeIn>

        <FadeIn delay={220}>
          <SectionCard icon="radio" iconColor={colors.mint} title="Daily radar">
            <View style={{ gap: 12 }}>
              <Row icon="alarm-outline" label="Refresh" value={`Every morning · ${state.prefs.refreshHour}:00 AM`} />
              <Row icon="server-outline" label="Source" value={dataSourceLabel} />
              <Row icon="shield-checkmark-outline" label="Applying" value="You review and submit — always" />
              {isDemoMode ? (
                <View style={styles.demo}>
                  <Ionicons name="flask" size={15} color={colors.amber} />
                  <Txt variant="caption" style={{ flex: 1, color: '#E3C38A' }}>
                    Demo mode. Set EXPO_PUBLIC_API_URL to your backend to get live jobs every morning.
                  </Txt>
                </View>
              ) : null}
            </View>
          </SectionCard>
        </FadeIn>

        <FadeIn delay={260}>
          <Button title="Start over" icon="refresh-outline" variant="ghost" size="md" onPress={startOver} />
          <Txt variant="caption" style={{ textAlign: 'center' }}>
            {isDemoMode ? 'JobOrbit 1.2 · your data stays on this device' : `JobOrbit 1.2 · applications stay on this device. Your resume and search settings are on your JobOrbit server${profile.usesClaude ? ', and Claude reads your resume' : ''}.`}
          </Txt>
        </FadeIn>
      </ScrollView>
      <StatusScrim />
    </View>
  );
}

function Fact({ icon, label, value }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Ionicons name={icon} size={15} color={colors.textMute} />
      <Txt variant="caption">{label}</Txt>
      <Txt style={styles.factValue} numberOfLines={1}>
        {value}
      </Txt>
    </View>
  );
}

function Row({ icon, label, value }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Ionicons name={icon} size={17} color={colors.textDim} />
      <Txt variant="small" style={{ width: 70 }}>
        {label}
      </Txt>
      <Txt variant="small" style={{ flex: 1, color: colors.text, textAlign: 'right' }} numberOfLines={1}>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, gap: 14 },
  hero: { borderRadius: radius.xl, padding: 18, gap: 14 },
  avatarRing: { padding: 3, borderRadius: 36, borderWidth: 1.5, borderColor: 'rgba(139,108,255,0.7)' },
  facts: { flexDirection: 'row', gap: 8 },
  fact: { flex: 1, gap: 3, padding: 10, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: colors.border },
  factValue: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.text },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  fileIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(139,108,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  demo: { flexDirection: 'row', gap: 8, padding: 12, borderRadius: radius.md, backgroundColor: 'rgba(255,181,71,0.08)', borderWidth: 1, borderColor: 'rgba(255,181,71,0.25)' },
});
