// Vercel 빌드: index.html을 dist/로 복사하고 환경 변수로 Supabase 설정(config.js)을 만든다.
import { mkdirSync, copyFileSync, writeFileSync } from 'node:fs';
const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
mkdirSync('dist', { recursive: true });
copyFileSync('index.html', 'dist/index.html');
writeFileSync('dist/config.js', `window.MM_CONFIG=${JSON.stringify({ url, key }).replace(/</g, '\\u003c')};\n`);
console.log(url && key ? 'Supabase config written' : 'WARNING: SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY not set; app will save on this device only');
