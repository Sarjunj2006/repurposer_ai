from pydantic import BaseModel
from uuid import UUID
from datetime import datetime


class ContentUploadRequest(BaseModel):
    type: str = "blog_post"
    raw_text: str


class ContentResponse(BaseModel):
    content_id: UUID
    type: str
    raw_text: str
    uploaded_at: datetime

    class Config:
        from_attributes = True