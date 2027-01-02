export type WorkMode = 'Office' | 'Hybrid' | 'Remote';
/** Key of one of the resume's target roles, e.g. 'jira-admin'. */
export type Track = string;
export type ExperienceBand = '0-2' | '2-5';
export type ChangeKind = 'KEYWORD' | 'REWRITE' | 'STRUCTURE';

/** One honest resume edit for a job. REWRITE changes carry the current bullet and the new one. */
export interface ResumeChange {
  id: string;
  kind: ChangeKind;
  text: string;
  before?: string;
  after?: string;
}

export interface Contact {
  name: string;
  title: string;
  relation: string;
  linkedin: string;
  /** LinkedIn connection note, 150–200 characters. */
  note: string;
  hook: string;
}

/** Match score parts, each 0–1. Score = 0.35 title + 0.35 skills + 0.15 domain + 0.15 logistics. */
export interface Breakdown {
  title: number;
  skills: number;
  domain: number;
  logistics: number;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  companyInfo: string;
  url: string;
  secondUrl?: string;
  postedAt: string;
  city: string;
  workMode: WorkMode;
  workModeDetail?: string;
  experience: string;
  track: Track;
  /** The role's name. Missing on jobs saved before roles came from the resume. */
  trackLabel?: string;
  breakdown: Breakdown;
  matched: string[];
  why: string[];
  watchOuts: string[];
  changes: ResumeChange[];
  gaps: string[];
  contact?: Contact;
  backup?: string;
  /** Job board the post came from. Missing means LinkedIn. */
  source?: 'LinkedIn' | 'Naukri';
  /** Only when the post discloses it, e.g. "6-10 Lacs P.A." */
  salary?: string;
  /** Naukri: the Apply button leads to the company's own site. */
  applyOnCompanySite?: boolean;
}

export type AppStatus = 'saved' | 'applied' | 'interview' | 'offer' | 'closed';

export interface Application {
  jobId: string;
  status: AppStatus;
  savedAt: string;
  appliedAt?: string;
  noteSentAt?: string;
  /** Ids of resume changes the user has made for this job. */
  resumeDone: string[];
  updatedAt: string;
}

export interface RoleOption {
  key: Track;
  label: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface Profile {
  name: string;
  headline: string;
  location: string;
  currentRole: string;
  startedAt: string;
  education: string;
  summary: string;
  skills: SkillGroup[];
  /** Jobs the resume points to; the search uses these. Missing on profiles saved before the server worked them out. */
  roles?: RoleOption[];
  /** Work experience in years, as read from the resume or corrected by the user. */
  years?: number;
  /** The server has Claude read resumes. Otherwise it reads them itself and no AI company sees them. */
  usesClaude?: boolean;
  /** When the user last corrected the profile: the jobs are then scored again. */
  editedAt?: string;
  resumeFile?: { name: string; size?: number; uploadedAt: string };
}

/** Corrections to what was read from the resume. */
export interface ProfileEdit {
  name: string;
  years?: number;
  /** Job titles to search for. */
  roles: string[];
  skills: SkillGroup[];
}

export interface Preferences {
  /** Picked roles. Empty means all of the resume's roles. */
  roles: Track[];
  cities: string[];
  includeOtherCities: boolean;
  workModes: WorkMode[];
  experience: ExperienceBand[];
  refreshHour: number;
}
