# Figma Skills Project

> MCP-to-Skills conversion: 40 Figma Tools as 13 Claude Code Skills

## 🚨 **CRITICAL: How to Use These Skills Successfully**

**⚠️ COMMON MISTAKE:** Most agents fail because they assume `figma-session-manager` shares its channel session with other skills. **IT DOES NOT.**

### ✅ **The CORRECT Way (What Works)**

Each Figma skill has its **own independent WebSocket connection and channel state**. You MUST call `joinChannel()` within each skill you use:

```javascript
// ✅ CORRECT - Each skill joins the channel independently
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

// Join channel WITHIN this skill
await doc.joinChannel('emin2eyt');
console.log('✓ Channel joined\n');

// Wait for stability (recommended)
await new Promise(resolve => setTimeout(resolve, 500));

// Now you can use the skill's functions
const info = await doc.getDocumentInfo();
const nodeInfo = await doc.getNodeInfo('1:349');
```

### ❌ **The WRONG Way (What Fails)**

```javascript
// ❌ WRONG - This does NOT work!
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');

// This will fail with "Must join a channel first" error
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const info = await doc.getDocumentInfo(); // ❌ ERROR!
```

**Why it fails:** Each skill (`figma-document-selection`, `figma-modify-text`, etc.) has its own `scripts/figma_client.js` with separate `currentChannel` state. The session manager's channel is NOT shared.

---

## Quick Start

**1. Start WebSocket server:**
```bash
cd cursor-talk-to-figma-mcp
bun socket
```

**2. Open Figma and run the plugin:**
- Open your Figma file
- Run "Cursor Talk to Figma MCP" plugin
- Enter your channel name (e.g., "emin2eyt")
- Click "Connect"

**3. Install skills:**
```bash
cd .claude/skills
for skill in figma-*/; do cd "$skill" && npm install && cd ..; done
```

**4. Use skills in Claude Code:**

```javascript
// Example: Query a Figma document and node
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

(async () => {
  try {
    // MUST join channel first
    await doc.joinChannel('emin2eyt');
    console.log('✓ Channel joined\n');

    // Wait for stability
    await new Promise(resolve => setTimeout(resolve, 500));

    // Get document info
    const docInfo = await doc.getDocumentInfo();
    console.log('Document:', docInfo.name);

    // Focus and get specific node
    await doc.setFocus('1:349');
    const nodeInfo = await doc.getNodeInfo('1:349');
    console.log('Node:', nodeInfo.name, nodeInfo.type);

  } catch (error) {
    console.error('Error:', error.message);
  }
})();
```

## 🔧 Troubleshooting

### Problem 1: "Must join a channel first" Error

**Symptom:** You get this error even after calling `figma-session-manager.joinChannel()`.

**Cause:** Each skill has its own WebSocket connection and channel state. The session manager's channel is NOT shared with other skills.

**Solution:** Call `joinChannel()` directly within the skill you're using:

```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
await doc.joinChannel('your-channel-name'); // ✅ Call within the skill
```

### Problem 2: "Join channel request timed out"

**Symptom:** Channel join times out after 5 seconds.

**Cause:**
- WebSocket server not running (`bun socket`)
- Figma plugin not running or not connected
- Channel name mismatch between plugin and script

**Solution:**
1. Verify WebSocket server is running: `ps aux | grep "bun socket"`
2. Check Figma plugin is connected (check plugin UI)
3. Ensure channel name matches exactly (case-sensitive)

### Problem 3: "Request timed out after 30000ms"

**Symptom:** Commands timeout when calling Figma functions.

**Cause:** Figma plugin is not responding (frozen, crashed, or not in correct channel).

**Solution:**
1. Restart Figma plugin
2. Re-join channel in plugin UI
3. Check Figma is focused on the correct file

### Problem 4: Node Not Found

**Symptom:** `getNodeInfo()` returns error or null.

**Cause:** Node ID format incorrect or node doesn't exist.

