---
name: figma-auto-layout
description: Use when configuring Figma auto-layout properties - provides 5 tools for setting layout mode, padding, axis alignment, sizing modes, and item spacing. Works independently or with figma-session-manager.
---

# Figma Auto Layout

## Overview

Configure auto-layout properties for Figma frames. Provides tools for setting layout direction, padding, alignment, sizing behavior, and spacing.

## Prerequisites

**Option 1: Independent Use (Recommended - NEW)**
```javascript
const layout = require('./.claude/skills/figma-auto-layout/scripts/figma_client.js');
await layout.joinChannel('my-project');  // Join directly
```

**Option 2: With Session Manager (Compatible - OLD)**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

**Both ways work!** Use whichever fits your workflow.

## When to Use

Use when user asks to:
- "Make this frame auto-layout"
- "Set padding to 20px"
- "Align items to center"
- "Make this fill container"
- "Add 10px spacing between items"

## Tools (5 Functions)

### 1. Set Layout Mode

```javascript
const layout = require('./.claude/skills/figma-auto-layout/scripts/figma_client.js');

await layout.setLayoutMode('1:123', 'HORIZONTAL', 'NO_WRAP');
// Sets frame to horizontal auto-layout without wrapping
```

**Parameters:**
- `nodeId` (string) - Frame node ID
- `layoutMode` (string) - "HORIZONTAL" | "VERTICAL" | "NONE"
- `layoutWrap` (string, optional) - "NO_WRAP" | "WRAP"

**Effect:** Enables auto-layout with specified direction

### 2. Set Padding

```javascript
await layout.setPadding('1:123', 20, 20, 20, 20);
// Sets 20px padding on all sides

await layout.setPadding('1:123', 10, 20, 10, 20);
// Sets 10px top/bottom, 20px left/right
```

**Parameters:**
- `nodeId` (string) - Frame node ID
- `top` (number) - Top padding in pixels
- `right` (number) - Right padding in pixels
- `bottom` (number) - Bottom padding in pixels
- `left` (number) - Left padding in pixels

**Effect:** Sets internal padding for auto-layout frame

### 3. Set Axis Alignment

```javascript
await layout.setAxisAlign('1:123', 'CENTER', 'CENTER');
// Centers items on both axes

await layout.setAxisAlign('1:123', 'SPACE_BETWEEN', 'MIN');
// Distributes items with space between, aligns to start on counter axis
```

**Parameters:**
- `nodeId` (string) - Frame node ID
- `primary` (string) - Primary axis alignment: "MIN" | "CENTER" | "MAX" | "SPACE_BETWEEN"
- `counter` (string) - Counter axis alignment: "MIN" | "CENTER" | "MAX"

**Primary axis:** Direction of layout (horizontal or vertical)
**Counter axis:** Perpendicular direction

### 4. Set Layout Sizing

```javascript
await layout.setLayoutSizing('1:123', 'HUG', 'FIXED');
// Width hugs content, height is fixed

await layout.setLayoutSizing('1:123', 'FILL', 'FILL');
// Fills parent container in both directions
```

**Parameters:**
- `nodeId` (string) - Frame node ID
- `horizontal` (string) - "FIXED" | "HUG" | "FILL"
- `vertical` (string) - "FIXED" | "HUG" | "FILL"

**Sizing modes:**
- **FIXED**: Fixed size (set explicitly)
- **HUG**: Shrinks to fit content
- **FILL**: Expands to fill parent

### 5. Set Item Spacing

```javascript
await layout.setItemSpacing('1:123', 16, 0);
// 16px spacing between items

await layout.setItemSpacing('1:123', 12, 8);
// 12px main spacing, 8px counter-axis spacing (for wrapped layouts)
```

**Parameters:**
- `nodeId` (string) - Frame node ID
- `itemSpacing` (number) - Spacing between items in pixels
- `counterAxisSpacing` (number, optional) - Counter-axis spacing for wrapped layouts

