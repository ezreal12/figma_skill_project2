---
name: figma-scanning
description: Use when scanning and searching Figma nodes by type or content - provides 2 tools for finding all text nodes within a subtree or filtering nodes by specific types (RECTANGLE, FRAME, TEXT, etc). Works independently or with figma-session-manager.
---

# Figma Scanning

## Overview

Scan and search Figma document nodes by type or content. Useful for finding specific elements, analyzing document structure, or preparing bulk operations.

## Prerequisites

**Option 1: Independent Use (Recommended - NEW)**
```javascript
const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');
await scanning.joinChannel('my-project');  // Join directly
```

**Option 2: With Session Manager (Compatible - OLD)**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

**Both ways work!** Use whichever fits your workflow.

## When to Use

Use when user asks to:
- "Find all text nodes in this frame"
- "Scan for all rectangles"
- "List all components in the design"
- "Find elements of type X"
- "Get all text content in the page"

## ⚠️ 중요: 반환값 구조 변경 (Phase 5)

### 새로운 표준 반환값 구조

**모든 함수가 다음 구조를 반환합니다:**

```javascript
{
  data: Array,               // ← 실제 데이터는 여기!
  meta: {
    success: boolean,        // 성공 여부
    message: string,         // 상태 메시지
    totalNodes: number,      // 찾은 총 노드 개수
    processedNodes: number,  // 처리한 전체 노드
    chunks: number,          // 배치 청크 수
    autoChunked: boolean,    // 자동 분할 여부 (scanTextNodes 전체 페이지만)
    frameCount: number,      // 처리한 프레임 수 (자동 분할 시)
    processingTimeMs: number,// 처리 소요 시간
    timestamp: number        // 실행 시간
  }
}
```

### 사용 방법

**✅ 올바른 사용:**
```javascript
const result = await scanning.scanTextNodes('0:1');
const textNodes = result.data;  // ← result.data로 배열 접근!

for (const node of textNodes) {
  console.log(node.characters);
}

console.log(`총 ${result.meta.totalNodes}개 텍스트 노드`);
console.log(`${result.meta.frameCount}개 프레임에서 검색됨`);
```

**❌ 잘못된 사용:**
```javascript
const textNodes = await scanning.scanTextNodes('0:1');
for (const node of textNodes) { }  // ❌ 에러: not iterable
```

## Tools (2 Functions)

### 1. Scan Text Nodes

```javascript
const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');

const result = await scanning.scanTextNodes('1:123');
const textNodes = result.data;  // ← Extract data array
console.log(textNodes);
// [
//   { id: '1:124', name: 'Title', characters: 'Hello World', ... },
//   { id: '1:125', name: 'Body', characters: 'Description text', ... }
// ]

// Access metadata
console.log(result.meta.totalNodes);      // 2
console.log(result.meta.autoChunked);     // false
console.log(result.meta.processingTimeMs);// 350
```

**Parameters:**
- `nodeId` (string) - Node ID to start scanning from (scans all descendants)
- `options` (object, optional) - `{ skipAutoChunk: boolean }` - disable auto-chunking for '0:1'

**Returns:** `{ data: Array, meta: Object }` - Text nodes with metadata

**Auto-chunking (NEW):**
- When `nodeId === '0:1'` (full page), automatically splits into frames and scans in parallel
- This prevents timeout errors on large documents
- Use `{ skipAutoChunk: true }` to disable (not recommended)

**Use for:**
- Finding all text in a frame/page
- Preparing bulk text replacements
- Analyzing text content
- Extracting copy for translation

### 2. Scan Nodes By Types

```javascript
const result = await scanning.scanNodesByTypes('0:1', ['RECTANGLE']);
const rectangles = result.data;  // ← Extract data array
console.log(rectangles);
// [{ id: '1:200', name: 'Box 1', type: 'RECTANGLE', ... }, ...]

// Multiple types
const result2 = await scanning.scanNodesByTypes('0:1', ['FRAME', 'COMPONENT', 'INSTANCE']);
const elements = result2.data;
console.log(elements);

// Access metadata
console.log(result.meta.totalNodes);      // 15
console.log(result.meta.processingTimeMs);// 420
```

