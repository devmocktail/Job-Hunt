import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { File as ExpoFile } from 'expo-file-system';

import { SAMPLE_PROFILE, SEED_JOBS } from '@/data/seed';
import type { Job, Preferences, Profile, RoleOption } from './types';

/**
 * Backend contract (ASP.NET Core, see ../orbit-api):
 *   POST /api/resume   multipart "file"  → Profile   (Claude reads the resume)
 *   GET  /api/jobs?roles=&cities=&otherCities=&modes=&exp=&hour= → Job[] (Apify fetch + Claude scoring, refreshed daily)
 * Without EXPO_PUBLIC_API_URL the app runs on made-up demo data.
 * EXPO_PUBLIC_API_URL=same-origin is for the web build the Orbit server hosts itself: it calls the
 * address the page was opened from.
 * A server with an access key gets it as X-Orbit-Key. The user types the key once (AccessGate) and the
 * device keeps it, so it is never built into the app or the public web page.
 */
const RAW_URL = process.env.EXPO_PUBLIC_API_URL?.trim();
const API_URL =
  RAW_URL === 'same-origin'
    ? Platform.OS === 'web' && typeof window !== 'undefined'
      ? window.location.origin
      : undefined
    : RAW_URL?.replace(/\/$/, '');

const KEY_STORAGE = 'orbit.accessKey.v1';
/** With a saved key the app can open on its saved jobs, so it doesn't wait long. */
const ACCESS_TIMEOUT_MS = 8000;
/** Without one it can do nothing, and a free host needs about a minute to wake a sleeping server. */
const WAKE_TIMEOUT_MS = 90000;
const WAKE_RETRY_MS = 3000;
let accessKey: string | undefined = process.env.EXPO_PUBLIC_API_KEY || undefined;
const headers = (): Record<string, string> => (accessKey ? { 'X-Orbit-Key': accessKey } : {});

export class AccessKeyError extends Error {
  constructor() {
    super('Your JobOrbit server needs your access key. Close and reopen the app to enter it.');
  }
}

/**
 * Checks the server with the saved key, or with `key` and keeps it if the server accepts it.
 * 'offline' when the server can't be reached, so the app still opens with the jobs it saved.
 */
export async function checkAccess(key?: string): Promise<'ok' | 'needsKey' | 'offline'> {
  if (!API_URL) return 'ok';
  if (key === undefined) {
    const saved = await AsyncStorage.getItem(KEY_STORAGE).catch(() => null);
    if (saved) accessKey = saved;
  }
  const k = key ?? accessKey;
  const timeout = key === undefined && k ? ACCESS_TIMEOUT_MS : WAKE_TIMEOUT_MS;
  try {
    const res = await Promise.race([statusOnceAwake(k, Date.now() + timeout), wait(timeout).then(() => null)]);
    if (res?.status === 401) return 'needsKey';
    if (!res?.ok) return 'offline'; // no answer, or an error that says nothing about the key
    if (key !== undefined) {
      accessKey = key;
      await AsyncStorage.setItem(KEY_STORAGE, key).catch(() => {});
    }
    return 'ok';
  } catch {
    return 'offline';
  }
}

/** While a server wakes, its host can answer with an error or its own web page: ask again until Orbit answers. */
async function statusOnceAwake(k: string | undefined, deadline: number): Promise<Response | null> {
  while (Date.now() < deadline) {
    const res = await fetch(`${API_URL}/api/status`, { headers: k ? { 'X-Orbit-Key': k } : {} });
    const fromOrbit = res.headers.get('content-type')?.includes('json');
    if (fromOrbit && res.status < 500) return res;
    await wait(WAKE_RETRY_MS);
  }
  return null;
}

/** The server answers errors as problem+json; show its `detail` when there is one. */
async function failure(res: Response, fallback: string) {
  if (res.status === 401) return new AccessKeyError();
  const body = (await res.json().catch(() => null)) as { detail?: string; title?: string } | null;
  return new Error(body?.detail ?? body?.title ?? `${fallback} (${res.status})`);
}

export const isDemoMode = !API_URL;
/** PDF goes to Claude as is; the server pulls the text out of .docx. Old binary .doc isn't supported. */
export const RESUME_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
export const dataSourceLabel = API_URL ? API_URL.replace(/^https?:\/\//, '') : 'Demo data';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface JobsResult {
  jobs: Job[];
  /** The server is still fetching or scoring, so more jobs are on the way. */
  partial: boolean;
}

export async function fetchJobs(prefs: Preferences): Promise<JobsResult> {
  if (!API_URL) {
    await wait(650);
    return { jobs: SEED_JOBS, partial: false };
  }
  const q = new URLSearchParams({
    roles: prefs.roles.join(','),
    cities: prefs.cities.join(','),
    otherCities: String(prefs.includeOtherCities),
    modes: prefs.workModes.join(','),
    exp: prefs.experience.join(','),
    hour: String(prefs.refreshHour),
  });
  const res = await fetch(`${API_URL}/api/jobs?${q}`, { headers: headers() });
  if (!res.ok) throw await failure(res, "Couldn't load jobs");
  return { jobs: (await res.json()) as Job[], partial: res.headers.get('X-Orbit-Refreshing') === 'true' };
}

/** The roles the server worked out for this resume; none while it holds someone else's. */
export async function fetchRoles(profile: Profile): Promise<RoleOption[]> {
  if (!API_URL) return [];
  const res = await fetch(`${API_URL}/api/profile`, { headers: headers() });
  if (!res.ok) return [];
  const theirs = (await res.json()) as Profile;
  return theirs.name === profile.name ? (theirs.roles ?? []) : [];
}

export async function uploadResume(asset: DocumentPickerAsset): Promise<Profile> {
  const resumeFile = { name: asset.name, size: asset.size, uploadedAt: new Date().toISOString() };
  if (!API_URL) {
    await wait(2600);
    return { ...SAMPLE_PROFILE, resumeFile };
  }
  let init: RequestInit;
  if (Platform.OS === 'web' && asset.file) {
    const form = new FormData();
    form.append('file', asset.file);
    init = { method: 'POST', body: form, headers: headers() };
  } else {
    // On a phone, Expo's fetch can't put a picked file into a form, so send the file's bytes
    // as the body. The server tells PDF from Word by the bytes themselves.
    const bytes = new Uint8Array(await new ExpoFile(asset.uri).arrayBuffer());
    init = { method: 'POST', body: bytes, headers: { ...headers(), 'Content-Type': 'application/octet-stream' } };
  }
  const res = await fetch(`${API_URL}/api/resume`, init);
  if (!res.ok) throw await failure(res, "Couldn't read the resume");
  const profile = (await res.json()) as Profile;
  return { ...profile, resumeFile };
}
