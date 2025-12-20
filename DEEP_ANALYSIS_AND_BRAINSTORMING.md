# 🔍 Figma 스킬 타임아웃 & 세션 관리 문제 - 깊은 분석 및 브레인스토밍

**작성일:** 2024-12-20
**문제:** 다른 Claude 에이전트의 Figma 스킬 사용 중 2가지 심각한 문제 발생

---

## 📊 문제 정의

### 문제 1: 타임아웃 빈번 발생 (명확한 원인 불명확)

**증상:**
```
test-scenario-1-4.js (figma-scanning.scanNodesByTypes 사용)
↓ timeout 2m 0s (명령 응답 안 옴)

test-scenario-1-5.js (figma-modify-text + session-manager 사용)
↓ timeout 2m 0s

test-scenario-1-5-v2.js (figma-modify-text 직접 사용)
↓ joinChannel 함수 없음 (에러)
```

**특징:**
- 채널 조인은 성공 ✅
- WebSocket 연결은 성공 ✅
- 명령 전송은 성공 (ws.send 완료)
- 플러그인 응답 = 없음 ❌
- 타임아웃 지속 (충분한 시간 줘도 해결 안 됨)

### 문제 2: 스킬마다 joinChannel 지원 불균형

**현황:**

| 스킬 | joinChannel | 비고 |
|------|----------|------|
| figma-session-manager | ✅ | 메인 세션 관리 |
| figma-document-selection | ✅ | 독립 joinChannel |
| figma-create-elements | ✅ | 독립 joinChannel |
| figma-modify-colors | ✅ | 독립 joinChannel |
| figma-delete-nodes | ✅ | 독립 joinChannel |
| figma-annotations | ✅ | 독립 joinChannel |
| figma-scanning | ✅ | 독립 joinChannel |
| **figma-modify-text** | ❌ | _setChannel/_setWebSocket만 제공 |
| figma-modify-geometry | ? | 확인 필요 |
| figma-auto-layout | ? | 확인 필요 |
| figma-components | ? | 확인 필요 |
| figma-styles-export | ? | 확인 필요 |
| figma-prototyping | ? | 확인 필요 |

**문제점:**
- figma-modify-text의 설계가 다름
- 주석: "Internal state setters (for session manager)" → session manager를 통해서만 사용
- 다른 스킬들은 모두 독립적인 joinChannel 제공

---

## 🔎 심층 분석

### 분석 1: 타임아웃의 실제 원인

#### A. sendCommandToFigma 흐름 분석

**figma-scanning 예시:**

```javascript
// 라인 181-228
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  // DEFAULT_TIMEOUT = 30000ms (30초)

  await connectToFigma(); // WebSocket 연결 ✅

  if (!currentChannel) {
    throw 'Must join a channel'; // 채널 있음 ✅
  }

  // Auto-join if not already joined
  if (!isChannelJoined) {
    await joinChannel(currentChannel); // 이미 joined ✅
  }

  // 명령 전송
  ws.send(JSON.stringify({
    type: 'message',
    channel: currentChannel,
    message: { id, command, params }
  })); // send() 성공 ✅

  // 타임아웃 설정
  setTimeout(() => {
    reject(`Request timed out after ${timeout}ms`); // ❌ 응답 없음
  }, 30000);
}
```

**문제점:**
- `ws.send()` = WebSocket 클라이언트 측 → 성공 ✅
- 응답 대기 = 서버/플러그인 측 → Figma 플러그인이 응답하지 않음 ❌

#### B. Figma 플러그인 응답 문제

**가능성 1: 플러그인이 명령을 수신하지 못함**
- WebSocket 서버는 메시지를 받음
- 플러그인에 전달되지 않음
- 플러그인이 frozen/crashed

**가능성 2: 플러그인이 명령을 처리하지 못함**
- 특정 명령 (`scan_nodes_by_types`, `set_text_content` 등)을 처리하지 못함
- 명령 형식 불일치
- 플러그인 버전 불일치

**가능성 3: 플러그인이 응답을 보내지 못함**
- 응답 메시지 형식이 잘못됨
- 응답이 WebSocket을 통해 라우팅되지 않음
- 타임아웃이 진짜 네트워크 지연

