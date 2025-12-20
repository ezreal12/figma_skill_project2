---
name: figma-create-elements
description: Use when creating new elements in Figma - provides 3 tools for creating rectangles, frames, and text nodes. Works independently or with figma-session-manager.
---

# Figma Create Elements

## Overview

Create new elements in Figma including rectangles, frames, and text nodes. All elements are created in the current page and can be placed at specific positions with custom properties.

## Prerequisites

**Option 1: Independent Use (Recommended - NEW)**
```javascript
const create = require('./.claude/skills/figma-create-elements/scripts/figma_client.js');
await create.joinChannel('my-project');  // Join directly
```

**Option 2: With Session Manager (Compatible - OLD)**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

**Both ways work!** Use whichever fits your workflow.

## When to Use

Use when user asks to:
- "Create a rectangle"
- "Add a frame"
- "Create text"
- "Make a new shape"
- "Add elements to the design"

## Tools (3 Functions)

### 1. Create Rectangle

```javascript
const create = require('./.claude/skills/figma-create-elements/scripts/figma_client.js');

const rect = await create.createRectangle(100, 100, 200, 150);
console.log(rect);
// { id: "1:123", name: "Rectangle", ... }

// With name and parent
const namedRect = await create.createRectangle(
  100, 100, 200, 150,
  'My Rectangle',
  'parent-frame-id'
);
```

**Parameters:**
- `x` (number) - X position
- `y` (number) - Y position
- `width` (number) - Width
- `height` (number) - Height
- `name` (string, optional) - Rectangle name
- `parentId` (string, optional) - Parent node ID

**Returns:** Created rectangle node object

### 2. Create Frame

```javascript
const frame = await create.createFrame(0, 0, 400, 300);
console.log(frame);
// { id: "1:124", name: "Frame", ... }

// With options
const customFrame = await create.createFrame(0, 0, 400, 300, {
  name: 'Header Frame',
  parentId: 'parent-id',
  backgroundColor: { r: 1, g: 1, b: 1, a: 1 }
});
```

**Parameters:**
- `x` (number) - X position
- `y` (number) - Y position
- `width` (number) - Width
- `height` (number) - Height
- `options` (object, optional) - Additional properties
  - `name` - Frame name
  - `parentId` - Parent node ID
  - `backgroundColor` - Background color (RGBA)
  - Other frame properties

**Returns:** Created frame node object

**Use for:** Container elements, layout structures

### 3. Create Text

```javascript
const text = await create.createText(100, 200, 'Hello Figma!');
console.log(text);
// { id: "1:125", characters: "Hello Figma!", ... }

// With styling
const styledText = await create.createText(100, 200, 'Heading', {
  name: 'Page Title',
  fontSize: 32,
  fontWeight: 700,
  fontFamily: 'Inter',
  parentId: 'parent-id'
});
```

**Parameters:**
- `x` (number) - X position
- `y` (number) - Y position
- `text` (string) - Text content
- `options` (object, optional) - Text properties
  - `name` - Text node name
  - `fontSize` - Font size in pixels
  - `fontWeight` - Font weight (400, 700, etc.)
  - `fontFamily` - Font family name
  - `parentId` - Parent node ID
  - `textAlignHorizontal` - Alignment ('LEFT', 'CENTER', 'RIGHT')
  - Other text properties

**Returns:** Created text node object

## Installation

```bash
cd .claude/skills/figma-create-elements
npm install
```

## Quick Reference

| Function | Purpose | Returns |
|----------|---------|---------|
| `createRectangle(x, y, w, h, name?, parent?)` | Create rectangle | object |
| `createFrame(x, y, w, h, options?)` | Create frame | object |
| `createText(x, y, text, options?)` | Create text | object |

## Common Workflows

**Workflow 1: Create layout structure**
```javascript
// 1. Create container frame
const container = await create.createFrame(0, 0, 1200, 800, {
  name: 'Page Container'
});

// 2. Create header frame inside container
const header = await create.createFrame(0, 0, 1200, 80, {
  name: 'Header',
  parentId: container.id
});

// 3. Add title text
const title = await create.createText(40, 28, 'My App', {
  fontSize: 24,
  fontWeight: 700,
  parentId: header.id
});
```

**Workflow 2: Create component structure**
```javascript
// 1. Create button frame
const button = await create.createFrame(100, 100, 120, 40, {
  name: 'Button'
});

// 2. Add background rectangle
const bg = await create.createRectangle(0, 0, 120, 40, 'Background', button.id);

// 3. Add label
const label = await create.createText(20, 12, 'Click Me', {
  fontSize: 16,
  parentId: button.id
});

// 4. Style with other skills
const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');
await colors.setFillColor(bg.id, 0, 0.4, 1, 1); // Blue
```

**Workflow 3: Batch create grid**
```javascript
// Create a 3x3 grid of rectangles
for (let row = 0; row < 3; row++) {
  for (let col = 0; col < 3; col++) {
    await create.createRectangle(
      col * 120,
      row * 120,
      100,
      100,
      `Tile ${row}-${col}`
    );
  }
}
```

## Error Handling

**"Not connected to Figma"**
- **Fix:** Call `create.joinChannel('name')` first (or use figma-session-manager)

**"Must join a channel first"**
- **Fix:** Call `joinChannel()` within this skill before using other functions

**"Invalid dimensions"**
- **Cause:** Width or height <= 0
- **Fix:** Use positive values for dimensions

**"Parent not found"**
- **Cause:** Invalid parentId
- **Fix:** Verify parent exists with figma-document-selection

## Best Practices

1. **Organize with frames:**
   ```javascript
   // Create container first
   const container = await create.createFrame(0, 0, 400, 600, {
     name: 'Section'
   });

   // Then add children
   const element = await create.createRectangle(
     20, 20, 100, 100,
     'Child',
     container.id
   );
   ```

2. **Use meaningful names:**
   ```javascript
   // Good
   await create.createRectangle(0, 0, 100, 50, 'Header Background');

   // Avoid
   await create.createRectangle(0, 0, 100, 50); // Name: "Rectangle"
   ```

3. **Combine with other skills:**
   ```javascript
   const create = require('./.claude/skills/figma-create-elements/scripts/figma_client.js');
   const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');
   const layout = require('./.claude/skills/figma-auto-layout/scripts/figma_client.js');

   // 1. Create
   const frame = await create.createFrame(0, 0, 300, 200);

   // 2. Style
   await colors.setFillColor(frame.id, 0.9, 0.9, 0.9, 1);

   // 3. Layout
   await layout.setLayoutMode(frame.id, 'VERTICAL');
   await layout.setPadding(frame.id, 20, 20, 20, 20);
   ```

## Position Reference

Figma uses absolute coordinates:
- `x, y` - Position from top-left corner of parent
- Parent is current page (if no parentId specified)
- Coordinates in pixels

```
(0,0) ────────────> X
  │
  │    (100, 100)
  │       ┌─────┐
  │       │Rect │
  │       └─────┘
  │
  v Y
```

## Notes

- All created elements appear in the current Figma page
- Elements are selected automatically after creation
- Returns full node object with ID, name, and properties
- Use returned ID for further modifications
- Frames can contain other elements (set parentId)
- Text requires available fonts in Figma
