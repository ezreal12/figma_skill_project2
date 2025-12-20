---
name: figma-modify-colors
description: Use when modifying fill or stroke colors of Figma nodes - provides 2 tools for setting RGB/RGBA colors and stroke properties. Works independently or with figma-session-manager.
---

# Figma Modify Colors

## Overview

Modify fill and stroke colors for Figma nodes. Provides simple RGB/RGBA color setting with optional stroke weight control.

## Prerequisites

**Option 1: Independent Use (Recommended - NEW)**
```javascript
const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');
await colors.joinChannel('my-project');  // Join directly
```

**Option 2: With Session Manager (Compatible - OLD)**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

**Both ways work!** Use whichever fits your workflow.

## When to Use

Use when user asks to:
- "Change the color of this rectangle to red"
- "Set fill color to blue"
- "Add a stroke to this shape"
- "Make the border green"
- "Change opacity of this element"

## Tools (2 Functions)

### 1. Set Fill Color

```javascript
const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');

// Set solid red fill
await colors.setFillColor('1:123', 1, 0, 0);

// Set blue fill with 50% opacity
await colors.setFillColor('1:123', 0, 0, 1, 0.5);
```

**Parameters:**
- `nodeId` (string) - Node ID (format: "1:123")
- `r` (number) - Red channel (0-1)
- `g` (number) - Green channel (0-1)
- `b` (number) - Blue channel (0-1)
- `a` (number, optional) - Alpha/opacity (0-1, default: 1)

**Color Values:**
- RGB values range from 0 to 1 (not 0-255)
- Examples:
  - Pure red: `(1, 0, 0)`
  - Pure green: `(0, 1, 0)`
  - Pure blue: `(0, 0, 1)`
  - White: `(1, 1, 1)`
  - Black: `(0, 0, 0)`
  - Gray: `(0.5, 0.5, 0.5)`
  - Orange: `(1, 0.5, 0)`

### 2. Set Stroke Color

```javascript
// Set red stroke
await colors.setStrokeColor('1:123', 1, 0, 0);

// Set green stroke with 2px weight
await colors.setStrokeColor('1:123', 0, 1, 0, 1, 2);

// Set blue stroke with 50% opacity and 5px weight
await colors.setStrokeColor('1:123', 0, 0, 1, 0.5, 5);
```

**Parameters:**
- `nodeId` (string) - Node ID
- `r` (number) - Red channel (0-1)
- `g` (number) - Green channel (0-1)
- `b` (number) - Blue channel (0-1)
- `a` (number, optional) - Alpha/opacity (0-1, default: 1)
- `weight` (number, optional) - Stroke weight in pixels

**Stroke Weight:**
- Measured in pixels
- If not specified, keeps existing weight or uses Figma default
- Common values: 1-10 pixels

## Installation

```bash
cd .claude/skills/figma-modify-colors
npm install
```

## Quick Reference

| Function | Purpose | Parameters | Example |
|----------|---------|------------|---------|
| `setFillColor(id, r, g, b, a?)` | Set fill color | node ID, RGBA | `setFillColor('1:123', 1, 0, 0)` |
| `setStrokeColor(id, r, g, b, a?, weight?)` | Set stroke color | node ID, RGBA, weight | `setStrokeColor('1:123', 0, 1, 0, 1, 2)` |

## Common Workflows

**Workflow 1: Apply brand colors**
```javascript
const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');

// Brand primary color (blue)
await colors.setFillColor('button-id', 0.2, 0.4, 0.8);

// Brand secondary color (orange)
await colors.setFillColor('accent-id', 1, 0.6, 0);

// Brand text color (dark gray)
await colors.setFillColor('text-id', 0.2, 0.2, 0.2);
```

**Workflow 2: Create color variations**
```javascript
// Base color
const baseR = 0.3, baseG = 0.5, baseB = 0.8;

// Lighter version (add white)
await colors.setFillColor('light-id', baseR + 0.3, baseG + 0.3, baseB + 0.3);

// Darker version (reduce values)
await colors.setFillColor('dark-id', baseR - 0.1, baseG - 0.1, baseB - 0.1);
```

**Workflow 3: Add colored borders**
```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');

// Get all selected elements
const selection = await doc.getSelection();

// Add red border to all
for (const node of selection.nodes) {
  await colors.setStrokeColor(node.id, 1, 0, 0, 1, 2);
}
```

## Color Conversion Helper

**Convert RGB (0-255) to Figma format (0-1):**
```javascript
function rgbToFigma(r255, g255, b255) {
  return {
    r: r255 / 255,
    g: g255 / 255,
    b: b255 / 255
  };
}

// Example: RGB(51, 102, 204) -> Figma
const color = rgbToFigma(51, 102, 204);
await colors.setFillColor('1:123', color.r, color.g, color.b);
```

**Convert HEX to Figma format:**
```javascript
function hexToFigma(hex) {
  // Remove # if present
  hex = hex.replace('#', '');

  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  return { r, g, b };
}

// Example: #3366CC -> Figma
const color = hexToFigma('#3366CC');
await colors.setFillColor('1:123', color.r, color.g, color.b);
```

## Common Colors (RGB 0-1)

**Basic:**
- Red: `(1, 0, 0)`
- Green: `(0, 1, 0)`
- Blue: `(0, 0, 1)`
- Yellow: `(1, 1, 0)`
- Cyan: `(0, 1, 1)`
- Magenta: `(1, 0, 1)`
- White: `(1, 1, 1)`
- Black: `(0, 0, 0)`

**Neutrals:**
- Light gray: `(0.9, 0.9, 0.9)`
- Medium gray: `(0.5, 0.5, 0.5)`
- Dark gray: `(0.2, 0.2, 0.2)`

**UI Colors:**
- Success green: `(0.2, 0.8, 0.4)`
- Warning yellow: `(1, 0.8, 0)`
- Error red: `(0.9, 0.2, 0.2)`
- Info blue: `(0.2, 0.5, 0.9)`

## Error Handling

**"Not connected to Figma"**
- **Fix:** Call `colors.joinChannel('name')` first (or use figma-session-manager)

**"Must join a channel first"**
- **Fix:** Call `joinChannel()` within this skill before using other functions

**"Node not found"**
- **Cause:** Invalid node ID
- **Fix:** Verify node exists with figma-document-selection

**"Invalid color values"**
- **Cause:** RGB values outside 0-1 range
- **Fix:** Ensure all color values are between 0 and 1

## Notes

- RGB values must be in 0-1 range (not 0-255)
- Alpha/opacity: 0 = transparent, 1 = opaque
- Stroke weight is in pixels
- Both functions work on shapes, frames, and text layers
- Setting fill/stroke replaces existing colors
- For gradients, use Figma UI (not supported via API)
