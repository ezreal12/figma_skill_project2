# 🧠 브레인스토밍 세션 - Figma 스킬 타임아웃 & 세션 관리 문제

**목표:** 최적의 해결책 찾기 (구현 가능성 + 실제 효과 + 유지보수성 종합 고려)

---

## 🔄 Phase 1: 핵심 질문 재검토

### Q1: 타임아웃 문제의 진짜 원인은 무엇인가?

#### 가설 1A: Figma 플러그인이 명령을 처리하지 못함
**증거:**
- `scan_nodes_by_types` 요청 → 응답 없음
- `set_text_content` 요청 → 응답 없음
- 다른 명령들도 같은 패턴

**검증 방법:**
```javascript
// 플러그인에 간단한 ping 명령 전송
await sending.sendCommandToFigma('ping', {});
// 응답 없음 = 플러그인 문제 확정
```

**만약 이것이 맞다면:**
- ✅ 타임아웃 시간 늘리기는 해결책 아님
- ✅ 스킬 개선도 근본 해결책 아님
- ❌ 플러그인 업데이트/재구성 필요

---

#### 가설 1B: 채널 라우팅 문제
**가능성:**
- WebSocket 서버가 메시지를 수신했지만 플러그인에 라우팅 안 함
- 채널명 대소문자 불일치
- 플러그인이 다른 채널에 연결됨

**검증 방법:**
```javascript
// WebSocket 서버 로그 확인
// "vudt5pln" 채널에 정말 플러그인이 연결되어 있는가?

// 플러그인 UI 확인
// 연결된 채널명이 정확한가?
```

**만약 이것이 맞다면:**
- ✅ 채널명 정규화 필요
- ✅ 연결 상태 확인 로직 필요
- ❌ 스킬 개선이 모든 것을 해결할 수 없음

---

#### 가설 1C: 명령 형식 불일치
**가능성:**
- 스킬에서 보내는 명령 형식이 플러그인이 기대하는 형식과 다름
- 파라미터 이름 다름
- 응답 형식이 스킬이 기대하는 형식과 다름

**검증 방법:**
```javascript
// 명령 메시지 로깅
console.log(JSON.stringify({
  type: 'message',
  channel: currentChannel,
  message: { id, command, params }
}, null, 2));

// 플러그인의 cursor-talk-to-figma-mcp 코드 검토
// command 명 정확한가? (scan_nodes_by_types vs scanNodesByTypes)
```

**만약 이것이 맞다면:**
- ✅ 명령 형식 표준화
- ✅ 명령명 대소문자 통일
- ✅ 파라미터 구조 검증

---

#### 가설 1D: 플러그인 버전 불일치
**가능성:**
- 설치된 플러그인이 스킬과 호환되는 버전이 아님
- 플러그인 업데이트 필요

**검증 방법:**
```bash
# 플러그인 버전 확인
# Figma 커뮤니티 플러그인 페이지에서 최신 버전 확인
# 로컬 설치된 플러그인 버전과 비교
```

---

### Q2: figma-modify-text의 설계 의도는 무엇인가?

#### 관찰 1: 의도적인 설계
```javascript
// figma-modify-text
function _setChannel(channel) { currentChannel = channel; }
function _setWebSocket(socket) { ws = socket; }
module.exports = { _setChannel, _setWebSocket }; // Private 함수만 export

// figma-scanning
async function joinChannel(channel) { /* ... */ }
module.exports = { joinChannel }; // Public 함수 export
```

**질문:** 왜 figma-modify-text만 다른가?

#### 가능성 A: 기술적 이유
- session manager와의 강한 결합도 의도
- WebSocket 공유를 위한 설계
- 메모리 효율성

**증거:**
```javascript
// figma-modify-text의 에러 메시지 (라인 139)
throw new Error('Not connected to Figma. Use figma-session-manager first.');
// ↑ 명시적으로 session manager 사용 강제
```

#### 가능성 B: 구현 누락
- 초기 개발자가 다른 스킬들처럼 joinChannel을 구현하지 않음
- 버그일 수도 있음

#### 가능성 C: 의도적 제외
- 특정 사용 사례에서만 필요해서 제외
- 나중에 추가하려고 했음

---

### Q3: 각 솔루션의 실제 효과는?

#### 솔루션 1 효과: figma-modify-text에 joinChannel 추가

