import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/Backdrop';
import { StatusScrim } from '@/components/StatusScrim';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { CompanyAvatar } from '@/components/CompanyAvatar';
import { FadeIn } from '@/components/FadeIn';
import { IconButton } from '@/components/IconButton';
import { JobCard } from '@/components/JobCard';
import { RadarGraphic } from '@/components/RadarGraphic';
import { JobSkeleton } from '@/components/Skeleton';
import { TopPickCard } from '@/components/TopPickCard';
import { Txt } from '@/components/Txt';
import { dataSourceLabel } from '@/lib/api';
import { tap } from '@/lib/haptics';
import { activeRoles, firstName, inPreferredCity, isFresh, rankJobs, score } from '@/lib/jobs';
import { useStore } from '@/lib/store';
import type { Track } from '@/lib/types';
import { colors, fonts, gradients, radius, TAB_BAR_SPACE } from '@/theme';

type TrackFilter = 'all' | Track;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function Today() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { state, dispatch, refresh } = useStore();
  const [picked, setTrack] = useState<TrackFilter>('all');
  const active = activeRoles(state.prefs, state.profile);
  const roles = (state.profile?.roles ?? []).filter((r) => active.includes(r.key));
  const track = roles.some((r) => r.key === picked) ? picked : 'all'; // the role can go with a new resume

  const ranked = useMemo(() => rankJobs(state.jobs, state.prefs, state.profile), [state.jobs, state.prefs, state.profile]);
  const visible = useMemo(() => (track === 'all' ? ranked : ranked.filter((j) => j.track === track)), [ranked, track]);
  const topPicks = useMemo(() => visible.filter((j) => inPreferredCity(j, state.prefs) || j.workMode === 'Remote').slice(0, 3), [visible, state.prefs]);

  const apps = Object.values(state.apps);
  const strong = ranked.filter((j) => score(j) >= 0.85).length;
  const fresh = ranked.filter(isFresh).length;
  const applied = apps.filter((a) => a.status !== 'saved').length;
  const city = state.prefs.includeOtherCities ? 'India' : (state.prefs.cities[0] ?? 'India');
  const name = state.profile ? firstName(state.profile.name) : '';
  const cardWidth = Math.min(width * 0.8, 340);
  const updated = state.lastRefresh ? new Date(state.lastRefresh).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '—';

  const open = (id: string) => router.push({ pathname: '/job/[id]', params: { id } });
  const loadingFirst = (state.loading || state.partial) && !state.jobs.length;

  return (
    <View style={{ flex: 1 }}>
      <Backdrop />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: TAB_BAR_SPACE + insets.bottom }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={state.loading && !!state.jobs.length} onRefresh={refresh} tintColor={colors.violet} colors={[colors.violet]} />}
      >
        <View style={styles.pad}>
          {/* Header */}
          <FadeIn style={styles.header}>
            <View style={{ flex: 1 }}>
              <Txt variant="small">{greeting()},</Txt>
              <Txt variant="title">{name || 'there'}</Txt>
            </View>
            <IconButton icon="refresh" label="Refresh jobs" onPress={refresh} />
            {state.profile ? (
              <View style={styles.avatarRing}>
                <CompanyAvatar name={state.profile.name} size={38} round />
              </View>
            ) : null}
          </FadeIn>

          {/* Radar hero */}
          <FadeIn delay={60}>
            <LinearGradient colors={['rgba(139,108,255,0.6)', 'rgba(61,139,255,0.25)', 'rgba(255,255,255,0.05)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroBorder}>
              <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Txt variant="overline" style={{ color: '#B6A6FF' }}>
                      Today · {city}
                    </Txt>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
                      <Txt style={styles.bigNumber}>{loadingFirst ? '–' : ranked.length}</Txt>
                      <Txt variant="bodyStrong" style={{ marginBottom: 9 }}>
                        matches
                      </Txt>
                    </View>
                    <Txt variant="small">
                      {fresh ? `${fresh} posted in the last 24 h` : 'Nothing new in the last 24 h — showing the past week'}
                    </Txt>
                  </View>
                  <RadarGraphic size={112} />
                </View>
                <View style={styles.stats}>
                  <Stat value={strong} label="Strong" color={colors.mint} />
                  <Stat value={apps.filter((a) => a.status === 'saved').length} label="Saved" color={colors.violet} />
                  <Stat value={applied} label="Applied" color={colors.sky} />
                </View>
                <View style={styles.heroFoot}>
                  <Ionicons name="sync-outline" size={12} color={colors.textMute} />
                  <Txt variant="caption">
                    Updated {updated} · {dataSourceLabel}
                  </Txt>
                </View>
              </LinearGradient>
            </LinearGradient>
          </FadeIn>
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          <Chip label="All" selected={track === 'all'} count={ranked.length} onPress={() => setTrack('all')} />
          {roles.length > 1
            ? roles.map((r) => <Chip key={r.key} label={r.label} icon="briefcase" selected={track === r.key} count={ranked.filter((j) => j.track === r.key).length} onPress={() => setTrack(r.key)} />)
            : null}
          <View style={styles.divider} />
          <Chip
            label="Rest of India"
            icon="earth"
            selected={state.prefs.includeOtherCities}
            onPress={() => dispatch({ type: 'setPrefs', prefs: { includeOtherCities: !state.prefs.includeOtherCities } })}
          />
        </ScrollView>

        {state.error ? (
          <View style={[styles.pad, { marginBottom: 12 }]}>
            <View style={styles.error}>
              <Ionicons name="cloud-offline" size={18} color={colors.coral} />
              <Txt variant="small" style={{ flex: 1, color: colors.text }}>
                {state.error}
              </Txt>
              <Button title="Retry" size="sm" variant="secondary" onPress={refresh} />
            </View>
          </View>
        ) : null}

        {state.partial && !state.error ? (
          <View style={[styles.pad, styles.partial]}>
            <Ionicons name="hourglass-outline" size={14} color={colors.violet} />
            <Txt variant="caption" style={{ flex: 1 }}>
              Still finding and scoring jobs. New matches appear here by themselves.
            </Txt>
          </View>
        ) : null}

        {loadingFirst ? (
          <View style={styles.pad}>
            <JobSkeleton />
          </View>
        ) : visible.length === 0 ? (
          <View style={[styles.pad, styles.empty]}>
            <RadarGraphic size={120} blips={[]} />
            <Txt variant="h3">No matches with these filters</Txt>
            <Txt variant="small" style={{ textAlign: 'center' }}>
              Try adding more cities or work setups. JobOrbit hides anything below a 55% match.
            </Txt>
            {!state.prefs.includeOtherCities ? (
              <Button title="Show the rest of India" size="md" variant="secondary" icon="earth" onPress={() => dispatch({ type: 'setPrefs', prefs: { includeOtherCities: true } })} />
            ) : null}
          </View>
        ) : (
          <>
            {topPicks.length ? (
              <>
                <View style={[styles.pad, styles.sectionHead]}>
                  <Txt variant="h3">Top picks</Txt>
                  <Txt variant="caption">Act on these first</Txt>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  snapToInterval={cardWidth + 12}
                  decelerationRate="fast"
                  contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingBottom: 4 }}
                >
                  {topPicks.map((j, i) => (
                    <FadeIn key={j.id} delay={120 + i * 80} from={20}>
                      <TopPickCard job={j} rank={i + 1} width={cardWidth} onPress={() => open(j.id)} />
                    </FadeIn>
                  ))}
                </ScrollView>
              </>
            ) : null}

            <View style={[styles.pad, styles.sectionHead, { marginTop: 26 }]}>
              <Txt variant="h3">All matches</Txt>
              <Txt variant="caption">
                {visible.length} · {state.prefs.includeOtherCities ? 'all India' : state.prefs.cities.join(', ')}
              </Txt>
            </View>
            <View style={[styles.pad, { gap: 12 }]}>
              {visible.map((j, i) => (
                <FadeIn key={j.id} delay={Math.min(i, 6) * 60}>
                  <JobCard
                    job={j}
                    app={state.apps[j.id]}
                    delay={200 + Math.min(i, 6) * 60}
                    onPress={() => open(j.id)}
                    onToggleSave={() => {
                      tap('select');
                      dispatch({ type: 'toggleSave', jobId: j.id });
                    }}
                  />
                </FadeIn>
              ))}
            </View>
            <Txt variant="caption" style={styles.footnote}>
              Only matches above 55% are shown. Pull down to refresh.
            </Txt>
          </>
        )}
      </ScrollView>
      <StatusScrim />
    </View>
  );
}

