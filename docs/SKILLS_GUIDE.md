# Figma Skills Complete Guide

## Overview

13 Claude Code Skills for comprehensive Figma automation without MCP.

## Prerequisites

1. **WebSocket Server:**
   ```bash
   cd cursor-talk-to-figma-mcp
   bun socket
   ```

2. **Figma Plugin:**
   - Install from Figma Community: "Cursor Talk to Figma MCP"
   - Or load locally from `cursor-talk-to-figma-mcp/src/cursor_mcp_plugin/`

3. **Node.js & npm installed**

## Installation

**Install all skills:**
```bash
cd .claude/skills

# Install dependencies for all skills
for skill in figma-*/; do
  cd "$skill"
  npm install
  cd ..
done
```

## Usage

### Step 1: Start Session

**Always start with figma-session-manager:**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

### Step 2: Use Skills

**Example - Query and modify document:**
```javascript
// 1. Get document info
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const info = await doc.getDocumentInfo();
console.log('Document:', info.name);

// 2. Create a rectangle
const create = require('./.claude/skills/figma-create-elements/scripts/figma_client.js');
const rect = await create.createRectangle(100, 100, 200, 150, 'My Rectangle');

// 3. Set its color
const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');
await colors.setFillColor(rect.id, 0, 0.5, 1, 1); // Blue

// 4. Add text
const text = await create.createText(100, 300, 'Hello Figma!', {
  fontSize: 24,
  fontWeight: 700
});
```

## All Skills Reference

### 1. figma-session-manager
- `joinChannel(name)`
- `isConnected()`
- `getCurrentChannel()`

### 2. figma-document-selection
- `getDocumentInfo()`
- `getSelection()`
- `readMyDesign()`
- `getNodeInfo(nodeId)`
- `getNodesInfo(nodeIds)`
- `setFocus(nodeId)`
- `setSelections(nodeIds)`

### 3. figma-create-elements
- `createRectangle(x, y, width, height, name?, parentId?)`
- `createFrame(x, y, width, height, options?)`
- `createText(x, y, text, options?)`

### 4. figma-modify-colors
- `setFillColor(nodeId, r, g, b, a?)`
- `setStrokeColor(nodeId, r, g, b, a?, weight?)`

### 5. figma-modify-geometry
- `moveNode(nodeId, x, y)`
- `resizeNode(nodeId, width, height)`
- `cloneNode(nodeId, x?, y?)`
- `setCornerRadius(nodeId, radius, corners?)`

### 6. figma-modify-text
- `setTextContent(nodeId, text)`
- `setMultipleTextContents([{nodeId, text}, ...])`

### 7. figma-delete-nodes
- `deleteNode(nodeId)`
- `deleteMultipleNodes(nodeIds)`

### 8. figma-auto-layout
- `setLayoutMode(nodeId, mode, wrap?)`
- `setPadding(nodeId, top?, right?, bottom?, left?)`
- `setAxisAlign(nodeId, primary?, counter?)`
- `setLayoutSizing(nodeId, horizontal?, vertical?)`
- `setItemSpacing(nodeId, spacing?, counterSpacing?)`

### 9. figma-components
- `getLocalComponents()`
- `createComponentInstance(componentKey, x, y)`
- `getInstanceOverrides(nodeId?)`
- `setInstanceOverrides(sourceId, targetIds)`

### 10. figma-styles-export
- `getStyles()`
- `exportNodeAsImage(nodeId, format?, scale?)`

### 11. figma-scanning
- `scanTextNodes(nodeId)`
- `scanNodesByTypes(nodeId, types)`

### 12. figma-annotations
- `getAnnotations(nodeId, includeCategories?)`
- `setAnnotation(nodeId, labelMarkdown, options?)`
- `setMultipleAnnotations(annotations)`

### 13. figma-prototyping
- `getReactions(nodeIds)`
- `setDefaultConnector(connectorId?)`
- `createConnections(connections)`

## Common Patterns

### Pattern 1: Bulk Text Replacement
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

### Pattern 2: Component Instance Propagation
```javascript
const components = require('./.claude/skills/figma-components/scripts/figma_client.js');

// 1. Get overrides from source
const overrides = await components.getInstanceOverrides('source-instance-id');

// 2. Apply to targets
await components.setInstanceOverrides(
  overrides.sourceInstanceId,
  ['target-1-id', 'target-2-id', 'target-3-id']
);
```

### Pattern 3: Design Automation
```javascript
// Create a grid of colored rectangles
const create = require('./.claude/skills/figma-create-elements/scripts/figma_client.js');
const colors = require('./.claude/skills/figma-modify-colors/scripts/figma_client.js');

for (let i = 0; i < 5; i++) {
  for (let j = 0; j < 5; j++) {
    const rect = await create.createRectangle(i * 120, j * 120, 100, 100);
    await colors.setFillColor(rect.id, i/4, j/4, 0.5, 1);
  }
}
```

## Troubleshooting

### Issue: "Not connected to Figma"
**Solution:** Start WebSocket server
```bash
cd cursor-talk-to-figma-mcp && bun socket
```

### Issue: "Must join a channel first"
**Solution:** Use figma-session-manager
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-channel');
```

### Issue: "Module not found"
**Solution:** Install dependencies
```bash
cd .claude/skills/[skill-name]
npm install
```

### Issue: "Request timed out"
**Solutions:**
1. Check Figma plugin is running
2. Check WebSocket server logs
3. Increase timeout in function call:
   ```javascript
   await sendCommandToFigma('command', params, 60000); // 60 seconds
   ```

## Architecture

```
┌─────────────────┐
│  Claude Code    │
│  (Skills)       │
└────────┬────────┘
         │ Node.js
         │ (ws library)
         │
┌────────┴────────┐
│  WebSocket      │
│  Server         │
│  (port 3055)    │
└────────┬────────┘
         │ WebSocket
         │
┌────────┴────────┐
│  Figma Plugin   │
│  (Browser/App)  │
└─────────────────┘
```

## Performance Tips

1. **Use batch operations:**
   - `setMultipleTextContents()` instead of multiple `setTextContent()`
   - `deleteMultipleNodes()` instead of multiple `deleteNode()`

2. **Cache document structure:**
   ```javascript
   const info = await doc.getDocumentInfo(); // Cache this
   // Use cached info.pages[0].children instead of repeated API calls
   ```

3. **Minimize selections:**
   - Get node info directly with `getNodeInfo(id)`
   - Don't change selection unless necessary

## Next Steps

- **Extend skills:** Add custom functions to existing skills
- **Create workflows:** Combine skills for complex automations
- **Share skills:** Package and distribute to team

## Support

- Original MCP project: https://github.com/sonnylazuardi/cursor-talk-to-figma-mcp
- Claude Code docs: https://docs.claude.com/en/docs/claude-code/skills
