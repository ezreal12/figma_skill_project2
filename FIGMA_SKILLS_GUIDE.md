# 📊 Figma 관련 Claude Code 스킬 완전 가이드

**작성일**: 2025-12-20
**스킬 총 개수**: 13개
**마지막 업데이트**: Claude Code 스킬 시스템

---

## 🎯 Figma 스킬 전체 목록

| 순서 | 스킬명 | 주요 기능 | 사용 시점 |
|------|--------|---------|---------|
| 1 | **figma-session-manager** | 세션 관리 | Figma 작업 시작 전 기초 설정 |
| 2 | **figma-document-selection** | 문서/선택 영역 조회 | 도형 정보, 선택 요소 확인 |
| 3 | **figma-scanning** | 노드 검색 | 특정 타입/내용으로 노드 찾기 |
| 4 | **figma-create-elements** | 요소 생성 | 직사각형, 프레임, 텍스트 추가 |
| 5 | **figma-modify-text** | 텍스트 수정 | 텍스트 내용 변경 |
| 6 | **figma-modify-colors** | 색상 수정 | 채우기/획 색상 변경 |
| 7 | **figma-modify-geometry** | 기하학 수정 | 이동, 크기 조정, 반경 설정 |
| 8 | **figma-delete-nodes** | 노드 삭제 | 단일/일괄 노드 삭제 |
| 9 | **figma-annotations** | 주석 관리 | 주석 추가/조회/수정 |
| 10 | **figma-components** | 컴포넌트 작업 | 컴포넌트 인스턴스 생성/오버라이드 |
| 11 | **figma-auto-layout** | 오토 레이아웃 | 레이아웃 모드, 패딩, 정렬 설정 |
| 12 | **figma-styles-export** | 스타일 조회/내보내기 | 스타일 목록, 노드 이미지 변환 |
| 13 | **figma-prototyping** | 프로토타이핑 | 반응, 연결 설정 |

---

## 📋 스킬별 상세 가이드

### 1️⃣ figma-session-manager
**카테고리**: 기초 설정
**설명**: Figma WebSocket 연결 세션 관리

#### 기능
- Figma 서버 연결/해제
- 세션 상태 확인
- 채널 설정

#### 언제 사용?
```
✅ Figma 작업 시작 전 (첫 번째 스킬)
✅ 다른 Figma 스킬 사용 전 기초 설정
❌ 각 Figma 스킬이 독립적 연결 제공 → 보통 불필요
```

#### 예시 사용 사례
- Figma 파일 접근 초기화
- 세션 끊김 문제 해결

---

### 2️⃣ figma-document-selection
**카테고리**: 정보 조회
**설명**: Figma 문서 구조, 선택 요소, 노드 세부 정보 조회

#### 제공하는 7가지 도구
1. 문서 구조 읽기 (전체 노드 트리)
2. 선택된 요소 조회
3. 노드 세부 정보
4. 포커스/선택 변경
5. 노드 정보 스냅샷

#### 언제 사용?
```
✅ 도형/요소 정보 필요할 때
✅ 문서 구조 파악
✅ 특정 노드의 속성 확인
✅ 선택된 요소가 무엇인지 확인
```

#### 예시 사용 사례
```
작업: "이 프레임 내 모든 텍스트 요소 찾기"
→ figma-document-selection으로 문서 구조 조회
→ 텍스트 노드 식별
```

---

### 3️⃣ figma-scanning
**카테고리**: 검색
**설명**: 특정 타입 또는 내용으로 노드 검색

#### 제공하는 2가지 도구
1. 텍스트 노드 전체 검색
2. 특정 타입 필터링 (RECTANGLE, FRAME, TEXT, IMAGE 등)

#### 언제 사용?
```
✅ "모든 텍스트 찾기" 타입의 대량 검색
✅ 특정 노드 타입만 필터링
✅ 텍스트 내용으로 노드 검색
```

