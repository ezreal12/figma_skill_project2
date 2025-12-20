# Figma Skills - 심각한 문제 분석

**분석일**: 2024-12-19
**상태**: 🔴 Critical

---

## 🚨 발견된 2가지 주요 문제

### 문제 1️⃣: 스킬 간 일관성 부족 - joinChannel() 지원 불일치

#### 현황
- **joinChannel() 지원하는 스킬**:
  - ✅ figma-document-selection
  - ✅ figma-scanning

- **joinChannel() 미지원하는 스킬** (다수):
  - ❌ figma-modify-text
  - ❌ figma-modify-colors
  - ❌ figma-delete-nodes
  - ❌ figma-annotations
  - ❌ figma-auto-layout
  - ❌ figma-components
  - ❌ figma-prototyping
  - ❌ figma-styles-export
  - ❌ figma-create-elements
  - ❌ figma-modify-geometry

#### 대신 이들이 사용하는 방식
```javascript
// figma-modify-text 등이 내보내는 것:
module.exports = {
  setTextContent,
  setMultipleTextContents,
  _setChannel,        // session-manager만 호출 가능
  _setWebSocket
};
```

#### 결과
- **테스트에서 실패함**: test-scenario-1-5.js에서 figma-modify-text가 joinChannel() 지원하지 않음
- **강제 의존성**: figma-session-manager를 반드시 먼저 사용해야 함
- **내 문서화가 거짓**: "각 스킬이 독립적으로 joinChannel()을 호출할 수 있다" ❌

---

### 문제 2️⃣: joinChannel() 타임아웃 설정 부족

#### 현황 (figma-session-manager/SKILL.md:152)
```javascript
const timeout = setTimeout(() => {
  if (pendingRequests.has(id)) {
    pendingRequests.delete(id);
    reject(new Error('Join channel request timed out'));
  }
}, 5000);  // 🔴 단 5초만!
```

#### 문제
- 5초는 **너무 짧음** - Figma 플러그인 응답이 더 오래 걸릴 수 있음
- **고정값**: 사용자가 조정할 수 없음
- **불명확한 실패**: 타임아웃이 "응답 지연" 때문인지 "연결 불가"때문인지 알 수 없음

#### 테스트에서의 증거
```
● Bash(timeout 30 node test-scenario-1-4.js)
  ⎿  Error: Exit code 143
     Command timed out after 2m 0s Terminated

● Bash(timeout 15 node test-scenario-1-4-debug.js)
  ⎿  Error: Exit code 143
     Command timed out after 2m 0s Terminated
```

- 2분 타임아웃 후에도 응답 없음 → **단순 지연 아니라 연결 불가**
- scanNodesByTypes() 함수에서 응답 없음

---

## 📊 근본 원인 분석

### 왜 이렇게 설계됨?

각 스킬이 **독립적인 WebSocket 연결 + 채널 상태**를 가지므로:

1. **figma-session-manager 방식** (중앙 집중식 - 미작동):
   ```
   session-manager --joinChannel--> Channel State
   modify-text -----(공유 불가)-----> ❌ Error: "Must join channel"
   ```

2. **현재 설계** (분산식 - 부분 작동):
   ```
   figma-document-selection --joinChannel--> 자체 Channel State ✅
   figma-modify-text --------_setChannel--> session-manager 의존 ❌
   figma-scanning -----------joinChannel--> 자체 Channel State ✅
   ```

### 일관성이 없는 이유

1. 스킬들이 **다른 시점에 개발**됨
2. **포드(pod) 단위로 개발**되어 공통 표준 없음
3. figma-scanning만 "Auto-join" 기능 추가됨 (다른 스킬은 미지원)

---

## ✅ 해결 방안

### 방안 1️⃣: 모든 스킬에 일관된 joinChannel() 추가 (권장)

**작업:**
1. figma-session-manager의 joinChannel() 로직을 공통 함수화
2. **모든** figma 스킬의 figma_client.js에 추가:
   - figma-modify-text
   - figma-modify-colors
   - figma-delete-nodes
   - figma-annotations
   - figma-auto-layout
   - figma-components
   - figma-create-elements
   - figma-modify-geometry
   - figma-prototyping
   - figma-styles-export