#### C. 현재 타임아웃 설정

**figma-scanning (라인 152):**
```javascript
const timeoutHandle = setTimeout(() => {
  console.warn('Channel join timeout, continuing anyway'); // 5초
}, 5000);
```

**figma-scanning (라인 204-209):**
```javascript
const timeoutHandle = setTimeout(() => {
  reject(`Request timed out after ${timeout}ms`); // 30초
}, timeout); // DEFAULT_TIMEOUT = 30000
```

**figma-modify-text (라인 149-154):**
```javascript
const timeoutHandle = setTimeout(() => {
  reject(`Request to Figma timed out after ${timeout}ms`); // 30초
}, timeout); // DEFAULT_TIMEOUT = 30000
```

**타임아웃 시간의 문제:**
- 30초로 설정되어 있음
- 충분한 시간이지만, 응답이 아예 없으면 의미 없음
- "통신 속도 느림"이 아니라 "응답 없음"

---

### 분석 2: figma-modify-text의 특수한 설계

#### A. 코드 구조 (figma-modify-text)

```javascript
// 라인 197-203
function _setChannel(channel) {
  currentChannel = channel;
}

function _setWebSocket(socket) {
  ws = socket;
}

// 라인 205-210
module.exports = {
  setTextContent,
  setMultipleTextContents,
  _setChannel,      // ← Private
  _setWebSocket     // ← Private
};
```

**특징:**
- `joinChannel` 함수 없음
- Private 함수 `_setChannel`, `_setWebSocket` 제공
- **외부에서 채널을 직접 설정하지 않음**
- session manager를 통해서만 사용하도록 강제

#### B. session manager와의 관계 (추측)

session manager가 다른 스킬들을 초기화할 때:

```javascript
// (추측 코드) session manager가 하는 일
const textSkill = require('figma-modify-text/scripts/figma_client.js');

// 자신의 WebSocket 연결을 다른 스킬에 공유
textSkill._setWebSocket(myWebSocket);
textSkill._setChannel(myChannel);

// 이제 textSkill이 사용할 수 있음
await textSkill.setTextContent('1:366', 'New text');
```

**문제:**
- session manager의 WebSocket 연결이 느리거나 문제가 있으면, textSkill도 영향
- session manager를 통한 간접 호출이므로 더 느림
- 타임아웃 에러 추적이 어려움

#### C. 다른 스킬들과의 차이

**figma-scanning (자체 joinChannel 있음):**
```javascript
const scanning = require('figma-scanning/scripts/figma_client.js');
await scanning.joinChannel('my-channel'); // 직접 조인
await scanning.scanNodesByTypes('0:1', ['RECTANGLE']);
```

**figma-modify-text (session manager 필수):**
```javascript
const session = require('figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-channel'); // session manager로 조인

const text = require('figma-modify-text/scripts/figma_client.js');
// textSkill은 여전히 channel이 없음 ❌
await text.setTextContent('1:366', 'New text'); // Error!
```

---

## 💡 브레인스토밍: 해결책

### 솔루션 1: 모든 스킬에 독립적 joinChannel 추가

**개념:**
figma-modify-text를 포함한 모든 스킬에 `joinChannel()` 함수 추가

**장점:**
- ✅ 모든 스킬이 일관된 인터페이스 제공
- ✅ session manager 없이 독립 사용 가능
- ✅ 타임아웃 원인 파악 용이
- ✅ 에러 디버깅 쉬움

**단점:**
- ❌ 각 스킬마다 WebSocket 연결 생성 (메모리 증가)
- ❌ 채널별로 여러 WebSocket 연결 (네트워크 부하)
- ❌ 파일 수정 많음 (12+ 스킬)

**구현 예시:**
```javascript
// figma-modify-text에 추가
async function joinChannel(channel) {
  // figma-scanning의 joinChannel 구현 복사
  currentChannel = channel;
  await connectToFigma();
  // ... (join 로직)
}

module.exports = {
  joinChannel,        // ← 새로 추가
  setTextContent,
  setMultipleTextContents,
  // _setChannel, _setWebSocket 제거 또는 유지
};
```

---

### 솔루션 2: 공유 WebSocket 풀

