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

## ⚠️ 중요: 반환값 구조 변경 (Phase 5)

### 새로운 표준 반환값 구조

**모든 데이터 반환 함수가 다음 구조를 반환합니다:**

```javascript
{
  data: Array | Object,      // ← 실제 데이터는 여기!
  meta: {
    success: boolean,        // 성공 여부
    message: string,         // 상태 메시지
    [추가 정보]: ...,        // 함수별 추가 메타데이터
    timestamp: number        // 실행 시간
  }
}
```

### 사용 방법

**✅ 올바른 사용:**
```javascript
const result = await components.getLocalComponents();
const componentsArray = result.data;  // ← result.data로 배열 접근!

for (const comp of componentsArray) {
  console.log(comp.name);
}

console.log(`총 ${result.meta.componentCount}개 컴포넌트`);
```

**❌ 잘못된 사용:**
```javascript
const componentsArray = await components.getLocalComponents();
for (const comp of componentsArray) { }  // ❌ 에러: not iterable
```

### 함수별 반환값 구조

| 함수 | data 타입 | meta 추가 정보 |
|------|----------|--------------|
| `getLocalComponents()` | Array | componentCount |
| `createComponentInstance()` | Object | instanceId, componentKey, position |
| `getInstanceOverrides()` | Object | sourceInstanceId, overrideCount |
| `setInstanceOverrides()` | Object | (unchanged - command only) |

## Tools (4 Functions)

### 1. Get Local Components

```javascript
const components = require('./.claude/skills/figma-components/scripts/figma_client.js');

const result = await components.getLocalComponents();
console.log(result.data);  // ← result.data로 배열 접근!
// [
//   { key: "abc123", name: "Button/Primary", description: "..." },
//   { key: "def456", name: "Button/Secondary", description: "..." },
//   ...
// ]

console.log(result.meta.componentCount);  // 컴포넌트 개수
```

**Returns:** `{ data: Array, meta: object }`
- `data` - Array of all local components in the file
  - `key` - Component key (used for creating instances)
  - `name` - Component name
  - `description` - Component description
- `meta.componentCount` - Total number of components
- `meta.message` - Status message

### 2. Create Component Instance

```javascript
const result = await components.createComponentInstance('abc123', 100, 200);
console.log(result.data);  // ← result.data로 객체 접근!
// { id: "1:456", type: "INSTANCE", name: "Button/Primary", ... }

console.log(result.meta.instanceId);  // 생성된 인스턴스 ID
console.log(result.meta.position);    // { x: 100, y: 200 }
```

**Parameters:**
- `componentKey` (string) - Component key from getLocalComponents()
- `x` (number) - X position
- `y` (number) - Y position

**Returns:** `{ data: object, meta: object }`
- `data` - Created instance node information
- `meta.instanceId` - Created instance node ID
- `meta.componentKey` - Component key used
- `meta.position` - Position where instance was created

### 3. Get Instance Overrides

```javascript
// Get overrides from selected instance
const result = await components.getInstanceOverrides();
console.log(result.data);  // ← result.data로 overrides 객체 접근!
// {
//   "text-property-1": "Button Text",
//   "visibility-layer-2": true,
//   ...
// }

console.log(result.meta.sourceInstanceId);  // "1:456"
console.log(result.meta.overrideCount);     // 2

// Get overrides from specific instance
const result2 = await components.getInstanceOverrides('1:456');
console.log(result2.data);  // overrides 객체
```

**Parameters:**
- `nodeId` (string, optional) - Instance node ID (uses selection if not provided)

**Returns:** `{ data: object, meta: object }`
- `data` - Object with all override values
- `meta.sourceInstanceId` - Source instance node ID
- `meta.overrideCount` - Number of overrides
- `meta.message` - Status message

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
const result = await components.getLocalComponents();
const allComponents = result.data;  // ← result.data로 배열 접근!

console.log(`Found ${result.meta.componentCount} components`);

// 2. Find specific component
const button = allComponents.find(c => c.name.includes('Button/Primary'));
console.log('Found:', button.name, 'Key:', button.key);

// 3. Create instance
const instanceResult = await components.createComponentInstance(button.key, 100, 100);
console.log('Created instance:', instanceResult.meta.instanceId);
console.log('Position:', instanceResult.meta.position);
```

**Workflow 2: Override propagation**
```javascript
// 1. Get overrides from source (e.g., customized instance)
const result = await components.getInstanceOverrides('source-instance-id');
const overrides = result.data;  // ← result.data로 overrides 객체 접근!

console.log('Source overrides:', overrides);
console.log(`Found ${result.meta.overrideCount} overrides`);

// 2. Apply to multiple targets
const targets = ['target-1', 'target-2', 'target-3'];
await components.setInstanceOverrides(result.meta.sourceInstanceId, targets);
console.log('Overrides applied to', targets.length, 'instances');
```

**Workflow 3: Batch instance creation**
```javascript
// 1. Get component key
const result = await components.getLocalComponents();
const comps = result.data;  // ← result.data로 배열 접근!
const card = comps.find(c => c.name === 'Card/Default');

console.log(`Creating instances from ${result.meta.componentCount} available components`);

// 2. Create grid of instances
for (let i = 0; i < 3; i++) {
  for (let j = 0; j < 3; j++) {
    const instanceResult = await components.createComponentInstance(
      card.key,
      i * 300,
      j * 400
    );
    console.log(`Created: ${instanceResult.meta.instanceId}`);
  }
}
console.log('Created 9 instances in a 3x3 grid');
```

## Error Handling

**"componentsArray is not iterable"**
- **원인:** `result`를 직접 반복하려고 함
- **수정:** `const componentsArray = result.data;`로 변경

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

**"Unknown property 'componentCount'"**
- **원인:** `result.componentCount`를 직접 접근하려고 함
- **수정:** `result.meta.componentCount`로 접근

## Notes

- Component keys are unique identifiers (format: "abc123def456...")
- Instance overrides include text, visibility, and other properties
- Override propagation maintains component connection
- Local components only (not from libraries)
- Instance creation uses component's default size
