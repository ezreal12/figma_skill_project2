## 필수 규칙: 모든 업무는 Claude Code Skills 기반 개발 필수
**사용자가 한국인임을 고려하여 모든 답변은 한국어로 작성합니다.**
### 🔴 **강력한 강조 사항**

#### **1️⃣ 모든 업무 시작 전 스킬 탐색 필수**

```
✅ 올바른 방식:
  1. 업무 분석 (무엇을 해야 하는가?)
  2. 서브 에이전트로 나누어서 동시 작업이 가능한가?
  3. 스킬 탐색 (관련된 Claude Code 스킬이 있는가?)
  4. 스킬 사용 (스킬이 있으면 반드시 사용)
  5. 업무 실행

❌ 잘못된 방식:
  1. 업무 분석
  2. 바로 코드 작성/수정 (스킬 확인 없음)

규칙: "No skill search, no task start"
      스킬 탐색 없이는 업무 시작 금지
      동시 작업 가능한 작업은 스킬을 이용하여 서브 에이전트 운용
```

#### **2️⃣ 핵심 3가지 스킬 필수 사용**

| 스킬 | 강제성 | 사용 시점 |
|------|-------|---------|
| **dispatching-parallel-agents** | 🔴 **필수** | 병렬 가능한 모든 작업 (단계/모듈 분리 가능한 경우) |
| **subagent-driven-development** | 🔴 **필수** | 순차적으로 작업해야 하는 경우 |
| **using-superpowers** | 🔴 **필수** | 모든 업무 시작 전 + 업무 단계 변화 시 (스킬 탐색) |

#### **3️⃣ 서브 에이전트도 동일하게 스킬 탐색 필수**

```
서브 에이전트 생성 시 반드시 포함할 지시사항:

"이 작업을 시작하기 전에:
 1. using-superpowers 스킬로 관련된 Claude Code 스킬 확인
 2. 찾은 스킬 전부 사용
 3. 스킬 사용 결과를 명확히 보고
 4. 그 후에 실제 작업 수행"
```

**예시**: dispatching-parallel-agents로 3개 버그 수정 시
```
Task 1 (버그 1 수정):
  → "이 버그 수정 전에 using-superpowers로 스킬 찾기"
  → 적절한 스킬 적용 (systematic-debugging 등)
  → 스킬 사용 결과 보고 후 버그 수정

Task 2 (버그 2 수정):
  → "이 버그 수정 전에 using-superpowers로 스킬 찾기"
  → 적절한 스킬 적용
  → 스킬 사용 결과 보고 후 버그 수정

Task 3 (버그 3 수정):
  → "이 버그 수정 전에 using-superpowers로 스킬 찾기"
  → 적절한 스킬 적용
  → 스킬 사용 결과 보고 후 버그 수정
```

---

### 📋 **스킬 탐색 체크리스트** (모든 업무마다 필수)

- [ ] **Step 1**: 업무 유형 파악 (새 기능? 버그? 리팩토링? 등)
- [ ] **Step 2**: `using-superpowers` 개념으로 관련 스킬 탐색
- [ ] **Step 3**: 찾은 모든 스킬 나열
- [ ] **Step 4**: 각 스킬 사용 순서 결정
- [ ] **Step 5**: **병렬 가능한 작업 분석** (이 단계가 가장 중요!)
  - 업무를 세부 단계/모듈로 분리할 수 있는가?
  - 각 단계/모듈이 독립적으로 수행 가능한가?
  - 병렬 수행 가능한 부분이 있는가?
  - → 있으면 `dispatching-parallel-agents` + 각 에이전트에서 Step 1-7 반복
- [ ] **Step 6**: 스킬 사용 시작 (사용 공지 필수)
- [ ] **Step 7**: 스킬 적용 결과 명확히 보고
- [ ] **Step 8**: 실제 업무 수행

---

### ⚡ **중요: 업무 단계 변화 시 필수 검토** (이 규칙이 최우선!)

**모든 업무 단계가 바뀌거나 새로운 업무를 지시받을 때마다 다음 2가지를 반드시 검토하세요:**

#### **검토 1️⃣: 현재 단계에 적합한 스킬이 있는가?**

