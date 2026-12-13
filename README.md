# DSL 홈페이지 — 운영 · 인수인계 가이드

- 사이트: **https://dsl-yonsei.com**
- 관리자 페이지: **https://dsl-yonsei.com/admin/**
- 저장소: GitHub (`admin/config.yml` 의 `backend.repo` 에 적힌 주소)
- 배포: Cloudflare Pages 프로젝트 `dsl-yonsei` (학회 계정 Dslab.yonsei@gmail.com)

```
관리자 페이지(/admin)에서 저장
   → GitHub 저장소의 content/ 폴더에 커밋
   → Cloudflare Pages가 자동으로 빌드(node scripts/build-content.mjs) · 배포
   → 1~2분 뒤 사이트에 반영
```

코드를 몰라도 **관리자 페이지에서 모든 내용(운영진, 프로젝트, 학회원 명단, 모집 일정, 페이지 문구, 사진)** 을 바꿀 수 있습니다.

---

## 1. 관리자 페이지 쓰는 법

1. https://dsl-yonsei.com/admin/ 접속 → **GitHub(으)로 로그인**.
   - 학회 GitHub 조직(Organization)의 멤버이고 저장소 쓰기 권한이 있어야 저장됩니다. (6번 참고)
2. 왼쪽 메뉴에서 고칠 항목을 고르고, 수정한 뒤 오른쪽 위 **저장**.
3. 1~2분 뒤 사이트를 새로고침하면 반영됩니다. (안 바뀌면 7번 문제 해결)

| 메뉴 | 내용 |
|---|---|
| **프로젝트** | 프로젝트 게시물. 하나 = 파일 하나(`content/projects/ID.json`). 썸네일·발표 PDF 업로드 |
| **운영진** | 운영진 페이지 전체 — 임기 표시, 소개 문구, 부서, 운영진 명단·사진·참여 프로젝트 |
| **기수별 학회원** | 기수별 명단. **"현재 활동 중"** 을 켜면 활동 구성원 페이지, 끄면 알럼나이 페이지에 표시 |
| **모집 안내** | 모집 중/마감 상태, 지원서 링크, 일정, 지원 자격, 전형 절차 |
| **페이지 설정** | 홈 화면(숫자 밴드·파트너 로고), 학회 소개, 활동, 지도교수, 기업 협력, 프로젝트 분류, 메뉴·버튼 문구 |

- 모든 문구는 **한국어 / English** 두 칸입니다. English를 비워 두면 영어 화면에서도 한국어가 보입니다.
- 사진을 올리면 자동으로 웹용(webp, 최대 1600px)으로 줄여서 저장됩니다. 원본 그대로 올려도 됩니다.
- 빨간 오류가 뜨면 오른쪽 **검증** 패널에 어떤 칸이 비었는지 나옵니다.
- 공용 PC에서는 다 쓴 뒤 오른쪽 위 계정 아이콘 → 로그아웃.

---

## 2. 자주 하는 작업

### 운영진 교체 (매 학기)
1. **운영진 → 운영진 페이지**
2. `임기 표시`(예: 2027-1 · 16기 운영진)와 `페이지 소개 문구` 수정
3. `운영진` 목록에서 이전 운영진을 지우고(항목 오른쪽 ⋮ → 삭제) 새 운영진 추가
   - 부서·직책·학과 학번·한 줄 소개(선택)·주요 경력·참여 프로젝트·사진(세로 4:5 권장)
   - 회장단처럼 크게 보일 부서는 `부서` 목록에서 "회장단처럼 크게 표시"를 켭니다.
4. 저장
5. **GitHub 권한도 교체**: 새 운영진을 조직에 초대하고, 떠나는 운영진은 내보냅니다 (6번).

### 프로젝트 올리기
1. **프로젝트 → 새로 만들기**
2. `프로젝트 ID`: 영문 소문자·숫자·하이픈 (예: `m262-llm-agent`) — 한 번 정하면 바꾸지 마세요.
3. 학기(`2026-2`), 정렬 순서, 종류·분야, 제목·요약·개요·결과, 사용 기술, 팀원(이름·기수)
4. 썸네일(가로 16:9 권장) · 발표자료 PDF 업로드 → 저장
- 목록은 학기 최신순, 같은 학기에서는 `정렬 순서`가 작은 것부터. **홈의 "주요 프로젝트"는 최신 학기의 앞 3개**입니다.
- 새 분야가 필요하면 **페이지 설정 → 프로젝트 분류**에서 먼저 추가.

### 신입 기수 추가 / 기수 수료
- 신입: **기수별 학회원 → 새로 만들기** → 기수 번호, "현재 활동 중" 켜기, 명단 입력(이름 · 학과 학번).
- 수료: 해당 기수를 열어 **"현재 활동 중" 끄기** → 알럼나이 페이지로 이동합니다.
- 명단에는 **이름 · 학과 · 학번만** 넣습니다. 전화번호·경력 등 개인정보는 넣지 마세요.
- 홈 숫자 밴드의 "활동 기수", "누적 학회원"은 이 명단으로 자동 계산됩니다.

### 모집 열기 / 닫기
- 열기: **모집 안내** → 상태 "모집 중", 지원서 링크(구글폼), 모집 제목·일정 수정 → 저장.
  헤더의 지원하기 버튼이 폼으로 연결됩니다.
- 닫기: 상태 "마감", 마감 배너 제목·안내 수정. 일정은 '지난 모집 일정'으로 남습니다.

---

## 3. 폴더 구조