**Parameters:**
- `nodeId` (string) - Node ID to start scanning from
- `types` (string[]) - Array of node types to filter

**Common Node Types:**
- `TEXT` - Text nodes
- `RECTANGLE` - Rectangle shapes
- `FRAME` - Frames
- `GROUP` - Groups
- `COMPONENT` - Components
- `INSTANCE` - Component instances
- `ELLIPSE` - Circles/ellipses
- `LINE` - Lines
- `VECTOR` - Vector paths
- `POLYGON` - Polygons
- `STAR` - Stars

**Returns:** `{ data: Array, meta: Object }` - Nodes with metadata

## Installation

```bash
cd .claude/skills/figma-scanning
npm install
```

## Quick Reference

| Function | Purpose | Input | Returns |
|----------|---------|-------|---------|
| `scanTextNodes(nodeId, options?)` | Find all text nodes (auto-chunks '0:1') | string, object? | `{ data: Array, meta: Object }` |
| `scanNodesByTypes(nodeId, types)` | Find nodes by type | string, string[] | `{ data: Array, meta: Object }` |

## Common Workflows

**Workflow 1: 전체 페이지 텍스트 검색 (자동 분할)**
```javascript
// 자동으로 모든 프레임을 병렬로 스캔
const result = await scanning.scanTextNodes('0:1');
const textNodes = result.data;  // ← result.data로 접근

console.log(`찾은 텍스트 노드: ${result.meta.totalNodes}개`);
console.log(`처리한 프레임: ${result.meta.frameCount}개`);
console.log(`소요 시간: ${result.meta.processingTimeMs}ms`);
console.log(`자동 분할: ${result.meta.autoChunked}`);

for (const node of textNodes) {
  console.log(node.characters);
}
```

**Workflow 2: 특정 프레임만 검색 (분할 없음)**
```javascript
const result = await scanning.scanTextNodes('1:349');
const textNodes = result.data;
console.log(`찾은 텍스트 노드: ${result.meta.totalNodes}개`);
```

**Workflow 3: 자동 분할 비활성화**
```javascript
// 자동 분할을 끄고 전체 페이지를 직접 스캔 (타임아웃 위험)
const result = await scanning.scanTextNodes('0:1', { skipAutoChunk: true });
// ⚠️ 경고: 타임아웃 위험이 있습니다!
```

**Workflow 4: Bulk text replacement**
```javascript
// 1. Scan all text nodes
const result = await scanning.scanTextNodes('0:1'); // Page ID (auto-chunked)
const textNodes = result.data;

// 2. Filter nodes that need updating
const nodesToUpdate = textNodes.filter(node =>
  node.characters.includes('OLD_TEXT')
);

// 3. Prepare updates
const updates = nodesToUpdate.map(node => ({
  nodeId: node.id,
  text: node.characters.replace('OLD_TEXT', 'NEW_TEXT')
}));

// 4. Apply updates (using figma-modify-text skill)
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');
await text.setMultipleTextContents(updates);
```

**Workflow 5: Find and style all rectangles**
```javascript
// 1. Find all rectangles
const result = await scanning.scanNodesByTypes('0:1', ['RECTANGLE']);
const rectangles = result.data;

// 2. Apply color to each (using figma-modify-colors skill)
const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');
for (const rect of rectangles) {
  await colors.setFillColor(rect.id, 0, 0.5, 1, 1); // Blue
}
```

**Workflow 6: Component inventory**
```javascript
// 1. Find all components and instances
const result = await scanning.scanNodesByTypes('0:1', ['COMPONENT', 'INSTANCE']);
const components = result.data;

// 2. Analyze results
const componentCount = components.filter(n => n.type === 'COMPONENT').length;
const instanceCount = components.filter(n => n.type === 'INSTANCE').length;

console.log(`Components: ${componentCount}, Instances: ${instanceCount}`);
```

