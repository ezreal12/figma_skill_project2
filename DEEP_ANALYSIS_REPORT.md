# Figma Claude Skills - 깊이있는 근본 원인 분석 보고서

## 🔴 핵심 문제 (Root Cause)

### 발견된 치명적 결함

**_setChannel() 함수가 WebSocket 채널 등록을 하지 않음**

---

## Phase 1: Root Cause Investigation

### 1.1 socket.ts의 채널 검증 로직

**socket.ts:148-155 - "message" 타입 메시지 처리**

```typescript
// WebSocket에서 "message" 타입을 받을 때
if (data.type === "message") {
  const channelName = data.channel;

  // ★ 핵심: 클라이언트가 채널에 등록되어 있는지 확인
  const channelClients = channels.get(channelName);
  if (!channelClients || !channelClients.has(ws)) {
    ws.send(JSON.stringify({
      type: "error",
      message: "You must join the channel first"  // ← 에러!
    }));
    return;  // ← 메시지 처리 중단!
  }

  // 채널에 등록된 클라이언트에만 브로드캐스트
  channelClients.forEach((client) => {
    if (client !== ws && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: "broadcast",
        message: data.message,
        sender: "peer",
        channel: channelName
      }));
    }
  });
}
```

**핵심 검증:**
```typescript
const channelClients = channels.get(channelName);
if (!channelClients || !channelClients.has(ws)) {
  // ↑ WebSocket이 채널에 등록되어 있는지 확인
  // ↑ 등록되지 않으면 에러 반환하고 처리 중단!
}
```

### 1.2 socket.ts의 채널 등록 메커니즘

**socket.ts:87-135 - "join" 타입 메시지 처리**

```typescript
if (data.type === "join") {
  const channelName = data.channel;

  if (!channelName || typeof channelName !== "string") {
    ws.send(JSON.stringify({
      type: "error",
      message: "Channel name is required"
    }));
    return;
  }

  // ★ 핵심: "join" 메시지를 받을 때만 채널에 클라이언트 추가
  if (!channels.has(channelName)) {
    channels.set(channelName, new Set());
  }

  const channelClients = channels.get(channelName)!;
  channelClients.add(ws);  // ← WebSocket을 채널에 등록!

  console.log(`\n✓ Client joined channel "${channelName}" (${channelClients.size} total clients)`);

  // 클라이언트에게 성공 응답
  ws.send(JSON.stringify({
    type: "system",
    message: {
      id: data.id,
      result: "Connected to channel: " + channelName,
    },
    channel: channelName
  }));
}
```

**핵심 메커니즘:**
```typescript
// "join" 메시지를 받을 때만 채널에 등록됨
channelClients.add(ws);  // ← 이 작업이 필수!
```

### 1.3 원본 server.ts의 joinChannel 구현

**server.ts:2955-2968**

```typescript
async function joinChannel(channelName: string): Promise<void> {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error("Not connected to Figma");
  }

  try {
    // ★ 핵심: WebSocket을 통해 "join" 명령을 서버에 보냄
    await sendCommandToFigma("join", { channel: channelName });
    currentChannel = channelName;
    logger.info(`Joined channel: ${channelName}`);
  } catch (error) {
    logger.error(`Failed to join channel: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
}
```

**흐름:**
1. `sendCommandToFigma("join", { channel: channelName })`
   ↓
2. WebSocket 메시지 전송:
   ```javascript
   {
     type: "join",
     channel: "e1fn5n2x",
     id: "uuid",
     message: { ... }
   }
   ```
   ↓
3. socket.ts가 "join" 메시지 받음
   ↓
4. `channels.get("e1fn5n2x").add(ws)` ← **채널에 등록!**

### 1.4 우리 스킬의 _setChannel 구현 - 문제점!

**figma-document-selection/scripts/figma_client.js:158-160**

```javascript
// Internal state setters (for session manager)
function _setChannel(channel) {
  currentChannel = channel;
  // ★ 문제: 단순히 로컬 변수만 설정!
  // ★ WebSocket을 통해 "join"을 보내지 않음!
  // ★ socket.ts에는 이 WebSocket이 채널에 등록되지 않음!
}
```

**vs. 원본의 올바른 방식:**
```typescript
async function joinChannel(channelName: string) {
  await sendCommandToFigma("join", { channel: channelName });
  currentChannel = channelName;
}
```

---

## Phase 2: Pattern Analysis - 메시지 흐름 비교

### 원본 (정상 작동):

```
1️⃣ Claude Code (MCP Server)
   ↓ joinChannel("e1fn5n2x")
   ↓ await sendCommandToFigma("join", { channel: "e1fn5n2x" })
   ↓