```
업무 단계 변화 시:
  1. 현재 단계 분석
  2. using-superpowers로 적합한 스킬 탐색 필수
  3. 스킬이 있으면 반드시 사용
  4. 없으면 코드 수행

❌ 잘못된 예:
  "이 단계는 간단하니까 스킬 없이 진행"

✅ 올바른 예:
  "이 단계 전에 스킬 탐색"
  → systematic-debugging 발견 → 사용
```

#### **검토 2️⃣: 현재 단계를 병렬로 수행할 수 있는 방법이 있는가?**

```
업무 단계 변화 시:
  1. 현재 단계를 세부 작업으로 분리할 수 있는가?
  2. 각 작업이 독립적인가?
  3. 병렬 수행이 가능한가?

❌ 잘못된 생각:
  "3개 이상의 독립적 버그가 아니니까 순차로 진행"
  → 2개의 독립적 부분도 병렬 가능!

✅ 올바른 생각:
  "이 단계를 세부 작업으로 나누면?"
  → 2개의 독립적 부분 발견 → dispatching-parallel-agents
  → 각 에이전트에서 Step 1-8 반복
```

**구체적 예시**:

```
무거운 업무: "배너 기능 개발"

❌ 잘못된 처리:
  "이건 1개 업무니까 순차로 진행"
  1. DB 스키마 설계 → API 구현 → UI 개발 → 통합 테스트

✅ 올바른 처리:
  1. 업무 분석 → 3개 독립 단계 발견
     - 단계 A: DB 스키마 설계
     - 단계 B: API 구현
     - 단계 C: UI 개발

  2. using-superpowers로 각 단계의 스킬 탐색

  3. 병렬 가능성 검토 → A, B 병렬 가능 (C는 B 완료 후)

  4. dispatching-parallel-agents 사용:
     - 에이전트 1: 단계 A 수행 (DB 스킬 탐색 → TDD 적용)
     - 에이전트 2: 단계 B 수행 (API 스킬 탐색 → TDD 적용)
     [A, B 동시 실행]

  5. A, B 완료 후 에이전트 3:
     - 단계 C 수행 (UI 스킬 탐색 → TDD 적용)

  6. 통합 테스트 (verification-before-completion)
```

---

### 🎯 **기본 시나리오별 스킬 사용**

**새 기능 개발 (백엔드)**:
```
using-superpowers
→ brainstorming (스킬 확인)
→ writing-plans (스킬 확인)
→ verification-before-completion (필수)
```

**버그 수정 (3+ 독립적)**:
```
using-superpowers
→ dispatching-parallel-agents (필수)
→ 각 에이전트에서:
   - using-superpowers 다시 실행
   - systematic-debugging 적용
   - 결과 보고
→ verification-before-completion (필수)
```

**버그 수정 (의존성 있는)**:
```
using-superpowers
→ subagent-driven-development (필수)
→ 각 단계마다:
   - using-superpowers 다시 실행
   - systematic-debugging 적용
   - 코드 리뷰
   - 결과 보고
→ verification-before-completion (필수)
```


**검증 체크리스트 (프론트엔드)**:
```
☑️ Visual Verification: 스크린샷으로 확인
☑️ No JavaScript Errors: 콘솔 에러 없음
☑️ API Calls Correct: 올바른 API 호출
☑️ Data Rendering: 올바른 데이터 표시
☑️ User Flow Complete: 모든 작업 완료
☑️ Edge Cases Tested: 예외 상황 테스트
☑️ Repeated 2-3 Times: 일관된 동작

→ 모두 통과 = 작업 진정한 "완료"
```

---

## 📂 프로젝트 구조 및 규칙 파일

```
IBK_Project/
├── CLAUDE.md                                  # 전체 프로젝트 규칙 (이 파일)
├── docs/CLAUDE_SKILLS_METHODOLOGY.md          # Claude Code Skills 기반 개발 방법론
├── backend/CLAUDE.md                          # 백엔드 전용 개발 규칙
├── frontend/CLAUDE.md                         # 프론트엔드 전용 개발 규칙
├── skills/                                    # Claude Code Skills (27개 설치)
└── docs/reports/skills_installation/          # 스킬 설치 리포트
```

### 영역별 규칙 참조
- **백엔드**: `backend/CLAUDE.md` - MSA, FastAPI, curl 테스트, PostgreSQL
- **스킬 방법론**: `docs/CLAUDE_SKILLS_METHODOLOGY.md` - 병렬 에이전트, TDD, 검증 규칙

---

## 🎯 전체 프로젝트 공통 규칙

