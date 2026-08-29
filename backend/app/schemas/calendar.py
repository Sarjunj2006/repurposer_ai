from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import List


class CalendarAssetItem(BaseModel):
    asset_id: UUID
    channel: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class CalendarContentItem(BaseModel):
    content_id: UUID
    type: str
    uploaded_at: datetime
    assets: List[CalendarAssetItem]

    class Config:
        from_attributes = True