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