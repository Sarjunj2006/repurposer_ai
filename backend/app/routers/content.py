from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.source_content import SourceContent
from app.schemas.content import ContentUploadRequest, ContentResponse

router = APIRouter(prefix="/api/content", tags=["content"])


@router.post("/upload", response_model=ContentResponse)
def upload_content(
    payload: ContentUploadRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])
    user_id = UUID(current_user["user_id"])

    content = SourceContent(
        tenant_id=tenant_id,
        type=payload.type,
        raw_text=payload.raw_text,
        uploaded_by=user_id,
    )
    db.add(content)
    db.commit()
    db.refresh(content)
    return content


@router.get("", response_model=List[ContentResponse])
def list_content(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])
    return (
        db.query(SourceContent)
        .filter(SourceContent.tenant_id == tenant_id)
        .order_by(SourceContent.uploaded_at.desc())
        .all()
    )