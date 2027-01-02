import { isDemoMode } from './api';
import type { Application, Breakdown, ExperienceBand, Job, Preferences, Profile } from './types';

export const WEIGHTS: Record<keyof Breakdown, number> = { title: 0.35, skills: 0.35, domain: 0.15, logistics: 0.15 };

export const BREAKDOWN_LABELS: Record<keyof Breakdown, string> = {
  title: 'Title & level',
  skills: 'Skills',
  domain: 'Domain',
  logistics: 'Location & setup',
};

/** Jobs below this score are never shown. */
export const MIN_SCORE = 0.55;

export function score(job: Job): number {
  const b = job.breakdown;
  return WEIGHTS.title * b.title + WEIGHTS.skills * b.skills + WEIGHTS.domain * b.domain + WEIGHTS.logistics * b.logistics;
}

export const pct = (n: number) => Math.round(n * 100);

export function hoursSince(iso: string, now = Date.now()) {
  return Math.max(0, (now - new Date(iso).getTime()) / 36e5);
}

export function isFresh(job: Job) {
  return hoursSince(job.postedAt) < 24;
}

export function ago(iso: string, now = Date.now()) {
  const h = hoursSince(iso, now);
  if (h < 1) return 'just now';
  if (h < 24) return `${Math.floor(h)}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  return w < 5 ? `${w}w ago` : `${Math.floor(d / 30)}mo ago`;
}

export function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function addDays(iso: string, days: number) {
  return new Date(new Date(iso).getTime() + days * 864e5).toISOString();
}

export const FOLLOW_UP_DAYS = 4;

export function followUpDue(app: Application, now = Date.now()) {
  if (app.status !== 'applied' || !app.appliedAt) return null;
  const due = addDays(app.appliedAt, FOLLOW_UP_DAYS);
  return { due, overdue: new Date(due).getTime() <= now };
}

export function inPreferredCity(job: Job, prefs: Preferences) {
  return prefs.cities.includes(job.city);
}

/** Whether a post's experience text ("0–2 yrs", "2+ yrs", "Entry level") falls in a band. Unclear text passes. */
export function inExperienceBands(text: string, bands: ExperienceBand[]) {
  let lo: number;
  let hi: number;
  const range = text.match(/(\d+)\s*(?:[–-]|to)\s*(\d+)/);
  const single = text.match(/(\d+)\s*(\+)?/);
  if (range) [lo, hi] = [Number(range[1]), Number(range[2])];
  else if (single) [lo, hi] = [Number(single[1]), single[2] ? Infinity : Number(single[1])];
  else if (/entry|fresher|intern/i.test(text)) [lo, hi] = [0, 1];
  else return true;
  return bands.some((b) => (b === '0-2' ? lo < 2 : lo < 5 && hi >= 2 && !(lo < 2 && hi === 2)));
}

/** The resume's roles that are switched on: all of them when none of the picked ones belong to this resume. */
export function activeRoles(prefs: Preferences, profile: Profile | null) {
  const keys = (profile?.roles ?? []).map((r) => r.key);
  const picked = keys.filter((k) => prefs.roles.includes(k));
  return picked.length ? picked : keys;
}

export function matchesPrefs(job: Job, prefs: Preferences, profile: Profile | null) {
  if (score(job) < MIN_SCORE) return false;
  const roles = activeRoles(prefs, profile);
  if (roles.length && !roles.includes(job.track)) return false;
  if (!prefs.workModes.includes(job.workMode)) return false;
  // A live server filters on the post's own experience level, which is more exact than its display text.
  if (isDemoMode && !inExperienceBands(job.experience, prefs.experience)) return false;
  if (job.workMode === 'Remote') return true;
  return prefs.includeOtherCities || inPreferredCity(job, prefs);
}

/** Identifies a search: the same key means the server would be asked the same thing about the same resume. */
export function searchKey(prefs: Preferences, profile: Profile | null) {
  const list = (items: string[]) => [...items].sort().join(',');
  return [list(activeRoles(prefs, profile)), list(prefs.cities), prefs.includeOtherCities, list(prefs.workModes), list(prefs.experience), `${profile?.resumeFile?.uploadedAt ?? ''}${profile?.editedAt ?? ''}`].join('|');
}

/** When today's (or, before that hour, yesterday's) morning run was due, plus a few minutes for it to start. */
export function lastMorningRun(refreshHour: number, now = new Date()) {
  const run = new Date(now);
  run.setHours(refreshHour, 5, 0, 0);
  if (run > now) run.setDate(run.getDate() - 1);
  return run;
}

export function needsRefresh(s: { lastRefresh?: string; fetchedFor?: string; prefs: Preferences; profile: Profile | null }) {
  if (!s.lastRefresh || s.fetchedFor !== searchKey(s.prefs, s.profile)) return true;
  return new Date(s.lastRefresh) < lastMorningRun(s.prefs.refreshHour);
}

/** Preferred cities first, then by score. */
export function rankJobs(jobs: Job[], prefs: Preferences, profile: Profile | null) {
  return jobs
    .filter((j) => matchesPrefs(j, prefs, profile))
    .sort((a, b) => {
      const ca = inPreferredCity(a, prefs) ? 1 : 0;
      const cb = inPreferredCity(b, prefs) ? 1 : 0;
      return cb - ca || score(b) - score(a);
    });
}

export function initials(name: string) {
  const clean = name.replace(/\(.*?\)/g, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  const first = words[0];
  if (/^[A-Z0-9]{2,4}$/.test(first)) return first.slice(0, 3);
  if (words.length > 1 && /^[A-Za-z]/.test(words[1])) return (first[0] + words[1][0]).toUpperCase();
  const capital = first.slice(1).match(/[A-Z]/);
  return (first[0] + (capital ? capital[0] : '')).toUpperCase();
}

export function hashIndex(text: string, size: number) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h % size;
}

export function firstName(fullName: string) {
  const parts = fullName.split(/\s+/).filter((p) => !p.endsWith('.'));
  return parts[0] ?? fullName;
}

export function experienceLabel({ years, startedAt }: Pick<Profile, 'years' | 'startedAt'>, now = new Date()) {
  if (years !== undefined) return years === 0 ? 'Fresher' : `${years} yr${years === 1 ? '' : 's'}`;
  const s = new Date(startedAt);
  if (Number.isNaN(s.getTime())) return 'Not stated'; // the resume gave no start date
  const months = Math.max(0, (now.getFullYear() - s.getFullYear()) * 12 + (now.getMonth() - s.getMonth()));
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m} mo`;
  return m ? `${y} yr ${m} mo` : `${y} yr`;
}

const OLD_TRACKS: Record<string, string> = { dotnet: '.NET', ai: 'AI' };

export const trackLabel = (job: Job) => job.trackLabel || OLD_TRACKS[job.track] || job.track;
