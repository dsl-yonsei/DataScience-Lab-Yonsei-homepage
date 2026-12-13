// GET /api/auth — 관리자 페이지의 "GitHub로 로그인" 버튼이 여는 팝업. GitHub 로그인 화면으로 보냅니다.
import { STATE_COOKIE, resultPage } from './_oauth.js';

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if (url.searchParams.get('provider') !== 'github') {
    return resultPage('error', { error: '지원하지 않는 로그인 방식입니다.' }, env);
  }
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return resultPage('error', { error: '서버에 GitHub 로그인 설정(GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET)이 아직 없습니다. 인수인계 문서의 "관리자 로그인 설정"을 확인하세요.' }, env);
  }
  const requested = url.searchParams.get('scope') || 'repo';
  const scope = requested === 'public_repo' ? 'public_repo,user' : 'repo,user';
  const state = crypto.randomUUID().replaceAll('-', '');
  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: `${url.origin}/api/callback`,
    scope,
    state
  });
  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://github.com/login/oauth/authorize?${params}`,
      'Set-Cookie': `${STATE_COOKIE}=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      'Cache-Control': 'no-store'
    }
  });
}
