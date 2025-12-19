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

const info = await doc.getDocumentInfo();
console.log(info);
// { name: "Design System", pages: [...], ... }
```

**Returns:** Document metadata (name, pages, structure)

### 2. Get Selection

```javascript
const selection = await doc.getSelection();
console.log(selection);
// { count: 2, nodes: [{id, name, type}, ...] }
```

**Returns:** Currently selected nodes

### 3. Read My Design

```javascript
const details = await doc.readMyDesign();
console.log(details);
// Detailed info about current selection including styles, layout, etc.
```

**Returns:** Full details of selected elements

### 4. Get Node Info

```javascript
const nodeInfo = await doc.getNodeInfo('1:123');
console.log(nodeInfo);
// { id, name, type, x, y, width, height, ... }
```

**Parameters:**
- `nodeId` (string) - Node ID (format: "1:123")

**Returns:** Detailed node information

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
    const info = await doc.getDocumentInfo();
    console.log('Document:', info.name);
    console.log('Pages:', info.pages.length);

    // STEP 3: Get current selection
    const sel = await doc.getSelection();
    console.log('Selected:', sel.count, 'nodes');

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
    const info = await doc.getDocumentInfo();
    const frameId = info.pages[0].children[0].id;
    console.log('Found frame:', frameId);

    // STEP 3: Focus on that node (selects it in Figma)
    await doc.setFocus(frameId);
    console.log('✓ Focus set\n');

    await new Promise(resolve => setTimeout(resolve, 300));

    // STEP 4: Get detailed node information
    const frameInfo = await doc.getNodeInfo(frameId);
    console.log('Node:', frameInfo.name);
    console.log('Type:', frameInfo.type);
    console.log('Size:', frameInfo.absoluteBoundingBox);
    console.log('Children:', frameInfo.children?.length || 0);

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
    const nodeInfo = await doc.getNodeInfo('1:349');
    console.log('Node name:', nodeInfo.name);
    console.log('Type:', nodeInfo.type);
    console.log('Position:', nodeInfo.absoluteBoundingBox);
    console.log('Fill color:', nodeInfo.fills?.[0]?.color);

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
const info = await doc.getDocumentInfo();
console.log(JSON.stringify(info, null, 2));

// 2. Verify node ID format: "1:349" (string with colon)
const nodeInfo = await doc.getNodeInfo('1:349');

// 3. Use setFocus to navigate and verify existence
await doc.setFocus('1:349');
```

## Notes

- **Each skill has its own WebSocket connection** - you MUST call `joinChannel()` within this skill
- All functions return JSON objects
- Node IDs format: "pageId:nodeId" (e.g., "0:1" or "1:123")
- Selection changes are reflected immediately in Figma
- Read operations don't modify the design
- Wait ~500ms after `joinChannel()` for stability
- Wait ~300ms after `setFocus()` before querying node details
