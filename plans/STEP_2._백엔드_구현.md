# STEP 2. 백엔드 구현 계획

> **기준 문서**: [PRD_업무말투변환기.md](../PRD_업무말투변환기.md) §2, §4, §5, §6, §7, §8  
> **작성일**: 2026-12-23  
> **목표**: FastAPI + LangChain + Upstage `solar-pro4` 기반의 업무 말투 변환 백엔드 API 구현 및 로컬 동작 검증

---

## 1. 사전 조사 결과 (원칙 2 적용)

- **Upstage 모델명 확인 (Context7 / Upstage Console)**:
  - 공식 API 모델 별칭은 소문자 `solar-pro4`입니다. (PRD 표기 `"solar-Pro4"` → 코드에서는 `model="solar-pro4"` 사용)
- **LangChain 연동 방식 (`langchain-upstage==0.7.7`)**:
  - `from langchain_upstage import ChatUpstage`
  - `from langchain_core.messages import SystemMessage, HumanMessage`
  - `UPSTAGE_API_KEY` 환경 변수를 자동 참조하며, `chat.invoke([SystemMessage(...), HumanMessage(...)])` 호출 후 `response.content`로 변환 결과를 반환받습니다.
- **실행 경로 고려사항**:
  - `cd backend` 후 `uvicorn main:app --reload` 실행 시 루트(`.env`)를 안정적으로 로드하기 위해 `Path(__file__).resolve().parent.parent / ".env"` 경로를 명시해 `load_dotenv()`를 호출합니다.
  - STEP 3에서 `frontend/index.html`이 생성되기 전에도 서버 기동 오류가 나지 않도록 정적 파일 마운트 및 루트(`/`) 라우팅을 안전하게 구성합니다.

---

## 2. 구현 대상 파일 및 작업 순서

1. **`backend/models/schemas.py`** — Pydantic 요청/응답 스키마 정의
   - `TargetAudience = Literal["boss", "colleague", "client", "team"]`
   - `ConvertRequest`: `text` (공백 제외 1자 이상 검증, `422` 오류 반환), `target_audience` (`TargetAudience`)
   - `ConvertResponse`: `converted_text`, `target_audience`, `original_text`
   - `HealthResponse`: `status` (`"ok"`)

2. **`backend/prompts/templates.py`** — 수신 대상별 시스템 프롬프트 정의
   - `PROMPTS` 딕셔너리: `boss`, `colleague`, `client`, `team` 4종
   - 원문의 핵심 의미를 유지하면서 수신 대상에 맞는 비즈니스 말투로 변환하도록 지시

3. **`backend/services/tone_converter.py`** — LangChain + Upstage `solar-pro4` 연동
   - 루트 `.env` 로드 (`python-dotenv`)
   - `ChatUpstage(model="solar-pro4")` 인스턴스 생성 및 `SystemMessage` + `HumanMessage` 기반 변환 함수 `convert_tone(text, target_audience)` 구현

4. **`backend/routers/convert.py`** — `/api/convert` 라우터 구현
   - `APIRouter()` 정의 및 `POST /convert` 엔드포인트 구현 (`prefix="/api"`와 결합해 `POST /api/convert`)
   - LLM API 호출 실패 시 `HTTPException(status_code=500, detail="LLM API 호출 중 오류가 발생했습니다.")` 반환

5. **`backend/main.py`** — FastAPI 앱, CORS, Health Check, 정적 페이지 라우팅
   - `FastAPI` 앱 생성 (제목/설명 설정, `/docs` Swagger UI 제공)
   - `CORSMiddleware` 설정 (`allow_origins=["*"]`, `allow_methods=["*"]`, `allow_headers=["*"]`)
   - `GET /health` → `{"status": "ok"}`
   - `convert.router` 등록 (`prefix="/api"`)
   - 정적 페이지 라우팅: `GET /` → `frontend/index.html` 서빙 (파일 존재 시 `FileResponse`, 미생성 상태에서는 안내 메시지 반환) 및 `frontend/` 정적 자산(`/css`, `/js`) 마운트

6. **문서 최신화**
   - 구현 및 검증 완료 후 [PRD_업무말투변환기.md](../PRD_업무말투변환기.md)의 `2. 완료 체크리스트`(백엔드 항목) 및 `8. 단계별 구현 순서`(STEP 2) 완료 체크(`[x]`)

---

## 3. 제외 범위 (요청 외 구현 금지)

- 로그인/회원 인증, DB 이력 저장, 복잡한 재시도(Retry) 로직, 과도한 추상화는 구현하지 않습니다.

---

## 4. 검증 계획

서버 실행(`cd backend; ..\.venv\Scripts\uvicorn.exe main:app --port 8000`) 후 아래 항목을 실제로 확인합니다.

1. `GET /health` → HTTP 200 및 `{"status": "ok"}` 응답 확인
2. `GET /docs` → HTTP 200 Swagger UI 접근 확인
3. `POST /api/convert` 입력 검증 실패 케이스(빈 문자열 또는 잘못된 `target_audience`) → HTTP 422 확인
4. `POST /api/convert` 정상 요청 (`boss`, `colleague`, `client`, `team`) → HTTP 200 및 `converted_text` 반환 확인
5. CORS 헤더(`Access-Control-Allow-Origin`) 응답 포함 여부 확인
