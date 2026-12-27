// GET /api/app — 앱 본체 코드를 승인된 계정에만 내려준다.
// 로그인 토큰으로 Supabase 의 권한 함수를 불러 부모(관리자)이거나 승인된 아이인지 확인한다.
import { readFileSync } from 'node:fs';

let code;
const loadCode = () => (code ??= readFileSync(new URL('./app.code.js', import.meta.url), 'utf8'));

export async function checkAccess(token, { url, key }, fetchFn = fetch) {
  const call = async (fn) => {
    const r = await fetchFn(`${url}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: key, authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(8000),
    });
    if (r.status === 401 || r.status === 403) return { denied: true };
    if (!r.ok) throw new Error(`${fn} ${r.status}`);
    return { value: await r.json() };
  };
  const [parent, kid] = await Promise.all([call('kc_is_parent'), call('mm_my_kid')]);
  if (parent.denied || kid.denied) return 401;
  return parent.value === true || (typeof kid.value === 'string' && kid.value) ? 200 : 403;
}

export default async function handler(req, res) {
  const end = (status, body, type = 'text/plain') => {
    res.statusCode = status;
    res.setHeader('content-type', `${type}; charset=utf-8`);
    res.setHeader('cache-control', 'private, no-store');
    res.end(body);
  };
  if (req.method !== 'GET') return end(405, 'method not allowed');
  // 다른 사이트에서 부르는 요청은 받지 않는다
  const site = req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin') return end(403, 'forbidden');
  const token = /^Bearer ([\w-]+\.[\w-]+\.[\w-]+)$/.exec(req.headers.authorization || '')?.[1];
  if (!token) return end(401, 'login required');
  try {
    const status = await checkAccess(token, { url: process.env.MM_URL, key: process.env.MM_KEY });
    if (status !== 200) return end(status, status === 401 ? 'login required' : 'not approved');
    return end(200, loadCode(), 'text/javascript');
  } catch (e) {
    console.error('app access check failed:', e.message);
    return end(502, 'try again');
  }
}