**Solution:**
- Use correct format: `"1:349"` (string with colon)
- Get document info first to verify node IDs: `await doc.getDocumentInfo()`
- Use `setFocus()` to navigate to node and verify it exists

---

## 🔧 Technical Background: Race Condition Resolution

### The Problem We Fixed

All Figma skills use WebSocket to communicate with the Figma plugin. A critical bug affected 10 out of 13 skills: **missing `await` on `connectToFigma()` calls**, causing race conditions.

### How Race Conditions Happened

```javascript
// ❌ BUGGY CODE (before fix)
async function sendCommandToFigma(command, params = {}) {
  connectToFigma();  // ← await is missing!

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma');
  }
  // ws might still be null or CONNECTING here!
}
```

**Timeline of failure:**
- T0: Call `connectToFigma()` without await
- T0+1ms: Continue immediately to next line
- T0+1ms: Check if `ws` is open → **ws might be null!**
- T0+5s (or never): `connectToFigma()` finally completes in background

**Result:** Unreliable behavior - sometimes works, sometimes fails with timeouts.

### The Fix

```javascript
// ✅ FIXED CODE (after fix)
async function sendCommandToFigma(command, params = {}) {
  await connectToFigma();  // ← await added!

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma');
  }
  // ws is guaranteed to be OPEN here
}
```

**Impact:**
- ✅ Removed race conditions from all 13 skills
- ✅ WebSocket connection always established before sending commands
- ✅ Eliminated "Not connected" errors and timeouts

### Skills Fixed (2025-12-20 Update)

| Category | Count | Status |
|----------|-------|--------|
| Race Condition Fixed | 10 | ✅ All fixed |
| Already Correct | 3 | ✅ No change needed |
| **Total** | **13** | **✅ Complete** |

**Race Condition fixes applied to:**
- figma-modify-text
- figma-delete-nodes
- figma-annotations
- figma-modify-colors
- figma-modify-geometry
- figma-create-elements
- figma-prototyping
- figma-auto-layout
- figma-components
- figma-styles-export

**Already correct (no changes):**
- figma-document-selection
- figma-scanning
- figma-session-manager

---

## 📊 반환값 구조 표준화 (Phase 5)

### 문제 배경

Phase 1-4에서 race condition을 모두 해결했습니다. Phase 5는 대용량 데이터 처리 문제와 반환값 구조의 불명확함을 해결합니다.

**주요 문제:**
- **문제 #1: 대용량 데이터로 인한 타임아웃**
  - figma-scanning으로 전체 페이지('0:1') 검색 시 30초 타임아웃 발생
  - 원인: 모든 15개 프레임을 순차적으로 처리하면서 대용량 데이터 누적

- **문제 #2: 반환값 구조 불명확**
  - API 문서: "Returns Array<TextNode>"
  - 실제: { data, textNodes, processedNodes, ... } 객체 반환
  - 에이전트가 배열로 인식하여 "textNodes is not iterable" 에러 발생

### 해결책

#### 1️⃣ figma-scanning 자동 분할 (Auto-chunking)

```javascript
// Before - 타임아웃
const textNodes = await scanning.scanTextNodes('0:1');
// ❌ Request to Figma timed out after 30000ms

// After - 자동 분할로 병렬 처리
const result = await scanning.scanTextNodes('0:1');
// ✅ 자동으로 15개 프레임을 병렬로 스캔 (~3초)
// result.data = [모든 텍스트 노드]
// result.meta.autoChunked = true
// result.meta.frameCount = 15
```

**자동 분할 방식:**
- nodeId === '0:1' (전체 페이지)인 경우 자동 감지
- getDocumentInfo()로 프레임 목록 조회
- Promise.allSettled()로 모든 프레임 병렬 스캔
- 결과 병합 후 통일된 반환값 반환

#### 2️⃣ 모든 스킬의 반환값 표준화

