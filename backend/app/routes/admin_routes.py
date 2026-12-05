from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
import os

from ..database import get_db
from .. import models
from ..auth import require_admin

router = APIRouter(prefix="/admin", tags=["Admin"])


# ============ SCHEMAS ============
class RoleUpdate(BaseModel):
    role: str  # 'user' or 'admin'


# ============ DASHBOARD STATS ============
@router.get("/stats")
def get_admin_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_admin),
):
    """System-wide stats for admin dashboard."""
    total_users = db.query(func.count(models.User.id)).scalar() or 0
    total_files = db.query(func.count(models.File.id)).scalar() or 0
    total_storage = (
        db.query(func.coalesce(func.sum(models.File.file_size), 0)).scalar() or 0
    )
    total_downloads = (
        db.query(func.coalesce(func.sum(models.File.download_count), 0)).scalar() or 0
    )

    admin_count = (
        db.query(func.count(models.User.id))
        .filter(models.User.role == "admin")
        .scalar()
        or 0
    )
    user_count = total_users - admin_count

    return {
        "total_users": total_users,
        "total_files": total_files,
        "total_storage": int(total_storage),
        "total_downloads": int(total_downloads),
        "admin_count": admin_count,
        "user_count": user_count,
    }


# ============ USERS LIST ============
@router.get("/users")
def get_all_users(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_admin),
):
    """List all users with storage usage and file count."""
    users = db.query(models.User).order_by(models.User.created_at.desc()).all()

    result = []
    for u in users:
        storage = (
            db.query(func.coalesce(func.sum(models.File.file_size), 0))
            .filter(models.File.owner_id == u.id)
            .scalar()
            or 0
        )
        file_count = (
            db.query(func.count(models.File.id))
            .filter(models.File.owner_id == u.id)
            .scalar()
            or 0
        )

        result.append(
            {
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "role": u.role,
                "mfa_enabled": u.mfa_enabled,
                "created_at": u.created_at,
                "storage_used": int(storage),
                "file_count": file_count,
            }
        )

    return result


# ============ ALL FILES ============
@router.get("/files")
def get_all_files(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_admin),
):
    """List all files across all users."""
    rows = (
        db.query(models.File, models.User)
        .join(models.User, models.File.owner_id == models.User.id)
        .order_by(models.File.uploaded_at.desc())
        .all()
    )

    result = []
    for file, owner in rows:
        result.append(
            {
                "id": file.id,
                "original_name": file.original_name,
                "file_size": file.file_size,
                "file_type": file.file_type,
                "uploaded_at": file.uploaded_at,
                "download_count": file.download_count or 0,
                "owner_id": owner.id,
                "owner_name": owner.name,
                "owner_email": owner.email,
            }
        )

    return result


# ============ CHANGE USER ROLE ============
@router.patch("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    payload: RoleUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_admin),
):
    """Promote or demote a user."""
    if payload.role not in ["user", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role must be 'user' or 'admin'",
        )

    if user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot change your own role",
        )

    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.role = payload.role
    db.commit()
    db.refresh(user)

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
    }


# ============ DELETE FILE (ADMIN) ============
@router.delete("/files/{file_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_file(
    file_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_admin),
):
    """Admin can delete any file."""
    file = db.query(models.File).filter(models.File.id == file_id).first()
    if not file:
        raise HTTPException(status_code=404, detail="File not found")

    if file.storage_path and os.path.exists(file.storage_path):
        os.remove(file.storage_path)

    db.delete(file)
    db.commit()
    return None


# ============ AUDIT LOGS (MongoDB) ============
@router.get("/audit-logs")
def get_audit_logs(
    current_user: models.User = Depends(require_admin),
):
    """Fetch all activity logs from MongoDB."""
    from ..mongo import db

    logs = list(db.activity_logs.find({}, {"_id": 0}).sort("timestamp", -1).limit(100))

    for log in logs:
        if "timestamp" in log:
            log["timestamp"] = log["timestamp"].isoformat()

    return logs


# ============ ANALYTICS (M3 Tasks 4 & 5) ============
@router.get("/analytics")
def get_analytics(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_admin),
):
    """Storage per user, top downloaded files, total shared."""
    storage_per_user = (
        db.query(models.User.name, func.sum(models.File.file_size).label("storage"))
        .join(models.File, models.User.id == models.File.owner_id)
        .group_by(models.User.id, models.User.name)
        .all()
    )
    storage_data = [
        {"name": row.name, "value": int(row.storage or 0)}
        for row in storage_per_user
    ]

    top_files = (
        db.query(
            models.File.original_name,
            models.File.download_count,
            models.User.name,
        )
        .join(models.User, models.File.owner_id == models.User.id)
        .order_by(models.File.download_count.desc())
        .limit(5)
        .all()
    )
    top_files_data = [
        {
            "file": row.original_name,
            "downloads": row.download_count or 0,
            "owner": row.name,
        }
        for row in top_files
    ]

    total_shared = (
        db.query(func.count(models.File.id))
        .filter(models.File.share_token.isnot(None))
        .scalar()
        or 0
    )

    return {
        "storage_per_user": storage_data,
        "top_files": top_files_data,
        "total_shared": total_shared,
    }


# ============ SUSPICIOUS ACTIVITY (M3 Task 6) ============
@router.get("/suspicious-activity")
def get_suspicious_activity(
    current_user: models.User = Depends(require_admin),
):
    """
    Returns emails flagged for >5 failed login attempts.
    Each flag: {email, failed_count, last_ip, last_attempt_at, first_attempt_at}
    """
    from ..mongo import get_suspicious_users

    return get_suspicious_users()