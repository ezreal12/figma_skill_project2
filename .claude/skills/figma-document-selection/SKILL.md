---
name: figma-document-selection
description: Use when querying Figma documents, selections, or node information - provides 7 tools for reading document structure, getting selected elements, node details, and changing focus/selection. Requires active Figma session (use figma-session-manager first).
---

# Figma Document & Selection

## Overview

Query Figma documents and selections. Provides read-only access to document structure, selected elements, and node details.

## Prerequisites

**Active Figma session required:**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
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
// 1. Get document overview
const info = await doc.getDocumentInfo();
console.log('Document:', info.name);
console.log('Pages:', info.pages.length);

// 2. Get current selection
const sel = await doc.getSelection();
console.log('Selected:', sel.count, 'nodes');

// 3. Get detailed info
const details = await doc.readMyDesign();
console.log('Details:', details);
```

**Workflow 2: Navigate to specific elements**
```javascript
// 1. Find node ID from document structure
const info = await doc.getDocumentInfo();
const frameId = info.pages[0].children[0].id;

// 2. Focus on that node
await doc.setFocus(frameId);

// 3. Get its details
const frameInfo = await doc.getNodeInfo(frameId);
console.log(frameInfo);
```

## Error Handling

**"Not connected to Figma"**
- **Fix:** Use figma-session-manager first

**"Must join a channel first"**
- **Fix:** Call `session.joinChannel('name')` first

**"Node not found"**
- **Cause:** Invalid node ID
- **Fix:** Verify node exists with getDocumentInfo()

## Notes

- All functions return JSON objects
- Node IDs format: "pageId:nodeId" (e.g., "0:1" or "1:123")
- Selection changes are reflected immediately in Figma
- Read operations don't modify the design
