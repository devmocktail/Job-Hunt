import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { saveProfile } from '@/lib/api';
import type { Profile } from '@/lib/types';
import { colors, fonts, radius } from '@/theme';
import { Button } from './Button';
import { Card } from './Card';
import { PressableScale } from './PressableScale';
import { Txt } from './Txt';

/** The server runs one Naukri search per job title, and the free plan allows three. */
const MAX_ROLES = 3;

/** Corrects what was read from the resume. Shared by onboarding and Profile. */
export function ProfileEditor({ profile, onSaved, onCancel }: { profile: Profile; onSaved: (p: Profile) => void; onCancel: () => void }) {
  const [name, setName] = useState(profile.name);
  const [years, setYears] = useState(profile.years === undefined ? '' : String(profile.years));
  const [roles, setRoles] = useState((profile.roles ?? []).map((r) => r.label));
  const [skills, setSkills] = useState(profile.skills);
  const [newRole, setNewRole] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const has = (list: string[], item: string) => list.some((x) => x.toLowerCase() === item.toLowerCase());
  const withRole = () => (newRole.trim() && !has(roles, newRole.trim()) ? [...roles, newRole.trim()] : roles);
  const withSkills = () => {
    const all = skills.flatMap((g) => g.items);
    const added = newSkill.split(',').map((s) => s.trim()).filter((s, i, list) => s && !has(all, s) && list.indexOf(s) === i);
    if (!added.length) return skills;
    const rest = skills.filter((g) => g.group !== 'Added by you');
    return [...rest, { group: 'Added by you', items: [...(skills.find((g) => g.group === 'Added by you')?.items ?? []), ...added] }];
  };

  async function save() {
    // Text still in a box counts: it is easy to forget the Add button.
    const edit = { name: name.trim(), roles: withRole(), skills: withSkills(), years: years.trim() ? Number(years.replace(',', '.')) : undefined };
    if (!edit.name) return setError('Enter your name.');
    if (edit.years !== undefined && !(edit.years >= 0 && edit.years <= 60)) return setError('Enter your experience in years, for example 2.5.');
    if (!edit.roles.length) return setError('Add at least one job title to search for.');
    if (edit.roles.length > MAX_ROLES) return setError(`Keep up to ${MAX_ROLES} job titles.`);
    setBusy(true);
    setError(null);
    try {
      onSaved(await saveProfile(profile, edit));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save your changes");
      setBusy(false);
    }
  }

  return (
    <View style={{ gap: 18 }}>
      <View style={{ gap: 6 }}>
        <Txt variant="title">Edit profile</Txt>
        <Txt variant="body">JobOrbit searches and scores with this. Your resume file stays as it is.</Txt>
      </View>

      <Card style={styles.card}>
        <Txt variant="overline">Name</Txt>
        <Field label="Name" value={name} onChangeText={setName} />
        <Txt variant="overline">Years of experience</Txt>
        <Field label="Years of experience" value={years} onChangeText={setYears} placeholder="2.5" keyboardType="decimal-pad" />
      </Card>

      <Card style={styles.card}>
        <Txt variant="overline">Job titles to search for</Txt>
        <View style={styles.wrap}>
          {roles.map((r) => (
            <Removable key={r} label={r} onRemove={() => setRoles(roles.filter((x) => x !== r))} />
          ))}
        </View>
        {roles.length < MAX_ROLES ? (
          <AddRow label="Add a job title" placeholder="Data Analyst" value={newRole} onChangeText={setNewRole} onAdd={() => { setRoles(withRole()); setNewRole(''); }} />
        ) : (
          <Txt variant="caption">Remove one to add another: {MAX_ROLES} at most.</Txt>
        )}
      </Card>

      <Card style={styles.card}>
        <Txt variant="overline">Skills</Txt>
        <AddRow label="Add a skill" placeholder="Docker, Redis" value={newSkill} onChangeText={setNewSkill} onAdd={() => { setSkills(withSkills()); setNewSkill(''); }} />
        {skills.map((g) => (
          <View key={g.group} style={{ gap: 8 }}>
            <Txt variant="caption">{g.group}</Txt>
            <View style={styles.wrap}>
              {g.items.map((s) => (
                <Removable
                  key={s}
                  label={s}
                  onRemove={() => setSkills(skills.map((x) => (x.group === g.group ? { ...x, items: x.items.filter((i) => i !== s) } : x)).filter((x) => x.items.length))}
                />
              ))}
            </View>
          </View>
        ))}
      </Card>

      {error ? (
        <Txt variant="small" style={{ color: colors.coral }}>
          {error}
        </Txt>
      ) : null}
      <Button title="Save" icon="checkmark" loading={busy} onPress={save} />
      <Button title="Cancel" variant="ghost" size="md" disabled={busy} onPress={onCancel} />
    </View>
  );
}

function Field({ label, ...props }: { label: string } & React.ComponentProps<typeof TextInput>) {
  return <TextInput {...props} accessibilityLabel={label} placeholderTextColor={colors.textMute} autoCorrect={false} style={[styles.input, props.style]} />;
}

function AddRow({ label, onAdd, ...props }: { label: string; onAdd: () => void } & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
      <Field label={label} {...props} style={{ flex: 1, minWidth: 0 }} returnKeyType="done" submitBehavior="submit" onSubmitEditing={onAdd} />
      <Button title="Add" size="sm" variant="secondary" onPress={onAdd} />
    </View>
  );
}

function Removable({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <PressableScale onPress={onRemove} haptic="select" accessibilityRole="button" accessibilityLabel={`Remove ${label}`} style={styles.chip}>
      <Txt style={styles.chipText}>{label}</Txt>
      <Ionicons name="close" size={14} color={colors.textDim} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: {
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderHi,
    backgroundColor: colors.glass,
    paddingHorizontal: 14,
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 15,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(139,108,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(139,108,255,0.35)',
  },
  chipText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text, flexShrink: 1 },
});
