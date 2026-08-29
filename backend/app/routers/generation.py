from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.source_content import SourceContent
from app.models.style_profile import StyleProfile
from app.models.generated_asset import GeneratedAsset
from app.schemas.generation import GenerateRequest, AssetResponse
from app.services.generation import generate_asset

router = APIRouter(prefix="/api/content", tags=["generation"])


@router.post("/{content_id}/generate", response_model=List[AssetResponse])
def generate_content(
    content_id: UUID,
    payload: GenerateRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])

    content = (
        db.query(SourceContent)
        .filter(SourceContent.content_id == content_id, SourceContent.tenant_id == tenant_id)
        .first()
    )
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")

    profile = db.query(StyleProfile).filter(StyleProfile.tenant_id == tenant_id).first()
    style_profile = {
        "tone": profile.tone if profile else "professional",
        "vocabulary_rules": profile.vocabulary_rules if profile else "",
        "formatting_rules": profile.formatting_rules if profile else "",
    }

    results = []
    for channel in payload.channels:
        body = generate_asset(channel, content.raw_text, style_profile, tenant_id=str(tenant_id))
        asset = GeneratedAsset(
            content_id=content.content_id,
            tenant_id=tenant_id,
            channel=channel,
            body=body,
        )
        db.add(asset)
        results.append(asset)

    db.commit()
    for asset in results:
        db.refresh(asset)

    return results