import os
import base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.fernet import Fernet
from dotenv import load_dotenv

load_dotenv()

# Master Key for Envelope Encryption (Encrypts the file keys in the DB)
MASTER_KEY_STR = os.getenv("MASTER_KEY")
if not MASTER_KEY_STR:
    raise ValueError("MASTER_KEY is missing from .env")

master_fernet = Fernet(MASTER_KEY_STR.encode())

def generate_key() -> str:
    """Generates a 256-bit key and encrypts it with the Master Key (Envelope Encryption)."""
    raw_key = AESGCM.generate_key(bit_length=256)
    base64_key = base64.b64encode(raw_key).decode('utf-8')
    # Encrypt the key before storing it in Postgres
    protected_key = master_fernet.encrypt(base64_key.encode()).decode('utf-8')
    return protected_key

def encrypt_file(file_data: bytes, protected_key: str) -> bytes:
    """Encrypts file using AES-256-GCM."""
    # 1. Decrypt the protected key using Master Key
    base64_key = master_fernet.decrypt(protected_key.encode()).decode('utf-8')
    key = base64.b64decode(base64_key)
    
    aesgcm = AESGCM(key)
    nonce = os.urandom(12) # 12-byte nonce for GCM
    
    # Encrypt and get the authentication tag appended
    ciphertext = aesgcm.encrypt(nonce, file_data, None)
    
    # Return nonce + ciphertext (we need the nonce to decrypt)
    return nonce + ciphertext

def decrypt_file(encrypted_data: bytes, protected_key: str) -> bytes:
    """Decrypts file using AES-256-GCM."""
    # 1. Decrypt the protected key
    base64_key = master_fernet.decrypt(protected_key.encode()).decode('utf-8')
    key = base64.b64decode(base64_key)
    
    # 2. Extract nonce (first 12 bytes) and ciphertext
    nonce = encrypted_data[:12]
    ciphertext = encrypted_data[12:]
    
    aesgcm = AESGCM(key)
    # 3. Decrypt and verify authentication tag automatically
    decrypted_data = aesgcm.decrypt(nonce, ciphertext, None)
    
    return decrypted_data