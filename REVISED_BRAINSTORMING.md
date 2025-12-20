# 🧠 재검토된 브레인스토밍 - 근본 원인 기반 솔루션 설계

**기반:** 플러그인 정상 + 서버 정상 + 채널명 정확
**진정한 원인:** 코드 레벨의 체계적 결함 (await 빼먹음 + 설계 불일치)

---

## Phase 1: 문제의 구조화

### 문제 A: Race Condition (우선순위 🔴 최고)

**원인:**
```javascript
// 10개 스킬의 공통 버그
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  connectToFigma();  // ← await 빼먹음!

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma.');
  }
  // ws가 아직 연결 중일 수 있음 (Race condition)
}
```

**영향:**
- 10개 스킬 모두 불안정
- 타이밍에 따라 가끔 작동, 가끔 실패
- 재현 어려움

**수정:**
```javascript
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  await connectToFigma();  // ← await 추가 (1줄 수정)

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma.');
  }
}
```

---

### 문제 B: figma-modify-text 설계 불일치 (우선순위 🟠 높음)

**원인:**
```javascript
// figma-modify-text만 다른 설계
function _setChannel(channel) { /* private */ }
function _setWebSocket(socket) { /* private */ }
module.exports = { _setChannel, _setWebSocket };  // joinChannel 없음!

// 다른 스킬들
async function joinChannel(channel) { /* public */ }
module.exports = { joinChannel };  // 공개 함수
```

**영향:**
- figma-modify-text는 session manager 필수
- session manager를 통해서도 _setChannel/_setWebSocket을 호출하지 않으면 실패
- 다른 스킬과 인터페이스 불일치

**수정:**
```javascript
// figma-modify-text에 joinChannel 추가
async function joinChannel(channel) {
  // figma-scanning의 구현 복사
  currentChannel = channel;
  await connectToFigma();
  // ... 나머지
}

module.exports = {
  joinChannel,        // ← 새로 추가
  setTextContent,
  setMultipleTextContents,
  _setChannel,        // ← 유지 (하위호환성)
  _setWebSocket       // ← 유지 (하위호환성)
};
```

---

## Phase 2: 순서의 중요성

### ❌ 잘못된 순서 (비효율)

```
1. figma-modify-text에 joinChannel 추가
   → figma-modify-text의 connectToFigma() 버그 여전함!

2. 타임아웃 진단 로깅 추가
   → Race condition으로 로그가 일관되지 않음

3. 문서 업데이트
   → 실제 문제를 모르고 잘못된 가이드 작성
```

**결과:**
- figma-modify-text 독립 사용은 여전히 실패
- 진단 로그도 헷갈림
- 근본 원인 미해결

---

### ✅ 올바른 순서 (효율적)

```
1️⃣  모든 스킬의 connectToFigma() 버그 수정
    → 10개 파일, 각 1줄 수정
    → await 추가
    → Race condition 제거 ✅

2️⃣  figma-modify-text에 joinChannel 추가
    → 설계 불일치 해결
    → 모든 스킬 인터페이스 통일 ✅

3️⃣  타임아웃 진단 로깅 강화 (선택사항)
    → 이제 안정적인 기반에서 로깅 추가
    → 미래 문제 대비

4️⃣  문서 업데이트
    → 실제 원인 기반 정확한 가이드
    → 에이전트 교육
```

**핵심:**
- 1번 수정 후 타임아웃 대부분 해결
- 2번 수정으로 모든 스킬이 일관된 인터페이스 제공
- 3번, 4번은 최적화 및 문서화

---

## Phase 3: 병렬 실행 전략

### 10개 파일 동시 수정 가능

```
그룹 A (5개):              그룹 B (5개):
- figma-modify-text       - figma-delete-nodes
- figma-create-elements   - figma-annotations
- figma-modify-colors     - figma-modify-geometry
- figma-auto-layout       - figma-prototyping
- figma-styles-export     - figma-components

각 수정:
Line XXX: connectToFigma();
         ↓
         await connectToFigma();

병렬 처리 가능: 모두 독립적인 수정
```

---

## Phase 4: 검증 전략

### 1단계: 코드 수정 검증

```javascript
// 수정 전 (버그)
async function sendCommandToFigma(command, params = {}) {
  connectToFigma();  // ← Race condition
  if (!ws) { throw Error; }  // ← 실패 가능성 높음
}

// 수정 후 (정상)
async function sendCommandToFigma(command, params = {}) {
  await connectToFigma();  // ← 대기 보장
  if (!ws) { throw Error; }  // ← 안정적
}
```

**검증:**
```bash
# grep으로 await 빼먹은 것이 없는지 확인
grep -n "connectToFigma()" ./.claude/skills/*/scripts/figma_client.js
# 모두 "await connectToFigma();"로 나와야 함
```

---

### 2단계: 기능 테스트

```javascript
// test-after-fix.js
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');

// 이제 독립적으로 사용 가능!
await text.joinChannel('vudt5pln');
const result = await text.setTextContent('1:366', 'New text');
console.log('✅ Success:', result);
```

---

### 3단계: 모든 스킬 회귀 테스트

```javascript
// test-all-skills.js
const skills = [
  require('./.claude/skills/figma-modify-text/scripts/figma_client.js'),
  require('./.claude/skills/figma-document-selection/scripts/figma_client.js'),
  require('./.claude/skills/figma-scanning/scripts/figma_client.js'),
  // ... 다른 스킬들
];

for (const skill of skills) {
  await skill.joinChannel('test-channel');
  console.log(`✅ ${skill} works`);
}
```