2️⃣ WebSocket 메시지 전송:
   {
     type: "join",
     channel: "e1fn5n2x",
     id: "abc123",
     message: { id: "abc123", command: "join", params: { channel: "e1fn5n2x" } }
   }
   ↓
3️⃣ socket.ts가 메시지 수신:
   if (data.type === "join") {
     channels.get("e1fn5n2x").add(ws)  // ← MCP의 WebSocket이 등록됨!
   }
   ↓
4️⃣ currentChannel = "e1fn5n2x" 설정 (로컬)
   ↓
5️⃣ await sendCommandToFigma("get_document_info")
   ↓
6️⃣ WebSocket 메시지:
   {
     type: "message",
     channel: "e1fn5n2x",
     id: "def456",
     message: { id: "def456", command: "get_document_info", ... }
   }
   ↓
7️⃣ socket.ts 검증:
   if (!channelClients.has(ws)) { ... }
   → ws는 step 3에서 등록되었으므로 ✓ PASS
   ↓
8️⃣ Figma 플러그인에게 브로드캐스트
   ↓
9️⃣ Figma 응답 수신 ✓
```

### 현재 (타임아웃 발생):

```
1️⃣ figma-session-manager.joinChannel("e1fn5n2x")
   ↓ await sendCommandToFigma("join", ...)
   ↓
2️⃣ WebSocket #1 메시지:
   { type: "join", channel: "e1fn5n2x", ... }
   ↓
