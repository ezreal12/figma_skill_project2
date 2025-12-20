# 🛠️ Figma 스킬 타임아웃 문제 - 상세 구현 계획

**계획 생성일:** 2025-12-20
**총 예상 시간:** 70분 (필수) + 60분 (선택)
**우선순위:** 🔴 매우 높음

---

## 📋 Executive Summary

### 근본 원인
10개 스킬의 `sendCommandToFigma()` 함수에서 `connectToFigma()` 호출 시 **await를 빠뜨림**으로 인한 **Race Condition** 발생.

### 영향 범위
- ❌ **10개 스킬:** Race Condition으로 인한 타임아웃/불안정
- ✅ **3개 스킬:** 정상 작동

### 해결책
- **Phase 1:** 10개 스킬에 `await` 추가 (각 1줄 수정)
- **Phase 2:** figma-modify-text에 `joinChannel()` 함수 추가
- **Phase 3:** 기능 테스트
- **Phase 4:** 문서 업데이트

---

## 🚀 Phase 1: Race Condition 제거 (30분, 🔴 필수)

### 목표
모든 10개 버그 스킬의 `connectToFigma();` 앞에 `await` 추가

### 수정할 파일 목록

| # | 스킬 | 파일 | 라인 |
|---|------|------|------|
| 1 | figma-modify-text | `.claude/skills/figma-modify-text/scripts/figma_client.js` | 136 |
| 2 | figma-delete-nodes | `.claude/skills/figma-delete-nodes/scripts/figma_client.js` | 97 |
| 3 | figma-annotations | `.claude/skills/figma-annotations/scripts/figma_client.js` | 129 |
| 4 | figma-modify-colors | `.claude/skills/figma-modify-colors/scripts/figma_client.js` | 97 |
| 5 | figma-modify-geometry | `.claude/skills/figma-modify-geometry/scripts/figma_client.js` | 97 |
| 6 | figma-create-elements | `.claude/skills/figma-create-elements/scripts/figma_client.js` | 129 |
| 7 | figma-prototyping | `.claude/skills/figma-prototyping/scripts/figma_client.js` | 97 |
| 8 | figma-auto-layout | `.claude/skills/figma-auto-layout/scripts/figma_client.js` | 129 |
| 9 | figma-components | `.claude/skills/figma-components/scripts/figma_client.js` | 98 |
| 10 | figma-styles-export | `.claude/skills/figma-styles-export/scripts/figma_client.js` | 129 |

### 각 파일의 수정 패턴

**변경 전:**
```javascript
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  connectToFigma();  // ❌ await 없음
```

**변경 후:**
```javascript
async function sendCommandToFigma(command, params = {}, timeout = DEFAULT_TIMEOUT) {
  await connectToFigma();  // ✅ await 추가
```

### Phase 1 검증

**검증 명령:**
```bash
# 모든 파일에서 await connectToFigma()가 있는지 확인
for file in .claude/skills/figma-{modify-text,delete-nodes,annotations,modify-colors,modify-geometry,create-elements,prototyping,auto-layout,components,styles-export}/scripts/figma_client.js; do
  echo "=== $file ==="
  grep -n "await connectToFigma()" "$file" | head -1
done
```

**예상 결과:** 모든 파일에서 "await connectToFigma();"가 표시되어야 함

---

## 🔧 Phase 2: figma-modify-text 설계 통일 (20분, 🟠 높음)

### 목표
figma-modify-text에 `joinChannel()` 공개 함수 추가로 모든 스킬의 인터페이스 통일

### 작업: figma-modify-text에 joinChannel() 함수 추가

**파일:** `.claude/skills/figma-modify-text/scripts/figma_client.js`

**추가 위치:** 기존 `_setChannel()` 함수 바로 위

