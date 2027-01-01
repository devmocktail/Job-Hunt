# JobOrbit — job radar for iOS and Android

Upload your resume, get a daily list of matching .NET and AI jobs, and work through each application
with a ready-made kit: resume tweaks, the job link, an intro note for the recruiter, and a follow-up reminder.

**JobOrbit never submits for you.** You review every form and press submit yourself.

## Run it on your phone

1. Install **Expo Go** from the App Store (iPhone) or Play Store (Android).
2. On your computer, from this folder:
   ```
   npm install
   npx expo start
   ```
3. Scan the QR code: with the Camera app on iPhone, or from inside Expo Go on Android.
   Phone and computer must be on the same Wi-Fi. If they are not, run `npx expo start --tunnel`.

`npm run web` opens it in a browser instead.

## Screens

| Screen | What it does |
| --- | --- |
| Onboarding | Upload a resume (PDF/DOC/DOCX), see the parsed profile, pick roles, cities, work setup and experience |
| Today | Matches ranked with preferred cities first, then by score. Top picks, filters (.NET / AI / rest of India), pull to refresh |
| Job | Match score with a breakdown, why you match, watch-outs, resume changes to make, and the recruiter intro note |
| Application kit | Four steps: tune the resume, apply on the job page, send the note, follow up after 4 days |
| Applications | Pipeline from Saved to Applied, Interview and Offer, with follow-ups that are due |
| Profile | Resume, skills, search settings, start over |

## Data

Without a backend the app runs on **demo data**: a made-up profile and 7 made-up jobs (4 in Bengaluru).
For live data, run the backend in `../orbit-api` (see its README), then point the app at it in `.env.local`:

```
EXPO_PUBLIC_API_URL=http://<your PC's Wi-Fi IP>:5080
EXPO_PUBLIC_API_KEY=<only if the server has Orbit:AccessKey set>
```

The backend serves:

- `POST /api/resume`: a multipart `file` upload (PDF or .docx); returns a `Profile` (see `src/lib/types.ts`)
- `GET /api/jobs?roles=&cities=&otherCities=&modes=&exp=&hour=`: returns `Job[]`, scored and with notes

The URL is built into the app, so changing it means a new APK. Android release builds allow plain `http://`
because `app.json` sets `usesCleartextTraffic` (via `expo-build-properties`).

Match score = 35% title and level + 35% skills + 15% domain + 15% location and work setup.
Jobs scoring under 55% are hidden.

## Code map

- `src/app/`: screens (Expo Router)
- `src/components/`: UI kit (radar, match ring, cards, chips, toast, bottom sheet)
- `src/lib/`: store (saved on the device with AsyncStorage), API client, scoring helpers
- `src/theme/`: colours, gradients, fonts
- `src/data/seed.ts`: demo jobs and profile

Before shipping a change: `npx @expo/agent-cli typecheck` and `npx @expo/agent-cli lint`.