#### 예시 사용 사례
```
작업: "모든 버튼 텍스트를 대문자로 변경"
→ figma-scanning으로 모든 TEXT 노드 찾기
→ figma-modify-text로 한 번에 수정
```

---

### 4️⃣ figma-create-elements
**카테고리**: 생성
**설명**: 새로운 Figma 요소 추가

#### 생성 가능한 요소
- 직사각형 (Rectangle)
- 프레임 (Frame)
- 텍스트 (Text)

#### 언제 사용?
```
✅ 새로운 도형 추가
✅ 프로토타입 구성
✅ 레이아웃 틀 생성
```

#### 예시 사용 사례
```
작업: "새 버튼 컴포넌트 생성"
1. figma-create-elements로 프레임 생성
2. figma-create-elements로 텍스트 추가
3. figma-modify-colors로 스타일 적용
```

---

### 5️⃣ figma-modify-text
**카테고리**: 수정
**설명**: Figma 텍스트 노드의 내용 수정

#### 기능
- 단일 텍스트 노드 수정
- 일괄 텍스트 수정 (배치 작업)

#### 언제 사용?
```
✅ 텍스트 내용 변경 필요
✅ 라벨, 버튼, 헤더 텍스트 업데이트
✅ 번역, 텍스트 교체
```

#### 예시 사용 사례
```
작업: "모든 '확인' 버튼을 'OK'로 변경"
→ figma-scanning으로 '확인' 텍스트 노드 찾기
→ figma-modify-text로 '확인' → 'OK' 변경
```

---

### 6️⃣ figma-modify-colors
**카테고리**: 수정
**설명**: Figma 노드의 색상(채우기/획) 수정

#### 기능
- RGB/RGBA 색상 설정
- 획 속성 설정
- 단일/배치 작업

#### 언제 사용?
```
✅ 도형 색상 변경
✅ 테마 색상 일괄 적용
✅ 디자인 시스템 색상 동기화
```

#### 예시 사용 사례
```
작업: "모든 주요 버튼을 파란색에서 빨간색으로 변경"
→ figma-scanning으로 버튼 노드 찾기
→ figma-modify-colors로 색상 변경
```

---

### 7️⃣ figma-modify-geometry
**카테고리**: 수정
**설명**: Figma 노드의 기하학적 속성 수정

#### 제공하는 4가지 도구
1. 노드 이동 (X, Y 좌표)
2. 노드 크기 조정 (너비, 높이)
3. 노드 복제 (클론)
4. 모서리 반경 설정

#### 언제 사용?
```
✅ 요소 위치 변경
✅ 크기 조정
✅ 요소 복제 (반복 패턴)
✅ 둥근 모서리 적용
```

#### 예시 사용 사례
```
작업: "5개 버튼을 가로로 50px 간격으로 배열"
→ figma-modify-geometry로 각 버튼 위치 설정
→ 반복 배치 가능
```

---

### 8️⃣ figma-delete-nodes
**카테고리**: 삭제
**설명**: Figma 노드 삭제 (단일/일괄)

#### 기능
- 단일 노드 삭제
- 여러 노드 일괄 삭제

#### 언제 사용?
```
✅ 불필요한 요소 제거
✅ 페이지 정리
✅ 시안(오래된 디자인) 제거
```

#### 예시 사용 사례
```
작업: "사용 중지된 컴포넌트 모두 삭제"
→ figma-scanning으로 특정 태그 노드 찾기
→ figma-delete-nodes로 일괄 삭제
```

---

### 9️⃣ figma-annotations
**카테고리**: 주석
**설명**: Figma 노드에 주석 추가/조회/수정

#### 제공하는 3가지 도구
1. 노드의 주석 조회
2. 단일 주석 설정
3. 일괄 주석 설정

#### 언제 사용?
```
✅ 디자인 노트 추가
✅ 개발자용 설명 기록
✅ 리뷰 의견 남기기
✅ 컴포넌트 가이드 작성
```

