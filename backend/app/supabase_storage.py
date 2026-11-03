import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
SUPABASE_BUCKET = os.getenv("SUPABASE_BUCKET", "trustshare-files")

# --- DEBUG PRINTS ---
print("\n--- SUPABASE DEBUG ---")
print(f"SUPABASE_URL: {SUPABASE_URL}")
print(f"SUPABASE_KEY: {SUPABASE_KEY[:15] + '...' if SUPABASE_KEY else 'None'}")
print(f"SUPABASE_BUCKET: {SUPABASE_BUCKET}")
print("----------------------\n")

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Initialize Supabase Client
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY) if SUPABASE_URL and SUPABASE_KEY else None

def upload_encrypted_file(file_bytes: bytes, stored_name: str) -> str:
    """Uploads to Supabase if keys are provided, else saves locally."""
    if supabase:
        try:
            # Upload to Supabase bucket
            supabase.storage.from_(SUPABASE_BUCKET).upload(
                path=stored_name,
                file=file_bytes,
                file_options={"content-type": "application/octet-stream"}
            )
            print(f"☁️ Successfully uploaded to Supabase: {stored_name}")
            return f"supabase://{SUPABASE_BUCKET}/{stored_name}"
        except Exception as e:
            print(f"❌ SUPABASE UPLOAD FAILED: {e}")
            raise Exception(f"Cloud upload failed: {e}")
            
    # --- LOCAL STORAGE FALLBACK (If no keys) ---
    storage_path = os.path.join(UPLOAD_DIR, stored_name)
    with open(storage_path, "wb") as f:
        f.write(file_bytes)
    print(f"💾 Saved locally: {stored_name}")
    return storage_path

def download_encrypted_file(storage_path: str) -> bytes:
    """Downloads from Supabase or local disk."""
    if storage_path.startswith("supabase://"):
        if not supabase:
            raise Exception("Supabase client not initialized")
            
        key = storage_path.split("/")[-1]
        res = supabase.storage.from_(SUPABASE_BUCKET).download(key)
        return res
    else:
        with open(storage_path, "rb") as f:
            return f.read()