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
    if db is None: return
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
    if db is None: return []
    # Fetch unread first, then newest
    notifs = list(db.notifications.find({"user_id": user_id}).sort([("is_read", 1), ("created_at", -1)]).limit(20))
    for n in notifs:
        n["_id"] = str(n["_id"])
        n["created_at"] = n["created_at"].isoformat() + "Z"
    return notifs

def mark_notifications_read(user_id: int):
    """Marks all notifications for a user as read."""
    if db is None: return
    db.notifications.update_many({"user_id": user_id, "is_read": False}, {"$set": {"is_read": True}})