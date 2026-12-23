"""요청 및 응답 Pydantic 스키마 정의."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator

TargetAudience = Literal["boss", "colleague", "client", "team"]


class ConvertRequest(BaseModel):
    """말투 변환 요청 스키마."""

    text: str = Field(..., min_length=1, description="변환할 원문 텍스트")
    target_audience: TargetAudience = Field(
        ..., description="수신 대상 (boss, colleague, client, team)"
    )

    @field_validator("text")
    @classmethod
    def validate_text_not_blank(cls, value: str) -> str:
        """공백만 입력된 경우를 방지합니다."""
        stripped = value.strip()
        if not stripped:
            raise ValueError("text 필드는 필수입니다.")
        return stripped


class ConvertResponse(BaseModel):
    """말투 변환 응답 스키마."""

    converted_text: str
    target_audience: TargetAudience
    original_text: str


class HealthResponse(BaseModel):
    """헬스 체크 응답 스키마."""

    status: str