**Workflow 7: Extract all text for translation**
```javascript
// 1. Scan all text
const result = await scanning.scanTextNodes('0:1');
const textNodes = result.data;

// 2. Extract unique strings
const uniqueStrings = [...new Set(textNodes.map(n => n.characters))];

// 3. Export for translation
console.log(JSON.stringify(uniqueStrings, null, 2));
```

## Error Handling

**"textNodes is not iterable"**
- **원인:** `result`를 직접 반복하려고 함
- **수정:** `const textNodes = result.data;`로 변경

**"Request to Figma timed out after 30000ms"**
- **원인:** 전체 페이지를 자동 분할 없이 스캔하려고 함
- **수정:** 자동 분할 활성화 (기본값) 또는 프레임 단위 검색
- **참고:** figma-scanning은 자동으로 전체 페이지를 분할합니다

**"Unknown property 'chunks'"**
- **원인:** `result.chunks`를 직접 접근하려고 함
- **수정:** `result.meta.chunks`로 접근

**"No frames found in document"**
- **원인:** 문서에 프레임이 없음
- **수정:** 문서 구조 확인 후 올바른 nodeId 전달

**"Not connected to Figma"**
- **Fix:** Call `scanning.joinChannel('name')` first (or use figma-session-manager)

**"Must join a channel first"**
- **Fix:** Call `joinChannel()` within this skill before using other functions

**"Node not found"**
- **Cause:** Invalid node ID
- **Fix:** Verify node exists with figma-document-selection

**Empty array returned**
- **Cause:** No matching nodes found
- **Fix:** Verify node has children and correct types specified

## Performance Tips

1. **Scan specific subtrees:**
   ```javascript
   // Good: Scan specific frame
   await scanning.scanTextNodes('frame-id');

   // Less efficient: Scan entire page if not needed
   await scanning.scanTextNodes('0:1');
   ```

2. **Use specific types:**
   ```javascript
   // Good: Only scan for what you need
   await scanning.scanNodesByTypes('0:1', ['TEXT']);

   // Less efficient: Scan all types then filter in code
   const all = await scanning.scanNodesByTypes('0:1', ['TEXT', 'FRAME', 'GROUP', ...]);
   ```

3. **Cache results:**
   ```javascript
   // Scan once, reuse results
   const textNodes = await scanning.scanTextNodes('0:1');
   const englishNodes = textNodes.filter(n => isEnglish(n.characters));
   const shortNodes = textNodes.filter(n => n.characters.length < 20);
   ```

## Integration with Other Skills

**With figma-modify-text:**
```javascript
const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');

// Find and replace
const result = await scanning.scanTextNodes('0:1');
const nodes = result.data;
const updates = nodes
  .filter(n => n.characters.includes('v1.0'))
  .map(n => ({ nodeId: n.id, text: n.characters.replace('v1.0', 'v2.0') }));
await text.setMultipleTextContents(updates);
```

**With figma-delete-nodes:**
```javascript
const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');
const deleteNodes = require('./.claude/skills/figma-delete-nodes/scripts/figma_client.js');

// Find and delete
const result = await scanning.scanNodesByTypes('0:1', ['FRAME']);
const emptyFrames = result.data;
const toDelete = emptyFrames.filter(f => f.children.length === 0);
await deleteNodes.deleteMultipleNodes(toDelete.map(f => f.id));
```

**With figma-modify-colors:**
```javascript
const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');
const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');

// Theme all rectangles
const result = await scanning.scanNodesByTypes('0:1', ['RECTANGLE']);
const rects = result.data;
for (const rect of rects) {
  await colors.setFillColor(rect.id, 0.2, 0.2, 0.2, 1); // Dark theme
}
```

## Notes

- Scanning starts from specified node and includes all descendants
- Results are depth-first traversal order
- Node IDs are stable and can be cached
- Scanning is read-only (doesn't modify design)
- Large scans (1000+ nodes) may take several seconds
