# Figma Skills Project

> MCP-to-Skills conversion: 40 Figma Tools as 13 Claude Code Skills

## Quick Start

**1. Start WebSocket server:**
```bash
cd cursor-talk-to-figma-mcp
bun socket
```

**2. Install skills:**
```bash
cd .claude/skills
for skill in figma-*/; do cd "$skill" && npm install && cd ..; done
```

**3. Use in Claude Code:**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');

const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const info = await doc.getDocumentInfo();
console.log(info);
```

## Documentation

- **[Complete Skills Guide](docs/SKILLS_GUIDE.md)** - Comprehensive reference
- **[Skills Overview](docs/skills-overview.md)** - Quick reference
- **[WebSocket Client Template](docs/websocket-client-template.js)** - Implementation reference

## Skills (13)

1. **figma-session-manager** - Channel management
2. **figma-document-selection** - Query documents
3. **figma-create-elements** - Create shapes/text
4. **figma-modify-colors** - Set colors
5. **figma-modify-geometry** - Move/resize/clone
6. **figma-modify-text** - Update text
7. **figma-delete-nodes** - Delete elements
8. **figma-auto-layout** - Configure layout
9. **figma-components** - Work with components
10. **figma-styles-export** - Styles and export
11. **figma-scanning** - Scan nodes
12. **figma-annotations** - Manage annotations
13. **figma-prototyping** - Prototyping tools

## Testing

```bash
node tests/integration/test-all-skills.js
```

## Architecture

No MCP required! Direct WebSocket communication:

```
Claude Code Skills → WebSocket Server → Figma Plugin
```

## Original Project

Based on: https://github.com/sonnylazuardi/cursor-talk-to-figma-mcp
