# 🧪 Figma 스킬 범용 테스트 시나리오 가이드

**작성일**: 2025-12-20
**문서 버전**: 1.0
**테스트 시나리오 총 개수**: 17개 (초급 7개 + 중급 6개 + 고급 4개)

---

## 📚 문서 개요

이 문서는 **모든 Figma 파일에 적용 가능한 범용 테스트 시나리오**를 제공합니다.

### 🎯 목적
- Figma 스킬들의 기능 검증
- 스킬 간 연결성 및 호환성 확인
- 실무 워크플로우 재현
- 단계적 학습 및 테스트 (초급 → 중급 → 고급)

### 📊 구성
- **초급 (Level 1)**: 단일 스킬 테스트 (7개)
- **중급 (Level 2)**: 2~3개 스킬 조합 (6개)
- **고급 (Level 3)**: 4개 이상 스킬 통합 (4개)

### ✅ 각 시나리오의 표준 구성
- 🎯 **목표**: 달성하려는 최종 결과
- 🔧 **사용 스킬**: 필요한 스킬 목록
- 📝 **단계별 절차**: 구체적 실행 순서
- ✔️ **검증 방법**: 성공 여부 확인 방법
- ⚠️ **예상 문제**: 발생 가능한 오류 및 해결법
- 📌 **예상 결과**: 완료 후 기대하는 상태

---

# 🟢 레벨 1: 초급 (단일 스킬 테스트)

## 개요
초급 레벨은 **단 1개의 스킬만 사용**하는 간단한 작업들입니다.
목표: 각 스킬의 기본 기능이 정상 작동하는지 검증

---

## Scenario 1-1: 문서 구조 조회

### 🎯 목표
Figma 문서의 전체 계층 구조를 파악하고 모든 프레임/페이지 목록 확인

### 🔧 사용 스킬
- `figma-document-selection` (문서 전체 트리 조회)

### 📝 단계별 절차
1. **문서 연결 확인**
   - Figma 파일이 열려 있는지 확인
   - 접근 권한이 있는지 확인

2. **문서 트리 조회**
   - `figma-document-selection` 스킬의 "문서 구조 읽기" 기능 사용
   - 최상위 레벨부터 전체 구조 출력

3. **정보 정리**
   - 페이지 목록 기록
   - 각 페이지의 프레임 개수 확인
   - 전체 요소 계층 관계 파악

### ✔️ 검증 방법
```
☑️ 모든 페이지가 조회되었는가?
☑️ 각 페이지의 프레임이 모두 나열되었는가?
☑️ 요소의 계층 관계(부모-자식)가 정확한가?
☑️ 예상된 모든 요소가 포함되었는가?
```

### ⚠️ 예상 문제
- **대규모 문서**: 1000개 이상의 요소가 있으면 응답 시간 지연
  - 해결: 특정 페이지만 조회하도록 필터링
- **깊은 계층**: 10단계 이상 중첩되면 가독성 저하
  - 해결: 계층 깊이 제한 옵션 사용

### 📌 예상 결과
```
Document: My Design System
├── Page: Colors
│   ├── Frame: Primary Colors
│   ├── Frame: Secondary Colors
│   └── Frame: Neutral Colors
├── Page: Components
│   ├── Frame: Buttons
│   ├── Frame: Cards
│   └── Frame: Inputs
└── Page: Layouts
    ├── Frame: Desktop Layout
    └── Frame: Mobile Layout
```

---

## Scenario 1-2: 특정 노드 정보 조회

### 🎯 목표
선택된 노드의 상세 정보(ID, 좌표, 크기, 타입, 스타일 등) 확인

### 🔧 사용 스킬
- `figma-document-selection` (노드 세부 정보 조회)

### 📝 단계별 절차
1. **대상 노드 선택**
   - 특정 텍스트 요소 선택 (예: "로그인" 버튼)
   - 또는 도형 요소 선택 (예: 파란색 박스)

2. **정보 조회**
   - `figma-document-selection` 스킬의 "노드 세부 정보" 기능 사용
   - 노드 ID, 이름, 타입 조회
   - 위치(X, Y), 크기(W, H) 확인
   - 채우기 색상, 스트로크, 불투명도 확인

3. **계층 정보 확인**
   - 부모 노드 확인
   - 형제 노드 목록 확인

### ✔️ 검증 방법
```
☑️ 노드 ID가 올바르게 반환되었는가?
☑️ 좌표와 크기가 Figma UI의 정보와 일치하는가?
☑️ 색상 정보가 정확히 표현되었는가? (RGB/RGBA)
☑️ 계층 관계가 정확한가?
```

### ⚠️ 예상 문제
- **선택되지 않은 요소**: 노드를 먼저 선택해야 함
  - 해결: `figma-document-selection`의 "포커스 변경" 기능으로 선택
- **숨겨진 요소**: 표시 여부(visibility) 정보 필요
  - 해결: 노드 정보에 visibility 필드 확인

### 📌 예상 결과
```
Node Details:
- ID: 1:123
- Name: "Login Button"
- Type: COMPONENT
- Position: X=100, Y=200
- Size: Width=120, Height=48
- Fill Color: RGB(0, 102, 255)
- Opacity: 1.0
- Parent: "Frame: Header"
- Children: 1 (TEXT node)
```

---

## Scenario 1-3: 모든 텍스트 노드 검색

### 🎯 목표
문서 내 모든 텍스트 요소를 검색하고 목록 작성

### 🔧 사용 스킬
- `figma-scanning` (텍스트 노드 전체 검색)

### 📝 단계별 절차
1. **텍스트 스캔 실행**
   - `figma-scanning` 스킬의 "텍스트 노드 검색" 기능 사용
   - 전체 문서에서 모든 TEXT 노드 추출

2. **결과 정리**
   - 텍스트별로 위치 정보 기록
   - 중복 텍스트 확인 (예: "확인"이 10개인 경우)
   - 텍스트 내용 카테고리화 (라벨, 버튼, 제목 등)

3. **통계 생성**
   - 전체 텍스트 노드 개수
   - 가장 많이 사용된 텍스트
   - 언어별 텍스트 분류 (영문, 한글 등)

### ✔️ 검증 방법
```
☑️ 예상되는 모든 텍스트가 검색되었는가?
☑️ 숨겨진 요소의 텍스트도 포함되었는가?
☑️ 텍스트 위치 정보가 정확한가?
☑️ 동일한 텍스트가 중복 기록되지 않았는가?
```

### ⚠️ 예상 문제
- **매우 많은 텍스트**: 1000개 이상의 텍스트 노드
  - 해결: 특정 페이지나 프레임으로 범위 제한
- **특수 문자**: 특정 문자가 검색되지 않을 수 있음
  - 해결: 정규식으로 검색 패턴 정의

### 📌 예상 결과
```
Text Nodes Found: 342
- "로그인" × 12 occurrences
- "확인" × 8 occurrences
- "취소" × 5 occurrences
- "저장" × 10 occurrences
- [More...]

Total Statistics:
- Korean text: 280
- English text: 62
- Numbers only: 18
```

---

## Scenario 1-4: 특정 타입 노드 필터링

### 🎯 목표
특정 노드 타입(RECTANGLE, FRAME, IMAGE, TEXT 등)만 필터링하여 검색

### 🔧 사용 스킬
- `figma-scanning` (타입별 노드 필터링)