**Effect:** Sets gap between child elements

## Installation

```bash
cd .claude/skills/figma-auto-layout
npm install
```

## Quick Reference

| Function | Purpose | Parameters |
|----------|---------|------------|
| `setLayoutMode(id, mode, wrap)` | Enable auto-layout | nodeId, "HORIZONTAL"\|"VERTICAL", wrap mode |
| `setPadding(id, t, r, b, l)` | Set padding | nodeId, top, right, bottom, left (px) |
| `setAxisAlign(id, pri, cnt)` | Set alignment | nodeId, primary axis, counter axis |
| `setLayoutSizing(id, h, v)` | Set sizing mode | nodeId, horizontal, vertical |
| `setItemSpacing(id, main, counter)` | Set spacing | nodeId, item spacing, counter spacing (px) |

## Common Workflows

**Workflow 1: Create button with auto-layout**
```javascript
const create = require('./.claude/skills/figma-create-elements/scripts/figma_client.js');
const layout = require('./.claude/skills/figma-auto-layout/scripts/figma_client.js');

// 1. Create frame
const button = await create.createFrame(100, 100, 120, 40, { name: 'Button' });

// 2. Enable horizontal auto-layout
await layout.setLayoutMode(button.id, 'HORIZONTAL', 'NO_WRAP');

// 3. Set padding
await layout.setPadding(button.id, 12, 24, 12, 24);

// 4. Center content
await layout.setAxisAlign(button.id, 'CENTER', 'CENTER');

// 5. Hug content
await layout.setLayoutSizing(button.id, 'HUG', 'HUG');
```

**Workflow 2: Create card layout**
```javascript
// 1. Create card frame
const card = await create.createFrame(200, 200, 300, 400, { name: 'Card' });

// 2. Vertical layout
await layout.setLayoutMode(card.id, 'VERTICAL', 'NO_WRAP');

// 3. Card padding
await layout.setPadding(card.id, 24, 24, 24, 24);

// 4. Align to start, stretch children
await layout.setAxisAlign(card.id, 'MIN', 'MIN');

// 5. 16px spacing between sections
await layout.setItemSpacing(card.id, 16, 0);

// 6. Fixed size
await layout.setLayoutSizing(card.id, 'FIXED', 'FIXED');
```

**Workflow 3: Responsive container**
```javascript
// 1. Create container
const container = await create.createFrame(0, 0, 800, 600, { name: 'Container' });

// 2. Horizontal layout with wrapping
await layout.setLayoutMode(container.id, 'HORIZONTAL', 'WRAP');

// 3. Container padding
await layout.setPadding(container.id, 32, 32, 32, 32);

// 4. Space between items, align to start
await layout.setAxisAlign(container.id, 'SPACE_BETWEEN', 'MIN');

// 5. 20px main spacing, 20px wrap spacing
await layout.setItemSpacing(container.id, 20, 20);

// 6. Fill parent
await layout.setLayoutSizing(container.id, 'FILL', 'FILL');
```

## Error Handling

**"Not connected to Figma"**
- **Fix:** Call `layout.joinChannel('name')` first (or use figma-session-manager)

**"Must join a channel first"**
- **Fix:** Call `joinChannel()` within this skill before using other functions

**"Node is not a frame"**
- **Cause:** Auto-layout only works on frames
- **Fix:** Use frames, not rectangles or other shapes

**"Invalid layout mode"**
- **Cause:** Incorrect mode string
- **Fix:** Use exactly "HORIZONTAL", "VERTICAL", or "NONE"

## Notes

- Auto-layout only works on Frame nodes
- Setting layoutMode to "NONE" removes auto-layout
- Padding values are in pixels
- Alignment affects all children
- "HUG" sizing requires content to determine size
- "FILL" sizing requires parent to be auto-layout
- Counter-axis spacing only applies to wrapped layouts
