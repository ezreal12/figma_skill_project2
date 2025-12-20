---
name: figma-modify-geometry
description: Use when modifying Figma node geometry - provides 4 tools for moving, resizing, cloning nodes, and setting corner radius. Works independently or with figma-session-manager.
---

# Figma Modify Geometry

## Overview

Modify the geometric properties of Figma nodes. Provides tools for moving, resizing, cloning, and adjusting corner radius.

## Prerequisites

**Option 1: Independent Use (Recommended - NEW)**
```javascript
const geometry = require('./.claude/skills/figma-modify-geometry/scripts/figma_client.js');
await geometry.joinChannel('my-project');  // Join directly
```

**Option 2: With Session Manager (Compatible - OLD)**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

**Both ways work!** Use whichever fits your workflow.

## When to Use

Use when user asks to:
- "Move this element to position X, Y"
- "Resize this rectangle to 200x150"
- "Clone this node"
- "Set corner radius to 10"
- "Make rounded corners"

## Tools (4 Functions)

### 1. Move Node

```javascript
const geometry = require('./.claude/skills/figma-modify-geometry/scripts/figma_client.js');

await geometry.moveNode('1:123', 100, 200);
// Moves node to coordinates (100, 200)
```

**Parameters:**
- `nodeId` (string) - Node ID (format: "1:123")
- `x` (number) - New X coordinate
- `y` (number) - New Y coordinate

**Returns:** Success confirmation

### 2. Resize Node

```javascript
await geometry.resizeNode('1:123', 300, 200);
// Resizes node to 300x200 pixels
```

**Parameters:**
- `nodeId` (string) - Node ID
- `width` (number) - New width in pixels
- `height` (number) - New height in pixels

**Returns:** Success confirmation

**Note:** Maintains aspect ratio if node has constraints

### 3. Clone Node

```javascript
// Clone with offset
await geometry.cloneNode('1:123', 50, 50);
// Creates copy offset by 50px right, 50px down

// Clone at original position
await geometry.cloneNode('1:123');
```

**Parameters:**
- `nodeId` (string) - Node ID to clone
- `x` (number, optional) - X offset from original
- `y` (number, optional) - Y offset from original

**Returns:** New node information with ID

### 4. Set Corner Radius

```javascript
// Set all corners
await geometry.setCornerRadius('1:123', 10);

// Set specific corners
await geometry.setCornerRadius('1:123', 20, ['topLeft', 'topRight']);
```

**Parameters:**
- `nodeId` (string) - Node ID
- `radius` (number) - Corner radius in pixels
- `corners` (string[], optional) - Specific corners to modify

**Valid corner values:**
- `'topLeft'`
- `'topRight'`
- `'bottomLeft'`
- `'bottomRight'`

**Returns:** Success confirmation

**Note:** Only works on rectangle/frame nodes that support corner radius

## Installation

```bash
cd .claude/skills/figma-modify-geometry
npm install
```

## Quick Reference

| Function | Purpose | Input | Returns |
|----------|---------|-------|---------|
| `moveNode(id, x, y)` | Move node | string, number, number | void |
| `resizeNode(id, w, h)` | Resize node | string, number, number | void |
| `cloneNode(id, x?, y?)` | Clone node | string, number?, number? | object |
| `setCornerRadius(id, r, c?)` | Set corner radius | string, number, string[]? | void |

## Common Workflows

**Workflow 1: Position elements in a grid**
```javascript
const geometry = require('./.claude/skills/figma-modify-geometry/scripts/figma_client.js');

// Create grid layout
const spacing = 120;
const nodeIds = ['1:123', '1:124', '1:125'];

for (let i = 0; i < nodeIds.length; i++) {
  const x = (i % 3) * spacing;
  const y = Math.floor(i / 3) * spacing;
  await geometry.moveNode(nodeIds[i], x, y);
}
```

**Workflow 2: Clone and arrange duplicates**
```javascript
// Clone node 5 times with offset
const originalId = '1:123';
const clones = [];

for (let i = 1; i <= 5; i++) {
  const clone = await geometry.cloneNode(originalId, i * 150, 0);
  clones.push(clone.id);
}

console.log('Created clones:', clones);
```

**Workflow 3: Standardize sizes**
```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const geometry = require('./.claude/skills/figma-modify-geometry/scripts/figma_client.js');

// Get all selected nodes
const selection = await doc.getSelection();

// Resize all to standard size
for (const node of selection.nodes) {
  await geometry.resizeNode(node.id, 100, 100);
  await geometry.setCornerRadius(node.id, 8);
}
```

## Error Handling

**"Not connected to Figma"**
- **Fix:** Call `geometry.joinChannel('name')` first (or use figma-session-manager)

**"Must join a channel first"**
- **Fix:** Call `joinChannel()` within this skill before using other functions

**"Node not found"**
- **Cause:** Invalid node ID
- **Fix:** Verify node exists with figma-document-selection

**"Cannot set corner radius on this node type"**
- **Cause:** Node doesn't support corner radius (e.g., text, line)
- **Fix:** Check node type first

## Performance Tips

1. **Batch moves/resizes:**
   ```javascript
   // Instead of sequential updates, batch them
   const moves = nodeIds.map(id => geometry.moveNode(id, x, y));
   await Promise.all(moves);
   ```

2. **Use relative positions:**
   ```javascript
   // Get current position first
   const info = await doc.getNodeInfo('1:123');
   await geometry.moveNode('1:123', info.x + 50, info.y); // Move right 50px
   ```

3. **Clone in batch:**
   ```javascript
   const clones = await Promise.all(
     nodeIds.map(id => geometry.cloneNode(id, 150, 0))
   );
   ```

## Notes

- Coordinates are relative to parent container
- Negative coordinates are valid
- Resize respects constraints (min/max sizes, aspect ratio)
- Clone creates exact duplicate including styles and children
- Corner radius values are in pixels (not percentage)
- Some nodes may have mixed corner radii (different per corner)
