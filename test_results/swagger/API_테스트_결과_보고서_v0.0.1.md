# Swagger API 테스트 결과 보고서 (v0.0.1)

- **테스트 일시**: 2026-12-23 16:46 (KST)
- **테스트 대상**: `http://localhost:8000/docs` (업무 말투 변환기 API `0.1.0`, OAS `3.1`)
- **테스트 도구**: Playwright (Chromium Headless)
- **테스트 결과 요약**: 전체 **2건** 중 **2건 PASS** (성공률 100%)

---

## 1. 테스트 결과 요약

| No | 엔드포인트 | 메서드 | 상태 코드 | 결과 | 비고 |
|---|---|---|---|---|---|
| 1 | `/health` | `GET` | `200` | PASS | `{"status": "ok"}` 정상 응답 |
| 2 | `/api/convert` | `POST` | `200` | PASS | `solar-pro4` 기반 말투 변환 및 `access-control-allow-origin: *` 확인 |

---

## 2. 상세 테스트 내역

### 2.1 `GET /health` (Health Check)
- **요청 URL**: `http://localhost:8000/health`
- **요청 파라미터**: 없음
- **응답 상태 코드**: `200`
- **응답 본문**:
```json
{
  "status": "ok"
}
```
- **응답 헤더(주요)**:
  - `content-type`: `application/json`
  - `server`: `uvicorn`
- **판정**: **PASS**

---

### 2.2 `POST /api/convert` (Convert Message)
- **요청 URL**: `http://localhost:8000/api/convert`
- **요청 본문**:
```json
{
  "text": "내일까지 보고서 제출 어려울 것 같음",
  "target_audience": "boss"
}
```
- **응답 상태 코드**: `200`
- **응답 본문**:
```json
{
  "converted_text": "내일 중으로 보고서 제출이 어려울 것으로 예상되어, 이 점 미리 말씀드립니다.",
  "target_audience": "boss",
  "original_text": "내일까지 보고서 제출 어려울 것 같음"
}
```
- **응답 헤더(주요)**:
  - `access-control-allow-origin`: `*`
  - `content-type`: `application/json`
  - `server`: `uvicorn`
- **판정**: **PASS**
