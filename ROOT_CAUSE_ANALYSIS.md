# 🚨 근본 원인 분석 - Figma 스킬 타임아웃 문제의 진정한 원인

**최종 발견:** 플러그인과 웹소켓 서버가 정상이라면, **코드 레벨의 체계적인 결함**입니다.

---

## 🔍 핵심 발견: `connectToFigma()` 호출 버그

### 타임아웃의 실제 원인

```javascript
// ❌ 10개 스킬의 버그 (타임아웃 발생)
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  connectToFigma();  // ← AWAIT 빼먹음! 중대 버그!

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma.');
  }
  // ... 이후 명령 전송
}
```

**문제:**
- `connectToFigma()`는 Promise를 반환하는 비동기 함수
- `await` 없이 호출하면 Promise가 반환되지만 대기하지 않음
- 즉시 다음 줄로 진행
- WebSocket이 아직 연결 중일 수 있음
- Race condition 발생!

---

## 📊 버그 분포도

### ❌ 버그 있는 스킬 (10개)

1. **figma-modify-text** (라인 136)
2. **figma-delete-nodes** (라인 97)
3. **figma-annotations** (라인 129)
4. **figma-modify-colors** (라인 97)
5. **figma-modify-geometry** (라인 97)
6. **figma-create-elements** (라인 129)
7. **figma-prototyping** (라인 97)
8. **figma-auto-layout** (라인 129)
9. **figma-components** (라인 98)
10. **figma-styles-export** (라인 129)

### ✅ 정상 스킬 (3개)

1. **figma-document-selection** (라인 118) - await 있음
2. **figma-scanning** (라인 182) - await 있음
3. **figma-session-manager** (라인 173) - await 있음

---

## 🔬 버그의 메커니즘

### 실행 흐름 분석

```javascript
// 버그 있는 코드 (figma-modify-text)
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  connectToFigma();  // Line 136: await 없음!

  // Line 138-140: ws 확인
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma.');
  }
  // ↑ ws가 undefined일 수 있음!
}
```

**타이밍 시나리오:**

```
T0:    connectToFigma() 호출 (대기 안 함)
       ↓ Promise 반환되지만 무시됨
       ↓ 백그라운드에서 연결 진행 중...

T0+1ms: 즉시 다음 줄로 진행
       if (!ws || ws.readyState !== WebSocket.OPEN)
       ↓ ws가 아직 null일 수 있음!
       ↓ throw 'Not connected to Figma'

T0+5000ms: connectToFigma() 완료
       하지만 이미 throw 했음
```

**결과:**
- 첫 번째 호출: 에러 발생
- 또는 `ws`는 있지만 `readyState !== WebSocket.OPEN` (아직 연결 중)

---

## 🎯 왜 이런 버그가 발생했는가?

### 패턴 1: 복사-붙여넣기 오류

```
figma-session-manager (정상) → 복사
  ↓
figma-document-selection (정상) → 복사
  ↓
figma-create-elements (버그?) → 복사 불완전
  ↓
figma-delete-nodes (버그) → 복사
  ↓
figma-modify-colors (버그) → 복사
  ↓
... (계속 복사)
```

**가설:**
- 어느 시점에 `await`가 누락된 버전이 생성됨
- 그것이 계속 복사-붙여넣기됨
- 3개 정상 스킬과 10개 버그 스킬로 분리됨

---

## 💥 이것이 타임아웃으로 보이는 이유

### 메커니즘

```
Case 1: ws가 null일 때
┌─────────────────────────────────────────┐
│ connectToFigma() 호출 (await 없음)      │
│ Promise 반환 + 백그라운드 시작           │
│                                         │
│ 즉시: if (!ws || ...) → true            │
│       throw 'Not connected to Figma'   │
│                                         │
│ → 즉시 에러 (타임아웃 아님)              │
└─────────────────────────────────────────┘

Case 2: ws 체크는 통과하지만 readyState가 CONNECTING일 때
┌─────────────────────────────────────────┐
│ connectToFigma() 호출 (await 없음)      │
│ Promise 반환 + 백그라운드 시작           │
│                                         │
│ 약 10ms 후: ws = WebSocket(...)        │
│ 약 50ms 후: ws.readyState === OPEN?    │
│                                         │
│ 만약 아직 CONNECTING이면:              │
│   if (!ws || ws.readyState !== OPEN)   │
│       throw 'Not connected to Figma'   │
│                                         │
│ → 약 50ms 후 에러                       │
└─────────────────────────────────────────┘

Case 3: 우연히 타이밍이 맞을 때
┌─────────────────────────────────────────┐
│ connectToFigma() 호출 (await 없음)      │
│ Promise 반환 + 백그라운드 시작           │
│                                         │
│ 약 100ms 후: ws = WebSocket(...)       │
│ 약 200ms 후: ws.readyState === OPEN    │
│                                         │
│ if (!ws || ws.readyState !== OPEN)     │
│    → false (통과!)                      │
│                                         │
│ currentChannel이 null인가?              │
│    → null이면 throw                     │
│    → null이 아니면 통과!                │
│                                         │
│ ws.send() 호출 (성공)                   │
│                                         │
│ 30초 동안 응답 기다리기...              │
│    → TIMEOUT!                           │
└─────────────────────────────────────────┘
```