function Stat({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <View style={styles.stat}>
      <View style={[styles.statDot, { backgroundColor: color }]} />
      <Txt style={styles.statValue}>{value}</Txt>
      <Txt variant="caption">{label}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  avatarRing: { padding: 2, borderRadius: 22, borderWidth: 1.5, borderColor: 'rgba(139,108,255,0.7)' },
  heroBorder: { borderRadius: radius.xl + 1, padding: 1.2 },
  hero: { borderRadius: radius.xl, padding: 18, gap: 16, overflow: 'hidden' },
  bigNumber: { fontFamily: fonts.extrabold, fontSize: 52, lineHeight: 58, color: colors.text, letterSpacing: -2 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 12, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: colors.border },
  statDot: { width: 7, height: 7, borderRadius: 4 },
  statValue: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.text },
  heroFoot: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  filters: { paddingHorizontal: 20, gap: 8, paddingVertical: 18, alignItems: 'center' },
  divider: { width: 1, height: 22, backgroundColor: colors.borderHi, marginHorizontal: 2 },
  sectionHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 },
  empty: { alignItems: 'center', gap: 10, paddingVertical: 30 },
  error: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radius.lg, backgroundColor: 'rgba(255,107,129,0.08)', borderWidth: 1, borderColor: 'rgba(255,107,129,0.3)' },
  partial: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  footnote: { textAlign: 'center', marginTop: 18, paddingHorizontal: 40 },
});
