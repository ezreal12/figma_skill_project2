# Figma Claude Skills - 원본 소스코드 비교분석 보고서

## 📋 목차
1. [개요](#개요)
2. [원본 소스코드 구조](#원본-소스코드-구조)
3. [현재 스킬 구조](#현재-스킬-구조)
4. [핵심 차이점](#핵심-차이점)
5. [문제 원인 분석](#문제-원인-분석)
6. [권장 해결방안](#권장-해결방안)

---

## 개요

### 원본 소스코드 위치
```
cursor-talk-to-figma-mcp/
├── src/
│   ├── socket.ts (WebSocket 서버)
│   └── talk_to_figma_mcp/
│       └── server.ts (MCP 서버 + Figma 통신)
```

### 현재 스킬 구조
```
.claude/skills/
├── figma-session-manager/scripts/figma_client.js
├── figma-document-selection/scripts/figma_client.js
└── figma-scanning/scripts/figma_client.js
```

---

## 원본 소스코드 구조

### 1. WebSocket 서버 (`socket.ts`)

#### 핵심 기능: 채널 기반 브로드캐스트 시스템

```typescript
// socket.ts:1-10
const channels = new Map<string, Set<ServerWebSocket<any>>>();

// 클라이언트들을 채널별로 그룹핑
if (!channels.has(channelName)) {
  channels.set(channelName, new Set());
}
const channelClients = channels.get(channelName)!;
channelClients.add(ws);
```

#### 중요한 브로드캐스트 로직 (socket.ts:157-179)

```typescript
// "message" 타입의 메시지를 받을 때:
// 1. 송신자를 제외한 다른 클라이언트들에게만 브로드캐스트
// 2. "broadcast" 타입으로 변환하여 전송

channelClients.forEach((client) => {
  if (client !== ws && client.readyState === WebSocket.OPEN) {
    broadcastCount++;
    const broadcastMessage = {
      type: "broadcast",
      message: data.message,
      sender: "peer",
      channel: channelName
    };
    // 송신자가 아닌 다른 클라이언트에게만 전송
    client.send(JSON.stringify(broadcastMessage));
  }
});

if (broadcastCount === 0) {
  console.log(`⚠️  No other clients in channel to receive message!`);
}
```

**→ 핵심: 같은 채널의 다른 클라이언트들만 메시지를 받음**

### 2. MCP 서버 (`server.ts`)

#### sendCommandToFigma 함수 (server.ts:2971-3029)

```typescript
function sendCommandToFigma(
  command: FigmaCommand,
  params: unknown = {},
  timeoutMs: number = 30000
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    // 1. 연결 확인
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      connectToFigma();
      reject(new Error("Not connected to Figma. Attempting to connect..."));
      return;
    }

    // 2. 채널 확인 (join 제외)
    const requiresChannel = command !== "join";
    if (requiresChannel && !currentChannel) {
      reject(new Error("Must join a channel before sending commands"));
      return;
    }

    const id = uuidv4();
    const request = {
      id,
      type: command === "join" ? "join" : "message",
      ...(command === "join"
        ? { channel: (params as any).channel }
        : { channel: currentChannel }),
      message: {
        id,
        command,
        params: {
          ...(params as any),
          commandId: id,
        },
      },
    };

    // 3. 타임아웃 설정 (30초)
    const timeout = setTimeout(() => {
      if (pendingRequests.has(id)) {
        pendingRequests.delete(id);
        reject(new Error('Request to Figma timed out'));
      }
    }, timeoutMs);

    // 4. 요청 저장
    pendingRequests.set(id, {
      resolve,
      reject,
      timeout,
      lastActivity: Date.now()
    });

    // 5. 메시지 전송
    ws.send(JSON.stringify(request));
  });
}
```

#### 메시지 응답 처리 (server.ts:2849-2931)

```typescript
ws.on("message", (data: any) => {
  const json = JSON.parse(data);

  // 진행상황 업데이트 처리
  if (json.type === 'progress_update') {
    const progressData = json.message.data;
    const requestId = json.id || '';

    if (requestId && pendingRequests.has(requestId)) {
      // 타임아웃 리셋 (긴 작업 지원)
      clearTimeout(request.timeout);
      request.timeout = setTimeout(() => {
        if (pendingRequests.has(requestId)) {
          request.reject(new Error('Request to Figma timed out'));
        }
      }, 60000); // 60초
    }
    return;
  }

  // 일반 응답 처리
  const myResponse = json.message;
  if (myResponse.id && pendingRequests.has(myResponse.id) && myResponse.result) {
    const request = pendingRequests.get(myResponse.id)!;
    clearTimeout(request.timeout);

    if (myResponse.error) {
      request.reject(new Error(myResponse.error));
    } else {
      request.resolve(myResponse.result);
    }

    pendingRequests.delete(myResponse.id);
  }
});
```

---

## 현재 스킬 구조

### figma-session-manager/scripts/figma_client.js

```javascript
let ws = null;
let currentChannel = null;
const pendingRequests = new Map();

async function joinChannel(channel) {
  await connectToFigma();
  // ... WebSocket 메시지 전송
}
```

**문제점:**
- ✗ 각 스킬이 독립적인 WebSocket 연결 사용
- ✗ 같은 채널에 여러 연결이 존재

### figma-document-selection/scripts/figma_client.js

```javascript
let ws = null;
let currentChannel = null;
const pendingRequests = new Map();

async function sendCommandToFigma(command, params = {}) {
  await connectToFigma();
  // ... 메시지 전송
}
```

**문제점:**
- ✗ figma-session-manager와 독립적인 WebSocket 연결
- ✗ 같은 채널 "e1fn5n2x"에 별도 연결 생성

### figma-scanning/scripts/figma_client.js

```javascript
let ws = null;
let currentChannel = null;
const pendingRequests = new Map();

async function sendCommandToFigma(command, params = {}) {
  await connectToFigma();
  // ... 메시지 전송
}
```

**문제점:** figma-document-selection과 동일

---

## 핵심 차이점

### 1️⃣ WebSocket 연결 구조

| 항목 | 원본 (server.ts) | 현재 스킬 |
|------|-----------------|---------|
| **연결 수** | 1개 (MCP 프로세스당) | 3개 (각 스킬마다) |
| **채널 관리** | 글로벌 `currentChannel` | 스킬별 독립적 관리 |
| **공유 상태** | `pendingRequests` 글로벌 | 스킬별 독립적 |

### 2️⃣ 채널 조인 메커니즘

#### 원본 코드:
```typescript
// 1번만 실행
await joinChannel("e1fn5n2x");  // currentChannel 설정

// 이후 모든 명령은 같은 연결 사용
const result1 = await sendCommandToFigma("get_document_info");
const result2 = await sendCommandToFigma("get_selection");
```

#### 현재 스킬:
```javascript
// figma-session-manager
await session.joinChannel("e1fn5n2x");  // WebSocket #1 연결

// figma-document-selection
doc._setChannel("e1fn5n2x");  // 다른 채널 설정
const doc1 = await doc.getDocumentInfo();  // WebSocket #2 연결

// figma-scanning
scanning._setChannel("e1fn5n2x");  // 다른 채널 설정
const nodes = await scanning.scanTextNodes(...);  // WebSocket #3 연결
```

### 3️⃣ 브로드캐스트 메커니즘의 영향

#### socket.ts의 브로드캐스트 로직 (line 161):
```typescript
if (client !== ws && client.readyState === WebSocket.OPEN) {
  // 송신자가 아닌 다른 클라이언트에게만 전송
  client.send(JSON.stringify(broadcastMessage));
}
```

**문제 시나리오:**

```
채널: "e1fn5n2x"

연결 상황:
1. Figma 플러그인 (송신자: 응답 메시지)
2. figma-session-manager (클라이언트 A)
3. figma-document-selection (클라이언트 B)
4. figma-scanning (클라이언트 C)

플러그인이 응답을 보낼 때:
- Figma 플러그인 → "message" 타입으로 응답 전송
- socket.ts: "broadcast" 타입으로 변환
- 브로드캐스트: "Figma 플러그인이 아닌" 모든 클라이언트에게 전송
  ✓ figma-session-manager가 수신
  ✓ figma-document-selection이 수신
  ✓ figma-scanning이 수신

문제:
- figma-document-selection은 request ID를 모름
- figma-scanning도 request ID를 모름
- 같은 채널의 다른 클라이언트 응답을 받음
- 자신의 request와 매칭 불가능
- 타임아웃 (30초) → 실패
```

---

## 문제 원인 분석

### 🔴 Root Cause: 채널의 다중 클라이언트 디자인 미스매치

**원본 설계:**
- 1개 MCP 프로세스 = 1개 WebSocket 연결 = 1개 currentChannel
- 모든 명령이 같은 연결으로 전송됨
- 브로드캐스트는 "다른 클라이언트"에게만 전송 (Figma 플러그인의 응답이 자신에게 옴)

**현재 스킬 설계:**
- 3개 독립적 스킬 = 3개 WebSocket 연결 = 같은 채널
- 각 스킬이 독립적으로 요청 전송
- Figma 플러그인의 응답은 모든 클라이언트가 받음
- 각 클라이언트는 자신의 request ID만 관리
- **다른 클라이언트의 응답을 받게 됨 → 매칭 실패 → 타임아웃**

### 📊 메시지 흐름 분석

```
원본 (정상 작동):

Claude Code (MCP)
  ↓ join("e1fn5n2x")
  ↓ [socket.ts] 채널 추가: {e1fn5n2x: {mcp-socket}}
  ↓
  ├─ get_document_info() → Figma 플러그인 (같은 채널 내 다른 클라이언트)
  │  ↓ 응답: {"id":"abc123","result":{...}}
  │  ↓ [socket.ts] "다른 클라이언트" 필터링: mcp != figma
  │  ↓ MCP가 수신 ✓
  │
  └─ get_selection() → Figma 플러그인
     ↓ 응답 수신 ✓

---

현재 (타임아웃 발생):

figma-session-manager 연결 (WS #1)
  ↓ join("e1fn5n2x")
  ↓ [socket.ts] 채널 추가: {e1fn5n2x: {ws#1}}

figma-document-selection 연결 (WS #2)
  ↓ get_document_info() 요청 전송
  │  request ID: "xyz789"
  │  ↓ [socket.ts] 채널에 추가: {e1fn5n2x: {ws#1, ws#2}}
  │  ↓ Figma 플러그인에게 브로드캐스트 ✓
  │  ↓ Figma 플러그인 응답: {"id":"xyz789","result":{...}}
  │  ↓ [socket.ts] "다른 클라이언트"에게 브로드캐스트
  │  ├─ ws#1 (figma-session-manager): 받음 (필요없음)
  │  ├─ ws#2 (figma-document-selection): 받음 ✓
  │  └─ 응답 처리 ✓
  │
  └─ 하지만...

figma-scanning 연결 (WS #3)
  ↓ scanTextNodes() 요청 전송 (같은 시간)
     request ID: "abc456"
     ↓ [socket.ts] 채널에 추가: {e1fn5n2x: {ws#1, ws#2, ws#3}}
     ↓ Figma 플러그인에게 브로드캐스트
     ↓ Figma 플러그인 응답: {"id":"abc456","result":[...]}
     ↓ [socket.ts] "다른 클라이언트"에게 브로드캐스트
     ├─ ws#1 (figma-session-manager): 받음 (필요없음)
     ├─ ws#2 (figma-document-selection): 받음 (abc456을 모름, 무시)
     └─ ws#3 (figma-scanning): 받음 ✓

😱 Race Condition 가능성:
   - 여러 응답이 동시에 옴
   - 응답의 순서 보장 안 됨
   - WS #2가 abc456 응답을 먼저 받을 수 있음
   - WS #3은 xyz789 응답을 받을 수 있음
   - 또는 응답을 못 받을 수 있음
   → 타임아웃 발생 가능성 높음
```

---

## 권장 해결방안

### 해결책 1: 원본 아키텍처로 통합 (권장)

원본처럼 **단일 WebSocket 연결 + 채널 관리**:

```javascript
// 모든 스킬이 공유하는 통합 클라이언트
// figma-unified-client.js

let ws = null;
let currentChannel = null;
const pendingRequests = new Map();

// 모든 스킬에서 import
module.exports = {
  joinChannel,
  sendCommandToFigma,
  // ... 모든 명령
};
```

**장점:**
- 원본과 동일한 구조
- 단순하고 안정적
- 경쟁 상태 없음

**단점:**
- 스킬 간 의존성 증가

---

### 해결책 2: 개선된 메시지 라우팅

socket.ts를 수정하여 **request ID 기반 라우팅**:

```typescript
// socket.ts: 응답을 보낸 클라이언트로 라우팅

if (data.type === "message") {
  const channelName = data.channel;
  const channelClients = channels.get(channelName);

  // 모든 클라이언트에 브로드캐스트 (Figma 플러그인 포함)
  channelClients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      const broadcastMessage = {
        type: "broadcast",
        message: data.message,
        sender: data.message.id,
        channel: channelName,
        targetId: data.message.id  // 추가: 응답 대상 지정
      };
      client.send(JSON.stringify(broadcastMessage));
    }
  });
}
```

**장점:**
- 다중 클라이언트 지원
- 확장성 있음

**단점:**
- socket.ts 수정 필요
- 더 복잡한 라우팅 로직

---

### 해결책 3: 스킬별 채널 분리

각 스킬이 다른 채널 사용:

```javascript
// figma-session-manager: 채널 "e1fn5n2x"
await session.joinChannel("e1fn5n2x");

// figma-document-selection: 채널 "e1fn5n2x-doc"
doc._setChannel("e1fn5n2x-doc");

// figma-scanning: 채널 "e1fn5n2x-scan"
scanning._setChannel("e1fn5n2x-scan");
```

**장점:**
- 코드 변경 최소화
- 즉시 적용 가능

**단점:**
- 채널 관리 복잡
- 확장성 떨어짐

---

## 결론

### 🎯 핵심 문제
**다중 WebSocket 연결이 같은 채널을 사용하며, WebSocket 브로드캐스트 메커니즘이 응답을 모든 클라이언트에게 전송하기 때문에, 각 클라이언트가 자신의 요청에 대한 응답을 올바르게 매칭하지 못함**

### ✅ 권장 해결책
**해결책 1 (원본 아키텍처로 통합)** - 가장 안정적이고 원본 설계를 따름

### 📝 변경 사항
1. 통합 WebSocket 클라이언트 생성
2. 모든 스킬이 공유 클라이언트 사용
3. 채널 조인은 1회만 수행
4. 모든 명령은 같은 연결 사용

---

**작성일:** 2025-12-16
**분석 대상:** Figma Claude Skills vs Original MCP Implementation
**상태:** Root Cause Identified & Solution Proposed
