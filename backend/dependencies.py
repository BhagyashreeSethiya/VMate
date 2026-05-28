from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError

from db.database import SessionLocal
from sqlalchemy.orm import Session

from models.users import User
from core.config import settings
from core.redis_client import is_access_jti_blacklisted

security = HTTPBearer()


# 🔹 DB Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# 🔹 Get Current User (AUTH)
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )

        user_id = payload.get("user_id")
        token_type = payload.get("type")
        jti = payload.get("jti")

        # ❌ Invalid token
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")

        # ❌ Only access token allowed
        if token_type != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")

        # ❌ Blacklisted token check (logout)
        if jti and is_access_jti_blacklisted(jti):
            raise HTTPException(status_code=401, detail="Token revoked")

    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.query(User).filter(User.id == int(user_id)).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return user


# 🔐 ROLE-BASED ACCESS CONTROL (RBAC)
def require_role(role: str):

    def role_checker(current_user: User = Depends(get_current_user)):

        # ❌ Role mismatch
        if current_user.role != role:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

        return current_user

    return role_checker