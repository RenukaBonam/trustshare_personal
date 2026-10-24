from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from datetime import datetime, timedelta, timezone
import secrets
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import os
import uuid
import io

from ..database import get_db
from .. import models, schemas
from ..auth import get_current_user
from ..encryption import generate_key, encrypt_file, decrypt_file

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
    contents = await file.read()
    file_size = len(contents)

    if file_size > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File too large. Max {MAX_FILE_SIZE_MB} MB allowed.",
        )

    # 1. Generate unique AES-256 key
    encryption_key = generate_key()

    # 2. Encrypt the file contents
    encrypted_contents = encrypt_file(contents, encryption_key)

    # 3. Save ENCRYPTED file to disk
    ext = os.path.splitext(file.filename)[1]
    stored_name = f"{uuid.uuid4().hex}{ext}.enc" # .enc means encrypted
    storage_path = os.path.join(UPLOAD_DIR, stored_name)

    with open(storage_path, "wb") as f:
        f.write(encrypted_contents)

    # 4. Save metadata + encryption key to DB
    new_file = models.File(
        original_name=file.filename,
        stored_name=stored_name,
        file_size=file_size,
        file_type=file.content_type or "application/octet-stream",
        storage_path=storage_path,
        owner_id=current_user.id,
        encryption_key=encryption_key # Store the key
    )
    db.add(new_file)
    db.commit()
    db.refresh(new_file)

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

# NEW: Real File Download with Decryption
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

    # 1. Read ENCRYPTED bytes from disk
    with open(file.storage_path, "rb") as f:
        encrypted_contents = f.read()

    # 2. Decrypt in memory using the key
    decrypted_contents = decrypt_file(encrypted_contents, file.encryption_key)

    # 3. Track download
    file.download_count = (file.download_count or 0) + 1
    db.commit()

    # 4. Return the decrypted file as a stream
    return StreamingResponse(
        io.BytesIO(decrypted_contents),
        media_type=file.file_type,
        headers={"Content-Disposition": f'attachment; filename="{file.original_name}"'}
    )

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

# ============ SECURE SHARING ============

@router.post("/{file_id}/share")
def generate_share_link(
    file_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    file = db.query(models.File).filter(models.File.id == file_id).first()

    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    if file.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    # Generate a secure random token
    token = secrets.token_urlsafe(32)
    
    # Set expiry to 24 hours from now
    expiry = datetime.now(timezone.utc) + timedelta(hours=24)

    file.share_token = token
    file.share_expires_at = expiry
    db.commit()

    # Return the link (we will use localhost for dev)
    share_url = f"http://localhost:5173/shared/{token}"
    return {"share_url": share_url, "expires_at": expiry}


@router.get("/share/{token}")
def access_shared_file(
    token: str,
    db: Session = Depends(get_db),
):
    # This endpoint is PUBLIC (no Depends(get_current_user))
    file = db.query(models.File).filter(models.File.share_token == token).first()

    if not file:
        raise HTTPException(status_code=404, detail="Invalid or expired link")

    # Check if the link has expired
    if file.share_expires_at:
        # Convert to naive datetime for comparison if needed, 
        # or ensure both are timezone-aware
        now = datetime.now(timezone.utc)
        expiry = file.share_expires_at
        if expiry.tzinfo is None:
            expiry = expiry.replace(tzinfo=timezone.utc)
            
        if now > expiry:
            raise HTTPException(status_code=403, detail="This link has expired")

    # Read and decrypt
    with open(file.storage_path, "rb") as f:
        encrypted_contents = f.read()

    decrypted_contents = decrypt_file(encrypted_contents, file.encryption_key)
    file.download_count = (file.download_count or 0) + 1
    db.commit()

    return StreamingResponse(
        io.BytesIO(decrypted_contents),
        media_type=file.file_type,
        headers={"Content-Disposition": f'attachment; filename="{file.original_name}"'}
    )

@router.post("/{file_id}/revoke-share")
def revoke_share_link(
    file_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    file = db.query(models.File).filter(models.File.id == file_id).first()

    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    
    # Access Control: Only the owner can revoke the link
    if file.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    # Destroy the token and expiry
    file.share_token = None
    file.share_expires_at = None
    db.commit()

    return {"message": "Share link revoked successfully"}