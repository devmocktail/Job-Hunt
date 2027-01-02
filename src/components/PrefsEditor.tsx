import { StyleSheet, View } from 'react-native';

import type { ExperienceBand, Preferences, Profile, WorkMode } from '@/lib/types';
import { activeRoles } from '@/lib/jobs';
import { Chip } from './Chip';
import { Txt } from './Txt';

export const CITY_OPTIONS = ['Bengaluru', 'Hyderabad', 'Chennai', 'Pune', 'Mumbai', 'Gurugram', 'Noida'];
const MODE_OPTIONS: { key: WorkMode; icon: 'business' | 'git-compare' | 'globe' }[] = [
  { key: 'Office', icon: 'business' },
  { key: 'Hybrid', icon: 'git-compare' },
  { key: 'Remote', icon: 'globe' },
];
const EXP_OPTIONS: { key: ExperienceBand; label: string }[] = [
  { key: '0-2', label: '0–2 yrs' },
  { key: '2-5', label: '2–5 yrs' },
];

function toggle<T>(list: T[], item: T, keepOne = true): T[] {
  if (list.includes(item)) return keepOne && list.length === 1 ? list : list.filter((x) => x !== item);
  return [...list, item];
}

/** Role, city, work-mode and experience pickers, shared by onboarding and Profile. */
export function PrefsEditor({ prefs, profile, onChange }: { prefs: Preferences; profile: Profile | null; onChange: (p: Partial<Preferences>) => void }) {
  const roles = profile?.roles ?? [];
  const active = activeRoles(prefs, profile);
  return (
    <View style={{ gap: 20 }}>
      {roles.length ? (
        <Group title="Roles" hint="From your resume">
          {roles.map((r) => (
            <Chip key={r.key} label={r.label} icon="briefcase" selected={active.includes(r.key)} onPress={() => onChange({ roles: toggle(active, r.key) })} />
          ))}
        </Group>
      ) : null}
      <Group title="Cities" hint={prefs.cities[0] ? `${prefs.cities[0]} is your priority` : undefined}>
        {CITY_OPTIONS.map((c) => (
          <Chip key={c} label={c} selected={prefs.cities.includes(c)} onPress={() => onChange({ cities: toggle(prefs.cities, c) })} />
        ))}
        <Chip label="Rest of India too" icon="earth" selected={prefs.includeOtherCities} onPress={() => onChange({ includeOtherCities: !prefs.includeOtherCities })} />
      </Group>
      <Group title="Work setup">
        {MODE_OPTIONS.map((m) => (
          <Chip key={m.key} label={m.key === 'Office' ? 'Office (WFO)' : m.key} icon={m.icon} selected={prefs.workModes.includes(m.key)} onPress={() => onChange({ workModes: toggle(prefs.workModes, m.key) })} />
        ))}
      </Group>
      <Group title="Experience level">
        {EXP_OPTIONS.map((e) => (
          <Chip key={e.key} label={e.label} selected={prefs.experience.includes(e.key)} onPress={() => onChange({ experience: toggle(prefs.experience, e.key) })} />
        ))}
      </Group>
    </View>
  );
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <Txt variant="overline">{title}</Txt>
        {hint ? <Txt variant="caption">{hint}</Txt> : null}
      </View>
      <View style={styles.wrap}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
