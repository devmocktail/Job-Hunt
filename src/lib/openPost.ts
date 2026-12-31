import * as WebBrowser from 'expo-web-browser';
import { Linking, Platform } from 'react-native';

import type { Job } from './types';

/**
 * Opens a job post. Naukri posts go to the Naukri app if it is installed, or else the phone's browser,
 * where the user is already signed in, so Naukri's own Apply button works in one tap.
 * Orbit never sees the Naukri login. LinkedIn posts open in a browser sheet inside the app.
 */
export function openJobPost(job: Job, url: string = job.url) {
  if (job.source === 'Naukri' && Platform.OS !== 'web') return Linking.openURL(url);
  return WebBrowser.openBrowserAsync(url);
}

/** How the Apply step reads for this job. */
export function applyStep(job: Job): { title: string; subtitle: string; body: string; button: string } {
  if (job.source === 'Naukri' && !job.applyOnCompanySite)
    return {
      title: 'Apply on Naukri',
      subtitle: 'Opens Naukri, where you are signed in',
      body: 'Naukri sends your Naukri profile and resume, so update your Naukri resume with the changes above first. Then press Apply on Naukri and come back to log it.',
      button: 'Naukri',
    };
  if (job.source === 'Naukri')
    return {
      title: "Apply on the company's site",
      subtitle: 'Naukri links to their careers page',
      body: 'Open the post on Naukri and follow "Apply on company site". Fill the form, attach your tuned resume and press submit there. Then come back and log it.',
      button: 'Open post',
    };
  return {
    title: 'Apply on the job page',
    subtitle: 'Opens the post in a browser sheet',
    body: 'Check the form, attach your tuned resume, and press submit there. Then come back and log it.',
    button: 'Open post',
  };
}
