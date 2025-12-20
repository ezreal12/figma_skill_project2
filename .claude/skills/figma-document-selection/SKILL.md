---
name: figma-document-selection
description: Use when querying Figma documents, selections, or node information - provides 7 tools for reading document structure, getting selected elements, node details, and changing focus/selection. Call joinChannel() within this skill before using any functions.
---

# Figma Document & Selection

## 🚨 **CRITICAL: Read This First**

**DO NOT use `figma-session-manager` before this skill.** It won't work because each skill has its own independent WebSocket connection and channel state.

### ✅ Correct Usage

```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

// MUST join channel within THIS skill
await doc.joinChannel('your-channel-name');

// Wait for stability (recommended)
await new Promise(resolve => setTimeout(resolve, 500));

// Now you can use the functions
const info = await doc.getDocumentInfo();
```

### ❌ Wrong Usage

```javascript
// ❌ This does NOT work!
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project'); // Session NOT shared!

const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const info = await doc.getDocumentInfo(); // ❌ ERROR: "Must join a channel first"
```

---

## Overview

Query Figma documents and selections. Provides read-only access to document structure, selected elements, and node details.

## ⚠️ 중요: 반환값 구조 변경 (Phase 5)

### 새로운 표준 반환값 구조

**모든 함수가 다음 구조를 반환합니다:**

```javascript
{
  data: Object | Array,      // ← 실제 데이터는 여기!
  meta: {
    success: boolean,        // 성공 여부
    message: string,         // 상태 메시지
    [추가 정보]: ...,        // 함수별 추가 메타데이터
    timestamp: number        // 실행 시간
  }
}
```

### 사용 방법

**✅ 올바른 사용:**
```javascript
const result = await doc.getDocumentInfo();
console.log(result.data.pages);  // ← result.data로 접근!
console.log(result.meta.pageCount);  // 메타데이터 접근

const selectionResult = await doc.getSelection();
const selectedNodes = selectionResult.data;  // ← result.data로 배열 접근
for (const node of selectedNodes) {
  console.log(node.name);
}
```

**❌ 잘못된 사용:**
```javascript
const docInfo = await doc.getDocumentInfo();
console.log(docInfo.pages);  // ❌ undefined! (pages는 docInfo.data에 있음)

const nodes = await doc.getSelection();
for (const node of nodes) { }  // ❌ 에러: not iterable (nodes.data를 사용해야 함)
```

### 각 함수별 반환값

| 함수 | data 타입 | meta 추가 정보 |
|------|-----------|---------------|
| `getDocumentInfo()` | Object | `pageCount` |
| `getSelection()` | Array | `nodeCount` |
| `getNodeInfo(id)` | Object | `nodeId`, `nodeType` |
| `getNodesInfo(ids)` | Array | (원본 반환값 유지) |
| `readMyDesign()` | Object | (원본 반환값 유지) |

## Prerequisites

**Before using this skill:**

1. **WebSocket server running:**
   ```bash
   cd cursor-talk-to-figma-mcp
   bun socket
   ```

2. **Figma plugin connected:**
   - Open Figma file
   - Run "Cursor Talk to Figma MCP" plugin
   - Join the same channel name you'll use in scripts

3. **Join channel within this skill:**
   ```javascript
   const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
   await doc.joinChannel('your-channel-name');
   ```

## When to Use

Use when user asks to:
- "What's in this Figma file?"
- "Show me the selected elements"
- "Get information about node X"
- "What's the document structure?"
- "Find all frames in this design"

## Tools (7 Functions)

### 1. Get Document Info

```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

const result = await doc.getDocumentInfo();
console.log(result.data);
// { name: "Design System", pages: [...], ... }
console.log(result.meta.pageCount);
// 3
```

**Returns:** `{ data: Object, meta: { success, message, pageCount, timestamp } }`
- `data`: Document metadata (name, pages, structure)
- `meta.pageCount`: Number of pages in document

### 2. Get Selection

