from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.source_content import SourceContent
from app.models.generated_asset import GeneratedAsset
from app.schemas.calendar import CalendarContentItem

router = APIRouter(prefix="/api", tags=["calendar"])


@router.get("/calendar", response_model=List[CalendarContentItem])
def get_calendar(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])

    contents = (
        db.query(SourceContent)
        .filter(SourceContent.tenant_id == tenant_id)
        .order_by(SourceContent.uploaded_at.desc())
        .all()
    )

    results = []
    for content in contents:
        assets = (
            db.query(GeneratedAsset)
            .filter(GeneratedAsset.content_id == content.content_id)
            .order_by(GeneratedAsset.created_at.desc())
            .all()
        )
        results.append(
            CalendarContentItem(
                content_id=content.content_id,
                type=content.type,
                uploaded_at=content.uploaded_at,
                assets=assets,
            )
        )

    return results