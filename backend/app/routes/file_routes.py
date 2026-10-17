from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
import os
import uuid

from ..database import get_db
from .. import models, schemas
from ..auth import get_current_user
# from ..mongo import log_activity  # Disabled for Milestone 1

router = APIRouter(prefix="/files", tags=["Files"])

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
MAX_FILE_SIZE_MB = int(os.getenv("MAX_FILE_SIZE_MB", "10"))
MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024

os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload", response_model=schemas.FileResponse, status_code=status.HTTP_201_CREATED)
async def upload_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    # Read file to check size
    contents = await file.read()
    file_size = len(contents)

    if file_size > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File too large. Max {MAX_FILE_SIZE_MB} MB allowed.",
        )

    # Generate a unique stored name
    ext = os.path.splitext(file.filename)[1]
    stored_name = f"{uuid.uuid4().hex}{ext}"
    storage_path = os.path.join(UPLOAD_DIR, stored_name)

    # Save file to disk
    with open(storage_path, "wb") as f:
        f.write(contents)

    # Save metadata to DB
    new_file = models.File(
        original_name=file.filename,
        stored_name=stored_name,
        file_size=file_size,
        file_type=file.content_type or "application/octet-stream",
        storage_path=storage_path,
        owner_id=current_user.id,
    )
    db.add(new_file)
    db.commit()
    db.refresh(new_file)

    # log_activity(current_user.id, current_user.email, "UPLOAD", {"filename": file.filename}) # M2 Feature

    return new_file


@router.get("/list", response_model=list[schemas.FileResponse])
def list_files(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    files = (
        db.query(models.File)
        .filter(models.File.owner_id == current_user.id)
        .order_by(models.File.uploaded_at.desc())
        .all()
    )
    return files


@router.get("/{file_id}/download")
def download_file(
    file_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    file = db.query(models.File).filter(models.File.id == file_id).first()

    if not file:
        raise HTTPException(status_code=404, detail="File not found")

    if file.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    file.download_count = (file.download_count or 0) + 1
    db.commit()
    db.refresh(file)

    return {
        "id": file.id,
        "original_name": file.original_name,
        "message": "Download tracked successfully",
    }


@router.delete("/{file_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_file(
    file_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    file = db.query(models.File).filter(models.File.id == file_id).first()

    if not file:
        raise HTTPException(status_code=404, detail="File not found")

    if file.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this file")

    if os.path.exists(file.storage_path):
        os.remove(file.storage_path)

    db.delete(file)
    db.commit()