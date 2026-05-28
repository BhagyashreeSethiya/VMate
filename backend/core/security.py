from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
import uuid

from core.config import settings

pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


# 🔐 Password hashing
def hash_password(password: str):
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str):
    return pwd_context.verify(plain_password, hashed_password)


# 🔐 Create Access Token
def create_access_token(data: dict):
    expire = datetime.utcnow() + timedelta(minutes=15)
    jti = str(uuid.uuid4())

    to_encode = data.copy()

    to_encode.update({
        "type": "access",
        "jti": jti,
        "exp": expire
    })

    token = jwt.encode(
        to_encode,
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM
    )

    return token, jti


# 🔁 Create Refresh Token
def create_refresh_token(user_id: int):
    expire = datetime.utcnow() + timedelta(days=7)
    jti = str(uuid.uuid4())

    payload = {
        "user_id": user_id,
        "type": "refresh",
        "jti": jti,
        "exp": expire
    }

    token = jwt.encode(
        payload,
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM
    )

    return token, jti