import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base


class GeneratedAsset(Base):
    __tablename__ = "generated_assets"

    asset_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    content_id = Column(UUID(as_uuid=True), ForeignKey("source_content.content_id"), nullable=False)
    tenant_id = Column(UUID(as_uuid=True), ForeignKey("tenants.tenant_id"), nullable=False)
    channel = Column(String, nullable=False)  # tweet / linkedin / email
    status = Column(String, default="draft")  # draft / in_review / approved
    body = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)