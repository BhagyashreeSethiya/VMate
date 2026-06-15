from fastapi import APIRouter, Depends, BackgroundTasks, Request
from sqlalchemy.orm import Session
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
import time
import uuid
from datetime import datetime, timedelta

from dependencies import get_db, require_role, get_current_user
from models.users import User
from schemas.auth import UserRegister, UserLogin, RefreshRequest, ResetPasswordRequest, AdminResetRequest, ChangePasswordRequest

# ✨ Email utility and settings imported
from core.email_utils import send_email
from core.config import settings

from core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token
)

from core.redis_client import (
    store_refresh_jti,
    revoke_refresh_jti,
    is_refresh_jti_valid,
    blacklist_access_jti
)

# Custom exceptions
from core.exceptions import (
    BadRequestException,
    UnauthorizedException,
    NotFoundException,
    ForbiddenException
)

# 🛡️ CIRCULAR IMPORT FIX: Ab limiter ko core se import kar rahe hain (main.py se nahi)
from core.limiter import limiter 

router = APIRouter(prefix="/auth", tags=["Auth"])
security = HTTPBearer()

# 🔹 REGISTER (Limited to 5 per minute per IP to prevent spam)
@router.post("/register")
@limiter.limit("5/minute")
async def register(request: Request, user: UserRegister, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    print("\n========== REGISTER API HIT ==========")
    print("EMAIL RECEIVED:", user.email)

    # 🚀 Ab hum apna naya official domain use karenge!
   
    RECIEVING_EMAIL = "vmate.noreply.official@gmail.com"

    if not user.email.endswith("@vitbhopal.ac.in"):
        raise BadRequestException("Only VIT Bhopal email addresses are allowed")

    existing_user = db.query(User).filter(User.email == user.email).first()

    # 🔹 IF USER ALREADY EXISTS
    if existing_user:
        if not existing_user.is_verified:
            verification_token = str(uuid.uuid4())
            existing_user.verification_token = verification_token
            existing_user.verification_token_expiry = datetime.utcnow() + timedelta(hours=24)
            db.commit()

            # ✨ Dynamic Frontend URL
            verification_link = f"{settings.FRONTEND_URL}/verify-email?token={verification_token}"
            
            # 🧠 Firewall Bypass Tweak: Personalized HTML
            html_body = f"""
            <html>
            <body>
                <h3>Welcome back to VMate!</h3>
                <p>Please click the button below to verify your email address:</p>
                <a href="{verification_link}" style="display:inline-block; padding:10px 15px; background:blue; color:white; text-decoration:none; border-radius:5px;">Verify Email</a>
                <br><br>
                <p><i>If you face any issues receiving this email or have any questions, just drop an email to {RECIEVING_EMAIL} and our team will assist you!</i></p>
            </body>
            </html>
            """
            # ✨ Background task se email bheja (No await needed!)
            background_tasks.add_task(send_email, "VMate | Verify Your Email", existing_user.email, html_body)

            # 💡 Smart Fallback UI Message
            return {
                "message": f"Verification email resent successfully! If you do not receive it within 5 minutes, drop an email with the subject 'Resend Verification' to {RECIEVING_EMAIL} for manual approval (will be processed within 24 hours)."
            }

        raise BadRequestException("Email already registered")

    # 🔹 CREATE NEW USER
    hashed_pw = hash_password(user.password)
    verification_token = str(uuid.uuid4())

    new_user = User(
        name=user.name,
        email=user.email,
        hashed_password=hashed_pw,
        hostel=user.hostel,
        block=user.block,
        gender=user.gender,
        role="user",
        verification_token=verification_token,
        is_verified=False,
        verification_token_expiry=datetime.utcnow() + timedelta(hours=24)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # ✨ Dynamic Frontend URL
    verification_link = f"{settings.FRONTEND_URL}/verify-email?token={verification_token}"

    # 🧠 Firewall Bypass Tweak: Personalized HTML
    html_body = f"""
    <html>
    <body>
        <h3>Welcome to VMate!</h3>
        <p>Please click the button below to verify your email address:</p>
        <a href="{verification_link}" style="display:inline-block; padding:10px 15px; background:blue; color:white; text-decoration:none; border-radius:5px;">Verify Email</a>
        <br><br>
        <p><i>If you face any issues receiving this email or have any questions, just drop an email to {RECIEVING_EMAIL} and our team will assist you!</i></p>
    </body>
    </html>
    """
    # ✨ Background task se email bheja
    background_tasks.add_task(send_email, "VMate | Verify Your Email", new_user.email, html_body)

    # Route ke andar fallback message:
    return {
        "message": f"Registered successfully! Please check your VIT email to verify. If you don't receive it within 5 minutes, drop an email with the subject 'Register' to {RECIEVING_EMAIL} for manual approval—we will activate it within 24 hours."
    }

@router.get("/verify/{token}")
def verify_email(token: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.verification_token == token).first()

    if not user:
        raise NotFoundException("Invalid token")
    if user.verification_token_expiry < datetime.utcnow():
        raise BadRequestException("Token expired")
    if user.is_verified:
        return {"message": "Email already verified"}

    user.is_verified = True
    user.verification_token = None
    user.verification_token_expiry = None
    db.commit()

    return {"message": "Email verified successfully"}


# 🔹 LOGIN (Limited to 5 attempts per minute to prevent brute-force attacks)
@router.post("/login")
@limiter.limit("5/minute")
def login(request: Request, user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()

    # ✨ 1. Agar user database mein hai hi nahi (ya delete hone ke baad email change ho gaya)
    if not db_user:
        raise UnauthorizedException("This user is not registered in our database")

    # ✨ 2. Agar user mil gaya, par account inactive/deleted mark ho chuka hai
    if not db_user.is_active:
        raise UnauthorizedException("This user is not registered in our database")

    # ✨ 3. Agar email sahi hai, par password galat hai
    if not verify_password(user.password, db_user.hashed_password):
        raise UnauthorizedException("Invalid credentials")
    
    # ✨ 4. Agar email verify nahi hua hai
    if not db_user.is_verified:
        raise UnauthorizedException("Please verify your email first")

    # Baaki ka token generation code waise ka waisa hi rahega...
    access_token, access_jti = create_access_token({"user_id": db_user.id, "role": db_user.role})
    refresh_token, refresh_jti = create_refresh_token(db_user.id)

    store_refresh_jti(refresh_jti, db_user.id, expires_seconds=7 * 24 * 3600)

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "role": db_user.role
    }

# 🔹 REFRESH TOKEN
@router.post("/refresh")
def refresh(data: RefreshRequest, db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(data.refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "refresh":
            raise UnauthorizedException("Invalid token type")

        user_id = payload.get("user_id")
        jti = payload.get("jti")
        
        if not user_id or not jti:
            raise UnauthorizedException("Invalid token payload")
    except JWTError:
        raise UnauthorizedException("Invalid refresh token")
    
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise UnauthorizedException("User no longer exists")
    if not is_refresh_jti_valid(jti):
        raise UnauthorizedException("Refresh token expired or revoked")

    revoke_refresh_jti(jti)

    new_access_token, new_access_jti = create_access_token({"user_id": db_user.id, "role": db_user.role})
    new_refresh_token, new_refresh_jti = create_refresh_token(db_user.id)

    store_refresh_jti(new_refresh_jti, db_user.id, expires_seconds=7 * 24 * 3600)

    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }

# 🔹 REVOKE REFRESH TOKEN 
@router.post("/revoke")
def revoke(data: RefreshRequest):
    try:
        payload = jwt.decode(data.refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        if payload.get("type") != "refresh":
            raise UnauthorizedException("Invalid token type")
        jti = payload.get("jti")
    except JWTError:
        raise UnauthorizedException("Invalid token")

    revoke_refresh_jti(jti)
    return {"message": "Refresh token revoked"}

# 🔹 LOGOUT 
@router.post("/logout")
def logout(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        jti = payload.get("jti")
        exp = payload.get("exp")
    except JWTError:
        raise UnauthorizedException("Invalid token")

    ttl = exp - int(time.time())
    if ttl < 0:
        ttl = 0

    blacklist_access_jti(jti, ttl)
    return {"message": "Logged out successfully"}

# 🔹 FORGOT PASSWORD (Limited to 3 per hour to save email quota)
@router.post("/forgot-password")
@limiter.limit("3/hour")
async def forgot_password(request: Request, email: str, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()

    # 🚀 Apna naya official domain!
    
    RECIEVING_EMAIL = "vmate.noreply.official@gmail.com"


    if user and user.is_verified:
        token = str(uuid.uuid4())
        user.reset_token = token
        user.reset_token_expiry = datetime.utcnow() + timedelta(minutes=15)
        db.commit()

        # ✨ Dynamic Frontend URL
        reset_link = f"{settings.FRONTEND_URL}/reset-password/{token}"
        
        # 🧠 Firewall Bypass Tweak: Dynamic Multi-line text block with human touch
        email_body = (
            f"Hello,<br><br>"
            f"Please click the button below to reset your VMate password:<br><br>"
            f"<a href='{reset_link}' style='display:inline-block; padding:10px 15px; background:blue; color:white; text-decoration:none; border-radius:5px;'>Reset Password</a><br><br>"
            f"<i>If you face any issues receiving this email or have any questions, "
            f"just drop an email to {RECIEVING_EMAIL} and our team will assist you!</i>"
        )
        
        # ✨ Background tasks
        background_tasks.add_task(send_email, "VMate | Reset Password", user.email, email_body)
        
    # 💡 Smart Fallback UI Message for Users
    return {
        "message": f"Check your VIT Email for the password reset link. If you do not receive it within 5 minutes, drop an email with the subject 'Password Reset' to {RECIEVING_EMAIL}—we will send a temporary password to your mail within 24 hours, which you can use to login and change your password later."
    }

@router.get("/reset-password/{token}")
def verify_reset_token(token: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.reset_token == token).first()

    if not user:
        raise UnauthorizedException("Invalid token")
    if user.reset_token_expiry < datetime.utcnow():
        raise BadRequestException("Token expired")

    return {"message": "Token valid"}

@router.patch("/reset-password/{token}")
def reset_password(token: str, data: ResetPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.reset_token == token).first()

    if not user or user.reset_token_expiry < datetime.utcnow():
        raise UnauthorizedException("Invalid or expired token")
    if not user.is_verified:
        raise BadRequestException("Email not verified")
    if verify_password(data.new_password, user.hashed_password):
        raise BadRequestException("New password cannot be same as old password")

    user.hashed_password = hash_password(data.new_password)
    user.reset_token = None
    user.reset_token_expiry = None
    db.commit()

    return {"message": "Password reset successful"}

# 🔹 ADMIN GENERATE RESET TOKEN
@router.patch("/admin/generate-reset-token")
def admin_generate_reset_token(
    data: AdminResetRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "admin":
        raise ForbiddenException("Only admin allowed")

    user = db.query(User).filter(User.email == data.email).first()
    if not user:
        raise NotFoundException("User not found")

    token = str(uuid.uuid4())
    user.reset_token = token
    user.reset_token_expiry = datetime.utcnow() + timedelta(hours=1)
    db.commit()

    # ✨ Dynamic Frontend URL
    return {"reset_link": f"{settings.FRONTEND_URL}/reset-password/{token}"}

@router.patch("/change-password")
def change_password(
    data: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if not verify_password(data.current_password, current_user.hashed_password):
        raise BadRequestException("Current password incorrect")
    if data.current_password == data.new_password:
        raise BadRequestException("New password cannot be same as old password")

    current_user.hashed_password = hash_password(data.new_password)
    db.commit()

    return {"message": "Password changed successfully"}