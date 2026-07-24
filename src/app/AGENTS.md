# App Router - AI Agent 지침서

## 모듈 역할

Next.js 16 App Router 기반 페이지, 레이아웃, Server Actions를 정의한다. `/`는 Supabase에서 초기 메모를 읽는 동적 Server Component다.

## 의존성 관계

- `@/components/*` — UI 컴포넌트 import
- `@/components/MemoApp` — 클라이언트 인터랙션 루트
- `@/lib/supabase/server` — 서버 전용 Supabase 클라이언트
- `@/types/memo` — 메모 타입 정의

## Tech Stack & Constraints

- Next.js App Router (pages 디렉토리 아님)
- 페이지는 기본 Server Component이며 브라우저 상태가 필요한 컴포넌트만 `'use client'`
- 메모 CRUD와 AI 요약은 `app/actions/`의 Server Actions 사용
- `/`는 `dynamic = 'force-dynamic'`으로 요청마다 DB를 조회

## 파일 구조

```
app/
├── actions/
│   ├── memos.ts      # Supabase 메모 CRUD
│   └── summarize.ts  # Gemini AI 요약
├── api/
│   └── tags/
│       └── route.ts  # AI 태그 추천 API (Vercel AI SDK + Gemini)
├── favicon.ico       # 파비콘
├── globals.css       # 전역 스타일 (Tailwind)
├── layout.tsx        # 루트 레이아웃
└── page.tsx          # 메인 페이지 (/)
```

## Server Actions

- `getMemos`, `createMemo`, `updateMemo`, `deleteMemo`: 서버 전용 secret key로 Supabase 접근
- `summarizeMemo`: Gemini로 일회성 요약 생성
- 환경변수: `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`
- 변경 액션은 입력 검증 후 `revalidatePath('/')` 호출

## API Routes

### `POST /api/tags`

- Body: `{ title: string, content: string }`
- Response: `{ tags: string[] }` (최대 5개, 한국어) 또는 `{ error: string }`
- 환경변수: `GOOGLE_GENERATIVE_AI_API_KEY` (동일)
- 패키지: `ai`, `@ai-sdk/google`, `zod` — `generateObject` + `google('gemini-2.5-flash')`

## Implementation Patterns

### 새 페이지 추가 시

서버에서 데이터를 조회하고 직렬화 가능한 초기 props를 Client Component에 전달한다. 데이터 변경은 서버 액션에 두고 비밀 키를 클라이언트 모듈에서 import하지 않는다.

### 레이아웃 수정 시

- `layout.tsx`에서 전역 HTML 구조 정의
- `globals.css`에서 Tailwind 기본 설정 및 커스텀 스타일

## Local Golden Rules

### Do's

- 새 페이지 생성 시 폴더 기반 라우팅 사용 (예: `app/settings/page.tsx`)
- 메타데이터는 `layout.tsx` 또는 개별 페이지에서 `metadata` export로 정의
- 로딩 상태 UI 항상 제공

### Don'ts

- Client Component에서 Supabase secret key 또는 서버 클라이언트 import 금지
- `pages/` 디렉토리 사용 금지 (App Router 전용)
- `getServerSideProps`, `getStaticProps` 사용 금지 (레거시 패턴)

## 자주 발생하는 실수

1. Server Action의 외부 입력을 신뢰하고 검증을 생략
2. `SUPABASE_SECRET_KEY`에 `NEXT_PUBLIC_` 접두사 사용
3. Server Component에서 브라우저 API 호출