### 1. 소스코드 관리
- 각 소스코드 파일은 최대 **600줄** 유지
- 파일 길어지면 별도 파일로 분리
- 재사용 가능한 코드는 모듈화

**스킬의 5-Phase 워크플로우**:

| Phase | 설명 | 주요 검증 |
|-------|------|---------|
| **Phase 1** | UI 상호작용 준비 | HTML 구조 캡처, 요소 UID 식별 |
| **Phase 2** | UI 상호작용 실행 | 클릭, 입력, 키 입력 등 사용자 작업 |
| **Phase 3** | 실시간 검증 | 스크린샷, JS 콘솔, 네트워크 모니터링 |
| **Phase 4** | 에러 처리 & 디버깅 | 타임아웃, 요소 미찾음, JS 에러, 잘못된 상태 |
| **Phase 5** | JavaScript 실행 | 최후 수단: 직접 DOM 조작 |

**스킬의 검증 체크리스트** (모두 통과해야 "완료"):
1. ✅ **Visual Verification**: 스크린샷으로 UI 변화 확인
2. ✅ **No JavaScript Errors**: `list_console_messages()` 오류 없음
3. ✅ **API Calls Correct**: 올바른 엔드포인트, 상태 코드 200
4. ✅ **Data Rendering**: 폼 필드/표시에 올바른 값
5. ✅ **User Flow Complete**: 모든 의도된 작업 완료
6. ✅ **Edge Cases Tested**: 잘못된 입력, 빈 상태, 오류 상태
7. ✅ **Repeated 2-3 Times**: 일관된 동작, 간헐적 아님


#### 검증 도구별 규칙
- 수정 후 즉시 테스트 수행

### 3. 데이터 진실성
- 실제 데이터만 사용 (Virtual, Mock, Fake 금지)
- 모든 결과 보고/에러 추적은 로그 기반

### 4. 개발 프로세스
- 순차적 단계별 개발
- 각 단계 도구는 웹 검색 필수
- 가장 중요한 작업부터 시작
- 테스트 완료 후 사용자 승인 대기

### 5. 로깅 및 에러 처리
- 상세한 로그 작성 (에러 발생 시 즉시 추적 가능)
- 에러 발생 시 웹 검색으로 정보 수집
- 하드코딩된 예외 처리 금지
- 에러 메시지 정상 출력이 표준

## 🚀 Claude Code Skills 기반 개발 (병렬/서브 에이전트 중심)

### 📊 설치 현황
**27개 스킬 설치 완료** - 병렬 에이전트, TDD, 검증 기반 개발 방법론

---

### ⭐ 핵심 3가지 스킬

| 스킬 | 사용 시점 | 특징 |
|------|---------|------|
| **dispatching-parallel-agents** | 3+ 독립적 문제 | 병렬 실행 (동시 다중 에이전트) |
| **subagent-driven-development** | 단계별 순차 개발 | 순차 실행 (각 단계마다 리뷰) |
| **using-superpowers** | 모든 작업 전 | 관련 스킬 확인 (필수) |

**선택 기준**:
- **3+ 독립적 문제 + 공유 상태 없음** → `dispatching-parallel-agents` (병렬)
- **단계별 순차 + 코드 리뷰 필요** → `subagent-driven-development` (순차)

---

### 🔴 필수 규칙 3가지

**Rule 1**: 모든 작업 전 `using-superpowers` 실행 (스킬 확인 필수)

**Rule 2**: 프로덕션 코드 작성 전 반드시 계획/설계 수행 (writing-plans 스킬 참조)
- 구현 전 전략 수립
- 아키텍처/구조 설계
- 단계별 실행 계획 수립

**Rule 3**: 작업 완료 주장 전 반드시 실제 검증 수행 (증거 필수)
- 테스트 결과, 빌드 성공 등 증거 포함

---

### 📋 빠른 가이드

**새 기능 개발 (백엔드)**:
```
using-superpowers → brainstorming → writing-plans
→ requesting-code-review → verification-before-completion
```

**버그 수정 (3+ 독립적)**:
```
dispatching-parallel-agents (각 버그마다 에이전트)
→ systematic-debugging
→ verification-before-completion (모든 버그 확인)
```

**버그 수정 (의존성 있는)**:
```
subagent-driven-development (단계별 순차)
→ systematic-debugging 
→ verification-before-completion
```
