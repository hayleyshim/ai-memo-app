# Utils - AI Agent 지침서

## 모듈 역할

순수 유틸리티 함수 및 헬퍼 집합. 비즈니스 로직과 독립적인 재사용 가능한 기능을 제공한다.

## 의존성 관계

- `@/types/memo` — Memo 타입

## 유틸리티 목록

| 파일            | 역할                                              |
| --------------- | ------------------------------------------------- |
| `memoMapper.ts` | Supabase snake_case 행을 `Memo` 인터페이스로 변환 |

## memoMapper.ts 구조

```typescript
const memo = toMemo(databaseRow)
```

## Implementation Patterns

DB 컬럼명은 snake_case를 사용하고 공개 도메인 인터페이스는 camelCase를 유지한다. 변환은 이 계층에서 명시적으로 처리한다.

### 새 유틸리티 파일 작성 템플릿

```typescript
// 타입 import
import { SomeType } from '@/types/someType'

export const utilName = (value: InputType): OutputType => ({
  // 명시적 필드 매핑
})
```

## Local Golden Rules

### Do's

- 모든 유틸리티는 순수 함수로 작성 (사이드 이펙트 최소화)
- DB 행과 도메인 타입 사이 필드를 명시적으로 매핑
- 생성 타입(`@/types/database`)을 입력 타입으로 사용

### Don'ts

- React 훅 사용 금지 (유틸리티는 훅이 아님)
- 전역 상태 변경 금지
- 직접 DOM 조작 금지 (React에 위임)
- 비동기 함수에서 에러 무시 금지

## 테스트 고려사항

유틸리티 함수는 단위 테스트하기 용이함:

- 순수 함수는 입력 -> 출력 테스트
- DB I/O를 포함하지 않고 매핑만 검증
