from pydantic import BaseModel, EmailStr


class TenantRegisterRequest(BaseModel):
    tenant_name: str
    owner_name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    token: str