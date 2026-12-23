# AGENTS.md — 업무 말투 변환기 (biztalk_antigravity)

이 문서는 `biztalk_antigravity` 프로젝트에서 **Antigravity**가 코드를 계획·작성·수정·검증할 때 반드시 따라야 하는 프로젝트 개요와 작업 규칙을 정의합니다.

---

## 1. 프로젝트 개요

### 1.1 서비스 소개
- **프로젝트명**: 업무 말투 변환기 (`biztalk_antigravity`)
- **목적**: 사용자가 편하게 입력한 원문을 수신 대상에 맞는 적절한 비즈니스 언어로 자동 변환하는 One Day 웹 서비스
- **핵심 흐름**: `사용자 화면 (HTML/CSS/JS)` → `처리 서버 (Python FastAPI)` → `AI 모델 (LangChain + Upstage Solar-Pro4)`
- **참고 문서**:
  - [개요서_업무말투변환기.md](./개요서_업무말투변환기.md): 서비스 배경, 목표 사용자, 핵심 기능, 실습 흐름
  - [PRD_업무말투변환기.md](./PRD_업무말투변환기.md): 완료 체크리스트, 기술 스택, API 명세, 디렉토리 구조, 단계별 구현 순서

### 1.2 현재 상태
- 현재 루트에는 기획 문서(`개요서_업무말투변환기.md`, `PRD_업무말투변환기.md`), 환경 파일(`.env`, `.gitignore`), 에이전트 설정(`.agents/`)이 존재합니다.
- `backend/`, `frontend/`, `.venv/`는 [PRD_업무말투변환기.md](./PRD_업무말투변환기.md)의 STEP 1~4에 따라 순차적으로 구현할 예정입니다.

### 1.3 기술 스택
| 영역 | 기술 | 비고 |
|---|---|---|
| 프론트엔드 | HTML5 / CSS3 / JavaScript (ES6+) | 프레임워크 없음 |
| 백엔드 | Python 3.11+ / FastAPI / Uvicorn | 가상환경 `.venv/` 사용 |
| AI 연동 | 최신 `langchain` / `langchain-upstage` | Upstage `Solar-Pro4` |
| 환경 변수 | `python-dotenv` | `.env` 내 `UPSTAGE_API_KEY` 관리 |
| 버전 관리 / 배포 | Git / GitHub / Vercel | 프론트엔드·백엔드 배포 |

---

## 2. 목표 디렉토리 구조 및 명세

구현 시 아래 구조와 인터페이스를 기준으로 삼습니다.

```text
biztalk_antigravity/
├── .venv/                      # Python 가상환경
├── backend/
│   ├── main.py                 # FastAPI 앱, CORS, 정적 페이지(index.html) 라우팅
│   ├── routers/
│   │   └── convert.py          # /api/convert 라우터
│   ├── services/
│   │   └── tone_converter.py   # LangChain + Solar-Pro4 연동
│   ├── prompts/
│   │   └── templates.py        # 수신 대상별 프롬프트 템플릿
│   ├── models/
│   │   └── schemas.py          # Pydantic 요청/응답 스키마
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── .env                        # API 키 (Git 제외)
├── .gitignore
├── 개요서_업무말투변환기.md
├── PRD_업무말투변환기.md
└── AGENTS.md
```

### API 및 데이터 규약
- **`GET /health`**: `{"status": "ok"}` 반환
- **`POST /api/convert`**:
  - 요청: `{"text": string (1자 이상), "target_audience": "boss" | "colleague" | "client" | "team"}`
  - 응답(200): `{"converted_text": string, "target_audience": string, "original_text": string}`
  - 오류: 입력 검증 실패 시 `422`, LLM 호출 오류 시 `500`
- **Swagger UI**: `/docs` 경로에서 확인 가능해야 함
- **수신 대상 4종 (`target_audience`)**:
  - `boss` (상사 / 임원): 격식 있는 경어체, 공손하고 간결하게
  - `colleague` (타팀 동료): 정중하되 협조적인 업무 어조
  - `client` (고객 / 외부): 친절하고 신뢰감을 주는 서비스 어조
  - `team` (팀 내 동료): 간결하고 실무적인 어조

---

## 3. Antigravity 작업 규칙

### 3.1 바이브 코딩 3원칙 (PRD 기반)
1. **완료 기준을 먼저 정의하라**:
   - [PRD_업무말투변환기.md](./PRD_업무말투변환기.md) §2 완료 체크리스트와 필수 기능(`F-01`~`F-06`) 범위 안에서만 구현합니다.
   - **제외 기능 임의 구현 금지**: 로그인/회원 기능, 변환 이력 저장(DB), 과도한 디자인 고도화, 복잡한 에러 재시도 로직 등은 요청 없이 추가하지 않습니다.
2. **조사 먼저, 구현 나중**:
   - `langchain`, `langchain-upstage`, Upstage `Solar-Pro4`, `fastapi` 등 외부 패키지/API를 연동하기 전 최신 버전과 사용법을 먼저 확인합니다(필요 시 `context7` MCP 활용).
   - 패키지 버전과 연동 방식을 확인한 뒤 코드를 작성합니다.
3. **버그는 분석 먼저, 수정 나중**:
   - 에러 발생 시 임의로 코드를 바로 수정하지 않고, **원인을 먼저 분석·설명한 뒤** 합의를 거쳐 수정합니다.

