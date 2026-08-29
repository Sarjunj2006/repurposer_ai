from pydantic import BaseModel
from uuid import UUID
from datetime import datetime


class BrandDocumentResponse(BaseModel):
    doc_id: UUID
    filename: str
    uploaded_at: datetime

    class Config:
        from_attributes = True