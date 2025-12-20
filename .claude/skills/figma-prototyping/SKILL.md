---
name: figma-prototyping
description: Use when working with Figma prototype reactions and connections - provides 3 tools for getting reactions, setting default connector, and creating connections between nodes. Works independently or with figma-session-manager.
---

# Figma Prototyping

## Overview

Work with Figma prototype reactions and connections. Provides tools for getting reactions from nodes, setting default connector styles, and creating prototype connections.

## Prerequisites

**Option 1: Independent Use (Recommended - NEW)**
```javascript
const proto = require('./.claude/skills/figma-prototyping/scripts/figma_client.js');
await proto.joinChannel('my-project');  // Join directly
```

**Option 2: With Session Manager (Compatible - OLD)**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

**Both ways work!** Use whichever fits your workflow.

## When to Use

Use when user asks to:
- "Get prototype reactions from these nodes"
- "Set up prototype connections"
- "Configure prototype connector style"
- "Create interactive flows"
- "Set default connector for prototyping"

## Tools (3 Functions)

### 1. Get Reactions

```javascript
const proto = require('./.claude/skills/figma-prototyping/scripts/figma_client.js');

const reactions = await proto.getReactions(['1:123', '1:124']);
console.log(reactions);
// Returns reaction data for specified nodes
```

**Parameters:**
- `nodeIds` (string[]) - Array of node IDs

**Returns:** Reactions data for specified nodes

### 2. Set Default Connector

```javascript
await proto.setDefaultConnector('connector-id-123');
// Sets the default connector style for prototyping
```

**Parameters:**
- `connectorId` (string, optional) - Connector ID

**Returns:** Success confirmation

**Use for:** Setting default connector style for prototype connections

### 3. Create Connections

```javascript
const connections = [
  {
    sourceNodeId: '1:123',
    destinationNodeId: '1:124',
    trigger: 'ON_CLICK',
    action: 'NAVIGATE'
  },
  {
    sourceNodeId: '1:124',
    destinationNodeId: '1:125',
    trigger: 'ON_CLICK',
    action: 'NAVIGATE'
  }
];

await proto.createConnections(connections);
// Creates prototype connections between nodes
```

**Parameters:**
- `connections` (array) - Array of connection objects with:
  - `sourceNodeId` (string) - Source node ID
  - `destinationNodeId` (string) - Destination node ID
  - `trigger` (string) - Trigger type (e.g., 'ON_CLICK')
  - `action` (string) - Action type (e.g., 'NAVIGATE')

**Returns:** Result of connection creation

**Use for:** Batch creation of prototype connections

## Installation

```bash
cd .claude/skills/figma-prototyping
npm install
```

## Quick Reference

| Function | Purpose | Input | Returns |
|----------|---------|-------|---------|
| `getReactions(nodeIds)` | Get reactions | string[] | object |
| `setDefaultConnector(connectorId)` | Set connector style | string | void |
| `createConnections(connections)` | Create connections | array | void |

## Common Workflows

**Workflow 1: Set up prototype flow**
```javascript
// 1. Set default connector
await proto.setDefaultConnector('connector-id');

// 2. Create connections
await proto.createConnections([
  {
    sourceNodeId: '1:100',
    destinationNodeId: '1:101',
    trigger: 'ON_CLICK',
    action: 'NAVIGATE'
  },
  {
    sourceNodeId: '1:101',
    destinationNodeId: '1:102',
    trigger: 'ON_CLICK',
    action: 'NAVIGATE'
  }
]);

// 3. Verify reactions
const reactions = await proto.getReactions(['1:100', '1:101']);
console.log('Reactions created:', reactions);
```

**Workflow 2: Inspect existing prototype**
```javascript
// 1. Get reactions from interactive nodes
const reactions = await proto.getReactions(['1:200', '1:201', '1:202']);

// 2. Analyze interaction flow
console.log('Prototype flow:', reactions);
```

## Error Handling

**"Not connected to Figma"**
- **Fix:** Call `proto.joinChannel('name')` first (or use figma-session-manager)

**"Must join a channel first"**
- **Fix:** Call `joinChannel()` within this skill before using other functions

**"Invalid node ID"**
- **Cause:** Node doesn't exist
- **Fix:** Verify node IDs with figma-document-selection

**"Invalid connection"**
- **Cause:** Invalid trigger or action type
- **Fix:** Use valid trigger/action values

## Notes

- All functions work with node IDs (format: "1:123")
- Connections are created in batch for efficiency
- Reactions data includes all interaction details
- Connector ID is optional (uses default if not specified)
