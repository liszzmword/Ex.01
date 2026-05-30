# 빌드로그 (BuildLog) — MVP

바이브코딩으로 서비스를 만드는 사람들이 **자기 프로젝트를 구조화해 기록하고, 빌더끼리 피드백을 주고받는** 커뮤니티 갤러리.
한 줄 가치: *"만든 걸 올리면, 다음에 더 잘 만들 인사이트가 돌아온다."*

## 핵심 기능 (MVP)
- **구조화 등록 위저드** — 무엇/왜/페르소나/사용 상황/KPI/사용자 피드백을 질문형으로 입력
- **홈 피드** — 최신/인기/"피드백 기다리는 중" 탭 + 카테고리 필터
- **프로젝트 상세** — 구조화 기획 기록 + 구조화 피드백 스레드
- **Give-to-Get 크레딧** — 피드백을 남기면 크레딧 +1, 내 프로젝트를 피드백 큐 상단에 올릴 때 크레딧 사용
- **피드백 큐** — 지금 피드백이 필요한 프로젝트를 대기순으로
- **빌더 프로필** — 내 프로젝트 + 활동(준/받은 피드백)·크레딧

## 기술 스택
- Next.js 14 (App Router) · TypeScript · Tailwind CSS
- Prisma + PostgreSQL (Neon / Supabase / Vercel Postgres 등)
- 서버 액션 기반 mutation, 쿠키 기반 경량 로그인

## 실행 방법
```bash
npm install
cp .env.example .env          # DATABASE_URL을 본인 Postgres 연결 문자열로 수정
npm run setup                 # prisma generate + db push + 시드 데이터
npm run dev                   # http://localhost:3000
```

> 무료 Postgres가 필요하면 [Neon](https://neon.tech) 또는 [Supabase](https://supabase.com)에서 1분 만에 발급할 수 있어요.

## Vercel 배포
1. Vercel 프로젝트 → **Storage** 탭에서 Postgres(Neon) 추가, 또는 Neon/Supabase에서 만든 연결 문자열 준비
2. Vercel 프로젝트 → **Settings → Environment Variables** 에 `DATABASE_URL` 추가 (직접 연결 문자열 권장)
3. **Redeploy** — 빌드 시 `prisma db push`가 테이블을 자동 생성합니다
4. (선택) 데모 데이터 주입: 로컬에서 `DATABASE_URL="<프로덕션 URL>" npm run db:seed`

DB를 처음부터 다시 만들려면:
```bash
npm run db:reset
```

## 데모 계정
로그인 화면에서 아래 닉네임을 입력하면 시드된 빌더로 로그인됩니다 (비밀번호 없음):
`주말빌더_민지`, `노코드_현우`, `사이드_지영`, `디자이너_태호`
처음 보는 닉네임을 입력하면 새 계정이 자동 생성됩니다.

## 프로덕션 전환 메모
- 경량 닉네임 로그인 → Supabase Auth / 소셜 로그인으로 교체
- 트래픽이 늘면 DATABASE_URL을 커넥션 풀러(PgBouncer) 문자열로 바꾸고 `directUrl` 추가 권장
- 이미지: 현재 URL 입력 → Storage 업로드로 교체

## 디렉터리
```
src/
  app/            # 라우트(피드/로그인/등록/상세/큐/프로필)
  components/     # ProjectCard, WizardForm, Notice
  lib/            # db(prisma), auth(쿠키), actions(서버액션), util
prisma/
  schema.prisma   # 데이터 모델
  seed.ts         # 데모 시드
```
