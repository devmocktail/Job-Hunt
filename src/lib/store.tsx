import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { fetchJobs, fetchRoles } from './api';
import { needsRefresh, searchKey } from './jobs';
import type { AppStatus, Application, Job, Preferences, Profile, RoleOption } from './types';

const STORAGE_KEY = 'orbit:v1';
/** Wait for the user to finish tapping filters before asking the server again. */
const REFRESH_DELAY_MS = 1000;
/** How soon to ask again while the server is still scoring. */
const PARTIAL_POLL_MS = 15_000;

export const DEFAULT_PREFS: Preferences = {
  roles: [],
  cities: ['Bengaluru'],
  includeOtherCities: false,
  workModes: ['Office', 'Hybrid'],
  experience: ['0-2', '2-5'],
  refreshHour: 8,
};

interface State {
  hydrated: boolean;
  onboarded: boolean;
  profile: Profile | null;
  prefs: Preferences;
  apps: Record<string, Application>;
  /** The latest matches from the server. */
  jobs: Job[];
  /** Jobs in Applications that the server no longer returns (old post, changed filters). */
  archive: Record<string, Job>;
  lastRefresh?: string;
  /** The search (see searchKey) that `jobs` came from. */
  fetchedFor?: string;
  /** The server was still scoring when it returned `jobs`. */
  partial: boolean;
  loading: boolean;
  error?: string;
}

type Persisted = Pick<State, 'onboarded' | 'profile' | 'prefs' | 'apps' | 'jobs' | 'archive' | 'lastRefresh' | 'fetchedFor' | 'partial'>;

type Action =
  | { type: 'hydrate'; data: Partial<Persisted> }
  | { type: 'onboard'; profile: Profile; prefs: Preferences }
  | { type: 'setProfile'; profile: Profile }
  | { type: 'setPrefs'; prefs: Partial<Preferences> }
  | { type: 'loading' }
  | { type: 'jobs'; jobs: Job[]; partial: boolean; fetchedFor: string }
  | { type: 'error'; message: string }
  | { type: 'toggleSave'; jobId: string }
  | { type: 'status'; jobId: string; status: AppStatus }
  | { type: 'toggleChange'; jobId: string; changeId: string }
  | { type: 'roles'; roles: RoleOption[]; prefs: Preferences }
  | { type: 'noteSent'; jobId: string }
  | { type: 'remove'; jobId: string }
  | { type: 'reset' };

const initial: State = {
  hydrated: false,
  onboarded: false,
  profile: null,
  prefs: DEFAULT_PREFS,
  apps: {},
  jobs: [],
  archive: {},
  partial: false,
  loading: false,
};

const now = () => new Date().toISOString();

function ensureApp(state: State, jobId: string): Application {
  return state.apps[jobId] ?? { jobId, status: 'saved', savedAt: now(), resumeDone: [], updatedAt: now() };
}

function withApp(state: State, app: Application): State {
  return { ...state, apps: { ...state.apps, [app.jobId]: { ...app, updatedAt: now() } } };
}

/** Keep a copy of every tracked job, so a refresh that drops its post can't drop the application. */
function archiveTracked(state: State, fresh: Job[]): Record<string, Job> {
  const archive: Record<string, Job> = {};
  for (const id of Object.keys(state.apps)) {
    const job = fresh.find((j) => j.id === id) ?? findJob(state, id);
    if (job) archive[id] = job;
  }
  return archive;
}

function findJob(state: State, id: string | undefined): Job | undefined {
  return id ? (state.jobs.find((j) => j.id === id) ?? state.archive[id]) : undefined;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Saved data, minus anything damaged that would crash the app each time it opens. */
function readSaved(raw: string | null): Partial<Persisted> {
  const saved: unknown = raw ? JSON.parse(raw) : null;
  if (!isRecord(saved)) return {};
  const data = { ...saved } as Partial<Persisted>;
  if (!Array.isArray(data.jobs)) delete data.jobs;
  if (!isRecord(data.archive)) delete data.archive;
  if (!isRecord(data.profile)) data.onboarded = false; // no screen works without a profile
  data.apps = Object.fromEntries(
    Object.entries(isRecord(data.apps) ? data.apps : {})
      .filter(([, app]) => isRecord(app))
      .map(([id, app]) => [id, { ...app, resumeDone: Array.isArray(app.resumeDone) ? app.resumeDone : [] }]),
  );
  return data;
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'hydrate':
      return { ...state, ...action.data, prefs: { ...DEFAULT_PREFS, ...action.data.prefs }, hydrated: true };
    case 'onboard':
      return { ...state, onboarded: true, profile: action.profile, prefs: action.prefs, error: undefined };
    case 'setProfile':
      // The roles picked before belong to the previous resume.
      return { ...state, profile: action.profile, prefs: { ...state.prefs, roles: [] }, error: undefined };
    case 'roles': {
      if (!state.profile) return state;
      const profile = { ...state.profile, roles: action.roles };
      // The jobs on screen came from a search for these same roles, so this alone must not start another one.
      return { ...state, profile, fetchedFor: state.prefs === action.prefs ? searchKey(state.prefs, profile) : state.fetchedFor };
    }
    case 'setPrefs':
      return { ...state, prefs: { ...state.prefs, ...action.prefs }, error: undefined };
    case 'loading':
      return { ...state, loading: true, error: undefined };
    case 'jobs':
      if (!state.onboarded) return { ...state, loading: false }; // "Start over" was pressed while this was loading
      return {
        ...state,
        loading: false,
        error: undefined,
        jobs: action.jobs,
        archive: archiveTracked(state, action.jobs),
        partial: action.partial,
        fetchedFor: action.fetchedFor,
        lastRefresh: now(),
      };
    case 'error':
      return { ...state, loading: false, partial: false, error: action.message };
    case 'toggleSave': {
      if (state.apps[action.jobId]?.status === 'saved') {
        const { [action.jobId]: _removed, ...rest } = state.apps;
        return { ...state, apps: rest };
      }
      if (state.apps[action.jobId]) return state;
      return withApp(state, ensureApp(state, action.jobId));
    }
    case 'status': {
      const app = ensureApp(state, action.jobId);
      // Back to Saved means it wasn't applied to after all, so a later "I applied" starts a new follow-up clock.
      const appliedAt = action.status === 'saved' ? undefined : action.status === 'applied' ? (app.appliedAt ?? now()) : app.appliedAt;
      return withApp(state, { ...app, status: action.status, appliedAt });
    }
    case 'toggleChange': {
      const app = ensureApp(state, action.jobId);
      const done = app.resumeDone.includes(action.changeId)
        ? app.resumeDone.filter((c) => c !== action.changeId)
        : [...app.resumeDone, action.changeId];
      return withApp(state, { ...app, resumeDone: done });
    }
    case 'noteSent': {
      const app = ensureApp(state, action.jobId);
      return withApp(state, { ...app, noteSentAt: app.noteSentAt ? undefined : now() });
    }
    case 'remove': {
      const { [action.jobId]: _removed, ...rest } = state.apps;
      return { ...state, apps: rest };
    }
    case 'reset':
      return { ...initial, hydrated: true };
  }
}

