import hashlib


def hash_password(raw: str) -> str:
    hashed = hashlib.pbkdf2_hmac(
        hash_name="sha256",
        password=raw.encode("utf-8"),
        salt=b'11',
        iterations=10_000,
    )
    return hashed.hex()
