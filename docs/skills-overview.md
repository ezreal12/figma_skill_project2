# Figma Skills Overview

## 13 Skills for Figma Communication

All skills communicate with the WebSocket server at `ws://localhost:3055`.

**Prerequisites:**
1. WebSocket server running: `cd cursor-talk-to-figma-mcp && bun socket`
2. Figma plugin installed and connected
3. Active Figma session (use figma-session-manager first)

## Skills List

1. **figma-session-manager** - Establish WebSocket connection and join channel
2. **figma-document-selection** - Query document info, selections, node details
3. **figma-create-elements** - Create rectangles, frames, text
4. **figma-modify-colors** - Set fill and stroke colors
5. **figma-modify-geometry** - Move, resize, clone nodes, set corner radius
6. **figma-modify-text** - Modify text content (single and batch)
7. **figma-delete-nodes** - Delete nodes (single and batch)
8. **figma-auto-layout** - Configure auto-layout properties
9. **figma-components** - Work with components and instances
10. **figma-styles-export** - Access styles and export images
11. **figma-scanning** - Scan text nodes and filter by type
12. **figma-annotations** - Manage Figma annotations
13. **figma-prototyping** - Work with prototype reactions and connections

## Usage Pattern

```javascript
// 1. Start session (required first)
const session = require('.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-design-session');

// 2. Use any other skill
const doc = require('.claude/skills/figma-document-selection/scripts/figma_client.js');
const info = await doc.getDocumentInfo();
console.log(info);
```

## WebSocket Client Template

All skills use `docs/websocket-client-template.js` as the base.

**Key functions:**
- `joinChannel(name)` - Join a Figma channel
- `sendCommandToFigma(command, params, timeout)` - Execute Figma command
- `getCurrentChannel()` - Get current channel name
- `isConnected()` - Check connection status
