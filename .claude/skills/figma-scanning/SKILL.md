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

## Tools (2 Functions)

### 1. Scan Text Nodes

```javascript
const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');

const textNodes = await scanning.scanTextNodes('1:123');
console.log(textNodes);
// [
//   { id: '1:124', name: 'Title', characters: 'Hello World', ... },
//   { id: '1:125', name: 'Body', characters: 'Description text', ... }
// ]
```

**Parameters:**
- `nodeId` (string) - Node ID to start scanning from (scans all descendants)

**Returns:** Array of text nodes with their content and properties

**Use for:**
- Finding all text in a frame/page
- Preparing bulk text replacements
- Analyzing text content
- Extracting copy for translation

### 2. Scan Nodes By Types

```javascript
const rectangles = await scanning.scanNodesByTypes('0:1', ['RECTANGLE']);
console.log(rectangles);
// [{ id: '1:200', name: 'Box 1', type: 'RECTANGLE', ... }, ...]

// Multiple types
const elements = await scanning.scanNodesByTypes('0:1', ['FRAME', 'COMPONENT', 'INSTANCE']);
console.log(elements);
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

**Returns:** Array of nodes matching the specified types

## Installation

```bash
cd .claude/skills/figma-scanning
npm install
```

## Quick Reference

| Function | Purpose | Input | Returns |
|----------|---------|-------|---------|
| `scanTextNodes(nodeId)` | Find all text nodes | string | array |
| `scanNodesByTypes(nodeId, types)` | Find nodes by type | string, string[] | array |

## Common Workflows

**Workflow 1: Bulk text replacement**
```javascript
// 1. Scan all text nodes
const textNodes = await scanning.scanTextNodes('0:1'); // Page ID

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

**Workflow 2: Find and style all rectangles**
```javascript
// 1. Find all rectangles
const rectangles = await scanning.scanNodesByTypes('0:1', ['RECTANGLE']);

// 2. Apply color to each (using figma-modify-colors skill)
const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');
for (const rect of rectangles) {
  await colors.setFillColor(rect.id, 0, 0.5, 1, 1); // Blue
}
```

**Workflow 3: Component inventory**
```javascript
// 1. Find all components and instances
const components = await scanning.scanNodesByTypes('0:1', ['COMPONENT', 'INSTANCE']);

// 2. Analyze results
const componentCount = components.filter(n => n.type === 'COMPONENT').length;
const instanceCount = components.filter(n => n.type === 'INSTANCE').length;

console.log(`Components: ${componentCount}, Instances: ${instanceCount}`);
```

**Workflow 4: Extract all text for translation**
```javascript
// 1. Scan all text
const textNodes = await scanning.scanTextNodes('0:1');

// 2. Extract unique strings
const uniqueStrings = [...new Set(textNodes.map(n => n.characters))];

// 3. Export for translation
console.log(JSON.stringify(uniqueStrings, null, 2));
```

## Error Handling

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
const nodes = await scanning.scanTextNodes('0:1');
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
const emptyFrames = await scanning.scanNodesByTypes('0:1', ['FRAME']);
const toDelete = emptyFrames.filter(f => f.children.length === 0);
await deleteNodes.deleteMultipleNodes(toDelete.map(f => f.id));
```

**With figma-modify-colors:**
```javascript
const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');
const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');

// Theme all rectangles
const rects = await scanning.scanNodesByTypes('0:1', ['RECTANGLE']);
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
