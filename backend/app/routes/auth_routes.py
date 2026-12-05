from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from ..mongo import (
    log_activity,
    create_notification,
    record_failed_login,
    clear_failed_logins,
)

from ..database import get_db
from .. import models, schemas
from ..auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


class VerifyPasswordRequest(BaseModel):
    password: str


@router.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: schemas.UserRegister, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    new_user = models.User(
        name=user_data.name,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        role="user",
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    log_activity(new_user.id, new_user.email, "REGISTER", {"name": new_user.name})
    return new_user


@router.post("/login", response_model=schemas.Token)
def login(credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == credentials.email).first()

    if not user or not verify_password(credentials.password, user.hashed_password):
        # --- Failed login: record + maybe auto-flag ---
        count = record_failed_login(credentials.email)
        log_activity(
            0,
            credentials.email,
            "FAILED_LOGIN",
            {"status": "failed", "failed_count": count},
        )
        # Immediate alert only on the first threshold crossing — handled inside
        # record_failed_login() so we don't spam admins on every wrong password.

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    # --- Successful login: clear the failed-login counter ---
    clear_failed_logins(credentials.email)

    access_token = create_access_token(data={"sub": str(user.id)})
    log_activity(user.id, user.email, "LOGIN", {"status": "success"})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


@router.get("/me", response_model=schemas.UserResponse)
def get_me(current_user: models.User = Depends(get_current_user)):
    return current_user


@router.post("/verify-password")
def verify_password_endpoint(
    payload: VerifyPasswordRequest,
    current_user: models.User = Depends(get_current_user),
):
    if not verify_password(payload.password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password",
        )
    return {"verified": True}


# ============ NOTIFICATIONS ============

@router.get("/notifications")
def fetch_my_notifications(current_user: models.User = Depends(get_current_user)):
    from ..mongo import get_notifications
    target_id = 0 if current_user.role == "admin" else current_user.id
    return get_notifications(target_id)


@router.post("/notifications/read")
def read_my_notifications(current_user: models.User = Depends(get_current_user)):
    from ..mongo import mark_notifications_read
    target_id = 0 if current_user.role == "admin" else current_user.id
    mark_notifications_read(target_id)
    return {"message": "Notifications marked as read"}