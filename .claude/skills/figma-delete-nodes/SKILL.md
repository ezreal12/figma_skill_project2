---
name: figma-delete-nodes
description: Use when deleting Figma nodes - provides 2 tools for deleting single nodes or multiple nodes in batch. Supports batch operations for efficient bulk deletions. Works independently or with figma-session-manager.
---

# Figma Delete Nodes

## Overview

Delete nodes from Figma documents. Supports single node deletion and batch deletion for efficiency.

## Prerequisites

**Option 1: Independent Use (Recommended - NEW)**
```javascript
const deleteNodes = require('./.claude/skills/figma-delete-nodes/scripts/figma_client.js');
await deleteNodes.joinChannel('my-project');  // Join directly
```

**Option 2: With Session Manager (Compatible - OLD)**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

**Both ways work!** Use whichever fits your workflow.

## When to Use

Use when user asks to:
- "Delete this node"
- "Remove selected elements"
- "Delete multiple nodes"
- "Clean up unused elements"
- "Batch delete nodes"

## Tools (2 Functions)

### 1. Delete Node

```javascript
const deleteNodes = require('./.claude/skills/figma-delete-nodes/scripts/figma_client.js');

await deleteNodes.deleteNode('1:123');
// Node deleted
```

**Parameters:**
- `nodeId` (string) - Node ID to delete (format: "1:123")

**Returns:** Delete confirmation

**Use for:** Single node deletion

### 2. Delete Multiple Nodes (Batch)

```javascript
await deleteNodes.deleteMultipleNodes(['1:123', '1:124', '1:125']);
// All nodes deleted
```

**Parameters:**
- `nodeIds` (string[]) - Array of node IDs to delete

**Returns:** Batch delete confirmation

**Use for:** Deleting multiple nodes efficiently (faster than multiple deleteNode calls)

## Installation

```bash
cd .claude/skills/figma-delete-nodes
npm install
```

## Quick Reference

| Function | Purpose | Input | Returns |
|----------|---------|-------|---------|
| `deleteNode(id)` | Delete single node | string | object |
| `deleteMultipleNodes(ids)` | Delete multiple nodes | string[] | object |

## Common Workflows

**Workflow 1: Delete selected nodes**
```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const deleteNodes = require('./.claude/skills/figma-delete-nodes/scripts/figma_client.js');

// 1. Get current selection
const selection = await doc.getSelection();

// 2. Extract node IDs
const nodeIds = selection.nodes.map(node => node.id);

// 3. Delete all selected nodes
await deleteNodes.deleteMultipleNodes(nodeIds);
console.log(`Deleted ${nodeIds.length} nodes`);
```

**Workflow 2: Conditional deletion**
```javascript
const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');
const deleteNodes = require('./.claude/skills/figma-delete-nodes/scripts/figma_client.js');

// 1. Scan for text nodes
const textNodes = await scanning.scanTextNodes('0:1');

// 2. Filter nodes to delete (e.g., empty text nodes)
const toDelete = textNodes
  .filter(node => node.characters.trim() === '')
  .map(node => node.id);

// 3. Batch delete
await deleteNodes.deleteMultipleNodes(toDelete);
console.log(`Deleted ${toDelete.length} empty text nodes`);
```

**Workflow 3: Safe deletion with confirmation**
```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');
const deleteNodes = require('./.claude/skills/figma-delete-nodes/scripts/figma_client.js');

// 1. Get node info before deleting
const nodeInfo = await doc.getNodeInfo('1:123');
console.log('About to delete:', nodeInfo.name, nodeInfo.type);

// 2. Confirm (in real scenario, ask user)
const confirmed = true; // User confirmation

if (confirmed) {
  // 3. Delete
  await deleteNodes.deleteNode('1:123');
  console.log('Node deleted');
}
```

## Error Handling

**"Not connected to Figma"**
- **Fix:** Call `deleteNodes.joinChannel('name')` first (or use figma-session-manager)

**"Must join a channel first"**
- **Fix:** Call `joinChannel()` within this skill before using other functions

**"Node not found"**
- **Cause:** Invalid node ID or node already deleted
- **Fix:** Verify node exists with getNodeInfo() before deleting

**"Cannot delete root node"**
- **Cause:** Trying to delete page or document root
- **Fix:** Only delete child nodes, not top-level pages

## Performance Tips

1. **Use batch deletion for multiple nodes:**
   ```javascript
   // ❌ Slow - multiple API calls
   for (const id of nodeIds) {
     await deleteNodes.deleteNode(id);
   }

   // ✅ Fast - single API call
   await deleteNodes.deleteMultipleNodes(nodeIds);
   ```

2. **Cache node IDs before deletion:**
   ```javascript
   // Get all IDs first, then delete
   const ids = nodes.map(n => n.id);
   await deleteNodes.deleteMultipleNodes(ids);
   ```

## Safety Notes

- **Deletion is permanent** - no undo via API
- **Users can undo in Figma** - Ctrl+Z / Cmd+Z still works
- **Verify before deleting** - get node info first for important operations
- **Protected nodes** - Some nodes may be locked and cannot be deleted

## Notes

- Batch operations are significantly faster than individual deletions
- Deleted nodes are removed from Figma document immediately
- Parent nodes are automatically updated after child deletion
- Empty frames/groups are not automatically removed
