// Vercel 빌드 (Build Output API v3): .vercel/output 을 만든다.
//   static/              누구나 받는 파일: 로그인 화면(shell), 스타일, 아이콘, manifest
//   functions/api/app    앱 본체. 난독화해서 함수 안에만 넣고, 승인된 계정에만 내려준다
import { mkdirSync, copyFileSync, cpSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import JsObfuscator from 'javascript-obfuscator';

const env = process.env;
const url = (env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
const key = env.SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || '';
if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY 환경 변수가 필요해요');

const out = '.vercel/output', st = `${out}/static`, fn = `${out}/functions/api/app.func`;
rmSync(out, { recursive: true, force: true });
mkdirSync(`${st}/vendor`, { recursive: true });
mkdirSync(fn, { recursive: true });

const obfuscate = (file, edit = (s) => s) => JsObfuscator.obfuscate(edit(readFileSync(file, 'utf8')), {
  compact: true,
  simplify: true,
  identifierNamesGenerator: 'hexadecimal',
  stringArray: true,
  stringArrayEncoding: ['base64'],
  stringArrayThreshold: 0.8,
  target: 'browser',
}).getObfuscatedCode();

cpSync('public', st, { recursive: true });
copyFileSync('src/index.html', `${st}/index.html`);
for (const f of ['install.html', 'install.js', 'guide.html', 'guide.js', 'loginbox.js']) copyFileSync(`src/${f}`, `${st}/${f}`);
copyFileSync('src/styles.css', `${st}/styles.css`);
const sbRoot = dirname(createRequire(import.meta.url).resolve('@supabase/supabase-js/package.json'));
copyFileSync(join(sbRoot, 'dist/umd/supabase.js'), `${st}/vendor/supabase.js`);
writeFileSync(`${st}/shell.js`, obfuscate('src/shell.js', (s) => s.replace('__MM_CONFIG__', () => JSON.stringify({ url, key }))));

copyFileSync('server/app.mjs', `${fn}/index.mjs`);
writeFileSync(`${fn}/app.code.js`, obfuscate('src/app.js'));
writeFileSync(`${fn}/.vc-config.json`, JSON.stringify({
  runtime: 'nodejs24.x',
  handler: 'index.mjs',
  launcherType: 'Nodejs',
  shouldAddHelpers: false,
  regions: ['icn1'],
  maxDuration: 15,
  environment: { MM_URL: url, MM_KEY: key },
}));

const csp = [
  "default-src 'none'",
  "script-src 'self' blob:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data:",
  `connect-src 'self' ${url}`,
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');
writeFileSync(`${out}/config.json`, JSON.stringify({
  version: 3,
  overrides: Object.fromEntries(['install', 'guide'].map((p) => [`${p}.html`, { path: p, contentType: 'text/html; charset=utf-8' }])),
  routes: [
    {
      src: '/(.*)',
      headers: {
        'Content-Security-Policy': csp,
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
        'Cross-Origin-Opener-Policy': 'same-origin',
        'Cross-Origin-Resource-Policy': 'same-origin',
        'X-Robots-Tag': 'noindex, nofollow',
      },
      continue: true,
    },
    { handle: 'filesystem' },
    { src: '/(.*)', status: 404, dest: '/index.html' },
  ],
}, null, 1));
console.log('build ok');
