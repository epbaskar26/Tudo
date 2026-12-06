// Vercel build: writes dist/ (the web app, the Android download page and bundled libraries).
import { mkdirSync, copyFileSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { loadConfig, transform, VENDOR } from './transform.mjs';
const cfg = loadConfig();
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/lib', { recursive: true });
for (const [name, src] of Object.entries(VENDOR)) copyFileSync(src, 'dist/lib/' + name);
// A build id, so open tabs can tell a newer version was deployed and reload (see checkUpdate in index.html).
const build = (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 12) || String(Date.now());
writeFileSync('dist/index.html', transform(readFileSync('index.html', 'utf8'), cfg).replace('<script>window.TUDO_CONFIG', '<script>window.TUDO_BUILD = ' + JSON.stringify(build) + '; window.TUDO_CONFIG'));
writeFileSync('dist/version.json', JSON.stringify({ build }));
copyFileSync('download.html', 'dist/download.html');
console.log('dist/ ready' + (cfg.supabaseUrl ? ' (accounts on: ' + cfg.supabaseUrl + ')' : ' (accounts off: fill in tudo.config.json)'));
