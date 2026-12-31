// Builds the web version of Orbit into ../orbit-api/wwwroot, so the Orbit server hosts it at its own address.
// Run: npm run export:web   (then deploy orbit-api)
import { spawnSync } from 'node:child_process';

const out = '../orbit-api/wwwroot';
const r = spawnSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', out, '--clear'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, EXPO_PUBLIC_API_URL: 'same-origin', EXPO_PUBLIC_API_KEY: '' },
});
process.exit(r.status ?? 1);