```
content/                ← ★ 사이트 내용 (관리자 페이지가 수정하는 곳)
  projects/*.json         프로젝트 1개 = 파일 1개
  cohorts/*.json          기수 1개 = 파일 1개 (active: 활동 중 여부)
  settings/*.json         운영진, 모집, 홈, 소개, 활동, 지도교수, 기업 협력, 분류, 메뉴 문구
assets/                 ← 이미지 · PDF (관리자 페이지 업로드도 여기로)
  projects/thumbs/        프로젝트 썸네일      projects/  발표 PDF
  people/                 인물 사진            partners/  파트너 로고
admin/                  ← 관리자 페이지 (index.html, config.yml = 입력 폼 구조)
functions/api/          ← 관리자 GitHub 로그인 (Cloudflare Pages Functions)
scripts/build-content.mjs ← content/ → content.js 를 만드는 빌드 스크립트
content.js              ← 자동 생성 파일 (직접 수정 금지)
index.html              ← 사이트 화면(디자인 · 레이아웃) 코드
support.js, image-slot.js, _ds/  ← 런타임 · 디자인 시스템 (수정 금지)
```

- 디자인·레이아웃을 바꾸려면 `index.html` 을, 관리자 입력 폼을 바꾸려면 `admin/config.yml` 을 고칩니다.
  content/ 의 JSON 구조를 바꾸면 `index.html`, `scripts/build-content.mjs`, `admin/config.yml` 을 함께 맞춰야 합니다.

### 로컬에서 미리보기 (개발자용)
```bash
node scripts/build-content.mjs      # content/ → content.js
python3 -m http.server 8000         # http://localhost:8000
```
`content.js` 는 저장소에도 들어 있지만(빌드 설정이 빠져도 사이트가 뜨도록), 배포할 때마다 Cloudflare가 다시 만듭니다.

---

## 4. 최초 1회 설정 (한 번만 하면 됨)

### ① 저장소를 학회 GitHub 조직으로 옮기기
1. GitHub에서 학회 조직(Organization) 생성 (무료 플랜). 소유자: 학회 공용 계정 + 현 회장.
2. 기존 저장소 → Settings → General → 맨 아래 **Transfer ownership** → 새 조직으로 이전.
3. **`admin/config.yml` 의 `backend.repo`** 를 `조직이름/저장소이름` 으로 수정 후 커밋.
4. Cloudflare 대시보드 → Workers & Pages → `dsl-yonsei` → Settings → Builds → Git 연결이 끊겼으면
   다시 연결 (GitHub의 "Cloudflare Workers and Pages" 앱에 새 조직 저장소 접근 권한 부여).

### ② 관리자 로그인용 GitHub OAuth App 만들기
1. 조직 페이지 → Settings → Developer settings → **OAuth Apps → New OAuth App**
   - Application name: `DSL 홈페이지 관리자`
   - Homepage URL: `https://dsl-yonsei.com`
   - Authorization callback URL: **`https://dsl-yonsei.com/api/callback`**
2. 만든 뒤 **Client ID** 를 복사하고, **Generate a new client secret** 으로 Secret 생성·복사.
   (조직 소유 OAuth App이어야 조직의 "OAuth 앱 접근 제한"에 걸리지 않습니다.)

### ③ Cloudflare Pages 설정
Workers & Pages → `dsl-yonsei` → **Settings**
1. **Variables and Secrets** (Production): `GITHUB_CLIENT_ID` (텍스트), `GITHUB_CLIENT_SECRET` (**Secret**) 추가
2. **Builds → Build configuration**: Build command = **`node scripts/build-content.mjs`**, Build output = `/` (그대로)
3. Deployments → 최신 배포 **Retry deployment** (환경 변수는 다음 배포부터 적용)

설정이 끝나면 https://dsl-yonsei.com/admin/ 에서 로그인해 아무 문구나 고쳐 저장해 보고, 1~2분 뒤 사이트에 반영되는지 확인하세요.

---

## 5. 계정 · 도메인 정보

- 도메인 `dsl-yonsei.com`: Cloudflare Registrar, 학회 계정, 자동 갱신(학회 결제수단).
- Cloudflare 계정: Dslab.yonsei@gmail.com — 인수인계 시 비밀번호·2단계 인증 수단을 다음 운영진에게 넘기세요.
- Google Search Console / 네이버 서치어드바이저: 사이트 소유 확인은 Cloudflare DNS의 TXT 레코드로 합니다.

## 6. 권한 관리 (운영진 교체 때마다)

- GitHub 조직 → People → **Invite member** → 새 운영진(홍보부 등 사이트 담당자) 초대.
  조직에 Team(예: `website`)을 만들어 저장소에 **Write** 권한을 주고, 사람은 팀에 넣고 빼면 편합니다.
- 떠나는 운영진은 조직에서 제거. 조직 Owner는 최소 2명(공용 계정 + 현 회장) 유지.

## 7. 문제 해결

| 증상 | 확인할 것 |
|---|---|
| 저장했는데 사이트가 안 바뀜 | 1~2분 기다린 뒤 강력 새로고침(Cmd+Shift+R). Cloudflare → `dsl-yonsei` → Deployments 에서 최신 배포가 성공했는지 확인 |
| 배포가 실패(빨간색) | 배포 로그 맨 아래에 `콘텐츠 오류 — …` 메시지가 어떤 파일의 어떤 칸이 잘못됐는지 알려줍니다 (예: 학기 형식, 겹치는 프로젝트 ID). 관리자 페이지에서 고쳐 다시 저장 |
| 로그인 창에 "GitHub 로그인 설정이 아직 없습니다" | 4-③의 환경 변수 확인 후 재배포 |
| 로그인은 되는데 저장 실패 | 그 GitHub 계정이 조직 멤버인지, 저장소 Write 권한이 있는지 확인 |
| 관리자 페이지에 "저장소를 찾을 수 없음" | `admin/config.yml` 의 `backend.repo` 가 실제 저장소 주소와 같은지 확인 |