**정말 타임아웃을 해결할까?**

시나리오:
```javascript
const text = require('figma-modify-text/scripts/figma_client.js');
await text.joinChannel('vudt5pln');  // 추가됨 (가정)
await text.setTextContent('1:366', 'New text');
```

**변화:**
- ❌ 플러그인이 응답하지 않으면 여전히 타임아웃
- ✅ 하지만 **원인 파악은 쉬워짐**
  - session manager를 거치지 않음
  - session manager 타임아웃이 아님을 확실히 함
  - 플러그인 문제임을 더 확실히 함

**결론:** joinChannel 추가 자체는 타임아웃을 해결하지 않지만, **원인 파악을 크게 단순화**

---

#### 솔루션 3 효과: 타임아웃 진단 로깅 강화

**정말 원인을 파악할까?**

```javascript
// 진단 로깅으로 볼 수 있는 정보

// Case A: 플러그인 응답 안 함
[DEBUG] Sending: set_text_content (30000ms)
[DEBUG] Channel: vudt5pln, WS: 1 (OPEN)
[DEBUG] Message sent successfully
[ERROR] TIMEOUT: set_text_content - Elapsed: 30011ms
[DIAGNOSTIC] WS state: 1 (still OPEN)
[DIAGNOSTIC] Pending requests: 1 (이 요청만 대기)
→ 결론: 플러그인이 응답하지 않음

// Case B: 채널 문제
[DEBUG] Sending: set_text_content (30000ms)
[DEBUG] Channel: vudt5pln, WS: 1 (OPEN)
[DEBUG] Message sent successfully
[ERROR] TIMEOUT: set_text_content - Elapsed: 30011ms
[DIAGNOSTIC] WS state: 1 (OPEN)
[DIAGNOSTIC] Pending requests: 1 (다른 요청도 대기)
→ 결론: 채널 전체가 응답하지 않음

// Case C: 명령 형식 문제
[DEBUG] Sending: set_text_content (30000ms)
[DEBUG] Channel: vudt5pln, WS: 1 (OPEN)
[DEBUG] Message sent successfully
[ERROR] TIMEOUT: set_text_content - Elapsed: 30011ms
[DIAGNOSTIC] WS state: 1 (OPEN)
[DIAGNOSTIC] Pending requests: 0 (요청이 사라짐)
→ 결론: 플러그인이 요청을 처리했지만 응답 형식이 다름
```

**결론:** 진단 로깅은 **매우 효과적**으로 원인을 파악할 수 있음

---

### Q4: 현재 시스템에 의존하는 코드가 있는가?

#### 고려사항 1: 기존 세션 매니저 사용자
```javascript
// 누군가 이렇게 사용 중일 수 있음
const session = require('figma-session-manager/scripts/figma_client.js');
await session.joinChannel('my-channel');

const text = require('figma-modify-text/scripts/figma_client.js');
// figma-modify-text가 session의 WebSocket을 공유한다고 기대
```

**영향:**
- figma-modify-text에 joinChannel을 추가하면, session manager와 독립적이 됨
- 기존 코드는 여전히 작동하지만, 새로운 WebSocket 연결 생성
- 메모리 사용 증가

#### 고려사항 2: 문서에서 강조한 것
- 이전 문서에서 **"session manager를 먼저 사용하라"**고 강조함
- figma-modify-text 사용자가 이를 따를 가능성 높음

---

## 🎯 Phase 2: 통합 솔루션 설계

### 아이디어 1: 3단계 통합 접근 (권장 ⭐⭐⭐)

**단계 1: 진단 로깅 강화 (즉시 효과)**
```
목표: 정확한 문제 원인 파악
수행: 모든 스킬 sendCommandToFigma에 디버그 로깅 추가
효과: "네트워크 느림"인지 "플러그인 응답 없음"인지 즉시 판명
비용: 낮음 (로깅 추가만)
```

**단계 2: joinChannel 표준화 (근본 해결)**
```
목표: 모든 스킬이 일관된 인터페이스 제공
수행: figma-modify-text 등 미지원 스킬에 joinChannel 추가
효과: 에이전트들이 독립적으로 각 스킬 사용 가능
비용: 중간 (파일 수정 필요)
```