**추가 코드:**
```javascript
/**
 * Join a Figma channel
 * @param {string} channel - Channel name
 * @returns {Promise<void>}
 */
async function joinChannel(channel) {
  if (!channel) {
    throw new Error('Channel name required');
  }

  currentChannel = channel;

  await connectToFigma();
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('WebSocket not connected');
  }

  return new Promise((resolve, reject) => {
    const timeoutHandle = setTimeout(() => {
      console.error('[WARN] Channel join timeout, continuing anyway');
      resolve();
    }, 5000);

    ws.send(JSON.stringify({
      type: 'join',
      channel: currentChannel
    }));

    setTimeout(() => {
      clearTimeout(timeoutHandle);
      console.error('[INFO] Joined channel:', currentChannel);
      resolve();
    }, 100);
  });
}
```

### 추가 작업: module.exports 업데이트

**변경 전:**
```javascript
module.exports = {
  setTextContent,
  setMultipleTextContents,
  _setChannel,
  _setWebSocket
};
```

**변경 후:**
```javascript
module.exports = {
  joinChannel,              // ← 새로 추가
  setTextContent,
  setMultipleTextContents,
  _setChannel,              // ← 유지 (하위호환성)
  _setWebSocket             // ← 유지 (하위호환성)
};
```

### Phase 2 검증

**검증 명령:**
```bash
# joinChannel 함수가 있는지 확인
grep -n "async function joinChannel" .claude/skills/figma-modify-text/scripts/figma_client.js

# module.exports에 joinChannel이 있는지 확인
grep -A 5 "module.exports" .claude/skills/figma-modify-text/scripts/figma_client.js | grep joinChannel
```

---

## ✅ Phase 3: 기능 테스트 (20분, 🔴 필수)

### 테스트 1: figma-modify-text 독립 실행

**테스트 파일:** `.claude/skills/figma-modify-text/test-phase3.js`

```javascript
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');

async function test() {
  try {
    console.log('🧪 Testing figma-modify-text with new joinChannel()...');
    
    // Step 1: joinChannel 호출
    console.log('  Step 1: Joining channel...');
    await text.joinChannel('vudt5pln');
    console.log('  ✅ Channel joined successfully');

    // Step 2: 텍스트 수정
    console.log('  Step 2: Setting text content...');
    const result = await text.setTextContent('1:366', 'Phase 3 Test - ' + new Date().toISOString());
    console.log('  ✅ Text updated successfully');

    console.log('\n✅ PASS: figma-modify-text now works independently!\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ FAIL:', err.message);
    process.exit(1);
  }
}

test();
```

**실행:**
```bash
node .claude/skills/figma-modify-text/test-phase3.js
```

**예상 결과:** ✅ PASS

---

### 테스트 2: figma-scanning 검증

**테스트 파일:** `.claude/skills/figma-scanning/test-phase3.js`

```javascript
const scanning = require('./.claude/skills/figma-scanning/scripts/figma_client.js');

async function test() {
  try {
    console.log('🧪 Testing figma-scanning after Race Condition fix...');
    
    await scanning.joinChannel('vudt5pln');
    console.log('  ✅ Channel joined');

    const info = await scanning.getNodeInfo('1:366');
    console.log('  ✅ Node info retrieved');

    console.log('\n✅ PASS: figma-scanning works correctly\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ FAIL:', err.message);
    process.exit(1);
  }
}

test();
```

---

### 테스트 3: 안정성 테스트 (반복 실행)

**테스트 파일:** `.claude/skills/figma-modify-text/test-phase3-repeat.js`

```javascript
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');

async function repeatTest() {
  const iterations = 5;
  let passed = 0;
  
  for (let i = 1; i <= iterations; i++) {
    try {
      console.log(`  Iteration ${i}/${iterations}...`);
      await text.joinChannel('vudt5pln');
      await text.setTextContent('1:366', `Repeat test iteration ${i}`);
      console.log(`    ✅ Success`);
      passed++;
    } catch (err) {
      console.error(`    ❌ Failed: ${err.message}`);
    }
  }

  console.log(`\n${passed}/${iterations} iterations passed`);
  process.exit(passed === iterations ? 0 : 1);
}

repeatTest();
```

---

## 📚 Phase 4: 문서 업데이트 (30분, 🟢 선택)

### 작업 4-1: README.md에 기술 배경 추가

**추가 섹션 위치:** README.md의 "Troubleshooting" 섹션 뒤

