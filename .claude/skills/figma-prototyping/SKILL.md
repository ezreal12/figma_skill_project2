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

## ⚠️ 중요: 반환값 구조 변경 (Phase 5)

### 새로운 표준 반환값 구조

**모든 함수가 다음 구조를 반환합니다:**

```javascript
{
  data: Array | Object,      // ← 실제 데이터는 여기!
  meta: {
    success: boolean,        // 성공 여부
    message: string,         // 상태 메시지
    [추가 정보]: ...,        // 함수별 메타데이터
    timestamp: number        // 실행 시간
  }
}
```

### 사용 방법

**✅ 올바른 사용:**
```javascript
const result = await proto.getReactions(['1:123', '1:124']);
const reactions = result.data;  // ← result.data로 접근!

console.log(`총 ${result.meta.reactionCount}개 반응`);
console.log(`${result.meta.nodeCount}개 노드 처리됨`);
```

**❌ 잘못된 사용:**
```javascript
const reactions = await proto.getReactions(['1:123']);
console.log(reactions[0]);  // ❌ 에러: reactions는 배열이 아님
```

### 함수별 반환값

#### getReactions()
```javascript
{
  data: [...],  // 반응 배열
  meta: {
    success: true,
    message: "Retrieved reactions for 2 node(s)",
    nodeCount: 2,
    reactionCount: 5,
    timestamp: 1234567890
  }
}
```

#### setDefaultConnector()
```javascript
{
  data: {
    connectorId: "connector-id-123"
  },
  meta: {
    success: true,
    message: "Default connector set",
    timestamp: 1234567890
  }
}
```

#### createConnections()
```javascript
{
  data: {
    connectionCount: 2,
    createdConnections: ["conn-1", "conn-2"]
  },
  meta: {
    success: true,
    message: "Created 2 connection(s)",
    timestamp: 1234567890
  }
}
```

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

const result = await proto.getReactions(['1:123', '1:124']);
const reactions = result.data;  // ← result.data로 접근
console.log(`Found ${result.meta.reactionCount} reactions`);
```

**Parameters:**
- `nodeIds` (string[]) - Array of node IDs

**Returns:** `{ data: Array, meta: {...} }` - Reactions data with metadata
- `data`: Array of reaction objects
- `meta.nodeCount`: Number of nodes queried
- `meta.reactionCount`: Number of reactions found

### 2. Set Default Connector

```javascript
const result = await proto.setDefaultConnector('connector-id-123');
console.log(result.meta.message);  // "Default connector set"
```

**Parameters:**
- `connectorId` (string, optional) - Connector ID

**Returns:** `{ data: {connectorId}, meta: {...} }` - Result with metadata
- `data.connectorId`: The connector ID that was set
- `meta.success`: Whether the operation succeeded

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

const result = await proto.createConnections(connections);
console.log(`Created ${result.data.connectionCount} connections`);
console.log(result.data.createdConnections);  // IDs of created connections
```

**Parameters:**
- `connections` (array) - Array of connection objects with:
  - `sourceNodeId` (string) - Source node ID
  - `destinationNodeId` (string) - Destination node ID
  - `trigger` (string) - Trigger type (e.g., 'ON_CLICK')
  - `action` (string) - Action type (e.g., 'NAVIGATE')

**Returns:** `{ data: {connectionCount, createdConnections}, meta: {...} }` - Result with metadata
- `data.connectionCount`: Number of connections created
- `data.createdConnections`: Array of created connection IDs
- `meta.success`: Whether all connections were created

**Use for:** Batch creation of prototype connections

## Installation

```bash
cd .claude/skills/figma-prototyping
npm install
```

## Quick Reference

| Function | Purpose | Input | Returns |
|----------|---------|-------|---------|
| `getReactions(nodeIds)` | Get reactions | string[] | `{data: Array, meta: {...}}` |
| `setDefaultConnector(connectorId)` | Set connector style | string | `{data: {connectorId}, meta: {...}}` |
| `createConnections(connections)` | Create connections | array | `{data: {connectionCount, createdConnections}, meta: {...}}` |

## Common Workflows

**Workflow 1: Set up prototype flow**
```javascript
// 1. Set default connector
const connectorResult = await proto.setDefaultConnector('connector-id');
console.log(connectorResult.meta.message);

// 2. Create connections
const connectionResult = await proto.createConnections([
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
console.log(`Created ${connectionResult.data.connectionCount} connections`);

// 3. Verify reactions
const reactionResult = await proto.getReactions(['1:100', '1:101']);
console.log(`Found ${reactionResult.meta.reactionCount} reactions`);
console.log('Reactions:', reactionResult.data);
```

**Workflow 2: Inspect existing prototype**
```javascript
// 1. Get reactions from interactive nodes
const result = await proto.getReactions(['1:200', '1:201', '1:202']);

// 2. Analyze interaction flow
console.log(`Queried ${result.meta.nodeCount} nodes`);
console.log(`Found ${result.meta.reactionCount} reactions`);
console.log('Prototype flow:', result.data);
```

## Error Handling

**"reactions is not iterable" or "Cannot read property of undefined"**
- **원인:** `result`를 직접 반복하려고 함
- **수정:** `const reactions = result.data;`로 변경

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

**"Unknown property 'reactionCount'"**
- **원인:** `result.reactionCount`를 직접 접근하려고 함
- **수정:** `result.meta.reactionCount`로 접근

## Notes

- All functions work with node IDs (format: "1:123")
- Connections are created in batch for efficiency
- Reactions data includes all interaction details
- Connector ID is optional (uses default if not specified)