```javascript
const result = await doc.getSelection();
console.log(result.data);
// [{id, name, type}, {id, name, type}]
console.log(result.meta.nodeCount);
// 2
```

**Returns:** `{ data: Array, meta: { success, message, nodeCount, timestamp } }`
- `data`: Array of currently selected nodes
- `meta.nodeCount`: Number of selected nodes

### 3. Read My Design

```javascript
const details = await doc.readMyDesign();
console.log(details);
// Detailed info about current selection including styles, layout, etc.
```

**Returns:** Full details of selected elements

### 4. Get Node Info

```javascript
const result = await doc.getNodeInfo('1:123');
console.log(result.data);
// { id, name, type, x, y, width, height, ... }
console.log(result.meta.nodeType);
// "FRAME"
```

**Parameters:**
- `nodeId` (string) - Node ID (format: "1:123")

**Returns:** `{ data: Object, meta: { success, message, nodeId, nodeType, timestamp } }`
- `data`: Detailed node information
- `meta.nodeId`: Requested node ID
- `meta.nodeType`: Node type (FRAME, TEXT, etc.)

### 5. Get Nodes Info (Batch)

```javascript
const nodesInfo = await doc.getNodesInfo(['1:123', '1:124', '1:125']);
console.log(nodesInfo);
// [{ id, name, ... }, { id, name, ... }, ...]
```

**Parameters:**
- `nodeIds` (string[]) - Array of node IDs

**Returns:** Array of node information

**Use for:** Batch querying (faster than multiple getNodeInfo calls)

### 6. Set Focus

```javascript
await doc.setFocus('1:123');
// Figma selects node and scrolls viewport to it
```

**Parameters:**
- `nodeId` (string) - Node ID

**Effect:** Selects node in Figma and scrolls to it

### 7. Set Selections

```javascript
await doc.setSelections(['1:123', '1:124']);
// Figma selects multiple nodes and shows them in viewport
```

**Parameters:**
- `nodeIds` (string[]) - Array of node IDs

**Effect:** Selects multiple nodes in Figma

## Installation

```bash
cd .claude/skills/figma-document-selection
npm install
```

## Quick Reference

| Function | Purpose | Input | Returns |
|----------|---------|-------|---------|
| `getDocumentInfo()` | Document metadata | - | object |
| `getSelection()` | Current selection | - | object |
| `readMyDesign()` | Detailed selection info | - | object |
| `getNodeInfo(id)` | Single node details | string | object |
| `getNodesInfo(ids)` | Multiple node details | string[] | array |
| `setFocus(id)` | Select and scroll | string | void |
| `setSelections(ids)` | Multi-select | string[] | void |

## Common Workflows

**Workflow 1: Explore document structure**
```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

(async () => {
  try {
    // STEP 1: Join channel first!
    await doc.joinChannel('my-channel');
    console.log('✓ Channel joined\n');

    // Wait for stability
    await new Promise(resolve => setTimeout(resolve, 500));

    // STEP 2: Get document overview
    const docResult = await doc.getDocumentInfo();
    console.log('Document:', docResult.data.name);
    console.log('Pages:', docResult.meta.pageCount);

    // STEP 3: Get current selection
    const selResult = await doc.getSelection();
    console.log('Selected:', selResult.meta.nodeCount, 'nodes');

    // STEP 4: Get detailed info
    const details = await doc.readMyDesign();
    console.log('Details:', details);

  } catch (error) {
    console.error('Error:', error.message);
  }
})();
```

