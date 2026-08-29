from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime


class AssetUpdateRequest(BaseModel):
    body: Optional[str] = None
    status: Optional[str] = None  # draft / in_review / approved


class RegenerateRequest(BaseModel):
    custom_instructions: Optional[str] = None


class AssetVersionResponse(BaseModel):
    version_id: UUID
    body: str
    created_at: datetime

    class Config:
        from_attributes = True