**개념:**
모든 스킬이 session manager의 WebSocket을 공유하되, 각 스킬이 로컬 상태 관리

**구조:**
```
┌─────────────────────────────────┐
│  figma-session-manager          │
│  (WebSocket 풀 관리)             │
│  - ws 연결                      │
│  - 채널 라우팅                   │
└─────────────────────────────────┘
    ↓ 공유
┌──────────────┬──────────────┬──────────────┐
│ figma-text   │ figma-colors │ figma-scan   │
│ (로컬 상태)  │ (로컬 상태)  │ (로컬 상태)  │
└──────────────┴──────────────┴──────────────┘
```

**장점:**
- ✅ 단일 WebSocket 연결 (메모리 효율)
- ✅ 모든 스킬이 같은 채널 사용
- ✅ session manager가 중앙 집중식 관리

**단점:**
- ❌ 복잡한 구현 (dependency injection)
- ❌ session manager 필수 (스킬 독립성 감소)
- ❌ session manager 타임아웃이 모든 스킬에 영향

**구현:**
```javascript
// figma-modify-text에 수정
const session = require('../figma-session-manager/scripts/figma_client.js');

async function setTextContent(nodeId, text) {
  // session manager를 통한 호출
  return await session.sendCommandToFigma('set_text_content', { nodeId, text });
}

// 또는 명시적 초기화
async function init(sessionManager) {
  sharedWs = sessionManager.getWebSocket();
  currentChannel = sessionManager.getCurrentChannel();
}
```

---

### 솔루션 3: 타임아웃 진단 강화

**개념:**
타임아웃의 정확한 원인을 파악하기 위한 상세 로깅 및 진단

**구현:**

```javascript
// 각 스킬에 추가
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  const startTime = Date.now();
  const requestId = uuidv4();

  console.error(`[DEBUG] Sending command: ${command} (ID: ${requestId})`);
  console.error(`[DEBUG] Channel: ${currentChannel}, WS state: ${ws?.readyState}`);
  console.error(`[DEBUG] Timeout: ${timeout}ms`);

  // WebSocket 상태 확인
  if (!ws) {
    console.error('[ERROR] WebSocket not initialized');
    throw new Error('WebSocket not initialized');
  }

  if (ws.readyState !== WebSocket.OPEN) {
    console.error(`[ERROR] WebSocket state: ${ws.readyState} (expected 1=OPEN)`);
    throw new Error(`WebSocket not open: state=${ws.readyState}`);
  }

  // 메시지 전송 추적
  const message = { id: requestId, command, params };
  console.error(`[DEBUG] Message payload:`, JSON.stringify(message));

  try {
    ws.send(JSON.stringify({
      type: 'message',
      channel: currentChannel,
      message
    }));
    console.error(`[DEBUG] Message sent successfully`);
  } catch (err) {
    console.error(`[ERROR] Failed to send message: ${err.message}`);
    throw err;
  }

  return new Promise((resolve, reject) => {
    // 진단 정보 저장
    const diagnostics = {
      requestId,
      command,
      startTime,
      timeout
    };

    const timeoutHandle = setTimeout(() => {
      const elapsed = Date.now() - startTime;
      console.error(`[ERROR] TIMEOUT: ${command} after ${elapsed}ms`);
      console.error(`[DIAGNOSTIC] Request ID: ${requestId}`);
      console.error(`[DIAGNOSTIC] Channel: ${currentChannel}`);
      console.error(`[DIAGNOSTIC] WS state: ${ws?.readyState}`);
      console.error(`[DIAGNOSTIC] Pending requests: ${pendingRequests.size}`);

      pendingRequests.delete(requestId);
      reject(new Error(`Timeout: ${command} (${elapsed}ms)`));
    }, timeout);

    pendingRequests.set(requestId, {
      resolve: (result) => {
        clearTimeout(timeoutHandle);
        const elapsed = Date.now() - startTime;
        console.error(`[DEBUG] Response received: ${command} (${elapsed}ms)`);
        resolve(result);
      },
      reject: (error) => {
        clearTimeout(timeoutHandle);
        console.error(`[ERROR] Response error: ${command} - ${error.message}`);
        reject(error);
      },
      timeout: timeoutHandle,
      lastActivity: Date.now(),
      diagnostics
    });
  });
}
```

