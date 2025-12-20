---
name: figma-annotations
description: Use when managing Figma annotations - provides 3 tools for getting annotations from nodes, setting single annotations, and batch setting multiple annotations. Supports batch operations for efficient bulk updates. Works independently or with figma-session-manager.
---

# Figma Annotations

## Overview

Manage annotations on Figma nodes. Provides tools to read and write annotation data for documentation and collaboration purposes.

## Prerequisites

**Option 1: Independent Use (Recommended - NEW)**
```javascript
const annotations = require('./.claude/skills/figma-annotations/scripts/figma_client.js');
await annotations.joinChannel('my-project');  // Join directly
```

**Option 2: With Session Manager (Compatible - OLD)**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

**Both ways work!** Use whichever fits your workflow.

## When to Use

Use when user asks to:
- "Get annotations from this node"
- "Add annotation to selected elements"
- "Update multiple annotations"
- "Document design elements"
- "Add notes to components"

## Tools (3 Functions)

### 1. Get Annotations

```javascript
const annotations = require('./.claude/skills/figma-annotations/scripts/figma_client.js');

const data = await annotations.getAnnotations('1:123');
console.log(data);
// { annotations: [...], categories: [...] }
```

**Parameters:**
- `nodeId` (string) - Node ID (format: "1:123")
- `includeCategories` (string[], optional) - Filter by specific categories

**Returns:** Annotations data including labels and categories

**With category filter:**
```javascript
const filtered = await annotations.getAnnotations('1:123', ['design', 'dev']);
// Only returns annotations in 'design' or 'dev' categories
```

### 2. Set Annotation

```javascript
await annotations.setAnnotation(
  '1:123',
  '# Title\n\nAnnotation content in **markdown**'
);
```

**Parameters:**
- `nodeId` (string) - Node ID
- `labelMarkdown` (string) - Markdown content for the annotation
- `options` (object, optional) - Additional settings (category, etc.)

**With options:**
```javascript
await annotations.setAnnotation(
  '1:123',
  'Design review notes',
  { category: 'design', priority: 'high' }
);
```

**Effect:** Creates or updates annotation on the specified node

### 3. Set Multiple Annotations

```javascript
await annotations.setMultipleAnnotations([
  {
    nodeId: '1:123',
    labelMarkdown: 'First annotation',
    options: { category: 'design' }
  },
  {
    nodeId: '1:124',
    labelMarkdown: 'Second annotation',
    options: { category: 'dev' }
  },
  {
    nodeId: '1:125',
    labelMarkdown: 'Third annotation'
  }
]);
```

**Parameters:**
- `annotations` (array) - Array of annotation objects, each containing:
  - `nodeId` (string) - Target node ID
  - `labelMarkdown` (string) - Markdown content
  - `options` (object, optional) - Additional settings

**Returns:** Batch operation result

**Use for:** Bulk annotation updates (faster than multiple setAnnotation calls)

## Installation

```bash
cd .claude/skills/figma-annotations
npm install
```

## Quick Reference

| Function | Purpose | Input | Returns |
|----------|---------|-------|---------|
| `getAnnotations(nodeId, categories?)` | Read annotations | string, string[]? | object |
| `setAnnotation(nodeId, markdown, opts?)` | Single annotation | string, string, object? | object |
| `setMultipleAnnotations(annotations)` | Batch annotations | array | object |

## Common Workflows

**Workflow 1: Document design system components**
```javascript
// 1. Get all components
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const components = await doc.getDocumentInfo();

// 2. Annotate each component
const annotations = require('./.claude/skills/figma-annotations/scripts/figma_client.js');
await annotations.setMultipleAnnotations([
  {
    nodeId: 'component-1',
    labelMarkdown: '## Button Component\n\nPrimary CTA button',
    options: { category: 'component' }
  },
  {
    nodeId: 'component-2',
    labelMarkdown: '## Card Component\n\nContent card with shadow',
    options: { category: 'component' }
  }
]);
```

**Workflow 2: Review and update annotations**
```javascript
// 1. Get existing annotations
const existing = await annotations.getAnnotations('1:123');
console.log('Current:', existing);

// 2. Update annotation
await annotations.setAnnotation(
  '1:123',
  existing.annotations[0].label + '\n\n**Updated:** Added new notes',
  { category: 'review' }
);
```

**Workflow 3: Batch documentation**
```javascript
const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');

// 1. Scan all text nodes
const textNodes = await scanning.scanTextNodes('0:1');

// 2. Create annotations for all text nodes
const annotationsToAdd = textNodes.map(node => ({
  nodeId: node.id,
  labelMarkdown: `Text: "${node.characters}"`,
  options: { category: 'text-audit' }
}));

await annotations.setMultipleAnnotations(annotationsToAdd);
```

## Error Handling

**"Not connected to Figma"**
- **Fix:** Call `annotations.joinChannel('name')` first (or use figma-session-manager)

**"Must join a channel first"**
- **Fix:** Call `joinChannel()` within this skill before using other functions

**"Node not found"**
- **Cause:** Invalid node ID
- **Fix:** Verify node exists with getDocumentInfo()

## Notes

- Annotations support full Markdown formatting
- Categories help organize annotations by type
- Batch operations are significantly faster than individual calls
- Annotations persist in Figma file
- Multiple annotations can exist on the same node with different categories
