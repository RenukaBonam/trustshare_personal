import os
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives import padding
from cryptography.hazmat.backends import default_backend
import base64

# AES-256 uses a 32-byte key
def generate_key() -> str:
    """Generate a random 256-bit AES key and return as base64 string."""
    key = os.urandom(32)
    return base64.b64encode(key).decode('utf-8')

def encrypt_file(file_data: bytes, base64_key: str) -> bytes:
    """Encrypt file bytes using AES-256 CBC."""
    key = base64.b64decode(base64_key)
    iv = os.urandom(16) # Initialization Vector
    
    # Pad the data to be a multiple of 16 bytes
    padder = padding.PKCS7(128).padder()
    padded_data = padder.update(file_data) + padder.finalize()
    
    # Encrypt
    cipher = Cipher(algorithms.AES(key), modes.CBC(iv), backend=default_backend())
    encryptor = cipher.encryptor()
    encrypted_data = encryptor.update(padded_data) + encryptor.finalize()
    
    # Return IV + Encrypted data (we need the IV to decrypt it later)
    return iv + encrypted_data

def decrypt_file(encrypted_data: bytes, base64_key: str) -> bytes:
    """Decrypt file bytes using AES-256 CBC."""
    key = base64.b64decode(base64_key)
    
    iv = encrypted_data[:16]
    ciphertext = encrypted_data[16:]
    
    cipher = Cipher(algorithms.AES(key), modes.CBC(iv), backend=default_backend())
    decryptor = cipher.decryptor()
    padded_data = decryptor.update(ciphertext) + decryptor.finalize()
    
    unpadder = padding.PKCS7(128).unpadder()
    decrypted_data = unpadder.update(padded_data) + unpadder.finalize()
    
    return decrypted_data