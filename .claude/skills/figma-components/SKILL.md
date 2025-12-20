---
name: figma-components
description: Use when working with Figma components and instances - provides 4 tools for listing local components, creating instances, getting/setting instance overrides. Works independently or with figma-session-manager.
---

# Figma Components

## Overview

Work with Figma components and instances. Provides tools for component discovery, instance creation, and override management.

## Prerequisites

**Option 1: Independent Use (Recommended - NEW)**
```javascript
const components = require('./.claude/skills/figma-components/scripts/figma_client.js');
await components.joinChannel('my-project');  // Join directly
```

**Option 2: With Session Manager (Compatible - OLD)**
```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-project');
```

**Both ways work!** Use whichever fits your workflow.

## When to Use

Use when user asks to:
- "List all components in this file"
- "Create an instance of component X"
- "Get overrides from this instance"
- "Copy overrides from one instance to another"
- "Work with design system components"

## Tools (4 Functions)

### 1. Get Local Components

```javascript
const components = require('./.claude/skills/figma-components/scripts/figma_client.js');

const allComponents = await components.getLocalComponents();
console.log(allComponents);
// [
//   { key: "abc123", name: "Button/Primary", description: "..." },
//   { key: "def456", name: "Button/Secondary", description: "..." },
//   ...
// ]
```

**Returns:** Array of all local components in the file
- `key` - Component key (used for creating instances)
- `name` - Component name
- `description` - Component description

### 2. Create Component Instance

```javascript
const instance = await components.createComponentInstance('abc123', 100, 200);
console.log(instance);
// { id: "1:456", type: "INSTANCE", name: "Button/Primary", ... }
```

**Parameters:**
- `componentKey` (string) - Component key from getLocalComponents()
- `x` (number) - X position
- `y` (number) - Y position

**Returns:** Created instance node information

### 3. Get Instance Overrides

```javascript
// Get overrides from selected instance
const overrides = await components.getInstanceOverrides();
console.log(overrides);

// Get overrides from specific instance
const overrides2 = await components.getInstanceOverrides('1:456');
console.log(overrides2);
// {
//   sourceInstanceId: "1:456",
//   overrides: {
//     "text-property-1": "Button Text",
//     "visibility-layer-2": true,
//     ...
//   }
// }
```

**Parameters:**
- `nodeId` (string, optional) - Instance node ID (uses selection if not provided)

**Returns:** Override information including:
- `sourceInstanceId` - Source instance node ID
- `overrides` - Object with all override values

### 4. Set Instance Overrides

```javascript
// Copy overrides from source to multiple targets
await components.setInstanceOverrides('1:456', ['1:789', '1:012', '1:345']);
// Applies all overrides from instance 1:456 to instances 1:789, 1:012, 1:345
```

**Parameters:**
- `sourceInstanceId` (string) - Source instance node ID
- `targetNodeIds` (string[]) - Array of target instance node IDs

**Returns:** Result of override application

**Use for:** Propagating changes across multiple instances

## Installation

```bash
cd .claude/skills/figma-components
npm install
```

## Quick Reference

| Function | Purpose | Input | Returns |
|----------|---------|-------|---------|
| `getLocalComponents()` | List all components | - | array |
| `createComponentInstance(key, x, y)` | Create instance | key, x, y | object |
| `getInstanceOverrides(id?)` | Get overrides | nodeId? | object |
| `setInstanceOverrides(source, targets)` | Apply overrides | source, targets[] | object |

## Common Workflows

**Workflow 1: Discover and create components**
```javascript
// 1. Get all components
const allComponents = await components.getLocalComponents();

// 2. Find specific component
const button = allComponents.find(c => c.name.includes('Button/Primary'));
console.log('Found:', button.name, 'Key:', button.key);

// 3. Create instance
const instance = await components.createComponentInstance(button.key, 100, 100);
console.log('Created instance:', instance.id);
```

**Workflow 2: Override propagation**
```javascript
// 1. Get overrides from source (e.g., customized instance)
const overrides = await components.getInstanceOverrides('source-instance-id');
console.log('Source overrides:', overrides);

// 2. Apply to multiple targets
const targets = ['target-1', 'target-2', 'target-3'];
await components.setInstanceOverrides(overrides.sourceInstanceId, targets);
console.log('Overrides applied to', targets.length, 'instances');
```

**Workflow 3: Batch instance creation**
```javascript
// 1. Get component key
const comps = await components.getLocalComponents();
const card = comps.find(c => c.name === 'Card/Default');

// 2. Create grid of instances
for (let i = 0; i < 3; i++) {
  for (let j = 0; j < 3; j++) {
    await components.createComponentInstance(
      card.key,
      i * 300,
      j * 400
    );
  }
}
console.log('Created 9 instances in a 3x3 grid');
```

## Error Handling

**"Not connected to Figma"**
- **Fix:** Call `components.joinChannel('name')` first (or use figma-session-manager)

**"Must join a channel first"**
- **Fix:** Call `joinChannel()` within this skill before using other functions

**"Component not found"**
- **Cause:** Invalid component key
- **Fix:** Verify component exists with getLocalComponents()

**"Node is not an instance"**
- **Cause:** Trying to get/set overrides on non-instance node
- **Fix:** Verify node type is INSTANCE

## Notes

- Component keys are unique identifiers (format: "abc123def456...")
- Instance overrides include text, visibility, and other properties
- Override propagation maintains component connection
- Local components only (not from libraries)
- Instance creation uses component's default size