#### 예시 사용 사례
```
작업: "모든 버튼에 '호버 상태' 설명 추가"
→ figma-scanning으로 버튼 노드 찾기
→ figma-annotations로 일괄 주석 추가
```

---

### 🔟 figma-components
**카테고리**: 컴포넌트
**설명**: Figma 컴포넌트 및 인스턴스 작업

#### 제공하는 4가지 도구
1. 로컬 컴포넌트 목록 조회
2. 컴포넌트 인스턴스 생성
3. 인스턴스 오버라이드 조회
4. 인스턴스 오버라이드 설정

#### 언제 사용?
```
✅ 컴포넌트 라이브러리 관리
✅ 인스턴스 생성/수정
✅ 컴포넌트 변형 설정
```

#### 예시 사용 사례
```
작업: "버튼 컴포넌트로부터 5개 버튼 인스턴스 생성"
→ figma-components로 컴포넌트 목록 조회
→ figma-components로 인스턴스 생성
→ figma-components로 오버라이드 설정
```

---

### 1️⃣1️⃣ figma-auto-layout
**카테고리**: 레이아웃
**설명**: Figma 오토 레이아웃 속성 설정

#### 제공하는 5가지 도구
1. 레이아웃 모드 설정 (HORIZONTAL/VERTICAL)
2. 패딩 설정
3. 축 정렬 (주축, 교차축)
4. 크기 조정 모드
5. 항목 간격 설정

#### 언제 사용?
```
✅ 반응형 레이아웃 구성
✅ 자동 정렬
✅ 패딩/간격 설정
```

#### 예시 사용 사례
```
작업: "모든 버튼을 자동 레이아웃으로 변경, 10px 간격"
→ figma-scanning으로 버튼 프레임 찾기
→ figma-auto-layout으로 레이아웃 설정
```

---

### 1️⃣2️⃣ figma-styles-export
**카테고리**: 스타일/내보내기
**설명**: Figma 스타일 조회 및 노드 이미지 변환

#### 제공하는 2가지 도구
1. 문서의 모든 스타일 조회 (텍스트, 색상, 효과, 그리드)
2. 노드를 이미지로 내보내기 (PNG, JPG, SVG, PDF)

#### 언제 사용?
```
✅ 디자인 시스템 스타일 조회
✅ 노드를 이미지로 변환 (문서화, 공유)
✅ 색상/타이포그래피 가이드 생성
```

#### 예시 사용 사례
```
작업: "문서의 모든 색상 스타일 추출"
→ figma-styles-export로 색상 스타일 조회
→ CSV/JSON으로 내보내기

작업: "버튼 컴포넌트를 PNG로 내보내기"
→ figma-styles-export로 PNG 변환
```

---

### 1️⃣3️⃣ figma-prototyping
**카테고리**: 프로토타입
**설명**: Figma 프로토타입 반응/연결 설정

#### 제공하는 3가지 도구
1. 노드의 반응(Reactions) 조회
2. 기본 커넥터 설정
3. 반응 연결 생성

#### 언제 사용?
```
✅ 인터랙티브 프로토타입 구성
✅ 사용자 흐름 정의
✅ 버튼 → 화면 이동 설정
```

#### 예시 사용 사례
```
작업: "로그인 버튼 클릭 시 대시보드로 이동"
→ figma-prototyping으로 반응 설정
→ 버튼 프레임 → 대시보드 프레임 연결
```

---

## 🔄 스킬 사용 순서 (워크플로우)

### 📌 일반적인 작업 순서

```
1. 정보 조회 (읽기 전용)
   └─ figma-document-selection
   └─ figma-scanning
   └─ figma-styles-export

2. 콘텐츠 수정
   └─ figma-modify-text
   └─ figma-modify-colors
   └─ figma-modify-geometry

3. 요소 추가/삭제
   └─ figma-create-elements
   └─ figma-delete-nodes

4. 고급 설정
   └─ figma-components
   └─ figma-auto-layout
   └─ figma-annotations
   └─ figma-prototyping
```

