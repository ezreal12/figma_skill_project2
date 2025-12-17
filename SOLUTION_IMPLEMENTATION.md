# Phase 4: Implementation - 해결책 구현

## 가설 검증 결과 ✅

**테스트 실행 결과:**
```
🎉 HYPOTHESIS CONFIRMED!
   → Explicit "join" message DOES allow WebSocket #2 to send commands
   → socket.ts validation: channels.has(ws) ✓ PASSES
   → The problem was: _setChannel() never sends "join" message
```

**원인:** _setChannel()이 WebSocket을 통해 "join" 메시지를 보내지 않음

**결과:** socket.ts의 검증 `channels.has(ws)` 실패 → 에러 반환 → 타임아웃

---

## 솔루션 선택: 해결책 2

**"각 스킬에서 독립적으로 'join' 메시지 전송"**

### 이유:
1. ✅ 원본 아키텍처 존중 (socket.ts 수정 불필요)
2. ✅ 스킬의 자율성 유지
3. ✅ 최소한의 코드 변경
4. ✅ 확장성 우수

---

## 구현 계획

### 1. figma-document-selection 수정

**변경 사항:**
- `_setChannel()` 함수를 실제 "join" 명령을 보내는 함수로 변경
- 또는 처음 sendCommandToFigma 호출 시 자동으로 "join" 전송

### 2. figma-scanning 수정

**변경 사항:**
- figma-document-selection과 동일하게 수정

### 3. figma-session-manager는 유지

**변경 사항:**
- 이미 올바르게 "join"을 보내고 있음
- 수정 불필요

---

## 자세한 구현 전략

### 방식 A: joinChannel() 함수 추가 (권장)

각 스킬에 공개 `joinChannel()` 함수 추가:

```javascript
/**
 * Join a channel to enable communication with Figma
 * @param {string} channel - Channel name
 */
async function joinChannel(channel) {
  await connectToFigma();

  const id = uuidv4();

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      if (pendingRequests.has(id)) {
        pendingRequests.delete(id);
        reject(new Error('Join channel request timed out'));
      }
    }, 5000);

    pendingRequests.set(id, { resolve, reject, timeout, lastActivity: Date.now() });

    ws.send(JSON.stringify({
      type: 'join',
      channel: channel,
      id: id
    }));
  });
}
```

**사용:**
```javascript
// figma-document-selection/scripts/figma_client.js
module.exports = {
  joinChannel,          // ← 추가
  getDocumentInfo,
  getSelection,
  // ... 다른 함수들
};
```

**분석 스크립트에서:**
```javascript
// Step 1: figma-session-manager 채널 조인
await session.joinChannel("e1fn5n2x");

// Step 2: figma-document-selection 채널 조인 (중요!)
await doc.joinChannel("e1fn5n2x");  // ← 이 줄 추가

// Step 3: figma-scanning 채널 조인 (중요!)
await scanning.joinChannel("e1fn5n2x");  // ← 이 줄 추가

// Step 4: 이제 정상 작동
const docInfo = await doc.getDocumentInfo();
```

### 방식 B: 자동 채널 조인 (대체 방식)

첫 번째 sendCommandToFigma 호출 시 자동으로 join:

```javascript
const MODULE_STATE = {
  ws: null,
  currentChannel: null,
  isChannelJoined: false  // ← 추가
};

async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  await connectToFigma();

  if (!MODULE_STATE.ws || MODULE_STATE.ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma. Use joinChannel() first.');
  }

  if (!MODULE_STATE.currentChannel) {
    throw new Error('Must set channel first. Use _setChannel() first.');
  }

  // ✨ 자동 채널 조인 (처음 한 번)
  if (command !== 'join' && !MODULE_STATE.isChannelJoined) {
    await joinChannel(MODULE_STATE.currentChannel);
  }

  // ... 기존 로직
}

async function joinChannel(channel) {
  const id = uuidv4();

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      if (pendingRequests.has(id)) {
        pendingRequests.delete(id);
        reject(new Error('Join channel request timed out'));
      }
    }, 5000);

    pendingRequests.set(id, { resolve, reject, timeout, lastActivity: Date.now() });

    MODULE_STATE.ws.send(JSON.stringify({
      type: 'join',
      channel: channel,
      id: id
    }));

    // Mark as joined
    MODULE_STATE.isChannelJoined = true;
  });
}
```

---

## 권장: 방식 A + 방식 B 조합

**장점을 모두 활용:**