**추가 내용:**
```markdown
## 🔧 기술적 배경: Race Condition 해결

### 왜 타임아웃이 발생했나?

모든 Figma 스킬은 WebSocket을 통해 플러그인과 통신합니다. JavaScript의 비동기 프로그래밍에서 흔한 실수가 이 프로젝트에서도 발생했습니다.

### 버그: await 빼먹음

```javascript
// ❌ 버그 있는 코드 (수정 전)
async function sendCommandToFigma(command, params = {}) {
  connectToFigma();  // ← await 없음! 

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma');
  }
  // Race condition: ws가 null일 수 있음
}
```

### 수정: await 추가

```javascript
// ✅ 수정된 코드
async function sendCommandToFigma(command, params = {}) {
  await connectToFigma();  // ← await 추가

  if (!ws || ws.readyState !== WebSocket.OPEN) {
    throw new Error('Not connected to Figma');
  }
  // 안정적: ws는 반드시 OPEN
}
```

### 2025-12-20 수정사항

- **10개 스킬 수정:** Race Condition 제거 (await 추가)
- **figma-modify-text 개선:** joinChannel() 함수 추가
- **3개 스킬:** 이미 정상 작동 중 (await 있음)
```

---

### 작업 4-2: 각 SKILL.md 업데이트 (예: figma-modify-text)

**파일:** `.claude/skills/figma-modify-text/SKILL.md`

**추가 섹션:**
```markdown
## 독립적 사용 (2025-12-20 신기능)

figma-modify-text는 이제 session manager 없이도 독립적으로 사용 가능합니다.

### 방법 1: 독립 사용 (권장)

```javascript
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');

// 채널 입장
await text.joinChannel('your-channel-id');

// 텍스트 수정
await text.setTextContent('1:366', 'New text');

// 여러 노드 동시 수정
await text.setMultipleTextContents([
  { nodeId: '1:366', content: 'Text 1' },
  { nodeId: '2:450', content: 'Text 2' }
]);
```

### 방법 2: Session Manager 사용 (기존 방식 호환)

```javascript
const session = require('./.claude/skills/figma-session-manager/scripts/figma_client.js');
const text = require('./.claude/skills/figma-modify-text/scripts/figma_client.js');

await session.joinChannel('your-channel-id');
await text.setTextContent('1:366', 'New text');
```
```

---

## 📊 최종 검증 및 성공 기준

### 성공 기준 체크리스트

```
✅ Code Level
  ☐ Phase 1: 모든 10개 파일에 await 추가 확인
  ☐ Phase 1: grep으로 수정 검증
  ☐ Phase 2: figma-modify-text에 joinChannel() 추가 확인
  ☐ Phase 2: module.exports에 joinChannel 등재 확인

✅ Functional Level
  ☐ Phase 3: figma-modify-text 독립 테스트 통과
  ☐ Phase 3: figma-scanning 검증 통과
  ☐ Phase 3: 반복 테스트 5회 이상 통과 (타임아웃 없음)

✅ Documentation Level
  ☐ Phase 4: README.md 기술적 배경 추가
  ☐ Phase 4: figma-modify-text SKILL.md 업데이트
  ☐ Phase 4: 나머지 스킬 SKILL.md 업데이트
```

---

## ⏱️ 시간 배분

| Phase | 작업 | 예상 시간 | 필수 여부 |
|-------|------|---------|---------|
| 1 | 10개 파일 수정 | 15분 | 🔴 필수 |
| 1 | 검증 | 5분 | 🔴 필수 |
| 2 | figma-modify-text 수정 | 10분 | 🟠 높음 |
| 2 | 검증 | 5분 | 🟠 높음 |
| 3 | 테스트 작성 및 실행 | 20분 | 🔴 필수 |
| **합계** | **필수 작업** | **70분** | |
| 4 | 문서 업데이트 | 30분 | 🟢 선택 |
| **총계** | **전체** | **100분** | |

---

**상태:** 🟢 구현 준비 완료
**계획 작성자:** Claude Code  
**작성일:** 2025-12-20
