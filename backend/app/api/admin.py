from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.resource import ImportBatch
from app.schemas.resource import ImportResponse, ImportStatusResponse
from app.services.importer import import_uploaded_csv

router = APIRouter(prefix="/admin", tags=["admin"])


@router.post("/import", response_model=ImportResponse)
async def upload_import(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="CSV upload required")
    batch = import_uploaded_csv(db, file.filename, await file.read())
    warnings = batch.error_summary if isinstance(batch.error_summary, list) else []
    return ImportResponse(import_batch_id=batch.id, status=batch.status, row_count=batch.row_count, warnings=warnings)


@router.get("/import/{batch_id}", response_model=ImportStatusResponse)
def get_import_status(batch_id: int, db: Session = Depends(get_db)):
    batch = db.get(ImportBatch, batch_id)
    if not batch:
        raise HTTPException(status_code=404, detail="Import batch not found")
    return ImportStatusResponse(
        import_batch_id=batch.id,
        filename=batch.filename,
        status=batch.status,
        row_count=batch.row_count,
        error_summary=batch.error_summary,
    )