**단계 3: 문서 명확화**
```
목표: "session manager는 선택사항"임을 명시
수행: README, SKILL.md 업데이트
효과: 에이전트들이 올바른 방식으로 스킬 사용
비용: 낮음 (문서 작성)
```

**장점:**
- ✅ 순차적 진행으로 각 단계의 효과 검증 가능
- ✅ 단계별로 피드백 반영 가능
- ✅ 위험성 최소화

---

### 아이디어 2: 진단 우선 접근 (더 현명한 순서)

**순서 변경:**

```
1. 진단 로깅 강화
   ↓ (실제 원인 파악)
2. 원인에 따른 대응
   - 플러그인 응답 없음 → 플러그인 상태 확인
   - 채널 라우팅 문제 → 채널 검증 로직 추가
   - 명령 형식 불일치 → 명령 표준화
   - 버전 불일치 → 플러그인 업데이트
   ↓
3. joinChannel 표준화
   ↓
4. 문서 업데이트
```

**장점:**
- ✅ 근본 원인을 먼저 파악
- ✅ 불필요한 작업 제거 가능
- ✅ 더 효율적인 해결책 선택 가능

**예시 시나리오:**
```
만약 진단 로깅으로 알아낸 것:
"명령 형식 불일치"

그러면:
- figma-modify-text에 joinChannel 추가할 필요 없음
- 명령 형식만 수정하면 됨
- 시간 절약!
```

---

### 아이디어 3: 하이브리드 WebSocket 접근

**개념:**
```
기존 (문제):
┌─ figma-session-manager (WS 연결)
├─ figma-modify-text (WS 공유 시도 → 실패)
├─ figma-scanning (독립 WS 연결)
└─ figma-document-selection (독립 WS 연결)
   = 메모리 낭비, 관리 복잡

개선 (제안):
┌─ SharedWebSocketManager (단일 WS 연결 풀)
│  ├─ figma-modify-text ──→ 공유 WS 사용
│  ├─ figma-scanning ──────→ 공유 WS 사용
│  ├─ figma-document-selection → 공유 WS 사용
│  └─ 다른 스킬들 ────────→ 공유 WS 사용
```

**구현:**
```javascript
// shared-websocket-manager.js (신규)
class WebSocketManager {
  static ws = null;
  static currentChannel = null;

  static async connect() { /* ... */ }
  static async setChannel(channel) { /* ... */ }
  static send(message) { /* ... */ }
}

// figma-modify-text에서
const wsManager = require('../shared-websocket-manager');
async function setTextContent(nodeId, text) {
  await wsManager.setChannel(currentChannel);
  return wsManager.send('set_text_content', { nodeId, text });
}
```

**장점:**
- ✅ 단일 WebSocket 연결
- ✅ 메모리 효율적
- ✅ 중앙 집중식 관리

**단점:**
- ❌ 구현 복잡 (새 파일 생성, 모든 스킬 수정)
- ❌ 테스트 복잡도 증가
- ❌ 의존성 추가

---

### 아이디어 4: 점진적 마이그레이션 경로

**현재 상태 유지 + 새 방식 병행:**

```javascript
// figma-modify-text에 두 가지 사용 방식 지원

// 방식 1: 기존 (session manager 필수)
const session = require('figma-session-manager/scripts/figma_client.js');
await session.joinChannel('channel');
const text = require('figma-modify-text/scripts/figma_client.js');
// session의 _setChannel/_setWebSocket 호출됨
await text.setTextContent('1:366', 'New text');

// 방식 2: 새로운 (독립적)
const text = require('figma-modify-text/scripts/figma_client.js');
await text.joinChannel('channel');  // ← 새로 추가
await text.setTextContent('1:366', 'New text');
```

**구현:**
```javascript
// figma-modify-text (수정된 버전)
async function joinChannel(channel) {
  // 새로 추가된 함수
  currentChannel = channel;
  await connectToFigma();
  // ... 나머지 로직
}

// _setChannel은 유지 (기존 사용자를 위해)
function _setChannel(channel) {
  currentChannel = channel;
}

module.exports = {
  joinChannel,           // ← 새로 추가
  setTextContent,
  setMultipleTextContents,
  _setChannel,          // ← 유지 (하위호환성)
  _setWebSocket         // ← 유지 (하위호환성)
};
```

**장점:**
- ✅ 기존 코드 깨지지 않음
- ✅ 새로운 방식 병행 가능
- ✅ 점진적 마이그레이션 가능

