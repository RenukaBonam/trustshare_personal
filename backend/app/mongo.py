import os
from pymongo import MongoClient
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "trustshare_activity")

# Only initialize if needed later for M2
client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=2000)
db = client[MONGO_DB_NAME]

def log_activity(user_id: int, email: str, action: str, details: dict = None):
    """To be integrated fully in Milestone 2 (Activity Dashboard)"""
    try:
        log_entry = {
            "timestamp": datetime.utcnow(),
            "user_id": user_id,
            "email": email,
            "action": action,
            "details": details or {}
        }
        db.activity_logs.insert_one(log_entry)
        print(f"✅ MongoDB Log saved: {action}")
    except Exception as e:
        print(f"❌ MongoDB Log Error (Skipped): {e}")