"""FastAPI 메인 애플리케이션 설정."""

import sys
from pathlib import Path

_BACKEND_DIR = Path(__file__).resolve().parent
if str(_BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(_BACKEND_DIR))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from models.schemas import HealthResponse
from routers import convert

app = FastAPI(
    title="업무 말투 변환기 API",
    description="수신 대상에 맞는 비즈니스 말투 변환 서비스",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 배포 시 실제 도메인으로 변경
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(convert.router, prefix="/api")

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

if (FRONTEND_DIR / "css").is_dir():
    app.mount("/css", StaticFiles(directory=FRONTEND_DIR / "css"), name="css")

if (FRONTEND_DIR / "js").is_dir():
    app.mount("/js", StaticFiles(directory=FRONTEND_DIR / "js"), name="js")


@app.get("/health", response_model=HealthResponse, tags=["health"])
def health_check() -> HealthResponse:
    """서버 상태 확인용 헬스 체크 엔드포인트."""
    return HealthResponse(status="ok")


@app.get("/", include_in_schema=False)
def serve_index():
    """프론트엔드 index.html 정적 페이지를 반환합니다."""
    index_path = FRONTEND_DIR / "index.html"
    if index_path.is_file():
        return FileResponse(index_path)
    return {"message": "업무 말투 변환기 API 서버가 실행 중입니다. (/docs 참고)"}