3️⃣ socket.ts:
   channels.get("e1fn5n2x").add(ws#1)  // ← WS#1 등록됨 ✓
   ↓
4️⃣ figma-document-selection.doc._setChannel("e1fn5n2x")
   ↓ currentChannel = "e1fn5n2x" (로컬만!)
   ↓ ❌ WebSocket "join" 메시지를 보내지 않음!
   ↓ ❌ socket.ts에 WS#2가 등록되지 않음!
   ↓
5️⃣ doc.getDocumentInfo()
   ↓ sendCommandToFigma("get_document_info")
   ↓
6️⃣ WebSocket #2 메시지:
   {
     type: "message",
     channel: "e1fn5n2x",
     id: "xyz789",
     message: { ... }
   }
   ↓
7️⃣ socket.ts 검증:
   const channelClients = channels.get("e1fn5n2x");  // {ws#1} 포함
   if (!channelClients.has(ws)) {  // ws#2는 등록되지 않았음!
     ws.send(JSON.stringify({
       type: "error",
       message: "You must join the channel first"
     }));
     return;  // ← 처리 중단!
   }
   ↓ ❌ FAIL! 에러 반환!
   ↓
8️⃣ figma-document-selection은 응답을 못 받음
   ↓
9️⃣ 30초 타임아웃 → ❌ ERROR
```

---

## Phase 2-2: 왜 테스트 웹소켓은 작동했나?

**test_websocket.js의 성공:**

```javascript
const ws = new WebSocket('ws://localhost:3055');

ws.on('open', () => {
  console.log('✅ Connected!');
  ws.send(JSON.stringify({
    type: 'join',        // ← "join" 메시지!
    channel: 'e1fn5n2x',
    id: 'test-connection'
  }));
});

ws.on('message', (data) => {
  // 응답 수신: "Joined channel: e1fn5n2x" ✓
});
```

**왜 작동했는가?**
- "join" 메시지를 보냈음 → socket.ts에 등록됨 ✓
- 이후 명령은 모두 성공할 수 있었음 ✓

**분석 스크립트의 실패:**

```javascript
// Step 1: 성공 ✓
await session.joinChannel(CHANNEL_NAME);  // "join" 메시지 보냄

// Step 1b: 실패 원인! ✗
doc._setChannel(CHANNEL_NAME);           // 로컬 변수만 설정!
scanning._setChannel(CHANNEL_NAME);      // 로컬 변수만 설정!

// Step 2: 타임아웃 ✗
const documentInfo = await doc.getDocumentInfo();
// → WebSocket #2가 채널에 등록되지 않아서 에러!
```

---

## Phase 3: 근본 원인 확인

### 문제의 정의:

**`_setChannel()` 함수는 socket.ts의 채널 검증을 우회할 수 없다**

왜냐하면:
1. socket.ts는 모든 "message" 타입 메시지에 대해 채널 등록 여부를 검증
2. socket.ts에서 채널 등록은 "join" 타입 메시지를 받을 때만 수행
3. `_setChannel()`은 로컬 변수만 설정하므로, socket.ts의 `channels` Map에 등록되지 않음
4. 따라서 socket.ts의 검증 (line 149)을 통과할 수 없음
5. 에러 메시지 반환 → 타임아웃

### 기술적 증거:

**socket.ts에서 유일한 채널 등록 방법:**
```typescript
// socket.ts:87-104
if (data.type === "join") {
  // ...
  const channelClients = channels.get(channelName)!;
  channelClients.add(ws);  // ← 유일한 등록 방법!
}
```

**socket.ts의 필수 검증:**
```typescript
// socket.ts:148-155
const channelClients = channels.get(channelName);
if (!channelClients || !channelClients.has(ws)) {
  ws.send(JSON.stringify({
    type: "error",
    message: "You must join the channel first"
  }));
  return;  // ← 필수 검증 통과 불가능!
}
```

---

## Phase 4: 해결 방안

### ✅ 솔루션: 스킬 코드에서 "join" 메시지 전송

각 스킬이 WebSocket을 통해 명시적으로 "join"을 전송해야 함.

### 해결책 1: figma-session-manager 공유

**현재 구조:**
```javascript
// figma-session-manager
async function joinChannel(channel) {
  await connectToFigma();
  // "join" 메시지 전송 ✓
  // ...
}

module.exports = { joinChannel, sendCommandToFigma, ... };
```

**모든 스킬에서 figma-session-manager의 sendCommandToFigma 사용**

### 해결책 2: 각 스킬에서 독립적으로 "join" 전송

**각 스킬이 처음 사용할 때 "join" 전송:**

```javascript
async function ensureChannelJoined() {
  if (!isChannelJoined) {
    // "join" 메시지를 명시적으로 전송
    await sendCommandToFigma("join", { channel: currentChannel });
    isChannelJoined = true;
  }
}

async function sendCommandToFigma(command, params = {}) {
  await connectToFigma();

  // 첫 명령 전에 채널 확인
  if (command !== "join") {
    await ensureChannelJoined();
  }

  // 기존 로직...
}
```

### 해결책 3: 스킬별 독립적 채널명 사용

각 스킬이 다른 채널에 join:

```javascript
// figma-session-manager: "e1fn5n2x"
await joinChannel("e1fn5n2x");

// figma-document-selection: "e1fn5n2x-doc" (별도 채널)
await joinChannel("e1fn5n2x-doc");

// figma-scanning: "e1fn5n2x-scan" (별도 채널)
await joinChannel("e1fn5n2x-scan");
```

---

## 결론

### 🎯 근본 원인 (Root Cause)

**`_setChannel()` 함수가 socket.ts의 필수 채널 등록 메커니즘을 우회하지 못함**

- socket.ts는 모든 메시지에서 `channels.has(ws)` 검증을 수행
- 유일한 채널 등록 메커니즘: "join" 타입 메시지 수신
- `_setChannel()`은 로컬 변수만 변경하므로 이 검증을 통과할 수 없음
- 결과: "You must join the channel first" 에러 반환 → 타임아웃

### ✅ 권장 해결책

**해결책 2 (각 스킬에서 독립적으로 "join" 전송)**

이유:
1. 원본 아키텍처를 존중 (socket.ts 수정 불필요)
2. 스킬의 자율성 유지
3. 최소한의 코드 변경
4. 확장성 우수

---

**작성일:** 2025-12-16
**분석 방법:** Systematic Debugging - Phase 1 & 2 (Root Cause + Pattern Analysis)
**분류:** Critical - 구조적 설계 결함
