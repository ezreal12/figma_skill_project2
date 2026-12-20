# Figma Skills Project

Last updated: 2026-12-20

> Fork note: 이 저장소는 [sonnylazuardi/cursor-talk-to-figma-mcp](https://github.com/sonnylazuardi/cursor-talk-to-figma-mcp) (MIT)을 기반으로, Figma 조작 기능을 Claude Code Skills로 옮긴 개인 프로젝트입니다. 원본 소스와 라이선스는 `cursor-talk-to-figma-mcp/`에 보존되어 있습니다.

Figma 플러그인과 WebSocket으로 통신해 Figma 문서를 조회·수정하는 13개의 Claude Code Skills 모음입니다.

## 주요 기능

`.claude/skills/` 아래에 다음 `figma-*` 스킬이 있습니다.

| 스킬 | 용도 |
|---|---|
| `figma-session-manager` | 채널 세션 관리 |
| `figma-document-selection` | 문서/선택 영역/노드 정보 조회, 포커스 이동 |
| `figma-create-elements` | 도형·텍스트 생성 |
| `figma-modify-colors` | 색상 변경 |
| `figma-modify-geometry` | 이동·크기 변경·복제 |
| `figma-modify-text` | 텍스트 수정 |
| `figma-delete-nodes` | 노드 삭제 |
| `figma-auto-layout` | 오토 레이아웃 설정 |
| `figma-components` | 컴포넌트/인스턴스 작업 |
| `figma-styles-export` | 스타일 조회 및 이미지 내보내기 |
| `figma-scanning` | 노드/텍스트 스캔 (전체 페이지 자동 분할) |
| `figma-annotations` | 주석(annotations) 관리 |
| `figma-prototyping` | 프로토타이핑 연결/리액션 관리 |

각 스킬은 `SKILL.md`, `scripts/figma_client.js`, 자체 `package.json`을 가집니다. 또한 `.claude/skills/`에는 Figma와 무관한 범용 스킬(예: `brainstorming`, `systematic-debugging`, `writing-plans`)도 함께 들어 있습니다.

## 사용법

1. WebSocket 서버 실행 (Bun 필요):

```bash
cd cursor-talk-to-figma-mcp
bun socket
```

2. Figma에서 플러그인 실행:
   - Figma 파일을 열고 "Cursor Talk to Figma MCP" 플러그인을 실행합니다.
   - 채널 이름을 입력하고 Connect를 누릅니다.

3. 스킬 의존성 설치 (각 스킬 디렉터리 기준):

```bash
cd .claude/skills
for skill in figma-*/; do cd "$skill" && npm install && cd ..; done
```

4. Claude Code에서 스킬 사용:

```javascript
const doc = require('./.claude/skills/figma-document-selection/scripts/figma_client.js');

await doc.joinChannel('your-channel-name');
await new Promise(resolve => setTimeout(resolve, 500));

const result = await doc.getDocumentInfo();
console.log(result.data);
```

### 주의: 채널은 스킬별로 독립적입니다

각 스킬의 `scripts/figma_client.js`는 별도의 WebSocket 연결과 `currentChannel` 상태를 가집니다. `figma-session-manager`에서 `joinChannel()`을 호출해도 다른 스킬에 공유되지 않으므로, 사용하는 스킬마다 직접 `joinChannel()`을 호출해야 합니다.

### 반환값 구조

Phase 5 이후 주요 데이터 반환 함수는 `{ data, meta }` 형태를 사용합니다. 예를 들어 `figma-scanning`의 `scanTextNodes()`는 배열 대신 `result.data`에 노드 배열을, `result.meta`에 메타 정보를 담아 반환합니다. `figma-scanning`은 `'0:1'`(전체 페이지) 요청 시 프레임별로 나누어 병렬 스캔합니다.

## 저장소 구조

```
figma_skill_project2/
├── .claude/
│   ├── skills/                 # figma-* 13개 스킬 + 범용 스킬
│   ├── commands/               # speckit 관련 커맨드 문서
│   └── tools/
├── cursor-talk-to-figma-mcp/   # 원본 기반 WebSocket 서버, MCP 서버, Figma 플러그인 (MIT)
├── docs/                       # 스킬 가이드, 계획, 검증 리포트
├── tests/                      # 통합/라이브 테스트 스크립트
├── CLAUDE.md                   # 프로젝트 작업 규칙
├── analyze_*.js, test*.js      # Figma 분석/검증용 보조 스크립트
└── *_REPORT.md, *.md           # 분석·설계·테스트 문서
```

## 문서 및 테스트

- 스킬 가이드: `docs/SKILLS_GUIDE.md`, `docs/skills-overview.md`
- WebSocket 클라이언트 템플릿: `docs/websocket-client-template.js`
- 테스트 시나리오: `FIGMA_SKILLS_TEST_SCENARIOS.md`
- 통합 테스트:

```bash
node tests/integration/test-all-skills.js
```

## 요구사항 및 주의사항

- WebSocket 서버(`bun socket`) 실행에는 Bun이 필요합니다. 스킬 스크립트와 테스트는 Node.js `require` 기반입니다.
- Figma에서 플러그인이 실행 중이고 WebSocket 서버와 같은 채널 이름으로 연결되어 있어야 합니다.
- 스킬별 채널 상태는 공유되지 않습니다. 자세한 문제 해결은 기존 README 및 `FIGMA_SKILLS_GUIDE.md`를 참고하세요.
- `cursor-talk-to-figma-mcp/`는 원본 프로젝트의 소스이며 MIT 라이선스(`cursor-talk-to-figma-mcp/LICENSE`)를 따릅니다. 프로젝트 루트에는 별도 LICENSE 파일이 없습니다.

## Original Project

Based on: https://github.com/sonnylazuardi/cursor-talk-to-figma-mcp