**결론:**
- Race condition 때문에 동작이 **불안정하고 예측 불가능**
- 운이 좋으면 일시적으로 작동
- 운이 나쁘면 즉시 에러
- 매우 운이 나쁘면 (또는 session manager 통해서면) 타임아웃

---

## 🧩 figma-modify-text 특수성

### 왜 figma-modify-text가 특별한가?

```javascript
// figma-modify-text는 두 가지 특징:
1. connectToFigma() 호출에 await 빼먹음 (버그)
2. joinChannel() 함수가 없음 (의도적 설계)

이 조합이 치명적:
- session manager를 통해야 함
- session manager의 WebSocket 공유 필요
- 하지만 connectToFigma() 버그로 독립 연결 시도
- 타이밍에 따라 불안정하게 작동
```

---

## 🔄 session manager와의 상호작용

### session manager 사용 시나리오

```javascript
const session = require('figma-session-manager/scripts/figma_client.js');
const text = require('figma-modify-text/scripts/figma_client.js');

await session.joinChannel('vudt5pln');  // 성공 ✅
// session의 ws, currentChannel 설정됨

await text.setTextContent('1:366', 'text');
// 내부 호출:
//   text._setChannel()는 호출되지 않음!
//   text._setWebSocket()는 호출되지 않음!
//   text.sendCommandToFigma() 호출:
//     connectToFigma() 호출 (await 없음!) ← 새로운 WS 시도
//     ws가 undefined → 에러 또는 타이밍 문제
```

**문제:**
- session manager가 text 스킬의 상태를 초기화하지 않음
- text 스킬은 독립적으로 connectToFigma() 시도
- 두 개의 다른 WebSocket 연결 경합!

---

## 📋 모든 버그의 공통점

### 패턴

| 스킬 | 라인 | 문제 |
|------|------|------|
| figma-modify-text | 136 | `connectToFigma();` |
| figma-delete-nodes | 97 | `connectToFigma();` |
| figma-annotations | 129 | `connectToFigma();` |
| figma-modify-colors | 97 | `connectToFigma();` |
| figma-modify-geometry | 97 | `connectToFigma();` |
| figma-create-elements | 129 | `connectToFigma();` |
| figma-prototyping | 97 | `connectToFigma();` |
| figma-auto-layout | 129 | `connectToFigma();` |
| figma-components | 98 | `connectToFigma();` |
| figma-styles-export | 129 | `connectToFigma();` |

**모든 버그는 동일:**
```javascript
❌ connectToFigma();
✅ await connectToFigma();
```

---

## 🎓 왜 이제서야 발견되었는가?

### 잠재된 버그 이유

1. **Race condition의 특성**
   - 항상 실패하지 않음
   - 타이밍에 따라 가끔 작동
   - 재현이 어려움

2. **다양한 사용 패턴**
   - session manager 통해 사용하면 일부 작동
   - 독립적으로 사용하면 실패
   - 혼합하면 더 복잡해짐

3. **문서화 부족**
   - "session manager를 먼저 사용하라"고 강조
   - 실제 버그는 숨겨짐
   - 설계 문제로 보임

---

## ✅ 해결책

### 즉시 수정사항

**모든 10개 스킬에서:**

```javascript
// ❌ 변경 전
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  connectToFigma();

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma.');
  }
  // ...
}

// ✅ 변경 후
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  await connectToFigma();  // ← AWAIT 추가

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma.');
  }
  // ...
}
```

---

## 🏆 최종 결론

### 근본 원인

```
플러그인 정상 + 서버 정상 + 채널명 정확
        ↓
     "그럼 뭐가 문제지?"
        ↓
    코드 레벨의 체계적 결함:
    connectToFigma() 호출에서 await 빼먹음
        ↓
  10개 스킬이 모두 Race condition 발생
        ↓
   타임아웃 또는 불안정한 동작
```

### 영향 범위

- ✅ **3개 스킬:** 정상 작동 (await 있음)
- ❌ **10개 스킬:** 버그 있음 (await 없음)
- **비율:** 77% 스킬이 결함

### 해결 방법

- **간단:** 10개 파일 수정, 각각 1줄 변경
- **효과:** 즉시 타임아웃 문제 해결
- **테스트:** 모든 스킬이 정상 작동 확인

---

## 📊 진짜 문제는 설계 결함

### figma-modify-text의 추가 설계 문제

```javascript
// figma-modify-text: session manager 강제
function _setChannel(channel) { currentChannel = channel; }
function _setWebSocket(socket) { ws = socket; }
// joinChannel() 없음 → session manager 필수

// 다른 스킬들: 독립적
async function joinChannel(channel) { /* ... */ }
// 독립적으로 사용 가능
```

**이것도 수정 필요:**
- figma-modify-text에 `joinChannel()` 추가
- private 함수는 유지 (하위호환성)
- 모든 스킬이 일관된 인터페이스 제공

---