**장점:**
- ✅ 타임아웃 원인 명확화
- ✅ WebSocket 상태 실시간 확인
- ✅ 플러그인 응답 대기 시간 측정
- ✅ 병목 지점 파악 용이

**단점:**
- ❌ 로그가 많아짐
- ❌ 성능 오버헤드 (디버깅 코드)

---

### 솔루션 4: Figma 플러그인 문제 진단

**개념:**
실제로 Figma 플러그인이 명령을 수신/처리하지 못하는지 확인

**확인 사항:**

1. **플러그인이 실행 중인가?**
   ```bash
   ps aux | grep figma
   # Figma 어플리케이션이 실행 중?
   # "Cursor Talk to Figma MCP" 플러그인이 활성화?
   ```

2. **플러그인의 채널 상태**
   - Figma UI에서 플러그인 패널 확인
   - 연결 상태 확인
   - 에러 메시지 확인

3. **명령 처리 지원 확인**
   - `scan_nodes_by_types` 지원하는가?
   - `set_text_content` 지원하는가?
   - 명령명이 정확한가?

4. **응답 메시지 형식 확인**
   - 플러그인이 보내는 응답 형식
   - WebSocket 라우팅 확인
   - 메시지 ID 매칭 확인

---

## 🎯 권장 해결책 (우선순위)

### 1순위: 솔루션 1 (모든 스킬에 joinChannel 추가)

**이유:**
- 가장 근본적인 해결책
- 모든 에이전트가 일관된 인터페이스 사용 가능
- 타임아웃 원인 파악 쉬움
- 다른 스킬들과 패리티 맞춤

**구현 계획:**
1. figma-modify-text에 joinChannel 추가
2. 확인되지 않은 다른 스킬들도 확인/추가
3. 문서 업데이트

---

### 2순위: 솔루션 3 (타임아웃 진단 강화)

**이유:**
- 1순위 구현과 함께 수행 가능
- 현재 타임아웃 문제의 원인을 정확히 파악
- "네트워크 지연"인지 "플러그인 응답 없음"인지 구분

**구현 계획:**
1. 모든 스킬에 상세 디버그 로깅 추가
2. 타임아웃 시 진단 정보 출력
3. 문제 분석에 활용

---

### 3순위: 솔루션 2 (공유 WebSocket 풀)

**이유:**
- 복잡한 구현
- 1순위 이후 성능 최적화 단계에서 검토

---

## 📋 즉시 실행 항목

1. **[ ]  figma-modify-text에 joinChannel 추가**
   - 파일: `.claude/skills/figma-modify-text/scripts/figma_client.js`
   - 복사 원본: `.claude/skills/figma-scanning/scripts/figma_client.js`의 joinChannel

2. **[ ]  다른 스킬들 확인**
   - figma-modify-geometry
   - figma-auto-layout
   - figma-components
   - figma-styles-export
   - figma-prototyping

3. **[ ]  모든 스킬에 타임아웃 진단 로깅 추가**
   - sendCommandToFigma 함수 강화
   - 상세 디버그 정보 출력

4. **[ ]  문서 업데이트**
   - README: 타임아웃 문제 대처 가이드
   - SKILL.md: joinChannel 필수 표기

5. **[ ]  테스트**
   - figma-modify-text + joinChannel 테스트
   - 다른 스킬 테스트
   - 타임아웃 진단 로그 확인

---

## 📊 영향 범위

| 항목 | 영향 | 우선순위 |
|------|------|---------|
| figma-modify-text | 높음 (현재 동작 안 함) | 1순위 |
| 다른 스킬 확인 | 중간 (미지수) | 2순위 |
| 타임아웃 진단 | 높음 (근본 원인 파악) | 1순위 |
| 문서 업데이트 | 중간 | 3순위 |

---

## 🔗 참고

- 현재 문서: `/DEEP_ANALYSIS_AND_BRAINSTORMING.md`
- 이전 분석: `/DOCUMENTATION_UPDATE.md`
- 구현 위치: `/.claude/skills/*/scripts/figma_client.js`

