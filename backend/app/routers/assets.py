from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.generated_asset import GeneratedAsset
from app.models.asset_version import AssetVersion
from app.models.source_content import SourceContent
from app.models.style_profile import StyleProfile
from app.schemas.asset import AssetUpdateRequest, RegenerateRequest, AssetVersionResponse
from app.schemas.generation import AssetResponse
from app.services.generation import generate_asset

router = APIRouter(prefix="/api/assets", tags=["assets"])


def _get_owned_asset(db: Session, asset_id: UUID, tenant_id: UUID) -> GeneratedAsset:
    asset = (
        db.query(GeneratedAsset)
        .filter(GeneratedAsset.asset_id == asset_id, GeneratedAsset.tenant_id == tenant_id)
        .first()
    )
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return asset


@router.patch("/{asset_id}", response_model=AssetResponse)
def update_asset(
    asset_id: UUID,
    payload: AssetUpdateRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])
    user_id = UUID(current_user["user_id"])
    asset = _get_owned_asset(db, asset_id, tenant_id)

    if payload.body is not None and payload.body != asset.body:
        version = AssetVersion(asset_id=asset.asset_id, body=asset.body, edited_by=user_id)
        db.add(version)
        asset.body = payload.body

    if payload.status is not None:
        asset.status = payload.status

    db.commit()
    db.refresh(asset)
    return asset


@router.post("/{asset_id}/regenerate", response_model=AssetResponse)
def regenerate_asset(
    asset_id: UUID,
    payload: RegenerateRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])
    user_id = UUID(current_user["user_id"])
    asset = _get_owned_asset(db, asset_id, tenant_id)

    content = db.query(SourceContent).filter(SourceContent.content_id == asset.content_id).first()
    profile = db.query(StyleProfile).filter(StyleProfile.tenant_id == tenant_id).first()
    style_profile = {
        "tone": profile.tone if profile else "professional",
        "vocabulary_rules": profile.vocabulary_rules if profile else "",
        "formatting_rules": profile.formatting_rules if profile else "",
    }

    version = AssetVersion(asset_id=asset.asset_id, body=asset.body, edited_by=user_id)
    db.add(version)

    new_body = generate_asset(
        asset.channel,
        content.raw_text,
        style_profile,
        payload.custom_instructions or "",
        tenant_id=str(tenant_id),
    )
    asset.body = new_body
    asset.status = "draft"

    db.commit()
    db.refresh(asset)
    return asset


@router.get("/{asset_id}/versions", response_model=List[AssetVersionResponse])
def list_asset_versions(
    asset_id: UUID,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])
    _get_owned_asset(db, asset_id, tenant_id)

    return (
        db.query(AssetVersion)
        .filter(AssetVersion.asset_id == asset_id)
        .order_by(AssetVersion.created_at.desc())
        .all()
    )

@router.delete("/{asset_id}")
def delete_asset(
    asset_id: UUID,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])
    asset = _get_owned_asset(db, asset_id, tenant_id)
    db.delete(asset)
    db.commit()
    return {"deleted": True}