### 📝 단계별 절차
1. **RECTANGLE 검색**
   - RECTANGLE 타입 노드 모두 검색
   - 결과 개수 및 위치 기록

2. **FRAME 검색**
   - FRAME 타입 노드 모두 검색
   - 페이지당 프레임 개수 분석

3. **IMAGE 검색**
   - IMAGE 타입 노드 모두 검색
   - 이미지 크기 및 위치 확인

4. **비교 분석**
   - 각 타입별 개수 비교
   - 타입별 분포도 작성

### ✔️ 검증 방법
```
☑️ RECTANGLE 필터가 정확하게 작동하는가?
☑️ FRAME 필터가 정확하게 작동하는가?
☑️ IMAGE 필터가 정확하게 작동하는가?
☑️ 다른 타입의 요소는 포함되지 않았는가?
☑️ 각 타입의 개수가 Figma UI의 정보와 일치하는가?
```

### ⚠️ 예상 문제
- **컴포넌트 vs RECTANGLE**: 컴포넌트가 RECTANGLE로 분류될 수 있음
  - 해결: COMPONENT 타입을 별도로 필터링

### 📌 예상 결과
```
Node Type Filter Results:

RECTANGLE: 156 nodes
├── Colors page: 45
├── Components page: 78
└── Layouts page: 33

FRAME: 23 nodes
├── Colors page: 9
├── Components page: 10
└── Layouts page: 4

IMAGE: 12 nodes
├── All in Layouts page: 12

TEXT: 342 nodes (별도 검색)
```

---

## Scenario 1-5: 단일 텍스트 수정

### 🎯 목표
특정 텍스트 노드의 내용을 변경하고 변경 사항 확인

### 🔧 사용 스킬
- `figma-modify-text` (텍스트 내용 변경)

### 📝 단계별 절차
1. **대상 텍스트 확인**
   - 변경할 텍스트 노드 식별
   - 예: "버튼" → "클릭하기"

2. **텍스트 수정**
   - `figma-modify-text` 스킬 사용
   - 노드 ID와 새로운 텍스트 입력
   - 변경 실행

3. **변경 확인**
   - Figma UI에서 텍스트 변경 확인
   - 레이아웃에 영향이 있는지 확인
   - 스크린샷 캡처

4. **되돌리기**
   - Ctrl+Z (또는 Cmd+Z)로 변경 취소
   - 원래 텍스트로 복원 확인

### ✔️ 검증 방법
```
☑️ 텍스트가 정확히 변경되었는가?
☑️ 다른 속성(크기, 색상, 폰트)은 유지되었는가?
☑️ 변경이 Figma에 즉시 반영되었는가?
☑️ 취소(Undo)가 정상 작동하는가?
```

### ⚠️ 예상 문제
- **너무 긴 텍스트**: 컨테이너를 벗어날 수 있음
  - 해결: 텍스트 크기나 컨테이너 크기 조정 필요
- **특수 문자**: 특정 문자가 깨질 수 있음
  - 해결: 인코딩 확인 (UTF-8)

### 📌 예상 결과
```
Before: "버튼"
After: "클릭하기"

✓ Text changed successfully
✓ Layout adjusted automatically
✓ No errors in console
```

---

## Scenario 1-6: 노드 색상 변경

### 🎯 목표
도형 또는 텍스트의 색상(채우기)을 다른 색상으로 변경

### 🔧 사용 스킬
- `figma-modify-colors` (RGB/RGBA 색상 설정)

### 📝 단계별 절차
1. **대상 노드 선택**
   - 색상을 변경할 도형 선택
   - 예: 파란 박스 → 빨간 박스

2. **색상값 준비**
   - 변경할 색상을 RGB 값으로 변환
   - 예: #FF0000 → RGB(255, 0, 0)
   - 필요시 투명도(Alpha) 설정

3. **색상 적용**
   - `figma-modify-colors` 스킬 사용
   - 노드 ID와 RGB 값 입력
   - 색상 변경 실행

4. **결과 확인**
   - Figma에서 색상 변경 확인
   - 획(stroke) 색상도 변경되었는지 확인
   - 스크린샷 캡처

### ✔️ 검증 방법
```
☑️ 색상이 정확히 변경되었는가?
☑️ RGB 값이 설정한 값과 일치하는가?
☑️ 투명도가 정확히 적용되었는가?
☑️ 다른 속성(크기, 위치)은 유지되었는가?
```

### ⚠️ 예상 문제
- **색상 그래디언트**: 단색이 아닌 그래디언트의 경우 적용 불가
  - 해결: 단색으로 변경 후 적용
- **색상 변수**: Figma 색상 변수를 사용하는 노드
  - 해결: 변수 대신 절대값으로 변경

### 📌 예상 결과
```
Before: RGB(0, 102, 255) - 파란색
After: RGB(255, 51, 51) - 빨간색

✓ Color changed successfully
✓ RGB values: R=255, G=51, B=51
✓ Opacity: 1.0 (fully opaque)
```

---

## Scenario 1-7: 스타일 및 색상 조회

### 🎯 목표
문서에 정의된 모든 디자인 스타일(색상, 텍스트, 효과)을 조회하고 정리

### 🔧 사용 스킬
- `figma-styles-export` (스타일 조회)

### 📝 단계별 절차
1. **스타일 조회**
   - `figma-styles-export` 스킬 사용
   - 색상 스타일 조회
   - 텍스트 스타일 조회
   - 효과 스타일 조회 (그림자, 흐림 등)
   - 그리드 스타일 조회

2. **스타일 정리**
   - 각 스타일 카테고리별 목록 작성
   - 스타일명과 속성값 기록
   - 사용 빈도 분석

3. **문서화**
   - 색상 팔레트 문서 생성
   - 타이포그래피 가이드 생성
   - 효과 가이드 생성

### ✔️ 검증 방법
```
☑️ 모든 색상 스타일이 조회되었는가?
☑️ 모든 텍스트 스타일이 조회되었는가?
☑️ 각 스타일의 속성값이 정확한가?
☑️ 스타일명(이름)이 명확한가?
```

### ⚠️ 예상 문제
- **미사용 스타일**: 정의되었지만 사용되지 않은 스타일
  - 해결: 사용 여부 필터링 옵션 제공
- **중복 스타일**: 비슷한 스타일이 여러 개
  - 해결: 스타일 통합 필요 - 수동 작업

### 📌 예상 결과
```
Design System Styles:

COLOR STYLES:
├── Primary: RGB(0, 102, 255)
├── Secondary: RGB(77, 153, 255)
├── Success: RGB(0, 204, 102)
├── Warning: RGB(255, 153, 51)
├── Error: RGB(255, 51, 51)
└── Neutral: RGB(102, 102, 102)

TEXT STYLES:
├── Heading 1: 32px, Bold, Primary
├── Heading 2: 24px, Bold, Primary
├── Body: 14px, Regular, Neutral
└── Caption: 12px, Regular, Secondary

Total Styles: 14
```

---

# 🟡 레벨 2: 중급 (복합 스킬 테스트)

## 개요
중급 레벨은 **2~3개 스킬을 조합**하여 보다 실무에 가까운 작업을 수행합니다.
목표: 스킬 간 연결성과 워크플로우 검증

---

## Scenario 2-1: 프레임 분석 및 정보 수집

### 🎯 목표
특정 프레임의 전체 구조를 파악하고 포함된 요소, 스타일, 색상 등을 종합 분석

