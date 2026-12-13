/* =====================================================================
   content/ 폴더의 JSON 파일들을 모아 content.js(window.DSL_CONTENT)를 만듭니다.
   - Cloudflare Pages 빌드 명령: node scripts/build-content.mjs
   - 로컬 미리보기: node scripts/build-content.mjs && python3 -m http.server
   관리자 페이지(/admin)에서 저장하면 content/ 아래 JSON이 바뀌고,
   Cloudflare가 이 스크립트를 실행해 사이트에 반영합니다.
   content.js는 이 스크립트가 만드는 파일이므로 직접 고치지 마세요.
   ===================================================================== */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'content');

const readJSON = (p) => {
  try { return JSON.parse(readFileSync(p, 'utf8')); }
  catch (e) { throw new Error(`JSON 파일을 읽을 수 없습니다: ${p}\n  ${e.message}`); }
};
const readDir = (sub) => {
  const d = join(DIR, sub);
  if (!existsSync(d)) return [];
  return readdirSync(d).filter((f) => f.endsWith('.json')).sort().map((f) => ({ file: `${sub}/${f}`, data: readJSON(join(d, f)) }));
};
const setting = (name) => readJSON(join(DIR, 'settings', `${name}.json`));

/* ---- 관리자 페이지가 저장한 값을 사이트가 기대하는 모양으로 정리 ----
   · { ko, en } 에서 비어 있는 en 은 지우고(→ 한국어로 대체 표시), ko·en 모두 비면 null
   · 빈 문자열은 null (사진·파일·링크가 비어 있으면 기본 이미지/숨김 처리) */
const isLang = (o) => o && typeof o === 'object' && !Array.isArray(o) &&
  Object.keys(o).length > 0 && Object.keys(o).every((k) => k === 'ko' || k === 'en');
const blank = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
function clean(v) {
  if (Array.isArray(v)) return v.map(clean);
  if (v && typeof v === 'object') {
    if (isLang(v)) {
      const o = {};
      if (!blank(v.ko)) o.ko = v.ko;
      if (!blank(v.en)) o.en = v.en;
      if (o.ko === undefined) return o.en === undefined ? null : { ko: o.en, en: o.en };
      return o;
    }
    if (Object.keys(v).length === 0) return null;   // 비어 있는 묶음(예: 학과·학번 미입력) → 없음
    const o = {};
    for (const [k, x] of Object.entries(v)) { if (x !== undefined) o[k] = clean(x); }
    return o;
  }
  if (typeof v === 'string' && v.trim() === '') return null;
  if (typeof v === 'string' && v.startsWith('/assets/')) return v.slice(1);   // 업로드 경로를 사이트 기준 상대 경로로
  return v;
}

const errors = [];

/* ---- 프로젝트: 학기 최신순 → 같은 학기 안에서는 order 작은 순 ---- */
const projectFiles = readDir('projects');
const seen = new Set();
const projects = projectFiles
  .map(({ file, data }, i) => {
    const p = clean(data);
    if (!p.id) errors.push(`${file}: id 가 비어 있습니다`);
    else if (seen.has(p.id)) errors.push(`${file}: id '${p.id}' 가 다른 프로젝트와 겹칩니다`);
    seen.add(p.id);
    if (!/^\d{4}-[12]$/.test(p.semester || '')) errors.push(`${file}: 학기 형식은 2026-1 처럼 써야 합니다 (현재: ${p.semester})`);
    p.team = (p.team || []).map((m) => ({ name: m.name, cohort: m.cohort === undefined || m.cohort === null || m.cohort === '' ? null : Number(m.cohort) }));
    p.tech = p.tech || [];
    p.awarded = !!p.awarded;
    if (p.thumb === undefined) p.thumb = null;
    if (p.file === undefined) p.file = null;
    return { p, i, order: typeof p.order === 'number' ? p.order : 100 };
  })
  .sort((a, b) => (a.p.semester < b.p.semester ? 1 : a.p.semester > b.p.semester ? -1 : a.order - b.order || a.i - b.i))
  .map(({ p }) => { const { order, ...rest } = p; return rest; });

/* ---- 기수: active(활동 중) → 활동 구성원, 나머지 → 알럼나이. 최신 기수부터 ---- */
const ordinal = (n) => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const cohorts = readDir('cohorts').map(({ file, data }) => {
  const c = clean(data);
  const n = Number(c.number);
  if (!Number.isInteger(n) || n < 1) errors.push(`${file}: 기수 번호가 올바르지 않습니다 (현재: ${c.number})`);
  return {
    n, active: !!c.active,
    out: {
      id: `cohort${n}`,
      title: c.title || { ko: `${n}기`, en: `${ordinal(n)} Cohort` },
      members: (c.members || []).filter((m) => m && m.name)
    }
  };
}).sort((a, b) => b.n - a.n);

/* ---- 운영진: 프로젝트 연결 정리 ---- */
const staff = clean(setting('staff'));
staff.groups = (staff.groups || []).map(({ featured, ...g }) => (featured ? { ...g, featured: true } : g));
staff.people = (staff.people || []).map((p) => ({ ...p, highlights: p.highlights || [], projects: p.projects || [], tagline: p.tagline ?? null, photo: p.photo ?? null }));
const ids = new Set(staff.groups.map((g) => g.id));
staff.people.forEach((p) => { if (!ids.has(p.dept)) errors.push(`운영진 '${(p.name && p.name.ko) || p.id}': 부서 '${p.dept}' 가 부서 목록에 없습니다`); });

const advisor = clean(setting('advisor'));
advisor.photo = advisor.photo ?? null;
advisor.quote = advisor.quote ?? null;

const recruit = clean(setting('recruit'));
recruit.formUrl = recruit.formUrl ?? null;
if (recruit.status !== 'open') recruit.status = 'closed';

const alumniPage = clean(setting('alumni'));
alumniPage.deptFilters = (alumniPage.deptFilters || []).map((d) => ({ ...d, match: d.match || [] }));

const membersPage = clean(setting('members'));
membersPage.leads = membersPage.leads || [];

const taxonomy = clean(setting('taxonomy'));
const content = {
  ui: clean(setting('ui')),
  home: clean(setting('home')),
  about: clean(setting('about')),
  activities: clean(setting('activities')),
  projectTypes: taxonomy.projectTypes || [],
  projectFields: taxonomy.projectFields || [],
  projects,
  advisor,
  members: { ...membersPage, cohorts: cohorts.filter((c) => c.active).map((c) => c.out) },
  staff,
  alumni: { ...alumniPage, cohorts: cohorts.filter((c) => !c.active).map((c) => c.out) },
  recruit,
  contact: clean(setting('contact'))
};

if (errors.length) {
  console.error('콘텐츠 오류 — 아래를 고친 뒤 다시 저장하세요:\n  - ' + errors.join('\n  - '));
  process.exit(1);
}

const header = `/* 자동 생성 파일 — 직접 수정하지 마세요.
   내용은 관리자 페이지(/admin) 또는 content/ 폴더의 JSON에서 고치고,
   node scripts/build-content.mjs 로 다시 만듭니다. */\n`;
writeFileSync(join(ROOT, 'content.js'), header + 'window.DSL_CONTENT = ' + JSON.stringify(content, null, 1) + ';\n');
console.log(`content.js 생성 완료 — 프로젝트 ${projects.length}개, 활동 기수 ${content.members.cohorts.length}개, 알럼나이 기수 ${content.alumni.cohorts.length}개, 운영진 ${staff.people.length}명`);
