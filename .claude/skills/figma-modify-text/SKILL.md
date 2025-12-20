---
name: figma-modify-text
description: Use when modifying text content in Figma - provides 2 tools for updating text in single or multiple text nodes. Supports batch operations for efficient bulk text updates. Works independently or with figma-session-manager.
---

# Figma Modify Text

## Overview

Modify text content in Figma text nodes. Supports both single text updates and batch operations for efficient bulk text modifications.

## Prerequisites

**Option 1: Independent Use (Recommended - NEW)**
```javascript
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');
await text.joinChannel('my-project');  // Join directly
```

**Option 2: With Session Manager (Compatible - OLD)**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

**Both ways work!** Use whichever fits your workflow.

## When to Use

Use when user asks to:
- "Change text to X"
- "Update all button labels"
- "Replace text in selected elements"
- "Batch update text content"
- "Modify text node content"

## Tools (2 Functions)

### 1. Set Text Content (Single)

```javascript
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');

await text.setTextContent('1:123', 'New Text Content');
// Updates text in node 1:123
```

**Parameters:**
- `nodeId` (string) - Node ID (format: "1:123")
- `text` (string) - New text content

**Returns:** Success result

**Use for:** Single text node updates

### 2. Set Multiple Text Contents (Batch)

```javascript
const updates = [
  { nodeId: '1:123', text: 'Button 1' },
  { nodeId: '1:124', text: 'Button 2' },
  { nodeId: '1:125', text: 'Button 3' }
];

await text.setMultipleTextContents(updates);
// Updates all text nodes in one operation
```

**Parameters:**
- `textUpdates` (Array) - Array of update objects:
  - `nodeId` (string) - Node ID
  - `text` (string) - New text content

**Returns:** Batch update result

**Use for:** Bulk text updates (faster than multiple single calls)

## Installation

```bash
cd .claude/skills/figma-modify-text
npm install
```

## Quick Reference

| Function | Purpose | Input | Returns |
|----------|---------|-------|---------|
| `setTextContent(id, text)` | Update single text | string, string | object |
| `setMultipleTextContents(updates)` | Update multiple texts | array | object |

## Common Workflows

**Workflow 1: Simple text update**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');

// 1. Join channel
await session.joinChannel('my-project');

// 2. Update text
await text.setTextContent('1:123', 'Hello World');
```

**Workflow 2: Bulk text replacement**
```javascript
const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');

// 1. Scan all text nodes
const textNodes = await scanning.scanTextNodes('0:1'); // Page ID

// 2. Filter and prepare updates
const updates = textNodes
  .filter(node => node.characters.includes('OLD_TEXT'))
  .map(node => ({
    nodeId: node.id,
    text: node.characters.replace('OLD_TEXT', 'NEW_TEXT')
  }));

// 3. Batch update
await text.setMultipleTextContents(updates);
```

**Workflow 3: Update selected text nodes**
```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');

// 1. Get current selection
const selection = await doc.getSelection();

// 2. Filter text nodes and prepare updates
const textUpdates = selection.nodes
  .filter(node => node.type === 'TEXT')
  .map(node => ({
    nodeId: node.id,
    text: 'Updated Text'
  }));

// 3. Batch update
await text.setMultipleTextContents(textUpdates);
```

## Error Handling

**"Not connected to Figma"**
- **Fix:** Call `text.joinChannel('name')` first (or use figma-session-manager)

**"Must join a channel first"**
- **Fix:** Call `joinChannel()` within this skill before using other functions

**"Node not found"**
- **Cause:** Invalid node ID
- **Fix:** Verify node exists with getNodeInfo()

**"Node is not a text node"**
- **Cause:** Trying to set text on non-text node
- **Fix:** Verify node type is TEXT before updating

## Performance Tips

1. **Use batch operations for multiple updates:**
   ```javascript
   // Good: Single batch operation
   await text.setMultipleTextContents([
     { nodeId: '1:123', text: 'A' },
     { nodeId: '1:124', text: 'B' },
     { nodeId: '1:125', text: 'C' }
   ]);

   // Bad: Multiple individual calls
   await text.setTextContent('1:123', 'A');
   await text.setTextContent('1:124', 'B');
   await text.setTextContent('1:125', 'C');
   ```

2. **Filter nodes before updating:**
   - Only update nodes that actually need changes
   - Check current text content before replacing

3. **Combine with scanning skill:**
   - Use `scanTextNodes()` to find all text nodes
   - Filter and update in batch

## Notes

- Both functions modify text content only (not styling)
- Batch operations are significantly faster for multiple updates
- Text must be valid UTF-8 string
- Empty strings are allowed
- Line breaks preserved with `\n`