3. joinChannel() 타임아웃 개선:
   ```javascript
   // 현재: 5초 고정
   async function joinChannel(channel, timeoutMs = 15000) {
     // ...
     const timeout = setTimeout(() => {
       reject(new Error(`Join channel request timed out after ${timeoutMs}ms`));
     }, timeoutMs);
   }
   ```

4. 모든 스킬의 module.exports에 추가:
   ```javascript
   module.exports = {
     setTextContent,
     setMultipleTextContents,
     joinChannel,        // 추가!
     _setChannel,
     _setWebSocket
   };
   ```

**장점:**
- ✅ 모든 스킬이 일관된 API 제공
- ✅ session-manager 의존성 제거
- ✅ 사용자가 각 스킬 독립적으로 사용 가능

**단점:**
- 여러 파일 수정 필요

### 방안 2️⃣: 타임아웃 설정만 개선

**작업:**
1. 모든 joinChannel() 타임아웃을 5초 → 30초로 변경
2. 사용자 정의 타임아웃 지원 추가

**장점:**
- 작은 변경

**단점:**
- 근본적인 불일치 해결 안 됨
- figma-modify-text 등은 여전히 joinChannel() 미지원

---

## 🎯 권장 조치

1. **즉시**: 방안 1️⃣ 구현
   - 모든 figma 스킬에 joinChannel() 추가
   - 타임아웃을 30초로 변경 (또는 옵션화)

2. **병행**: 문서 업데이트
   - 실제 기능에 맞게 수정
   - "각 스킬이 독립적으로 joinChannel() 지원" ✅ 보장

3. **검증**: 테스트
   - test-scenario-1-4.js (scanNodesByTypes) 재시도
   - test-scenario-1-5.js (figma-modify-text) 재시도

---

## 📋 구현 체크리스트

### 각 스킬에 수행할 작업

```javascript
// Before: figma-modify-text/scripts/figma_client.js
module.exports = {
  setTextContent,
  setMultipleTextContents,
  _setChannel,
  _setWebSocket
};

// After:
async function joinChannel(channel, timeoutMs = 15000) {
  // figma-session-manager의 구현 복제
  // 타임아웃을 timeoutMs 파라미터로 설정
}

module.exports = {
  setTextContent,
  setMultipleTextContents,
  joinChannel,        // 추가!
  _setChannel,
  _setWebSocket
};
```

### 영향받는 파일 (10개)

1. `.claude/skills/figma-modify-text/scripts/figma_client.js`
2. `.claude/skills/figma-modify-colors/scripts/figma_client.js`
3. `.claude/skills/figma-delete-nodes/scripts/figma_client.js`
4. `.claude/skills/figma-annotations/scripts/figma_client.js`
5. `.claude/skills/figma-auto-layout/scripts/figma_client.js`
6. `.claude/skills/figma-components/scripts/figma_client.js`
7. `.claude/skills/figma-create-elements/scripts/figma_client.js`
8. `.claude/skills/figma-modify-geometry/scripts/figma_client.js`
9. `.claude/skills/figma-prototyping/scripts/figma_client.js`
10. `.claude/skills/figma-styles-export/scripts/figma_client.js`

### 타임아웃 설정 변경 대상 (11개)

모든 figma 스킬의 joinChannel() 타임아웃:
- 현재: 5000ms
- 변경: 15000ms (또는 30000ms)

---

## 결론

내 초기 문서화가 **잘못된 정보를 제공했습니다**:
- ❌ "각 스킬이 독립적으로 joinChannel()을 지원" → 실제로는 일부 스킬만 지원
- ❌ "figma-session-manager는 선택사항" → 실제로는 대부분의 스킬에서 필수

**다른 에이전트들의 실패 이유**:
1. 문서가 잘못되었음 (내 책임)
2. 스킬 구현이 불일치함 (개발 문제)
3. 타임아웃이 너무 짧음 (설정 문제)

**해결 우선순위**:
1. 🔴 모든 스킬에 joinChannel() 추가 (구현 일관성)
2. 🟠 타임아웃 값 증가 (안정성)
3. 🟡 문서 재작성 (정확성)
