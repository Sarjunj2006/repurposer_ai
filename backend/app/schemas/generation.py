from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import List


class GenerateRequest(BaseModel):
    channels: List[str]  # e.g. ["tweet", "linkedin", "email"]


class AssetResponse(BaseModel):
    asset_id: UUID
    content_id: UUID
    channel: str
    status: str
    body: str
    created_at: datetime

    class Config:
        from_attributes = True