**Workflow 2: Navigate to specific node and analyze**
```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

(async () => {
  try {
    // STEP 1: Join channel
    await doc.joinChannel('my-channel');
    console.log('✓ Channel joined\n');

    await new Promise(resolve => setTimeout(resolve, 500));

    // STEP 2: Get document info to find nodes
    const docResult = await doc.getDocumentInfo();
    const frameId = docResult.data.pages[0].children[0].id;
    console.log('Found frame:', frameId);

    // STEP 3: Focus on that node (selects it in Figma)
    await doc.setFocus(frameId);
    console.log('✓ Focus set\n');

    await new Promise(resolve => setTimeout(resolve, 300));

    // STEP 4: Get detailed node information
    const nodeResult = await doc.getNodeInfo(frameId);
    console.log('Node:', nodeResult.data.name);
    console.log('Type:', nodeResult.meta.nodeType);
    console.log('Size:', nodeResult.data.absoluteBoundingBox);
    console.log('Children:', nodeResult.data.children?.length || 0);

  } catch (error) {
    console.error('Error:', error.message);
  }
})();
```

**Workflow 3: Analyze specific node by ID**
```javascript
// Real-world example: analyzing node 1:349
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

(async () => {
  try {
    // Join channel
    await doc.joinChannel('emin2eyt');
    console.log('✓ Channel joined\n');

    await new Promise(resolve => setTimeout(resolve, 500));

    // Set focus on target node
    console.log('Setting focus on node 1:349...');
    await doc.setFocus('1:349');
    console.log('✓ Focus set\n');

    await new Promise(resolve => setTimeout(resolve, 300));

    // Get node info
    const nodeResult = await doc.getNodeInfo('1:349');
    console.log('Node name:', nodeResult.data.name);
    console.log('Type:', nodeResult.meta.nodeType);
    console.log('Position:', nodeResult.data.absoluteBoundingBox);
    console.log('Fill color:', nodeResult.data.fills?.[0]?.color);

    // Get detailed design info
    const designInfo = await doc.readMyDesign();
    console.log('\nDetailed design info:', JSON.stringify(designInfo, null, 2));

  } catch (error) {
    console.error('Error:', error.message);
  }
})();
```

## Error Handling

### Error: "Must join a channel first"

**Symptom:** You get this error when calling any function.

**Cause:** You didn't call `joinChannel()` within THIS skill.

**Solution:**
```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
await doc.joinChannel('your-channel-name'); // ✅ Call within this skill!
```

**WRONG Solution (doesn't work):**
```javascript
// ❌ This does NOT work - sessions are not shared
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('name'); // Session NOT shared with this skill!
```

### Error: "Join channel request timed out"

**Cause:**
- WebSocket server not running
- Figma plugin not connected
- Channel name mismatch

**Solution:**
1. Check server: `ps aux | grep "bun socket"`
2. Restart plugin in Figma
3. Verify channel name matches exactly

### Error: "Request timed out after 30000ms"

**Cause:** Figma plugin not responding.

**Solution:**
1. Restart Figma plugin
2. Re-join channel in plugin
3. Focus correct Figma file

### Error: "Node not found"

**Cause:** Invalid node ID or node doesn't exist.

**Solution:**
```javascript
// 1. Get document info to see available nodes
const docResult = await doc.getDocumentInfo();
console.log(JSON.stringify(docResult.data, null, 2));

// 2. Verify node ID format: "1:349" (string with colon)
const nodeResult = await doc.getNodeInfo('1:349');
console.log(nodeResult.data);

// 3. Use setFocus to navigate and verify existence
await doc.setFocus('1:349');
```

### Error: "Cannot read property 'pages' of undefined"

**Cause:** Trying to access result directly instead of result.data

**Solution:**
```javascript
// ❌ Wrong
const info = await doc.getDocumentInfo();
console.log(info.pages);  // undefined

// ✅ Correct
const result = await doc.getDocumentInfo();
console.log(result.data.pages);  // Works!
```

## Notes

- **Each skill has its own WebSocket connection** - you MUST call `joinChannel()` within this skill
- All functions return JSON objects
- Node IDs format: "pageId:nodeId" (e.g., "0:1" or "1:123")
- Selection changes are reflected immediately in Figma
- Read operations don't modify the design
- Wait ~500ms after `joinChannel()` for stability
- Wait ~300ms after `setFocus()` before querying node details
