import os
from pymongo import MongoClient
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "trustshare_activity")

# 2-second timeout so it doesn't hang the app
try:
    client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=2000)
    db = client[MONGO_DB_NAME]
except Exception as e:
    print(f"⚠️ MongoDB connection error: {e}")
    db = None

SUSPICIOUS_THRESHOLD = 5  # > 5 failed logins = flagged


def log_activity(user_id: int, email: str, action: str, details: dict = None, ip_address: str = "127.0.0.1"):
    if db is None:
        return
    try:
        db.activity_logs.insert_one({
            "timestamp": datetime.utcnow(),
            "user_id": user_id,
            "email": email,
            "action": action,
            "ip_address": ip_address,
            "details": details or {}
        })
        print(f"✅ MongoDB Log: {action} by {email}")
    except Exception as e:
        print(f"⚠️ MongoDB Log Failed: {e}")


def create_notification(user_id: int, title: str, message: str, notif_type: str = "info"):
    """Creates a notification for a specific user (or admin)."""
    if db is None:
        return
    try:
        db.notifications.insert_one({
            "user_id": user_id,
            "title": title,
            "message": message,
            "type": notif_type,
            "is_read": False,
            "created_at": datetime.utcnow()
        })
    except Exception as e:
        print(f"⚠️ Notification Failed: {e}")


def get_notifications(user_id: int):
    """Fetches all notifications for a user."""
    if db is None:
        return []
    notifs = list(
        db.notifications.find({"user_id": user_id})
        .sort([("is_read", 1), ("created_at", -1)])
        .limit(20)
    )
    for n in notifs:
        n["_id"] = str(n["_id"])
        n["created_at"] = n["created_at"].isoformat() + "Z"
    return notifs


def mark_notifications_read(user_id: int):
    """Marks all notifications for a user as read."""
    if db is None:
        return
    db.notifications.update_many(
        {"user_id": user_id, "is_read": False}, {"$set": {"is_read": True}}
    )


# ============ SUSPICIOUS ACTIVITY (M3 Task 6) ============

def record_failed_login(email: str, ip_address: str = "127.0.0.1") -> int:
    """
    Increment failed-login count for an email.
    Returns the new total count.
    Notifies all admins the FIRST time the count crosses the threshold.
    """
    if db is None:
        return 0

    try:
        # Upsert: create if missing, otherwise increment
        result = db.failed_logins.find_one_and_update(
            {"email": email},
            {
                "$inc": {"failed_count": 1},
                "$set": {"last_attempt_at": datetime.utcnow(), "last_ip": ip_address},
                "$setOnInsert": {"first_attempt_at": datetime.utcnow(), "flagged": False},
            },
            upsert=True,
            return_document=True,  # returns the updated doc (pymongo 3.11+)
        )

        count = result.get("failed_count", 1)

        # First time crossing the threshold → notify admins + log
        if count == SUSPICIOUS_THRESHOLD + 1 and not result.get("flagged"):
            db.failed_logins.update_one(
                {"email": email}, {"$set": {"flagged": True}}
            )
            create_notification(
                user_id=0,
                title="🚨 Suspicious Activity Detected",
                message=f"{email} has {count} failed login attempts (last IP: {ip_address})",
                notif_type="security",
            )
            log_activity(
                0,
                email,
                "SUSPICIOUS_LOGIN_ATTEMPT",
                {"failed_count": count, "ip": ip_address},
                ip_address=ip_address,
            )

        return count

    except Exception as e:
        print(f"⚠️ record_failed_login error: {e}")
        return 0


def clear_failed_logins(email: str):
    """Reset the failed-login counter after a successful login."""
    if db is None:
        return
    try:
        db.failed_logins.delete_one({"email": email})
    except Exception as e:
        print(f"⚠️ clear_failed_logins error: {e}")


def get_suspicious_users(threshold: int = SUSPICIOUS_THRESHOLD):
    """
    Returns all emails with failed_count > threshold, most-recent first.
    Also returns count for current threshold (in case UI wants it).
    """
    if db is None:
        return {"threshold": threshold, "flags": []}

    try:
        cursor = db.failed_logins.find(
            {"failed_count": {"$gt": threshold}}
        ).sort("last_attempt_at", -1)

        flags = []
        for doc in cursor:
            flags.append({
                "email": doc.get("email", "unknown"),
                "failed_count": doc.get("failed_count", 0),
                "last_ip": doc.get("last_ip", "—"),
                "last_attempt_at": (
                    doc["last_attempt_at"].isoformat() + "Z"
                    if doc.get("last_attempt_at") else None
                ),
                "first_attempt_at": (
                    doc["first_attempt_at"].isoformat() + "Z"
                    if doc.get("first_attempt_at") else None
                ),
            })

        return {"threshold": threshold, "flags": flags}
    except Exception as e:
        print(f"⚠️ get_suspicious_users error: {e}")
        return {"threshold": threshold, "flags": []}