---

## Phase 5: 위험 평가

### 위험 1: 수정 누락

**위험:**
- 10개 중 하나라도 수정 누락되면 그 스킬은 여전히 버그

**대응:**
```bash
# 모든 파일 확인
for file in ./.claude/skills/figma-*/scripts/figma_client.js; do
  echo "=== $file ==="
  grep -A 2 "async function sendCommandToFigma" "$file" | head -3
done
```

---

### 위험 2: 하위호환성 깨짐

**위험:**
- 기존에 figma-modify-text를 session manager와 함께 사용하는 코드

**대응:**
```javascript
// figma-modify-text: 둘 다 지원
async function joinChannel(channel) { /* ... */ }
function _setChannel(channel) { /* 유지 */ }
function _setWebSocket(socket) { /* 유지 */ }

module.exports = {
  joinChannel,      // ← 새로 추가 (새 방식)
  setTextContent,
  _setChannel,      // ← 유지 (기존 방식)
  _setWebSocket     // ← 유지 (기존 방식)
};
```

---

### 위험 3: 테스트 부족

**위험:**
- 수정 후 정말 안정적인지 확인 필요

**대응:**
- 각 스킬마다 joinChannel + 명령 테스트
- 반복 실행 (10회) 타임아웃 없는지 확인
- 모든 스킬 동시 사용 테스트

---

## Phase 6: 최적화 기회

### 최적화 1: 공통 코드 추출

**현재:**
- 각 스킬이 별도로 connectToFigma() 구현
- 코드 중복

**개선 가능:**
```javascript
// shared-websocket-utils.js (새 파일)
async function ensureConnection() {
  await connectToFigma();
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma.');
  }
}

// 각 스킬에서
async function sendCommandToFigma(command, params = {}) {
  await ensureConnection();  // ← 공통 함수 사용
  // ...
}
```

**장점:**
- 코드 중복 감소
- 유지보수 용이
- 일관성 보장

---

### 최적화 2: 타임아웃 로깅

**선택사항:**
- 기본 수정 후에 추가
- 미래 문제 대비

```javascript
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  const startTime = Date.now();

  await connectToFigma();
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma.');
  }

  const connectionTime = Date.now() - startTime;
  console.log(`[DEBUG] Connected in ${connectionTime}ms`);

  // ... 명령 실행
}
```

---

## Phase 7: 문서 업데이트

### README.md 업데이트

**추가 섹션:**
```markdown
## 🔧 기술적 배경

### Figma 스킬의 구조

각 스킬은 독립적인 WebSocket 연결을 관리합니다:
- 각 스킬이 `joinChannel()`로 채널 연결
- 명령 실행 전 `await connectToFigma()` 호출 (중요!)
- 비동기 작업이므로 항상 await 필수

### Race Condition 주의

이전 버그:
```javascript
❌ connectToFigma();  // await 없음!
✅ await connectToFigma();  // 올바른 방식
```

모든 스킬이 수정되었습니다.
```

---

### SKILL.md 업데이트 (예: figma-modify-text)

**추가:**
```markdown
## 주의사항

### 독립적 사용 (새로운 방식 - 권장)
```javascript
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');
await text.joinChannel('my-channel');
await text.setTextContent('1:366', 'New text');
```

### Session Manager 사용 (기존 방식 - 유지보수)
```javascript
const session = require('figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-channel');
// ... session manager와 함께 사용
```

둘 다 지원합니다!
```

---

## Phase 8: 우선순위 최종 정렬

### 즉시 실행 (필수)

```
Task 1: 10개 스킬의 connectToFigma() 버그 수정
  - 시간: 30분 (병렬 가능)
  - 영향: 높음 (모든 타임아웃 해결)
  - 위험: 매우 낮음 (1줄 추가)

Task 2: figma-modify-text에 joinChannel 추가
  - 시간: 20분
  - 영향: 높음 (설계 통일)
  - 위험: 낮음 (하위호환성 유지)

Task 3: 기능 테스트
  - 시간: 20분
  - 영향: 높음 (검증 필수)
  - 위험: 없음
```

### 2차 실행 (권장)

```
Task 4: 타임아웃 진단 로깅 강화 (선택)
  - 시간: 30분
  - 영향: 중간 (미래 문제 대비)
  - 위험: 매우 낮음

Task 5: 문서 업데이트
  - 시간: 30분
  - 영향: 중간 (가이드 개선)
  - 위험: 없음
```

---

## 🏁 최종 결론: 통합 계획 요약

### 핵심 전략

```
1단계: Race Condition 제거
       └─ await connectToFigma() 추가 (10개 파일)
       └─ 즉시 타임아웃 대부분 해결

2단계: 설계 통일
       └─ figma-modify-text에 joinChannel 추가
       └─ 모든 스킬이 일관된 인터페이스 제공

3단계: 검증
       └─ 기능 테스트로 안정성 확인

4단계: 문서화
       └─ 기술 배경 설명
       └─ 에이전트 교육
```

### 예상 효과

- ✅ 타임아웃 문제 완전 해결
- ✅ 모든 스킬 인터페이스 통일
- ✅ 코드 안정성 대폭 향상
- ✅ 다른 에이전트의 성공률 증가

### 총 예상 시간

- Task 1-3: 70분 (필수)
- Task 4-5: 60분 (선택)
- **총 130분** (약 2시간)

---