```javascript
// figma-document-selection/scripts/figma_client.js

const MODULE_STATE = {
  ws: null,
  currentChannel: null,
  isChannelJoined: false
};

/**
 * Join a channel
 */
async function joinChannel(channel) {
  await connectToFigma();

  // 이미 같은 채널에 조인했으면 건너뛰기
  if (MODULE_STATE.isChannelJoined && MODULE_STATE.currentChannel === channel) {
    return;
  }

  const id = uuidv4();

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      if (pendingRequests.has(id)) {
        pendingRequests.delete(id);
        reject(new Error('Join channel request timed out'));
      }
    }, 5000);

    pendingRequests.set(id, { resolve, reject, timeout, lastActivity: Date.now() });

    MODULE_STATE.ws.send(JSON.stringify({
      type: 'join',
      channel: channel,
      id: id
    }));
  });
}

/**
 * Set channel and optionally join
 */
async function _setChannel(channel) {
  MODULE_STATE.currentChannel = channel;

  // 자동으로 join 시도
  try {
    await joinChannel(channel);
    MODULE_STATE.isChannelJoined = true;
  } catch (err) {
    console.error('[WARN] Failed to auto-join channel:', err.message);
    // 일단 계속 진행 (joinChannel 없이도 작동할 수 있음)
  }
}

/**
 * Send command to Figma
 */
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  await connectToFigma();

  if (!MODULE_STATE.ws || MODULE_STATE.ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma. Please connect first.');
  }

  if (!MODULE_STATE.currentChannel) {
    throw new Error('Must set channel first. Use _setChannel() first.');
  }

  // 명시적 join이 필요한 경우를 대비해 자동 join 시도
  if (command !== 'join' && !MODULE_STATE.isChannelJoined) {
    try {
      await joinChannel(MODULE_STATE.currentChannel);
      MODULE_STATE.isChannelJoined = true;
    } catch (err) {
      // join 실패해도 계속 시도 (플러그인이 직접 join했을 수 있음)
    }
  }

  const id = uuidv4();

  return new Promise((resolve, reject) => {
    // ... 기존 로직
  });
}

module.exports = {
  joinChannel,              // ← 공개 함수
  getDocumentInfo,
  getSelection,
  readMyDesign,
  getNodeInfo,
  getNodesInfo,
  setFocus,
  setSelections,
  _setChannel,              // ← 수정됨
  _setWebSocket
};
```

---

## 적용 순서

### Step 1: figma-document-selection 수정
- joinChannel() 함수 추가
- _setChannel() 함수 업그레이드
- sendCommandToFigma() 자동 join 로직 추가

### Step 2: figma-scanning 수정
- figma-document-selection과 동일하게 수정

### Step 3: 테스트
- analyze_frame.js 실행하여 정상 작동 확인
- 또는 더 복잡한 작업 테스트

---

## 예상 결과

### 변경 전:
```
✅ figma-session-manager: "join" 메시지 전송 ✓
❌ figma-document-selection: "join" 메시지 미전송 → 에러 → 타임아웃
❌ figma-scanning: "join" 메시지 미전송 → 에러 → 타임아웃
```

### 변경 후:
```
✅ figma-session-manager: "join" 메시지 전송 ✓
✅ figma-document-selection: "join" 메시지 전송 ✓
✅ figma-scanning: "join" 메시지 전송 ✓
✅ 모든 명령 정상 작동!
```

---

## 코드 변경 요약

| 파일 | 변경 사항 | 라인 수 |
|------|---------|--------|
| figma-document-selection/scripts/figma_client.js | joinChannel() 추가, _setChannel() 업그레이드, sendCommandToFigma() 개선 | ~40줄 추가 |
| figma-scanning/scripts/figma_client.js | figma-document-selection과 동일 | ~40줄 추가 |
| figma-session-manager/scripts/figma_client.js | 변경 없음 (이미 정상) | 0줄 |
| analyze_frame.js | doc.joinChannel() / scanning.joinChannel() 호출 추가 | ~5줄 추가 |

**총 변경: ~85줄 추가, 0줄 삭제**

---

## 검증 방법

### 1. 단위 테스트
```bash
node hypothesis_test.js
```

### 2. 통합 테스트
```bash
node analyze_frame.js
```

### 3. 수동 검증
```javascript
const doc = require('./claude-skills/figma-document-selection/scripts/figma_client.js');
const scanning = require('./claude-skills/figma-scanning/scripts/figma_client.js');

await doc.joinChannel("test-channel");
const info = await doc.getDocumentInfo();  // 성공해야 함
```

---

**분석 완료: Phase 1 (Root Cause) → Phase 2 (Pattern) → Phase 3 (Hypothesis) ✓**

**다음 단계: Phase 4 코드 구현 및 테스트**
