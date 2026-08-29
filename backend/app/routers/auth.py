from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token
from app.models.tenant import Tenant
from app.models.user import User
from app.models.membership import TenantMembership
from app.schemas.auth import TenantRegisterRequest, LoginRequest, TokenResponse

router = APIRouter(prefix="/api", tags=["auth"])


@router.post("/tenants/register", response_model=TokenResponse)
def register_tenant(payload: TenantRegisterRequest, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    tenant = Tenant(name=payload.tenant_name)
    db.add(tenant)
    db.flush()  # gets tenant.tenant_id without committing yet

    user = User(
        name=payload.owner_name,
        email=payload.email,
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.flush()

    membership = TenantMembership(
        tenant_id=tenant.tenant_id,
        user_id=user.user_id,
        role="Owner",
    )
    db.add(membership)
    db.commit()

    token = create_access_token(
        tenant_id=str(tenant.tenant_id),
        user_id=str(user.user_id),
        role="Owner",
    )
    return TokenResponse(token=token)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    membership = (
        db.query(TenantMembership)
        .filter(TenantMembership.user_id == user.user_id)
        .first()
    )
    if not membership:
        raise HTTPException(status_code=403, detail="User has no tenant membership")

    token = create_access_token(
        tenant_id=str(membership.tenant_id),
        user_id=str(user.user_id),
        role=membership.role,
    )
    return TokenResponse(token=token)