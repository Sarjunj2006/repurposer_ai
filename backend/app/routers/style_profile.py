from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from uuid import UUID

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.style_profile import StyleProfile
from app.schemas.style_profile import StyleProfileRequest, StyleProfileResponse

router = APIRouter(prefix="/api/style-profile", tags=["style-profile"])


@router.post("", response_model=StyleProfileResponse)
def upsert_style_profile(
    payload: StyleProfileRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])
    profile = db.query(StyleProfile).filter(StyleProfile.tenant_id == tenant_id).first()

    if profile:
        profile.tone = payload.tone
        profile.vocabulary_rules = payload.vocabulary_rules
        profile.formatting_rules = payload.formatting_rules
    else:
        profile = StyleProfile(tenant_id=tenant_id, **payload.model_dump())
        db.add(profile)

    db.commit()
    db.refresh(profile)
    return profile


@router.get("", response_model=StyleProfileResponse)
def get_style_profile(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])
    profile = db.query(StyleProfile).filter(StyleProfile.tenant_id == tenant_id).first()
    if not profile:
        profile = StyleProfile(
            tenant_id=tenant_id,
            tone="professional",
            vocabulary_rules="",
            formatting_rules="",
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile