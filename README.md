# Figma Skills Project

> MCP-to-Skills conversion: 40 Figma Tools as 13 Claude Code Skills

## 🚨 **CRITICAL: How to Use These Skills Successfully**

**⚠️ COMMON MISTAKE:** Most agents fail because they assume `figma-session-manager` shares its channel session with other skills. **IT DOES NOT.**

### ✅ **The CORRECT Way (What Works)**

Each Figma skill has its **own independent WebSocket connection and channel state**. You MUST call `joinChannel()` within each skill you use:

```javascript
// ✅ CORRECT - Each skill joins the channel independently
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

// Join channel WITHIN this skill
await doc.joinChannel('emin2eyt');
console.log('✓ Channel joined\n');

// Wait for stability (recommended)
await new Promise(resolve => setTimeout(resolve, 500));

// Now you can use the skill's functions
const info = await doc.getDocumentInfo();
const nodeInfo = await doc.getNodeInfo('1:349');
```

### ❌ **The WRONG Way (What Fails)**

```javascript
// ❌ WRONG - This does NOT work!
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');

// This will fail with "Must join a channel first" error
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const info = await doc.getDocumentInfo(); // ❌ ERROR!
```

**Why it fails:** Each skill (`figma-document-selection`, `figma-modify-text`, etc.) has its own `scripts/figma_client.js` with separate `currentChannel` state. The session manager's channel is NOT shared.

---

## Quick Start

**1. Start WebSocket server:**
```bash
cd cursor-talk-to-figma-mcp
bun socket
```

**2. Open Figma and run the plugin:**
- Open your Figma file
- Run "Cursor Talk to Figma MCP" plugin
- Enter your channel name (e.g., "emin2eyt")
- Click "Connect"

**3. Install skills:**
```bash
cd .claude/skills
for skill in figma-*/; do cd "$skill" && npm install && cd ..; done
```

**4. Use skills in Claude Code:**

```javascript
// Example: Query a Figma document and node
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

(async () => {
  try {
    // MUST join channel first
    await doc.joinChannel('emin2eyt');
    console.log('✓ Channel joined\n');

    // Wait for stability
    await new Promise(resolve => setTimeout(resolve, 500));

    // Get document info
    const docInfo = await doc.getDocumentInfo();
    console.log('Document:', docInfo.name);

    // Focus and get specific node
    await doc.setFocus('1:349');
    const nodeInfo = await doc.getNodeInfo('1:349');
    console.log('Node:', nodeInfo.name, nodeInfo.type);

  } catch (error) {
    console.error('Error:', error.message);
  }
})();
```

## 🔧 Troubleshooting

### Problem 1: "Must join a channel first" Error

**Symptom:** You get this error even after calling `figma-session-manager.joinChannel()`.

**Cause:** Each skill has its own WebSocket connection and channel state. The session manager's channel is NOT shared with other skills.

**Solution:** Call `joinChannel()` directly within the skill you're using:

```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
await doc.joinChannel('your-channel-name'); // ✅ Call within the skill
```

### Problem 2: "Join channel request timed out"

**Symptom:** Channel join times out after 5 seconds.

**Cause:**
- WebSocket server not running (`bun socket`)
- Figma plugin not running or not connected
- Channel name mismatch between plugin and script

**Solution:**
1. Verify WebSocket server is running: `ps aux | grep "bun socket"`
2. Check Figma plugin is connected (check plugin UI)
3. Ensure channel name matches exactly (case-sensitive)

### Problem 3: "Request timed out after 30000ms"

**Symptom:** Commands timeout when calling Figma functions.

**Cause:** Figma plugin is not responding (frozen, crashed, or not in correct channel).

**Solution:**
1. Restart Figma plugin
2. Re-join channel in plugin UI
3. Check Figma is focused on the correct file

### Problem 4: Node Not Found

**Symptom:** `getNodeInfo()` returns error or null.

**Cause:** Node ID format incorrect or node doesn't exist.

**Solution:**
- Use correct format: `"1:349"` (string with colon)
- Get document info first to verify node IDs: `await doc.getDocumentInfo()`
- Use `setFocus()` to navigate to node and verify it exists

---

## 🔧 Technical Background: Race Condition Resolution

### The Problem We Fixed

All Figma skills use WebSocket to communicate with the Figma plugin. A critical bug affected 10 out of 13 skills: **missing `await` on `connectToFigma()` calls**, causing race conditions.

### How Race Conditions Happened

```javascript
// ❌ BUGGY CODE (before fix)
async function sendCommandToFigma(command, params = {}) {
  connectToFigma();  // ← await is missing!

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma');
  }
  // ws might still be null or CONNECTING here!
}
```

**Timeline of failure:**
- T0: Call `connectToFigma()` without await
- T0+1ms: Continue immediately to next line
- T0+1ms: Check if `ws` is open → **ws might be null!**
- T0+5s (or never): `connectToFigma()` finally completes in background

**Result:** Unreliable behavior - sometimes works, sometimes fails with timeouts.

### The Fix

```javascript
// ✅ FIXED CODE (after fix)
async function sendCommandToFigma(command, params = {}) {
  await connectToFigma();  // ← await added!

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma');
  }
  // ws is guaranteed to be OPEN here
}
```

**Impact:**
- ✅ Removed race conditions from all 13 skills
- ✅ WebSocket connection always established before sending commands
- ✅ Eliminated "Not connected" errors and timeouts

### Skills Fixed (2025-12-20 Update)

| Category | Count | Status |
|----------|-------|--------|
| Race Condition Fixed | 10 | ✅ All fixed |
| Already Correct | 3 | ✅ No change needed |
| **Total** | **13** | **✅ Complete** |

**Race Condition fixes applied to:**
- figma-modify-text
- figma-delete-nodes
- figma-annotations
- figma-modify-colors
- figma-modify-geometry
- figma-create-elements
- figma-prototyping
- figma-auto-layout
- figma-components
- figma-styles-export

**Already correct (no changes):**
- figma-document-selection
- figma-scanning
- figma-session-manager

---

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