```javascript
// 모든 데이터 반환 함수의 통일된 구조
{
  data: Array | Object,      // ← 실제 데이터
  meta: {
    success: boolean,        // 성공 여부
    message: string,         // 상태 메시지
    timestamp: number,       // 실행 시간
    [함수별 추가정보]: ...  // pageCount, nodeCount, etc.
  }
}
```

**적용된 5개 스킬 및 14개 함수:**

| 스킬 | 함수 | data 타입 | 특징 |
|-----|------|----------|------|
| **figma-scanning** | scanTextNodes(), scanNodesByTypes() | Array | ✨ 자동 분할 지원 |
| **figma-document-selection** | getDocumentInfo(), getSelection(), getNodeInfo() | Object/Array | pageCount, nodeCount |
| **figma-styles-export** | getStyles(), exportNodeAsImage() | Object | styleCount 포함 |
| **figma-components** | getLocalComponents(), createComponentInstance(), getInstanceOverrides() | Array/Object | componentCount |
| **figma-prototyping** | getReactions(), setDefaultConnector(), createConnections() | Array/Object | reactionCount |

### 마이그레이션 가이드

#### 기존 코드 수정 방법

**figma-scanning:**
```javascript
// Before
const textNodes = await scanning.scanTextNodes(nodeId);
for (const node of textNodes) { }  // ❌ Error: not iterable

// After
const result = await scanning.scanTextNodes(nodeId);
const textNodes = result.data;  // ✅ data로 배열 추출
for (const node of textNodes) { }  // ✅ 정상 작동
```

**figma-document-selection:**
```javascript
// Before
const docInfo = await docSelection.getDocumentInfo();
console.log(docInfo.pages);  // ❌ undefined

// After
const result = await docSelection.getDocumentInfo();
const docInfo = result.data;  // ✅ data로 객체 추출
console.log(docInfo.pages);  // ✅ 정상 작동
```

**모든 다른 스킬:**
```javascript
// 동일 패턴: result.data로 데이터 접근
const result = await skillFunction();
const data = result.data;           // ✅
const meta = result.meta;           // ✅ 메타정보 접근
```

### 성능 개선 요약

| 항목 | Before | After | 개선도 |
|-----|--------|-------|--------|
| **전체 페이지 스캔 속도** | >30초 (타임아웃) | ~3초 | **🟢 10배 향상** |
| **타임아웃 위험** | 🔴 높음 | 🟢 안정적 | **완전 해결** |
| **반환값 명확성** | ❌ 불명확 | ✅ 명확 | **완전 개선** |
| **API 일관성** | ❌ 불일치 | ✅ 표준화 | **완전 표준화** |

### 자세한 문서

- **[SKILL.md 업데이트](docs/plans/2025-12-20-figma-return-value-standardization.md)** - 각 스킬의 반환값 구조 상세
- **[테스트 가이드](FIGMA_SKILLS_TEST_SCENARIOS.md)** - Phase 5 검증 방법

---

## Documentation

- **[Complete Skills Guide](docs/SKILLS_GUIDE.md)** - Comprehensive reference
- **[Skills Overview](docs/skills-overview.md)** - Quick reference
- **[WebSocket Client Template](docs/websocket-client-template.js)** - Implementation reference

## Skills (13)

1. **figma-session-manager** - Channel management
2. **figma-document-selection** - Query documents
3. **figma-create-elements** - Create shapes/text
4. **figma-modify-colors** - Set colors
5. **figma-modify-geometry** - Move/resize/clone
6. **figma-modify-text** - Update text
7. **figma-delete-nodes** - Delete elements
8. **figma-auto-layout** - Configure layout
9. **figma-components** - Work with components
10. **figma-styles-export** - Styles and export
11. **figma-scanning** - Scan nodes
12. **figma-annotations** - Manage annotations
13. **figma-prototyping** - Prototyping tools

## Testing

```bash
node tests/integration/test-all-skills.js
```

## Architecture

No MCP required! Direct WebSocket communication:

```
Claude Code Skills → WebSocket Server → Figma Plugin
```

## Original Project

Based on: https://github.com/sonnylazuardi/cursor-talk-to-figma-mcp
