# Figma Claude Skills - 구현 계획

## 목표
WebSocket 타임아웃 문제 해결: 각 스킬이 명시적으로 "join" 메시지를 WebSocket으로 전송

## 근본 원인
`_setChannel()` 함수가 socket.ts의 필수 채널 검증을 우회할 수 없음

## 솔루션
각 스킬에 `joinChannel()` 함수 추가 및 `_setChannel()` 업그레이드

---

## Task 1: figma-document-selection 수정

**목표:** 명시적 "join" 메시지 전송 기능 추가

**상세 요구사항:**

1. 모듈 상태 추적
   - `isChannelJoined` 플래그 추가

2. `joinChannel()` 함수 구현
   - WebSocket을 통해 "join" 타입 메시지 전송
   - socket.ts로부터의 응답 기다리기
   - 중복 join 방지 (이미 join했으면 스킵)
   - 타임아웃 처리 (5초)

3. `_setChannel()` 업그레이드
   - 기존: 로컬 변수만 설정
   - 개선: 자동으로 `joinChannel()` 호출
   - 에러 처리: join 실패해도 계속 진행 (수동 join 가능)

4. `sendCommandToFigma()` 개선
   - 첫 명령 전 자동으로 `joinChannel()` 호출
   - join 실패해도 명령 시도 (플러그인이 직접 join했을 수 있음)

5. 공개 API 추가
   - `module.exports`에 `joinChannel` 추가
   - 기존 함수들은 유지

**파일:** `.claude/skills/figma-document-selection/scripts/figma_client.js`

**변경량:** ~50줄 추가

**검증:**
- [ ] joinChannel() 함수가 올바르게 "join" 메시지 전송
- [ ] _setChannel() 호출 시 자동 join
- [ ] sendCommandToFigma() 전 자동 join 시도
- [ ] 기존 함수들 정상 작동 확인

---

## Task 2: figma-scanning 수정

**목표:** Task 1과 동일하게 명시적 "join" 메시지 전송 기능 추가

**상세 요구사항:**

Task 1과 동일한 방식으로 구현:
1. `isChannelJoined` 플래그 추가
2. `joinChannel()` 함수 구현
3. `_setChannel()` 업그레이드
4. `sendCommandToFigma()` 개선
5. 공개 API 추가

**파일:** `.claude/skills/figma-scanning/scripts/figma_client.js`

**변경량:** ~50줄 추가

**검증:**
- [ ] joinChannel() 함수 정상 작동
- [ ] _setChannel() 호출 시 자동 join
- [ ] sendCommandToFigma() 전 자동 join 시도
- [ ] 기존 함수들 정상 작동 확인

---

## Task 3: analyze_frame.js 수정

**목표:** 스킬들의 명시적 join 호출 추가

**상세 요구사항:**

1. 채널 조인 단계 추가
   - Session 1: figma-session-manager.joinChannel() → 기존
   - Session 2: figma-document-selection.joinChannel() → 새로 추가
   - Session 3: figma-scanning.joinChannel() → 새로 추가

2. Step 1b 단계 수정
   - 기존: doc._setChannel() / scanning._setChannel() 호출
   - 개선: doc.joinChannel() / scanning.joinChannel() 호출
   - 또는: _setChannel()은 이미 자동으로 join하므로 유지 가능

3. 주석 수정
   - 명시적 join이 이루어짐을 설명

**파일:** `/media/heesu/hdd1/figma_skill_project2/analyze_frame.js`

**변경량:** ~10줄 수정

**검증:**
- [ ] 스크립트가 타임아웃 없이 실행
- [ ] 모든 스킬이 명시적으로 join
- [ ] Figma 프레임 분석이 완료됨
- [ ] 콘솔 출력이 명확함

---

## 성공 기준

모든 Task 완료 후:

1. ✅ figma-document-selection이 명시적 "join" 메시지 전송
2. ✅ figma-scanning이 명시적 "join" 메시지 전송
3. ✅ analyze_frame.js 실행 시 타임아웃 없이 완료
4. ✅ Figma 프레임 정보 성공적으로 조회
5. ✅ 모든 기존 함수 정상 작동
6. ✅ 코드 리뷰 통과

---

## 예상 결과

```bash
$ node analyze_frame.js

🚀 Starting Figma Frame Analysis...

📍 Step 1: Joining channel "e1fn5n2x"...
[INFO] Connected to Figma WebSocket server
✅ Connected to channel: e1fn5n2x

📍 Step 2: Retrieving document structure...
[INFO] Connected to Figma WebSocket
✅ Document loaded: [Design Name]
   Pages: 5

📍 Step 3: Focusing on frame (ID: 1:71)...
✅ Frame selected

📍 Step 4: Analyzing frame structure...
✅ Frame name: [Frame Name]
   Position: (x, y)
   Size: 800x600

📍 Step 5: Scanning frame content...
✅ Found 5 text nodes
✅ Found 8 rectangles
...

✅ Analysis complete!
```

---

## 리스크 및 대응

| 리스크 | 영향 | 대응 |
|--------|------|------|
| 기존 함수 깨짐 | High | 철저한 코드 리뷰 |
| join 중복 호출 | Low | 중복 방지 로직 추가 |
| 타임아웃 여전히 발생 | High | 근본 원인 재확인 (가설 검증됨) |
| WebSocket 에러 | Medium | 에러 로깅 추가 |

---

## 타임라인

- Task 1: ~20분
- Task 1 코드 리뷰: ~5분
- Task 2: ~20분
- Task 2 코드 리뷰: ~5분
- Task 3: ~5분
- Task 3 코드 리뷰: ~5분
- 최종 검증: ~5분

**총 예상 시간:** ~65분

---

## 중요 노트

1. **socket.ts와 server.ts는 수정하지 않음**
   - 원본 코드 존중
   - 오직 스킬 코드만 수정

2. **가설 검증 완료**
   - hypothesis_test.js에서 "join" 메시지 유효성 확인됨
   - 따라서 구현은 반드시 성공해야 함

3. **기존 기능 유지**
   - _setChannel() 호출 패턴 유지 (자동 join 수행)
   - module.exports의 공개 API 유지

4. **오류 처리**
   - join 실패해도 명령 시도 (플러그인이 이미 join했을 수 있음)
   - 타임아웃 처리 철저히
   - 에러 로깅 추가

---

**계획 작성자:** Systematic Debugging Phase 4
**기반:** COMPREHENSIVE_ANALYSIS_REPORT.md
**검증 상태:** ✅ 가설 검증 완료
