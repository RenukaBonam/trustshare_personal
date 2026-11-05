from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
import os
import uuid
import io
import secrets
from cryptography.exceptions import InvalidTag

from ..database import get_db
from .. import models, schemas
from ..auth import get_current_user
from ..encryption import generate_key, encrypt_file, decrypt_file
from ..supabase_storage import upload_encrypted_file, download_encrypted_file
from ..mongo import get_notifications, mark_notifications_read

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

    # 1. Generate unique protected AES-256 key (Envelope Encryption)
    encryption_key = generate_key()

    # 2. Encrypt the file contents using AES-256-GCM
    encrypted_contents = encrypt_file(contents, encryption_key)

    # 3. Save ENCRYPTED file (S3 or Local)
    ext = os.path.splitext(file.filename)[1]
    stored_name = f"{uuid.uuid4().hex}{ext}.enc"
    
    storage_path = upload_encrypted_file(encrypted_contents, stored_name)

    # 4. Save metadata + protected key to DB
    new_file = models.File(
        original_name=file.filename,
        stored_name=stored_name,
        file_size=file_size,
        file_type=file.content_type or "application/octet-stream",
        storage_path=storage_path,
        owner_id=current_user.id,
        encryption_key=encryption_key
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

    # 1. Read ENCRYPTED bytes from S3 or Local
    encrypted_contents = download_encrypted_file(file.storage_path)

    # 2. Decrypt in memory using the key
    try:
        decrypted_contents = decrypt_file(encrypted_contents, file.encryption_key)
    except InvalidTag:
        raise HTTPException(
            status_code=400, 
            detail="Security Alert: File integrity check failed. The file may have been tampered with."
        )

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

    # Delete from storage (S3 or Local)
    if not file.storage_path.startswith("s3://"):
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

    share_url = f"http://localhost:5173/shared/{token}"
    return {"share_url": share_url, "expires_at": expiry}

@router.get("/share/{token}")
def access_shared_file(
    token: str,
    db: Session = Depends(get_db),
):
    file = db.query(models.File).filter(models.File.share_token == token).first()

    if not file:
        raise HTTPException(status_code=404, detail="Invalid or expired link")

    # Check if the link has expired
    if file.share_expires_at:
        now = datetime.now(timezone.utc)
        expiry = file.share_expires_at
        if expiry.tzinfo is None:
            expiry = expiry.replace(tzinfo=timezone.utc)
            
        if now > expiry:
            raise HTTPException(status_code=403, detail="This link has expired")

    # Read from S3 or Local
    encrypted_contents = download_encrypted_file(file.storage_path)

    try:
        decrypted_contents = decrypt_file(encrypted_contents, file.encryption_key)
    except InvalidTag:
        raise HTTPException(
            status_code=400, 
            detail="Security Alert: File integrity check failed. The file may have been tampered with."
        )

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
    
    if file.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    file.share_token = None
    file.share_expires_at = None
    db.commit()

    return {"message": "Share link revoked successfully"}

@router.get("/notifications")
def fetch_my_notifications(current_user: models.User = Depends(get_current_user)):
    # If user is admin, they get admin notifications (user_id=0), else their own
    target_id = 0 if current_user.role == "admin" else current_user.id
    return get_notifications(target_id)

@router.post("/notifications/read")
def read_my_notifications(current_user: models.User = Depends(get_current_user)):
    target_id = 0 if current_user.role == "admin" else current_user.id
    mark_notifications_read(target_id)
    return {"message": "Notifications marked as read"}