### 🔧 사용 스킬
1. `figma-document-selection` (프레임 조회 및 요소 확인)
2. `figma-scanning` (프레임 내 텍스트/도형 검색)
3. `figma-styles-export` (스타일 확인)

### 📝 단계별 절차
1. **대상 프레임 식별**
   - `figma-document-selection`으로 프레임 목록 조회
   - 분석할 프레임 선택 (예: "Login Screen")

2. **프레임 내 TEXT 노드 검색**
   - `figma-scanning`으로 TEXT 타입 필터링
   - 프레임 내 모든 텍스트 목록 추출
   - 예: "로그인", "이메일", "비밀번호", "확인"

3. **프레임 내 도형 검색**
   - `figma-scanning`으로 RECTANGLE, ELLIPSE 검색
   - 각 도형의 위치, 크기 확인

4. **사용된 스타일 분석**
   - `figma-styles-export`로 색상 스타일 조회
   - 프레임에 사용된 색상 확인 (파란색, 회색, 흰색 등)
   - 텍스트 스타일 확인

5. **종합 분석 보고서 작성**
   - 프레임 전체 구조도 작성
   - 요소별 목록 정리
   - 사용된 색상/스타일 정리

### ✔️ 검증 방법
```
☑️ 모든 텍스트 요소가 식별되었는가?
☑️ 모든 도형이 올바르게 검색되었는가?
☑️ 사용된 색상이 정확히 파악되었는가?
☑️ 스타일 정보가 일관성 있게 정리되었는가?
☑️ 보고서의 정보가 Figma UI와 일치하는가?
```

### ⚠️ 예상 문제
- **중첩 그룹**: 프레임 내 그룹 구조가 복잡할 수 있음
  - 해결: 계층 깊이별로 분류하여 정리
- **숨겨진 요소**: 레이어 패널에서 숨겨진 요소도 검색됨
  - 해결: 가시성(visibility) 정보 별도 기록

### 📌 예상 결과
```
Frame Analysis Report: "Login Screen"

1. STRUCTURE:
   ├── Background (RECTANGLE, #FFFFFF)
   ├── Header
   │   ├── Title: "로그인" (TEXT)
   │   └── Subtitle: "계정에 로그인하세요" (TEXT)
   ├── Form
   │   ├── Email Input (GROUP)
   │   ├── Password Input (GROUP)
   │   └── Remember Me (CHECKBOX)
   └── Button: "확인" (COMPONENT)

2. COLORS USED:
   - Primary Blue: #0066FF
   - Text Dark: #333333
   - Background: #FFFFFF
   - Border: #CCCCCC

3. TEXT STYLES:
   - Heading 1: used in Title
   - Body: used in Form labels
   - Caption: used in Subtitle
```

---

## Scenario 2-2: 일괄 텍스트 변경 (다국어 번역)

### 🎯 목표
특정 텍스트를 일괄 검색하여 다른 텍스트로 변경 (예: 영어 → 한국어)

### 🔧 사용 스킬
1. `figma-scanning` (변경 대상 텍스트 검색)
2. `figma-modify-text` (텍스트 일괄 수정)

### 📝 단계별 절차
1. **변경 대상 검색: "Button"**
   - `figma-scanning`으로 "Button" 텍스트 모두 검색
   - 검색 결과: 12개 발견

2. **텍스트 일괄 변경: "Button" → "버튼"**
   - `figma-modify-text` 스킬의 배치 모드 사용
   - 12개 모두 일괄 변경
   - 변경 확인

3. **변경 대상 검색: "OK"**
   - `figma-scanning`으로 "OK" 텍스트 검색
   - 검색 결과: 8개 발견

4. **텍스트 일괄 변경: "OK" → "확인"**
   - `figma-modify-text` 배치 모드로 일괄 변경
   - 변경 확인

5. **변경 대상 검색: "Cancel"**
   - `figma-scanning`으로 "Cancel" 검색
   - 검색 결과: 5개 발견

6. **텍스트 일괄 변경: "Cancel" → "취소"**
   - 일괄 변경 및 확인

7. **최종 검증**
   - 모든 변경이 올바르게 적용되었는지 확인
   - 의도하지 않은 변경은 없는지 확인

### ✔️ 검증 방법
```
☑️ "Button"이 12개 모두 "버튼"으로 변경되었는가?
☑️ "OK"가 8개 모두 "확인"으로 변경되었는가?
☑️ "Cancel"이 5개 모두 "취소"로 변경되었는가?
☑️ 의도하지 않은 텍스트는 변경되지 않았는가?
   (예: "ButtonGroup"이 "버튼Group"으로 잘못 변경되지 않았는가?)
☑️ 변경 후 레이아웃이 깨지지 않았는가?
```

### ⚠️ 예상 문제
- **부분 문자열 변경**: "Button"이 "ButtonGroup"의 일부로도 포함될 수 있음
  - 해결: 정확한 단어 검색 옵션 사용 (정규식)
- **대소문자 구분**: "button"과 "Button"은 다르게 처리됨
  - 해결: 대소문자 무시 옵션 사용

### 📌 예상 결과
```
Translation Results:

"Button" → "버튼": 12/12 ✓
"OK" → "확인": 8/8 ✓
"Cancel" → "취소": 5/5 ✓

Total Changed: 25 text nodes
Changes Applied Successfully: ✓
No Layout Issues Detected: ✓
```

---

## Scenario 2-3: 색상 테마 적용

### 🎯 목표
특정 색상을 다른 색상으로 일괄 변경하여 테마 변경 시뮬레이션

### 🔧 사용 스킬
1. `figma-scanning` (특정 색상 도형 찾기)
2. `figma-modify-colors` (색상 일괄 변경)