**단점:**
- ❌ 두 가지 방식 모두 문서화 필요
- ❌ 코드 복잡도 증가

---

## 🧩 Phase 3: 메타 분석

### 타임아웃 문제의 패턴 분석

```
모든 명령에서 같은 패턴:
- 채널 조인: 성공 (5초 이내)
- 명령 전송: 성공 (즉시)
- 응답 대기: 실패 (30초 타임아웃)

이것은:
✅ 플러그인이 요청을 받지 못했음 (OR)
✅ 플러그인이 처리할 수 없음 (OR)
✅ 플러그인이 응답 메시지를 보내지 못함

의 명확한 신호
```

**가장 가능성 높은 순서:**
1. **Figma 플러그인이 명령을 처리하지 못함** (70%)
2. **명령 형식/이름 불일치** (15%)
3. **채널 라우팅 문제** (10%)
4. **플러그인 버전 불일치** (5%)

---

### figma-modify-text 불일치의 의미

```
의도적 설계가 명확하지만:
- 현재 코드에 joinChannel 구현은 없음
- session manager 종속도 명확함
- 그런데 session manager를 통해서도 실패함

결론:
이 스킬의 문제가 아니라
플러그인 자체의 문제일 가능성 높음
```

---

## 💥 Phase 4: 위험 평가

### 타임아웃의 근본 원인이 플러그인이라면

**만약:**
```
모든 스킬에 joinChannel을 추가하고
타임아웃 진단 로깅도 강화해도
여전히 30초 타임아웃 발생
```

**그러면:**
- ❌ 스킬 개선은 의미 없음
- ❌ 에이전트 개선도 의미 없음
- ✅ Figma 플러그인 상태 확인 필수

---

## 🎯 최종 권장사항

### 브레인스토밍 결론

**1. 진단이 먼저다**
- 로깅을 먼저 강화해서 정확한 원인 파악
- 추측으로 구현하면 낭비

**2. 플러그인 상태 확인이 병렬로**
- "Cursor Talk to Figma MCP" 플러그인이 정상인지 확인
- 버전, 연결 상태, 에러 메시지 등

**3. joinChannel 표준화는 필수**
- 플러그인이 정상이든 아니든
- 모든 스킬이 일관된 인터페이스를 제공해야 함
- figma-modify-text는 반드시 추가해야 함

**4. 점진적 마이그레이션**
- 기존 코드 깨지 않으면서
- 새로운 방식 병행

---

## 📋 우선순위 재정렬

### 즉시 실행 (병렬)

**Task A: 진단 로깅 강화** (30분)
```
모든 스킬 sendCommandToFigma에 추가:
- [DEBUG] 명령 전송 정보
- [DEBUG] WebSocket 상태
- [ERROR] TIMEOUT 원인 분석
```

**Task B: 플러그인 상태 확인** (10분)
```
- Figma 플러그인 실행 중인가?
- "vudt5pln" 채널에 연결되어 있는가?
- 플러그인 에러 메시지 있는가?
```

**Task C: figma-modify-text joinChannel 추가** (20분)
```
figma-scanning의 joinChannel 복사
기존 _setChannel 유지 (하위호환성)
```

### 2차 실행 (Task A/B 결과 후)

**Task D: 다른 스킬 확인**
```
figma-modify-geometry, auto-layout, components 등
joinChannel 지원 여부 확인
필요시 추가
```

**Task E: 문서 업데이트**
```
진단 결과 반영
타임아웃 문제의 정확한 원인 기술
대응 가이드 추가
```

---

## 🏁 브레인스토밍 종합 결론

### 가장 현명한 순서

```
1️⃣  진단 로깅 추가
    ↓ (원인 파악)
2️⃣  플러그인 상태 확인
    ↓ (실제 문제 파악)
3️⃣  figma-modify-text joinChannel 추가
    ↓ (스킬 표준화)
4️⃣  다른 스킬들 확인 및 수정
    ↓
5️⃣  문서 업데이트
```

**핵심 통찰:**
- 스킬을 개선하기 전에 **플러그인이 정상**인지 확인해야 함
- 진단 로깅이 없으면 원인 파악 불가능
- joinChannel 표준화는 **스킬 개선과 별개**로 필요
- 점진적 마이그레이션으로 기존 코드 보호

---

