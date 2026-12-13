// GET /api/callback — GitHub 로그인 후 돌아오는 주소. 코드를 토큰으로 바꿔 관리자 페이지에 전달합니다.
import { STATE_COOKIE, resultPage, readCookie } from './_oauth.js';

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const clear = { 'Set-Cookie': `${STATE_COOKIE}=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0` };
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (url.searchParams.get('error')) {
    return resultPage('error', { error: url.searchParams.get('error_description') || 'GitHub에서 로그인을 취소했습니다.' }, env, clear);
  }
  if (!code || !state || state !== readCookie(request, STATE_COOKIE)) {
    return resultPage('error', { error: '로그인 요청이 만료되었거나 올바르지 않습니다. 다시 시도해 주세요.' }, env, clear);
  }
  let data;
  try {
    const res = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'dsl-yonsei-cms' },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${url.origin}/api/callback`
      })
    });
    data = await res.json();
  } catch (e) {
    return resultPage('error', { error: 'GitHub에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.' }, env, clear);
  }
  if (!data || !data.access_token) {
    return resultPage('error', { error: (data && (data.error_description || data.error)) || '토큰을 받지 못했습니다.' }, env, clear);
  }
  return resultPage('success', { provider: 'github', token: data.access_token }, env, clear);
}