### 3.2 코딩 행동 원칙 (`.agents/skills/karpathy-guidelines/SKILL.md`)
- **Think Before Coding**: 가정을 명시적으로 밝히고, 모호하거나 여러 해석이 가능할 때는 임의로 결정하지 말고 질문합니다. 더 단순한 접근법이 있으면 제안합니다.
- **Simplicity First**: 요청된 문제를 해결하는 최소한의 코드만 작성합니다. 일회성 코드에 대한 과도한 추상화나 요청받지 않은 설정/유연성을 추가하지 않습니다.
- **Surgical Changes**: 요청과 직접 관련된 부분만 수정합니다. 기존 스타일을 유지하고, 인접 코드·주석·포맷을 임의로 고치지 않으며, 본인의 변경으로 생긴 미사용 코드만 정리합니다.
- **Goal-Driven Execution**: "작동하게 만든다" 대신 검증 가능한 기준(예: `/health` 200 응답, `/api/convert` 정상 응답, 화면 변환 및 복사 동작)을 세우고 실제 실행으로 검증합니다.

### 3.3 UI / 프론트엔드 원칙 (`.agents/skills/frontend-design/SKILL.md`)
- 프론트엔드 구현 시 뻔한 AI 템플릿 스타일을 피하고, 직장인용 업무 말투 변환기라는 목적에 맞는 명확한 타이포그래피·색상·레이아웃을 먼저 간단히 계획한 뒤 작성합니다.
- 반응형 레이아웃, 키보드 포커스, 접근성을 기본으로 지키되, PRD의 One Day 범위("작동하는 서비스" 우선)를 넘겨 과도하게 복잡해지지 않도록 절제합니다.

### 3.4 보안 · 환경 · Git 규칙
- **`.env` 절대 보호**: `.env` 파일의 내용을 읽거나, 터미널/응답에 출력하거나, 무단 수정하지 않습니다.
- **`.gitignore` 유지**: `.env`가 항상 제외되어야 하며, Python/Node 작업 산출물(`__pycache__/`, `*.pyc`, `.venv/`, `.DS_Store`, `node_modules/` 등)이 커밋되지 않도록 관리합니다.
- **가상환경 사용**: Python 패키지는 루트의 `.venv/` 가상환경을 기준으로 설치·실행하며, `backend/requirements.txt`에 버전을 명시합니다.
- **사용자 확인 필수**:
  - 다중 파일 생성·수정 등 5단계 이상 작업은 **계획을 먼저 제시하고 승인받은 뒤** 실행합니다.
  - 패키지 설치, Git 커밋/푸시, 브랜치 삭제 등 주의가 필요한 작업은 사전 확인 후 진행하며, `git push --force`, `git reset --hard` 등 파괴적 명령은 절대 자동 실행하지 않습니다.

---

## 4. 완료 및 검증 기준

구현 각 단계가 끝날 때마다 아래 항목을 기준으로 동작을 확인합니다.

- **백엔드**: `uvicorn main:app --reload` 기동, `GET /health` 응답, `POST /api/convert` 4종 대상 변환 동작, `index.html` 정적 서빙, `/docs` Swagger UI 확인, CORS 설정 확인
- **프론트엔드**: 원문 입력 → 수신 대상 4종 단일 선택 → `[변환하기]` 호출 및 로딩 표시 → 결과 출력 → `[복사하기]` 클립보드 복사 동작 확인
- **배포**: GitHub 반영 및 Vercel 배포 후 실제 URL에서 전체 흐름 동작 확인

## 5. 보안 및 금지 사항 (Security & Restrictions)

- **API 키 보호**: `.env` 파일에 저장된 `UPSTAGE_API_KEY` 등이 코드에 노출되거나 커밋되지 않도록 주의합니다.
- **Git 조작**: `~/.gemini/AGENTS.md`에 명시된 Git 관련 금지 작업(강제 푸시, 히스토리 파괴 등)을 절대 수행하지 않습니다.
- **응답 언어**: 모든 설명과 주석은 **한국어**로 작성합니다.
---

## 6. @PRD_업무말투변환기.md 문서와 AGENTS.md 문서 항상 최신화 하기
* 모든 변경사항이 발생하면 (예를 들어 기능이나 요구사항이 변경 되거나, 화면명세가 변경되거나, Source Code가 변경 되거나 라이브러리 버전이 변경되면) 관련된 markdown 문서들도 반드시 업데이트 합니다. 
* 구현이 완료된 사항들은 `@PRD_업무말투변환기.md\2. 완료 체크리스트`에 모두 체크표시를 해서 완료 되었음을 반드시 표시하세요.
* `@PRD_업무말투변환기.md\8. 단계별 구현 순서` 에서도 단계별로 구현이 완료되면 체크표시를 해서 완료 되었음을 반드시 표시하세요.

## 7. Plan 수립한 결과를 plans/ 폴더에 md 형식으로 저장하세요
* 단계별 구현을 요청하면 먼저 단계별 plan markdown 문서를 @plans/ 폴더 아래에 작성하세요.
* Plan을 작성하고 확인을 받으세요.
* 파일명은 단계의 명칭으로 띄어쓰기가 있으면 _로 변환하여 작성하세요.