### 📝 단계별 절차
1. **현재 색상 파악**
   - `figma-scanning`으로 파란색(#0066FF) 도형 검색
   - 사용 위치 및 개수 확인: 28개

2. **색상 변경: 파란색 → 빨간색**
   - `figma-modify-colors` 배치 모드 사용
   - 28개 노드의 색상을 #FF3333으로 변경
   - 변경 전후 스크린샷 비교

3. **추가 색상 변경: 회색 → 초록색**
   - `figma-scanning`으로 회색(#999999) 도형 검색
   - 발견: 15개
   - `figma-modify-colors`로 #00CC66으로 변경

4. **시각적 확인**
   - 전체 문서 미리보기
   - 색상 일관성 확인
   - 텍스트와 배경의 대비도 확인

5. **테마 검증**
   - 새로운 색상 테마가 일관성 있게 적용되었는가?
   - 모든 상호작용 요소가 업데이트되었는가?

### ✔️ 검증 방법
```
☑️ 파란색 도형 28개가 모두 빨간색으로 변경되었는가?
☑️ 회색 도형 15개가 모두 초록색으로 변경되었는가?
☑️ 텍스트 색상은 변경되지 않았는가? (선택적)
☑️ 변경된 색상이 RGB 값과 정확히 일치하는가?
☑️ 시각적으로 일관성 있는 테마인가?
```

### ⚠️ 예상 문제
- **부분 투명 색상**: 불투명도가 다른 색상
  - 해결: RGB만 변경하고 Alpha는 유지
- **그래디언트**: 단색이 아닌 그래디언트 색상
  - 해결: 스캔 시 제외하거나 별도 처리

### 📌 예상 결과
```
Color Theme Application Report:

Original Colors:
- Primary Blue (#0066FF): 28 nodes
- Secondary Gray (#999999): 15 nodes

New Colors Applied:
- Primary Blue → Primary Red (#FF3333): 28 nodes ✓
- Secondary Gray → Secondary Green (#00CC66): 15 nodes ✓

Visual Consistency: ✓
Text Contrast: ✓ (meets WCAG AA)
```

---

## Scenario 2-4: 간단한 와이어프레임 생성 (기초)

### 🎯 목표
모바일 로그인 화면의 기본 와이어프레임 생성

### 🔧 사용 스킬
1. `figma-create-elements` (프레임, 텍스트, 도형 생성)
2. `figma-modify-geometry` (위치, 크기 조정)

### 📝 단계별 절차
1. **모바일 프레임 생성**
   - `figma-create-elements`로 프레임 생성
   - 크기: 375×667px (iPhone SE)
   - 이름: "Mobile Login"

2. **헤더 섹션 생성**
   - 텍스트 "로그인" 추가
   - 위치: (20, 60), 크기: 335×40
   - 텍스트 크기: 28px, Bold

3. **서브타이틀 추가**
   - 텍스트 "계정에 로그인하세요" 추가
   - 위치: (20, 110), 크기: 335×24
   - 텍스트 크기: 14px, Regular, 회색

4. **이메일 입력 필드**
   - 배경 박스 생성 (RECTANGLE)
   - 위치: (20, 170), 크기: 335×48
   - 색상: #F5F5F5 (연회색)
   - 획: 1px, #CCCCCC
   - 레이블 텍스트 "이메일" 추가

5. **비밀번호 입력 필드**
   - 배경 박스 생성
   - 위치: (20, 236), 크기: 335×48
   - 색상: #F5F5F5
   - 획: 1px, #CCCCCC
   - 레이블 텍스트 "비밀번호" 추가

6. **로그인 버튼 생성**
   - 배경 박스 생성
   - 위치: (20, 312), 크기: 335×48
   - 색상: #0066FF (파란색)
   - 텍스트 "로그인" (흰색)

7. **회원가입 링크 추가**
   - 텍스트 "계정이 없으신가요? 가입하기"
   - 위치: (20, 400)
   - 텍스트 색상: #0066FF

8. **요소 정렬 및 간격 확인**
   - `figma-modify-geometry`로 최종 위치 미세 조정
   - 요소 간 일정한 간격 확보 (16px)

### ✔️ 검증 방법
```
☑️ 모바일 프레임이 올바른 크기(375×667)로 생성되었는가?
☑️ 모든 텍스트 요소가 추가되었는가?
☑️ 입력 필드와 버튼의 크기가 터치 가능한 크기(48px)인가?
☑️ 요소 간 간격이 일정하고 적절한가? (16px)
☑️ 색상이 일관성 있게 적용되었는가?
☑️ 텍스트 가독성이 충분한가?
```

### ⚠️ 예상 문제
- **좌표 계산 오류**: 수동으로 위치를 설정할 때 실수 가능
  - 해결: `figma-modify-geometry`로 최종 정렬
- **텍스트 오버플로우**: 길이가 긴 텍스트가 박스를 벗어날 수 있음
  - 해결: 텍스트 크기 조정 또는 박스 크기 확대

### 📌 예상 결과
```
Mobile Login Wireframe Created:

✓ Mobile Frame: 375×667px
✓ Header: "로그인" (28px, Bold)
✓ Email Input Field: 335×48px, #F5F5F5
✓ Password Input Field: 335×48px, #F5F5F5
✓ Login Button: 335×48px, #0066FF
✓ Signup Link: "계정이 없으신가요? 가입하기"

Visual Result:
[로그인]
계정에 로그인하세요

[이메일 입력 필드]
[비밀번호 입력 필드]
[로그인 버튼]

계정이 없으신가요? 가입하기
```

---

## Scenario 2-5: 컴포넌트 인스턴스 생성 및 커스터마이징

### 🎯 목표
기존 버튼 컴포넌트로부터 여러 인스턴스를 생성하고 개별적으로 커스터마이징

### 🔧 사용 스킬
1. `figma-components` (컴포넌트 인스턴스 생성, 오버라이드)
2. `figma-modify-text` (텍스트 변경)
3. `figma-modify-colors` (색상 변경)

### 📝 단계별 절차
1. **기존 버튼 컴포넌트 확인**
   - `figma-components`로 컴포넌트 목록 조회
   - "Primary Button" 컴포넌트 찾기
   - 컴포넌트 구조 확인 (배경 + 텍스트)

2. **인스턴스 1 생성: "저장" 버튼 (녹색)**
   - `figma-components`로 첫 번째 인스턴스 생성
   - 위치: (20, 100)
   - `figma-modify-text`로 텍스트 "저장" 설정
   - `figma-modify-colors`로 배경색 #00CC66 (초록색) 설정

3. **인스턴스 2 생성: "취소" 버튼 (회색)**
   - `figma-components`로 두 번째 인스턴스 생성
   - 위치: (180, 100)
   - `figma-modify-text`로 텍스트 "취소" 설정
   - `figma-modify-colors`로 배경색 #999999 (회색) 설정

4. **인스턴스 3 생성: "삭제" 버튼 (빨간색)**
   - `figma-components`로 세 번째 인스턴스 생성
   - 위치: (340, 100)
   - `figma-modify-text`로 텍스트 "삭제" 설정
   - `figma-modify-colors`로 배경색 #FF3333 (빨간색) 설정

5. **오버라이드 확인**
   - `figma-components`로 각 인스턴스의 오버라이드 정보 조회
   - 텍스트 오버라이드 확인
   - 색상 오버라이드 확인

6. **컴포넌트 업데이트 테스트**
   - 원본 컴포넌트의 크기를 변경
   - 3개 인스턴스가 모두 같은 크기로 업데이트되는지 확인
   - 인스턴스의 오버라이드(텍스트, 색상)는 유지되는지 확인

### ✔️ 검증 방법
```
☑️ 3개 인스턴스가 모두 생성되었는가?
☑️ 각 인스턴스의 텍스트가 다르게 설정되었는가?
☑️ 각 인스턴스의 색상이 다르게 설정되었는가?
☑️ 오버라이드 정보가 정확히 기록되었는가?
☑️ 컴포넌트 변경이 모든 인스턴스에 전파되는가?
☑️ 인스턴스의 오버라이드는 유지되는가?
```

### ⚠️ 예상 문제
- **순환 참조**: 컴포넌트가 다른 컴포넌트를 참조할 경우
  - 해결: 평면 구조 유지
- **오버라이드 충돌**: 같은 속성을 여러 번 오버라이드
  - 해결: 오버라이드 순서 명확히

### 📌 예상 결과
```
Button Component Instances Created:

Instance 1: "Save" Button
- Text: "저장"
- Background Color: #00CC66 (Green)
- Overrides: Text content, Fill color

Instance 2: "Cancel" Button
- Text: "취소"
- Background Color: #999999 (Gray)
- Overrides: Text content, Fill color

Instance 3: "Delete" Button
- Text: "삭제"
- Background Color: #FF3333 (Red)
- Overrides: Text content, Fill color

Component Update Test:
✓ All instances updated when component size changed
✓ All overrides maintained after update
```

---

## Scenario 2-6: 요소 배치 및 정렬 (오토 레이아웃)

### 🎯 목표
3개의 버튼을 자동 레이아웃으로 정렬하여 반응형 레이아웃 구성

### 🔧 사용 스킬
1. `figma-auto-layout` (레이아웃 설정)
2. `figma-modify-geometry` (요소 크기 미세 조정)

### 📝 단계별 절차
1. **정렬 대상 선택**
   - Scenario 2-5에서 생성한 3개 버튼 선택
   - (저장, 취소, 삭제)

2. **오토 레이아웃 활성화**
   - `figma-auto-layout`의 "레이아웃 모드 설정" 기능 사용
   - 모드: HORIZONTAL (가로 배열)

3. **패딩 설정**
   - `figma-auto-layout`으로 패딩 설정
   - 좌측: 16px, 우측: 16px, 상단: 8px, 하단: 8px

4. **간격 설정**
   - `figma-auto-layout`으로 항목 간 간격 설정
   - 간격: 10px (버튼과 버튼 사이)

5. **정렬 설정**
   - `figma-auto-layout`의 "축 정렬" 기능 사용
   - 주축 정렬: CENTER (중앙 정렬)
   - 교차축 정렬: CENTER

6. **크기 조정 모드 설정**
   - `figma-auto-layout`의 "크기 조정 모드" 설정
   - 너비: FIXED (고정)
   - 높이: HUG (내용에 맞추기)

7. **테스트**
   - 새로운 버튼 추가
   - 자동으로 정렬되는지 확인
   - 버튼 크기 변경
   - 레이아웃이 유지되는지 확인

### ✔️ 검증 방법
```
☑️ 오토 레이아웃이 정상 활성화되었는가?
☑️ 버튼들이 HORIZONTAL로 배열되었는가?
☑️ 패딩이 정확히 설정되었는가? (16px)
☑️ 간격이 정확히 설정되었는가? (10px)
☑️ 정렬이 중앙 정렬되었는가?
☑️ 새로운 요소 추가 시 자동으로 정렬되는가?
☑️ 요소 크기 변경 시 레이아웃이 유지되는가?
```

### ⚠️ 예상 문제
- **혼합 크기**: 버튼의 너비가 다를 수 있음
  - 해결: 크기 조정 모드 (FILL 또는 FIXED) 명확히
- **깊은 중첩**: 오토 레이아웃 내 오토 레이아웃
  - 해결: 계층 단순화

### 📌 예상 결과
```
Auto Layout Applied Successfully:

Before:
[저장] [취소] [삭제]  <- 수동 배치, 간격 일정하지 않음

After:
┌─────────────────────┐
│  [저장] [취소] [삭제]  │  <- 오토 레이아웃
│  10px  10px         │  <- 자동 간격
│  padding: 16px      │  <- 자동 패딩
└─────────────────────┘

New Button Added:
┌──────────────────────────────┐
│  [저장] [취소] [삭제] [완료]    │  <- 자동 추가됨
└──────────────────────────────┘
```

---

# 🔴 레벨 3: 고급 (완전한 워크플로우)

## 개요
고급 레벨은 **4개 이상의 스킬을 조합**하여 완전한 디자인 프로젝트를 수행합니다.
목표: 실제 프로덕션급 디자인 작업 시뮬레이션

---

## Scenario 3-1: 완전한 모바일 앱 와이어프레임 작성

### 🎯 목표
3개 화면(로그인, 홈, 프로필)의 완전한 모바일 와이어프레임 제작

### 🔧 사용 스킬
1. `figma-create-elements` (프레임, 요소 생성)
2. `figma-modify-geometry` (위치, 크기, 정렬)
3. `figma-auto-layout` (레이아웃 설정)
4. `figma-annotations` (주석 추가)
5. `figma-modify-text` (텍스트 설정)

### 📝 단계별 절차

#### 1️⃣ 로그인 화면 (Login Screen)
```
1. 프레임 생성: "Mobile - Login"
   - 크기: 375×667px
   - 배경색: #FFFFFF

2. 상단 공간 추가
   - 고정 높이: 80px (상태바 + 안전 영역)

3. 헤더 섹션
   - 제목: "로그인" (28px, Bold)
   - 부제: "계정에 로그인하세요" (14px, Regular, #666666)

4. 입력 폼
   - 이메일 레이블 + 입력 필드 (배경 #F5F5F5)
   - 비밀번호 레이블 + 입력 필드 (배경 #F5F5F5)
   - "비밀번호를 잊으셨나요?" 링크

5. 액션 버튼
   - "로그인" 버튼 (파란색 #0066FF)
   - "계정이 없으신가요? 가입하기" (링크 텍스트)
```

#### 2️⃣ 홈 화면 (Home Screen)
```
1. 프레임 생성: "Mobile - Home"
   - 크기: 375×667px

2. 상단 네비게이션 바
   - 좌측: "홈" (활성)
   - 중앙: "검색"
   - 우측: "설정"

3. 검색 바
   - 플레이스홀더: "상품 검색..."
   - 배경: #F5F5F5, 둥근 모서리

4. 상품 목록 (3개 카드)
   - 각 카드 구성:
     * 이미지 영역 (375×180px)
     * 상품명 (14px, Bold)
     * 가격 (16px, Bold, 빨강 #FF3333)
     * "장바구니" 버튼
   - 카드 간 간격: 12px

5. 화면 하단 탭 네비게이션
   - 홈 (활성)
   - 카테고리
   - 장바구니
   - 마이페이지
```

#### 3️⃣ 프로필 화면 (Profile Screen)
```
1. 프레임 생성: "Mobile - Profile"
   - 크기: 375×667px

2. 사용자 정보 섹션
   - 프로필 이미지 (80×80px, 원형)
   - 사용자명: "홍길동"
   - 이메일: "hong@example.com"

3. 설정 메뉴 (4개 항목)
   - "주문 내역" (아이콘 + 텍스트)
   - "위시리스트" (아이콘 + 텍스트)
   - "배송 주소" (아이콘 + 텍스트)
   - "공지사항" (아이콘 + 텍스트)
   - 각 항목 높이: 56px

4. 액션 영역
   - "로그아웃" 버튼 (회색 #999999)
   - "계정 삭제" 버튼 (빨강 #FF3333)
```

#### 4️⃣ 공통 레이아웃 적용
- 각 화면에 VERTICAL 오토 레이아웃 적용
- 패딩: 좌우 16px, 상하 8px
- 섹션 간 간격: 24px

#### 5️⃣ 주석 추가
```
각 요소에 설명 주석 추가:
- "입력 필드: 이메일 주소 입력, 유효성 검사 필요"
- "버튼: 터치 가능한 크기 48px 이상"
- "이미지: 375px 너비, 2x DPI 고려"
```

### ✔️ 검증 방법
```
☑️ 3개 화면이 모두 생성되었는가?
☑️ 모바일 사이즈(375×667)가 일관성 있는가?
☑️ 모든 텍스트 요소가 추가되었는가?
☑️ 입력 필드와 버튼이 터치 가능한 크기(48px)인가?
☑️ 오토 레이아웃이 모든 화면에 적용되었는가?
☑️ 색상이 일관성 있게 사용되었는가?
☑️ 주석이 명확하고 개발자 지향적인가?
☑️ 전체 화면 흐름이 논리적으로 일관성 있는가?
```

### ⚠️ 예상 문제
- **콘텐츠 길이**: 실제 텍스트보다 더 짧을 수 있음
  - 해결: 긴 텍스트 샘플 미리 생성
- **이미지 플레이스홀더**: 실제 이미지가 없을 때
  - 해결: 컬러 박스로 시뮬레이션

### 📌 예상 결과
```
Mobile App Wireframe Complete:

✓ Login Screen: 100% complete
  - Header, Form, Buttons, Links

✓ Home Screen: 100% complete
  - Navigation, Search Bar, Product Cards (3)

✓ Profile Screen: 100% complete
  - User Info, Settings Menu, Action Buttons

✓ Design System Consistency:
  - Colors: Primary Blue, Secondary Gray, Success Green, Error Red
  - Typography: Headings, Body, Captions
  - Spacing: 8px, 16px, 24px system
  - Components: Buttons, Input Fields, Cards

✓ Documentation:
  - 47 annotations added
  - Clear developer guidelines
  - Responsive layout notes
```

---

## Scenario 3-2: 디자인 시스템 색상 라이브러리 구축 및 적용

### 🎯 목표
컬러 팔레트를 정의하고 기존 디자인에 일괄 적용하여 색상 시스템 구축

### 🔧 사용 스킬
1. `figma-create-elements` (색상 샘플 생성)
2. `figma-modify-colors` (색상 정의 및 적용)
3. `figma-scanning` (색상 사용처 확인)
4. `figma-annotations` (색상 설명 추가)
5. `figma-styles-export` (스타일 조회 및 문서화)

### 📝 단계별 절차

#### 1️⃣ 색상 라이브러리 페이지 생성
```
프레임: "Color System"

Primary Colors:
- Primary (Main): #0066FF
  샘플 박스 100×100px
  주석: "주요 버튼, 강조 텍스트, 링크에 사용"

- Primary Light: #4D99FF
  샘플 박스
  주석: "호버 상태, 배경 강조"

- Primary Dark: #0052CC
  샘플 박스
  주석: "활성 상태, 다크 테마"

Secondary Colors:
- Secondary: #6C757D
  주석: "비활성 요소, 보조 텍스트"

- Secondary Light: #ADB5BD
  주석: "비활성 버튼 배경"

Semantic Colors:
- Success: #00CC66
  주석: "성공, 확인, 완료 상태"

- Warning: #FF9933
  주석: "경고, 주의 필요"

- Error: #FF3333
  주석: "오류, 삭제, 위험 작업"

- Info: #0099FF
  주석: "정보, 알림 메시지"

Neutral Colors:
- Text Primary: #1A1A1A
  주석: "본문, 제목 텍스트"

- Text Secondary: #666666
  주석: "보조 텍스트, 레이블"

- Border: #D9D9D9
  주석: "경계선, 구분선"

- Background: #F5F5F5
  주석: "배경, 입력 필드"
```

#### 2️⃣ 기존 디자인 스캔
```
1. 현재 문서의 모든 색상 검색
   - `figma-scanning`으로 도형 타입 검색
   - 각 도형의 색상 기록

2. 색상 분석
   - 사용 중인 색상: 15개
   - 라이브러리에 정의된 색상: 12개
   - 불일치: 3개 색상 발견

3. 불일치 색상 처리
   - #0055DD (마음대로 만든 파란색) → Primary로 통일
   - #777777 (임의의 회색) → Text Secondary로 통일
```

#### 3️⃣ 색상 일괄 적용
```
1. Primary Blue 통일
   - `figma-scanning`으로 유사 파란색 검색 (#0055DD, #0077FF 등)
   - `figma-modify-colors`로 모두 #0066FF로 변경
   - 변경된 노드: 23개

2. Gray 통일
   - 임의의 회색 (#777777, #888888 등) 검색
   - Secondary (#6C757D)로 통일
   - 변경된 노드: 8개

3. 검증
   - 변경 전후 스크린샷 비교
   - 색상 일관성 확인
```

#### 4️⃣ 스타일 문서화
```
1. `figma-styles-export`로 색상 스타일 조회
2. 각 색상의:
   - RGB 값
   - HEX 값
   - 사용처
   - 우선순위
   기록

3. 색상 가이드 문서 작성
```

### ✔️ 검증 방법
```
☑️ 색상 라이브러리가 명확하게 정의되었는가?
☑️ 각 색상의 목적이 명확히 기술되었는가?
☑️ 모든 유사 색상이 라이브러리 색상으로 통일되었는가?
☑️ 변경된 색상이 정확한가? (RGB 값)
☑️ 시각적으로 일관성 있는가?
☑️ 접근성 기준(WCAG AA)을 충족하는가?
☑️ 문서화가 완전한가?
```

### 📌 예상 결과
```
Color System Established:

Color Library:
✓ 12 Primary + Secondary + Semantic Colors
✓ Each color with documentation
✓ Usage guidelines for each

Applied to Designs:
✓ 23 Primary Blue nodes updated
✓ 8 Secondary Gray nodes updated
✓ 3 Semantic colors added
✓ Total: 34 nodes updated

Documentation:
✓ Color Palette guide created
✓ Accessibility checked (WCAG AA)
✓ HTML/CSS export ready
```

---

## Scenario 3-3: 컴포넌트 라이브러리 구축 및 페이지 구성

### 🎯 목표
재사용 가능한 컴포넌트 라이브러리를 구축하고 이를 활용해 페이지 구성

### 🔧 사용 스킬
1. `figma-create-elements` (컴포넌트 생성)
2. `figma-components` (인스턴스 생성, 오버라이드)
3. `figma-modify-text` (텍스트 설정)
4. `figma-modify-colors` (색상 설정)
5. `figma-auto-layout` (컴포넌트 레이아웃)
6. `figma-annotations` (사용 가이드)

### 📝 단계별 절차

#### 1️⃣ 컴포넌트 라이브러리 페이지 생성
```
Page: "Component Library"

BUTTONS:
├── Button/Primary
│   - Background: Primary Blue #0066FF
│   - Text: "버튼" (White)
│   - Size: 120×48px
│   - Variants: Normal, Hover (Darker), Active, Disabled
│
├── Button/Secondary
│   - Background: Light Gray #F5F5F5
│   - Text: Dark Gray
│   - Size: 120×48px
│
└── Button/Danger
    - Background: Error Red #FF3333
    - Text: White
    - Size: 120×48px

INPUT FIELDS:
├── TextField/Default
│   - Background: #F5F5F5
│   - Border: #D9D9D9
│   - Size: 335×48px
│   - Contains: Label + Input Box
│
├── TextField/Error
│   - Border Color: Error Red
│   - Error Message Below
│
└── TextField/Disabled
    - Background: #E8E8E8
    - Text Color: Gray

CARDS:
├── ProductCard
│   - Image Area: 335×180px
│   - Title: 14px Bold
│   - Price: 16px Bold, Primary Color
│   - Button: "Add to Cart"
│   - Spacing: Auto Layout VERTICAL
│
└── UserCard
    - Avatar: 80×80px Circular
    - Name: 16px Bold
    - Email: 12px Gray
    - Action: "Follow" button

BADGES:
├── Badge/Success (Green background)
├── Badge/Warning (Orange background)
├── Badge/Error (Red background)
└── Badge/Info (Blue background)
    - All with 12px text, auto layout
```

#### 2️⃣ 각 컴포넌트에 오토 레이아웃 적용
```
Button Component:
- HORIZONTAL auto layout
- Padding: 12px 24px
- Content centered

TextField Component:
- VERTICAL auto layout
- Label above, input below
- Gap: 8px

Card Components:
- VERTICAL auto layout
- Gap: 12px between sections
- Padding: 16px
```

#### 3️⃣ 컴포넌트 사용 가이드 추가
```
각 컴포넌트에 주석 추가:

Button Component:
"
- Size: 48px minimum height (touch target)
- States: normal, hover, active, disabled
- Variants: Primary (Blue), Secondary (Gray), Danger (Red)
- Text: 14px Bold, White (Primary/Danger), Dark (Secondary)
- Can be resized, but maintain height ≥ 48px
"

TextField Component:
"
- Required field: show red asterisk
- Error state: show red border + error message
- Placeholder: use light gray text
- Width: flexible (stretch to fill container)
- Height: fixed 48px
"

Card Component:
"
- Used for product listings, user profiles
- Image ratio: 16:9 recommended
- Title: 14px Bold, max 2 lines
- Supports any footer content (button, link, etc)
"
```

#### 4️⃣ 실제 페이지에서 컴포넌트 활용
```
Page: "Product Listing"

1. 페이지 생성
2. 10개 ProductCard 인스턴스 생성
3. 각 카드 커스터마이징:
   - 인스턴스 1: "맥북 프로", 가격 2,499,000원
   - 인스턴스 2: "아이패드", 가격 1,199,000원
   - ... (10개까지)
4. 카드들을 VERTICAL 오토 레이아웃으로 정렬
5. 간격: 16px

Page: "User Profile"

1. 페이지 생성
2. UserCard 인스턴스 1개 생성
3. 텍스트 오버라이드: "홍길동", "hong@example.com"
4. 버튼 텍스트: "팔로우" → "팔로잉"
5. 주변에 설정 메뉴 추가 (TextField 활용)
```

#### 5️⃣ 컴포넌트 변경 영향도 테스트
```
1. 원본 Button/Primary 컴포넌트의 높이 변경
   - 48px → 56px로 변경

2. 모든 인스턴스 업데이트 확인
   - ProductCard 내 버튼
   - Page "Product Listing"의 버튼들
   - 모두 56px로 업데이트되었는가?

3. 색상 변경 테스트
   - Primary Blue #0066FF → #0055DD로 변경
   - 모든 Button/Primary 인스턴스 확인
   - 사용자가 개별 오버라이드한 색상은 유지되는가?
```

### ✔️ 검증 방법
```
☑️ 모든 기본 컴포넌트가 생성되었는가?
☑️ 각 컴포넌트가 재사용 가능한 형태인가?
☑️ 모든 인스턴스가 생성되었는가?
☑️ 각 인스턴스가 독립적으로 커스터마이징 가능한가?
☑️ 컴포넌트 변경이 모든 인스턴스에 전파되는가?
☑️ 인스턴스의 오버라이드는 유지되는가?
☑️ 사용 가이드가 명확하고 실용적인가?
☑️ 오토 레이아웃이 모든 레벨에서 작동하는가?
```

### 📌 예상 결과
```
Component Library Established:

✓ 6 Main Components Created
  - Button (3 variants)
  - TextField (3 states)
  - Cards (2 types)
  - Badges (4 types)

✓ Pages Using Components
  - Product Listing: 10 ProductCard instances
  - User Profile: 1 UserCard + settings

✓ Auto Layout Applied
  - Component internal layout
  - Page layout
  - Nested auto layouts

✓ Component Update Test Passed
  - Primary Button height change → All instances updated ✓
  - Color change → All instances updated ✓
  - Overrides maintained ✓

✓ Documentation Complete
  - 18 annotations added
  - Usage guidelines clear
  - Variant explanation complete
```

---

## Scenario 3-4: 인터랙티브 프로토타입 구성 (사용자 흐름)

### 🎯 목표
여러 화면을 연결하여 완전한 사용자 흐름을 갖춘 인터랙티브 프로토타입 제작

### 🔧 사용 스킬
1. `figma-document-selection` (프레임 구조 확인)
2. `figma-prototyping` (반응/연결 설정)
3. `figma-create-elements` (필요한 요소 추가)
4. `figma-modify-text` (버튼 라벨 설정)
5. `figma-annotations` (플로우 설명 추가)

### 📝 단계별 절차

#### 1️⃣ 프로토타입 플로우 설계
```
┌─────────────────────────┐
│    로그인 화면           │
│  [로그인 버튼] ─────────┐│
│  [회원가입 링크] ──────┐││
└─────────────────────────┘││
                            │││
                    ┌───────┘││
                    │        ││
        ┌───────────▼──┐  ┌──▼─────────────┐
        │   홈 화면      │  │   회원가입      │
        │              │  │   화면          │
        │ [상품 클릭]   │  │   [가입 버튼]  │
        │ [프로필]    │  │   → 홈          │
        │ [로그아웃]   │  └──────────────┘
        └───┬──────┬──┘
            │      │
    ┌───────▼─┐  ┌┴────────────┐
    │상품상세  │  │  프로필      │
    │화면      │  │  화면        │
    │[구매]    │  │  [로그아웃]   │
    │→ 결제    │  │  → 로그인    │
    └───────┬─┘  └──────────────┘
            │
        ┌───▼────────────┐
        │  결제 화면      │
        │  [완료] → 홈    │
        └────────────────┘
```

#### 2️⃣ 필요한 화면 프레임 생성
```
Frame 1: "Login Screen"
Frame 2: "Signup Screen"
Frame 3: "Home Screen"
Frame 4: "Product Detail"
Frame 5: "Checkout"
Frame 6: "Profile"

총 6개 프레임 생성
```

#### 3️⃣ 각 화면 간 상호작용 설정

**로그인 화면 → 홈 화면**
```
요소: "로그인" 버튼
이벤트: On Tap
연결: "Home Screen" 프레임으로 이동
애니메이션: Slide from right (자연스러운 전환)
```

**로그인 화면 → 회원가입 화면**
```
요소: "계정이 없으신가요? 가입하기" 링크
이벤트: On Tap
연결: "Signup Screen" 프레임으로 이동
```

**회원가입 완료 → 홈**
```
요소: "가입" 버튼
이벤트: On Tap
연결: "Home Screen" 프레임으로 이동
```

**홈 화면 → 상품 상세**
```
요소: 상품 카드 (ProductCard)
이벤트: On Tap
연결: "Product Detail" 프레임으로 이동
```

**상품 상세 → 결제**
```
요소: "구매" 버튼
이벤트: On Tap
연결: "Checkout" 프레임으로 이동
```

**상품 상세 → 홈 (뒤로가기)**
```
요소: "← 뒤로가기" 버튼
이벤트: On Tap
연결: "Home Screen" 프레임으로 이동
```

**결제 완료 → 홈**
```
요소: "계속 쇼핑" 버튼
이벤트: On Tap
연결: "Home Screen" 프레임으로 이동
```

**홈 화면 → 프로필**
```
요소: "마이페이지" 버튼
이벤트: On Tap
연결: "Profile" 프레임으로 이동
```

**프로필 → 로그인**
```
요소: "로그아웃" 버튼
이벤트: On Tap
연결: "Login Screen" 프레임으로 이동
```

#### 4️⃣ 각 화면 내 모든 가능한 경로 설정
```
모든 화면에 공통:
- "홈" 버튼 → Home Screen (현재 화면이면 유지)
- "로그아웃" 버튼 → Login Screen
```

#### 5️⃣ 플로우 시각화 주석 추가
```
각 상호작용에 주석 추가:

로그인 버튼 주석:
"
- 유효한 이메일/비밀번호 입력 후 활성화
- 클릭 시 검증 (서버 확인 필요)
- 성공: Home Screen으로 이동
- 실패: 에러 메시지 표시 (프로토타입에서는 성공만 표현)
"

상품 카드 주석:
"
- 상품 선택 시 상세 화면으로 이동
- 최근 본 상품 기록 (프로토타입에서는 미표현)
"

프로필 화면 주석:
"
- 사용자 정보 표시 (실제 값은 서버에서 가져옴)
- 로그아웃 시 로그인 화면으로 이동
- 세션 종료 필요 (프로토타입에서는 화면 전환만 표현)
"
```

#### 6️⃣ 프로토타입 재생 테스트
```
1. Figma 프로토타입 플레이 모드 실행
2. 다음 경로 테스트:

경로 1: 신규 사용자 가입 후 쇼핑
- 로그인 → 회원가입 → 가입 완료 → 홈
- 상품 선택 → 상세 → 구매 → 결제 완료 → 홈

경로 2: 기존 사용자 로그인
- 로그인 → 홈 → 마이페이지 → 로그아웃 → 로그인

경로 3: 상품 상세 → 뒤로가기
- 홈 → 상품 → 뒤로가기 → 홈

경로 4: 모든 경로에서 홈 버튼
- 어느 화면에서든 홈 버튼 클릭 → 홈 이동

경로 5: 예외 케이스
- 결제 중단 → 홈 (Back으로 구현)
```

### ✔️ 검증 방법
```
☑️ 6개 화면이 모두 생성되었는가?
☑️ 모든 버튼이 올바른 화면으로 연결되었는가?
☑️ 왕복 네비게이션이 가능한가? (예: 상세 → 뒤로가기 → 홈)
☑️ 모든 사용자 경로가 완성되어 있는가?
☑️ 경로가 논리적으로 일관성 있는가?
☑️ 반응이 자연스러운 애니메이션인가?
☑️ 플로우 설명 주석이 명확한가?
☑️ 예외 케이스도 처리되었는가?
☑️ 프로토타입 플레이 모드에서 모든 상호작용이 작동하는가?
```

### ⚠️ 예상 문제
- **무한 루프**: 특정 경로에서 돌아올 수 없는 상황
  - 해결: 항상 "홈" 또는 "뒤로가기" 버튼 제공
- **누락된 경로**: 특정 버튼이 연결되지 않음
  - 해결: 프로토타입 플레이로 모든 경로 확인
- **애니메이션 불일치**: 화면 전환이 어색할 수 있음
  - 해결: 일관된 애니메이션 선택 (Slide, Fade 등)

### 📌 예상 결과
```
Interactive Prototype Complete:

✓ 6 Screens Connected
  - Login → Signup, Home
  - Home → Products, Profile
  - Product Detail → Checkout
  - Profile → Logout → Login

✓ User Flows Tested
  - New user registration: ✓
  - Existing user login: ✓
  - Product browsing: ✓
  - Checkout process: ✓
  - Logout: ✓

✓ Navigation Patterns
  - Forward navigation: ✓ (all links work)
  - Back navigation: ✓ (detail → home)
  - Home shortcut: ✓ (available everywhere)
  - Logout: ✓ (returns to login)

✓ Animation Consistency
  - All transitions use Slide animation
  - Timing: 300ms (consistent)

✓ Documentation
  - 15 interaction annotations
  - Clear user flow explanation
  - Developer ready for handoff
```

---

# 📊 테스트 실행 가이드

## 실행 순서

### ✅ 첫 번째 진행: 초급 (Level 1)
```
테스트 1-1 → 1-2 → 1-3 → 1-4 → 1-5 → 1-6 → 1-7
├─ 예상 소요 시간: 2-3시간
├─ 난이도: ⭐ (매우 낮음)
└─ 목표: 각 스킬의 기본 기능 숙달
```

### ✅ 두 번째 진행: 중급 (Level 2)
```
테스트 2-1 → 2-2 → 2-3 → 2-4 → 2-5 → 2-6
├─ 예상 소요 시간: 4-5시간
├─ 난이도: ⭐⭐ (중간)
└─ 목표: 스킬 간 연결성 습득
```

### ✅ 세 번째 진행: 고급 (Level 3)
```
테스트 3-1 → 3-2 → 3-3 → 3-4
├─ 예상 소요 시간: 6-8시간
├─ 난이도: ⭐⭐⭐ (높음)
└─ 목표: 완전한 디자인 워크플로우 완성
```

## 체크리스트

### 각 테스트마다
```
☐ 사전 조건 확인 (Figma 파일 열림, 권한 확인)
☐ 단계별 절차 따라 실행
☐ 검증 방법으로 확인
☐ 스크린샷 캡처 (문제 발생 시)
☐ 결과 기록 (성공/실패)
☐ 예상 문제 발생 시 해결
```

### 레벨 완료 후
```
☐ 해당 레벨 테스트 모두 통과
☐ 스킬 사용법 문서화
☐ 발견된 버그/개선사항 기록
☐ 다음 레벨로 진행 (또는 재테스트)
```

---

# 🎓 학습 로드맵

## Phase 1: 기초 (Level 1)
- **목표**: 각 스킬이 무엇을 할 수 있는지 이해
- **학습 방식**: 단일 스킬 → 기본 기능 검증
- **완료 시점**: 모든 초급 시나리오 통과

## Phase 2: 응용 (Level 2)
- **목표**: 여러 스킬을 조합하여 실무 작업 수행
- **학습 방식**: 다중 스킬 → 워크플로우 구성
- **완료 시점**: 모든 중급 시나리오 통과

## Phase 3: 마스터 (Level 3)
- **목표**: 완전한 디자인 프로젝트 수행
- **학습 방식**: 전체 파이프라인 → 실무급 결과물
- **완료 시점**: 모든 고급 시나리오 통과

---

# 📝 문제 발생 시 대응 가이드

## 스킬 오류
```
오류: "요소를 찾을 수 없음"
원인: 대상 노드가 존재하지 않거나 이름이 다를 수 있음
해결: figma-document-selection으로 실제 노드명 확인 후 재시도
```

## 연결 오류
```
오류: "세션 끊김"
원인: Figma 서버 연결이 끊어짐
해결: 페이지 새로고침 또는 재접속
```

## 성능 저하
```
증상: 응답이 매우 느림 (대규모 문서)
해결: 특정 페이지나 프레임만 작업하도록 범위 제한
```

---

# 📚 추가 자료

- **Figma 스킬 가이드**: `FIGMA_SKILLS_GUIDE.md` 참고
- **스킬별 상세 문서**: 각 스킬의 공식 레퍼런스
- **문제 해결**: 예상 문제 섹션 참고

---

**문서 작성**: 2025-12-20
**총 시나리오**: 17개 (초급 7 + 중급 6 + 고급 4)
**총 스킬 활용**: 13개 Figma 스킬 모두 포함
**학습 기간**: 10-15시간 (집중적 학습 기준)