### 📊 실제 사용 사례별 순서

#### 케이스 1: "모든 버튼 텍스트를 '확인' → 'OK'로 변경"
```
1. figma-scanning (TEXT 노드 검색)
2. figma-modify-text (텍스트 변경)
3. 검증 (스크린샷 확인)
```

#### 케이스 2: "새로운 디자인 시스템 색상 적용"
```
1. figma-styles-export (현재 색상 확인)
2. figma-scanning (색상 사용 위치 찾기)
3. figma-modify-colors (색상 일괄 변경)
4. 검증 (모든 요소 확인)
```

#### 케이스 3: "컴포넌트 라이브러리 구성"
```
1. figma-create-elements (컴포넌트 생성)
2. figma-auto-layout (레이아웃 설정)
3. figma-components (인스턴스 생성)
4. figma-annotations (사용 가이드 작성)
5. 검증 (모든 인스턴스 테스트)
```

#### 케이스 4: "인터랙티브 프로토타입 구성"
```
1. figma-document-selection (화면 구조 파악)
2. figma-create-elements (필요한 버튼/요소 추가)
3. figma-prototyping (반응/연결 설정)
4. figma-annotations (플로우 설명 추가)
5. 검증 (프로토타입 재생)
```

---

## ⚠️ 주의사항

### 필수 조건
```
✅ 모든 Figma 작업 전:
  - Figma 파일이 열려 있어야 함
  - 적절한 접근 권한 필요
  - 변경 사항 자동 저장됨 (주의!)

✅ 배치(일괄) 작업 전:
  - 대상 노드 정확히 확인
  - 먼저 샘플로 테스트
  - 실수 방지 (Ctrl+Z로 취소 가능)
```

### 오류 처리
```
❌ "요소를 찾을 수 없음"
→ figma-document-selection으로 현재 상태 확인

❌ "접근 권한 없음"
→ figma-session-manager로 세션 재설정

❌ "변경 사항 저장 안 됨"
→ Figma 웹에서 수동 저장 확인
```

---

## 🎯 빠른 참조표

| 작업 | 사용 스킬 | 비고 |
|------|---------|------|
| 요소 찾기 | `figma-document-selection` | 정보 조회만 |
| 대량 검색 | `figma-scanning` | 특정 타입/텍스트 |
| 텍스트 변경 | `figma-modify-text` | 배치 지원 |
| 색상 변경 | `figma-modify-colors` | RGB/RGBA 설정 |
| 이동/크기 | `figma-modify-geometry` | 위치, 크기, 반경 |
| 요소 추가 | `figma-create-elements` | 도형, 프레임, 텍스트 |
| 요소 삭제 | `figma-delete-nodes` | 배치 삭제 지원 |
| 주석 추가 | `figma-annotations` | 설명, 가이드 |
| 컴포넌트 | `figma-components` | 인스턴스, 오버라이드 |
| 자동 레이아웃 | `figma-auto-layout` | 반응형 설정 |
| 스타일 조회 | `figma-styles-export` | 색상, 타이포그래피 |
| 프로토타입 | `figma-prototyping` | 반응, 연결 |

---

## 📚 추가 정보

### 스킬 설치 상태
✅ **13개 스킬 모두 설치 완료**

### 업데이트 주기
- 정기적으로 새 기능 추가됨
- 최신 버전은 Claude Code에서 확인 가능

### 지원 포맷
- **색상**: RGB/RGBA
- **이미지 내보내기**: PNG, JPG, SVG, PDF
- **레이아웃**: HORIZONTAL, VERTICAL

---

## 🚀 다음 단계

1. **필요한 스킬 선택** → 위 가이드 참고
2. **스킬 사용** → `Skill` 도구 이용
3. **검증** → 스크린샷, 콘솔 확인
4. **반복** → 작업 완료 시까지

---

**문서 생성**: 2025-12-20
**총 스킬 수**: 13개
**마크다운 버전**: 1.0
