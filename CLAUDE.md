# Chord Guide
기타, 베이스, 키보드 코드를 키와 악기별로 탐색할 수 있는 React 웹앱.

## 프로젝트 스택
- React 19 + TypeScript + Vite
- Tailwind CSS v3
- 패키지 매니저: npm

## 개발 명령어
```bash
npm run dev      # 개발 서버 (Vite)
npm run build    # 타입 체크 후 프로덕션 빌드
npm run lint     # ESLint
npm run preview  # 빌드 결과 미리보기
```

## 프로젝트 구조
```
src/
  types/chord.ts          # 핵심 타입 정의 (InstrumentType, NoteKey, ChordType 등)
  data/chords.ts          # 전체 코드 데이터 (기타·베이스·키보드 × 12키)
  components/
    InstrumentTabs/       # 악기 선택 탭 (acoustic, electric, bass, keyboard)
    KeyTabs/              # 키 선택 탭 (C ~ B, 12개)
    ChordCard/            # 코드 카드 (다이어그램 + 레이블)
    ChordDiagram/         # 기타 코드 다이어그램 (SVG)
    BassChordDiagram/     # 베이스 코드 다이어그램 (SVG)
    KeyboardDiagram/      # 키보드 건반 다이어그램 (SVG)
  App.tsx                 # 루트 컴포넌트
```

## 도메인 규칙
- `strings` 배열: 기타 6줄 `[lowE, A, D, G, B, highE]`, 베이스 4줄 `[E, A, D, G]`. `-1` = 뮤트, `0` = 개방현, `n` = 프렛 번호.
- `startFret`: 생략 시 1프렛부터 표시.
- `barre`: `{ fret, from, to }` — from/to는 줄 인덱스(0 = 가장 낮은 줄).
- 키보드 코드는 `notes: string[]` (예: `['C', 'E', 'G']`).

## 코딩 규칙
- 커밋 메시지는 **한국어**로 작성.
- 주석은 꼭 필요한 경우(WHY가 불명확할 때)에만 한 줄로.
- 새 악기·키·코드 타입 추가 시 `src/types/chord.ts` 타입부터 수정 후 `src/data/chords.ts` 데이터 추가.

## Claude Code 설정 구조

### 개념 비교
| 구분 | 역할 | 실행 위치 | 호출 방법 | 예시 |
|------|------|-----------|-----------|------|
| **CLAUDE.md** | 규칙·설정 | 자동 로드 | 대화 시작 시 자동 | 커밋은 한국어로 |
| **서브에이전트** | 무거운 작업 위임 | 별도 컨텍스트 | Claude가 알아서 | 코드베이스 분석 |
| **스킬** | 반복 절차 자동화 | 메인 컨텍스트 | `/명령어` | `/deploy` |
| **훅** | 특정 순간 자동 실행 | 컨텍스트 밖 (셸) | 이벤트 발생 시 자동 | 저장 시 자동 포맷팅 |

### 디렉토리 구조
```
~/.claude/                          # 글로벌 설정 (모든 프로젝트에 적용)
  settings.json                     # 전역 권한·훅·환경변수 설정
  CLAUDE.md                         # (선택) 전역 규칙 — 모든 대화에 자동 로드
  plugins/                          # 마켓플레이스 플러그인
  projects/                         # 대화 기록 (프로젝트별)
  sessions/                         # 세션 상태
  memory/                           # Claude 자동 메모리 (프로젝트별 하위 디렉토리)

<project-root>/                     # 이 프로젝트 (chord-guide)
  CLAUDE.md                         # ← 지금 이 파일. 프로젝트 규칙·설정
  .claude/                          # 프로젝트 로컬 Claude Code 설정
    settings.json                   # 로컬 권한·훅 (전역보다 우선)
    settings.local.json             # 개인 설정 (git 제외 권장)
    commands/                       # 프로젝트 전용 슬래시 커맨드 (스킬)
      <name>.md                     # /name 으로 호출. 마크다운으로 지시 작성
```

### settings.json 훅 예시
```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [{ "type": "command", "command": "npm run lint --fix" }]
      }
    ],
    "Stop": [
      {
        "hooks": [{ "type": "command", "command": "osascript -e 'display notification \"Claude 완료\"'" }]
      }
    ]
  }
}
```

### 프로젝트 전용 슬래시 커맨드 예시
`.claude/commands/add-chord.md` 파일을 만들면 `/add-chord` 로 호출 가능:

```markdown
$ARGUMENTS 형식: "<키> <코드타입>"
src/data/chords.ts 의 해당 키 배열에 코드를 추가하고
src/types/chord.ts 타입과 일관성을 유지할 것.
```

### 우선순위 (낮은 번호가 우선)
1. `.claude/settings.local.json` (프로젝트 개인)
2. `.claude/settings.json` (프로젝트 공유)
3. `~/.claude/settings.json` (전역)
