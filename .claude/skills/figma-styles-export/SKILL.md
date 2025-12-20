---
name: figma-styles-export
description: Use when accessing Figma styles or exporting nodes as images - provides 2 tools for getting all document styles (text, color, effect, grid) and exporting nodes to PNG/JPG/SVG/PDF formats. Works independently or with figma-session-manager.
---

# Figma Styles & Export

## Overview

Access Figma styles and export nodes as images. Provides tools for retrieving all style definitions and exporting design elements in various formats.

## Prerequisites

**Option 1: Independent Use (Recommended - NEW)**
```javascript
const styles = require('./.claude/skills/figma-styles-export/scripts/figma_client.js');
await styles.joinChannel('my-project');  // Join directly
```

**Option 2: With Session Manager (Compatible - OLD)**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

**Both ways work!** Use whichever fits your workflow.

## When to Use

Use when user asks to:
- "Get all styles from this file"
- "Export this element as PNG"
- "Show me the color styles"
- "Export selected nodes as SVG"
- "Get text styles definition"

## Tools (2 Functions)

### 1. Get Styles

```javascript
const styles = require('./.claude/skills/figma-styles-export/scripts/figma_client.js');

const allStyles = await styles.getStyles();
console.log(allStyles);
// {
//   textStyles: [...],
//   colorStyles: [...],
//   effectStyles: [...],
//   gridStyles: [...]
// }
```

**Returns:** Object containing all style categories

**Use cases:**
- Document style definitions
- Design system export
- Style synchronization
- Design tokens generation

### 2. Export Node as Image

```javascript
// Export as PNG (default)
const result = await styles.exportNodeAsImage('1:123');

// Export as JPG with 2x scale
const highRes = await styles.exportNodeAsImage('1:123', 'JPG', 2);

// Export as SVG
const vector = await styles.exportNodeAsImage('1:123', 'SVG', 1);

// Export as PDF
const pdf = await styles.exportNodeAsImage('1:123', 'PDF', 1);

console.log(result);
// { nodeId: '1:123', format: 'PNG', data: '...' }
```

**Parameters:**
- `nodeId` (string) - Node ID to export
- `format` (string, optional) - Export format: 'PNG', 'JPG', 'SVG', 'PDF' (default: 'PNG')
- `scale` (number, optional) - Export scale multiplier (default: 1)

**Returns:** Export result with image data

**Supported formats:**
- **PNG** - Raster with transparency
- **JPG** - Raster without transparency
- **SVG** - Vector format
- **PDF** - Document format

**Scale recommendations:**
- `1` - Normal resolution
- `2` - Retina (@2x)
- `3` - High DPI (@3x)

## Installation

```bash
cd .claude/skills/figma-styles-export
npm install
```

## Quick Reference

| Function | Purpose | Input | Returns |
|----------|---------|-------|---------|
| `getStyles()` | Get all document styles | - | object |
| `exportNodeAsImage(id, format?, scale?)` | Export node as image | string, string?, number? | object |

## Common Workflows

**Workflow 1: Export design system styles**
```javascript
// 1. Get all styles
const allStyles = await styles.getStyles();

// 2. Process text styles
console.log('Text Styles:');
allStyles.textStyles.forEach(style => {
  console.log(`- ${style.name}: ${style.fontSize}px ${style.fontFamily}`);
});

// 3. Process color styles
console.log('\nColor Styles:');
allStyles.colorStyles.forEach(style => {
  console.log(`- ${style.name}: ${style.color}`);
});
```

**Workflow 2: Batch export components**
```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

// 1. Get all components
const info = await doc.getDocumentInfo();
const components = info.pages[0].children.filter(n => n.type === 'COMPONENT');

// 2. Export each as PNG
for (const comp of components) {
  const result = await styles.exportNodeAsImage(comp.id, 'PNG', 2);
  console.log(`Exported: ${comp.name} (${comp.id})`);
  // Save result.data to file...
}
```

**Workflow 3: Export selected nodes in multiple formats**
```javascript
// 1. Get current selection
const selection = await doc.getSelection();

// 2. Export in all formats
for (const node of selection.nodes) {
  const png = await styles.exportNodeAsImage(node.id, 'PNG', 1);
  const svg = await styles.exportNodeAsImage(node.id, 'SVG', 1);
  const pdf = await styles.exportNodeAsImage(node.id, 'PDF', 1);

  console.log(`Exported ${node.name}:`, { png, svg, pdf });
}
```

## Error Handling

**"Not connected to Figma"**
- **Fix:** Call `styles.joinChannel('name')` first (or use figma-session-manager)

**"Must join a channel first"**
- **Fix:** Call `joinChannel()` within this skill before using other functions

**"Node not found"**
- **Cause:** Invalid node ID
- **Fix:** Verify node exists with getNodeInfo()

**"Export failed"**
- **Causes:**
  - Node is hidden
  - Node has no visible content
  - Unsupported node type
- **Fix:** Check node visibility and type

## Notes

- Styles include both local and remote (library) styles
- Export preserves original aspect ratio
- SVG export works best for vector shapes
- Large exports may take longer (progress updates extend timeout)
- Image data is typically base64 encoded
- Scale > 3 may cause memory issues with large nodes
