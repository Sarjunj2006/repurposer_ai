from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.orm import Session
from uuid import UUID
from typing import List

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.brand_document import BrandDocument
from app.schemas.brand_document import BrandDocumentResponse
from app.services.text_extraction import extract_text_from_file
from app.services.rag import add_document_to_tenant_store

router = APIRouter(prefix="/api/brand-documents", tags=["brand-documents"])


@router.post("/upload", response_model=BrandDocumentResponse)
async def upload_brand_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])

    file_bytes = await file.read()
    text = extract_text_from_file(file.filename, file_bytes)

    doc = BrandDocument(tenant_id=tenant_id, filename=file.filename)
    db.add(doc)
    db.commit()
    db.refresh(doc)

    add_document_to_tenant_store(str(tenant_id), str(doc.doc_id), text)

    return doc


@router.get("", response_model=List[BrandDocumentResponse])
def list_brand_documents(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    tenant_id = UUID(current_user["tenant_id"])
    return (
        db.query(BrandDocument)
        .filter(BrandDocument.tenant_id == tenant_id)
        .order_by(BrandDocument.uploaded_at.desc())
        .all()
    )