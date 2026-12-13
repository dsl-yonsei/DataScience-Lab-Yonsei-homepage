/* 관리자 페이지(/admin) GitHub 로그인 공통 코드 — Cloudflare Pages Functions
   필요한 환경 변수 (Cloudflare 대시보드 → Pages 프로젝트 → Settings → Variables and Secrets):
     GITHUB_CLIENT_ID      GitHub OAuth App 의 Client ID
     GITHUB_CLIENT_SECRET  GitHub OAuth App 의 Client Secret (Secret 으로 저장)
     ALLOWED_ORIGINS       (선택) 관리자 페이지를 여는 주소 목록, 쉼표로 구분.
                           기본값: dsl-yonsei.com, www.dsl-yonsei.com, dsl-yonsei.pages.dev(미리보기 포함) */

export const STATE_COOKIE = 'dsl_cms_state';

export function isAllowedOrigin(origin, env) {
  if (!origin) return false;
  if (env && env.ALLOWED_ORIGINS) {
    return env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean).includes(origin);
  }
  return /^https:\/\/((www\.)?dsl-yonsei\.com|([a-z0-9-]+\.)?dsl-yonsei\.pages\.dev)$/.test(origin);
}

const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* 로그인 팝업 → 관리자 페이지로 결과를 전달하는 페이지.
   관리자 페이지가 "authorizing:github" 로 응답하면, 허용된 주소일 때만 결과(토큰)를 보냅니다. */
export function resultPage(status, payload, env, extraHeaders = {}) {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  const allowed = env && env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean) : null;
  const text = status === 'success'
    ? '로그인되었습니다. 이 창은 자동으로 닫힙니다.'
    : `로그인하지 못했습니다: ${payload.error || '알 수 없는 오류'}`;
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<title>DSL 관리자 로그인</title></head>
<body style="font-family: system-ui, sans-serif; padding: 32px; color: #1f2937;">
<p>${escapeHTML(text)}</p>
<script>
(() => {
  const message = ${JSON.stringify(message).replace(/</g, '\\u003c')};
  const allowed = ${JSON.stringify(allowed)};
  const ok = (o) => allowed ? allowed.includes(o) : /^https:\\/\\/((www\\.)?dsl-yonsei\\.com|([a-z0-9-]+\\.)?dsl-yonsei\\.pages\\.dev)$/.test(o);
  if (!window.opener) { document.body.insertAdjacentHTML('beforeend', '<p>관리자 페이지에서 다시 로그인해 주세요.</p>'); return; }
  window.addEventListener('message', (e) => {
    if (e.data === 'authorizing:github' && ok(e.origin)) window.opener.postMessage(message, e.origin);
  });
  window.opener.postMessage('authorizing:github', '*');
})();
</script></body></html>`;
  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders }
  });
}

export function readCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}
