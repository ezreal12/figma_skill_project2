---
name: figma-session-manager
description: Provides session management utilities for Figma WebSocket connections. NOTE - Each Figma skill has its own independent connection and channel state. You typically do NOT need this skill - instead, call joinChannel() directly within each skill you use.
---

# Figma Session Manager

## 🚨 **IMPORTANT: Read This First**

**Most agents misunderstand this skill's purpose.**

### ❌ Common Misconception

"I need to use `figma-session-manager` first, then other skills will work."

**THIS IS WRONG.** Each Figma skill has its **own independent WebSocket connection and channel state**. Joining a channel here does NOT affect other skills.

### ✅ Correct Usage

**You typically DON'T need this skill.** Instead:

```javascript
// ✅ CORRECT - Call joinChannel() within the skill you're using
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
await doc.joinChannel('my-channel'); // Each skill has its own joinChannel()
const info = await doc.getDocumentInfo();
```

### When to Use This Skill

Only use `figma-session-manager` if:
1. You need to check if WebSocket server is reachable
2. You want to test channel connectivity
3. You're debugging connection issues

**For normal operations, skip this skill and use the target skill directly.**

---

## Overview

Provides session management utilities for Figma WebSocket connections. Each Figma skill manages its own connection independently.

## Prerequisites

1. **WebSocket server running:**
   ```bash
   cd cursor-talk-to-figma-mcp
   bun socket
   ```
   Server runs on `ws://localhost:3055`

2. **Figma plugin installed and running:**
   - Open Figma
   - Run "Cursor Talk to Figma MCP" plugin
   - Plugin will connect to WebSocket server

## When to Use

Use this skill when:
- Starting any Figma-related work
- User mentions "Figma", "design", or "prototype"
- Before calling any other figma-* skill
- Connection lost and need to reconnect

## Core Functions

### 1. Join Channel

**Purpose:** Establish a named channel for Figma communication

**Usage:**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');

// Join a channel (creates if doesn't exist)
await session.joinChannel('my-design-session');
// Returns: "Connected to channel: my-design-session"
```

**Channel Names:**
- Use project or feature names (e.g., "homepage-redesign")
- Alphanumeric with dashes/underscores
- Case-sensitive
- Multiple users can join same channel

### 2. Check Connection Status

**Usage:**
```javascript
// Check if connected
const connected = session.isConnected();
console.log(connected); // true or false

// Get current channel
const channel = session.getCurrentChannel();
console.log(channel); // "my-design-session" or null
```

## Installation

**Step 1: Install dependencies**
```bash
cd .claude/skills/figma-session-manager
npm install
```

**Step 2: Verify WebSocket server**
```bash
# In cursor-talk-to-figma-mcp directory
bun socket
# Should see: "WebSocket server running on port 3055"
```

## Quick Reference

| Function | Purpose | Returns |
|----------|---------|---------|
| `joinChannel(name)` | Join/create channel | Promise<string> |
| `isConnected()` | Check connection status | boolean |
| `getCurrentChannel()` | Get current channel | string \| null |

## Error Handling

**Common Errors:**

1. **"Not connected to WebSocket server"**
   - **Cause:** WebSocket server not running
   - **Fix:** Run `bun socket` in cursor-talk-to-figma-mcp

2. **"Join channel request timed out"**
   - **Cause:** Server not responding
   - **Fix:** Restart WebSocket server

3. **"Connection lost"**
   - **Cause:** Server crashed or network issue
   - **Fix:** Reconnect by calling `joinChannel()` again

## Workflow

### ❌ WRONG Workflow (Does Not Work)

```javascript
// ❌ This does NOT work - sessions are not shared!
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');

const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const info = await doc.getDocumentInfo(); // ❌ ERROR: "Must join a channel first"
```

**Why it fails:** Each skill has its own `currentChannel` state. The session manager's channel is NOT shared.

### ✅ CORRECT Workflow (What Actually Works)

```javascript
// ✅ Join channel within each skill you use
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

// Join channel WITHIN this skill
await doc.joinChannel('my-project');

// Wait for stability (recommended)
await new Promise(resolve => setTimeout(resolve, 500));

// Now you can use the skill's functions
const info = await doc.getDocumentInfo();
const nodeInfo = await doc.getNodeInfo('1:349');
```

### Using Multiple Skills

If you need to use multiple skills, join the channel in each one:

```javascript
// Skill 1: Document operations
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
await doc.joinChannel('my-project');
const info = await doc.getDocumentInfo();

// Skill 2: Modify text
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');
await text.joinChannel('my-project'); // Join again in this skill
await text.updateText('1:123', 'New text');

// Each skill needs its own joinChannel() call
```

## Implementation Details

**WebSocket Protocol:**
- URL: `ws://localhost:3055`
- Protocol: JSON messages over WebSocket
- Message types: `join`, `message`, `broadcast`
- Channel-based message routing

**Connection Management:**
- Auto-reconnect on disconnect
- Heartbeat monitoring
- Timeout: 30 seconds default
- Progress updates extend timeout

## Notes

- **You typically DON'T need this skill** - use joinChannel() within each target skill instead
- Each Figma skill has its **own independent WebSocket connection**
- Channel state is **NOT shared** between skills
- One channel per session recommended
- Channel name persists across reconnections within the same skill
- If using multiple skills, call joinChannel() in each one with the same channel name
