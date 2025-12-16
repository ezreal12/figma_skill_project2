---
name: figma-session-manager
description: Use when starting any Figma work - establishes WebSocket connection to ws://localhost:3055 and joins a channel before using other Figma skills. Required first step for all Figma operations.
---

# Figma Session Manager

## Overview

Manage WebSocket connections and channel sessions for Figma communication. This skill MUST be used before any other Figma skill.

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

**Standard workflow for any Figma task:**

```javascript
// 1. Start session
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');

// 2. Use other skills (example)
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const info = await doc.getDocumentInfo();

// 3. Perform Figma operations
// ... (create, modify, delete, etc.)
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

- **Always use this skill first** before any Figma operation
- One channel per session recommended
- Channel name persists across reconnections
- WebSocket client reused by all Figma skills