interface StoreValue {
  state: State;
  dispatch: React.Dispatch<Action>;
  refresh: () => Promise<void>;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);
  const inFlight = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => dispatch({ type: 'hydrate', data: readSaved(raw) }))
      .catch(() => dispatch({ type: 'hydrate', data: {} }));
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const data: Persisted = {
      onboarded: state.onboarded,
      profile: state.profile,
      prefs: state.prefs,
      apps: state.apps,
      jobs: state.jobs,
      archive: state.archive,
      lastRefresh: state.lastRefresh,
      fetchedFor: state.fetchedFor,
      partial: state.partial,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [state.hydrated, state.onboarded, state.profile, state.prefs, state.apps, state.jobs, state.archive, state.lastRefresh, state.fetchedFor, state.partial]);

  const load = useCallback(async (quiet: boolean) => {
    if (inFlight.current) return; // the effect below asks again if the search changed meanwhile
    inFlight.current = true;
    if (!quiet) dispatch({ type: 'loading' });
    const { prefs, profile } = latest.current;
    let result: Action;
    try {
      result = { type: 'jobs', ...(await fetchJobs(prefs)), fetchedFor: searchKey(prefs, profile) };
    } catch (e) {
      result = { type: 'error', message: e instanceof Error ? e.message : 'Something went wrong' };
    }
    inFlight.current = false;
    dispatch(result);
    // A profile saved by an older version has no roles yet: take them from the server once it has worked them out.
    if (result.type === 'jobs' && profile && !profile.roles?.length) {
      const roles = await fetchRoles(profile).catch(() => []);
      if (roles.length && latest.current.profile === profile) dispatch({ type: 'roles', roles, prefs });
    }
  }, []);
  const refresh = useCallback(() => load(false), [load]);

  // Load by itself when there is nothing yet, the search or resume changed, or the morning run has passed.
  // A finished load clears the need even with zero matches, and an error waits for Retry, so this can't loop.
  const { hydrated, onboarded, loading, error, lastRefresh, fetchedFor, prefs, profile, partial } = state;
  useEffect(() => {
    if (!hydrated || !onboarded || loading || error) return;
    if (needsRefresh({ lastRefresh, fetchedFor, prefs, profile })) {
      const t = setTimeout(() => load(false), lastRefresh ? REFRESH_DELAY_MS : 0);
      return () => clearTimeout(t);
    }
    if (partial) {
      const t = setTimeout(() => load(true), PARTIAL_POLL_MS);
      return () => clearTimeout(t);
    }
  }, [hydrated, onboarded, loading, error, lastRefresh, fetchedFor, prefs, profile, partial, load]);

  // The app often stays open in the background overnight, so check again when it comes back.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (status) => {
      const s = latest.current;
      if (status === 'active' && s.hydrated && s.onboarded && (s.error || needsRefresh(s))) load(false);
    });
    return () => sub.remove();
  }, [load]);

  const value = useMemo(() => ({ state, dispatch, refresh }), [state, refresh]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

/** A job from the latest matches or, for tracked applications, the saved copy. */
export function useJob(id: string | undefined) {
  const { state } = useStore();
  return findJob(state, id);
}

/** Applications with their jobs, including jobs the server no longer returns. */
export function useTrackedJobs() {
  const { state } = useStore();
  return useMemo(
    () =>
      Object.values(state.apps)
        .map((app) => ({ app, job: findJob(state, app.jobId) }))
        .filter((r): r is { app: Application; job: Job } => !!r.job),
    [state],
  );
}

export async function clearStorage() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
