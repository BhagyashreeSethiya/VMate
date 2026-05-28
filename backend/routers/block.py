from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from models.block import Block
from models.users import User

from dependencies import get_db, get_current_user

from core.exceptions import (
    NotFoundException,
    BadRequestException
)

router = APIRouter(prefix="/block", tags=["Block"])


# 🔹 BLOCK USER
@router.post("/{user_id}")
def block_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    if user_id == current_user.id:
        raise BadRequestException("Cannot block yourself")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise NotFoundException("User not found")

    existing = db.query(Block).filter(
        Block.blocker_id == current_user.id,
        Block.blocked_id == user_id
    ).first()

    if existing:
        raise BadRequestException("User already blocked")

    block = Block(
        blocker_id=current_user.id,
        blocked_id=user_id
    )

    db.add(block)
    db.commit()

    return {"message": "User blocked successfully"}


# 🔹 UNBLOCK USER
@router.delete("/{user_id}")
def unblock_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    block = db.query(Block).filter(
        Block.blocker_id == current_user.id,
        Block.blocked_id == user_id
    ).first()

    if not block:
        raise NotFoundException("User is not blocked")

    db.delete(block)
    db.commit()

    return {"message": "User unblocked successfully"}


# 🔹 LIST BLOCKED USERS (Optimized with JOIN)
@router.get("/")
def get_blocked_users(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    # ✨ Ek single query mein Join lagakar data fetch kiya!
    blocked_users = db.query(User).join(
        Block, User.id == Block.blocked_id
    ).filter(
        Block.blocker_id == current_user.id
    ).all()

    result = []
    for user in blocked_users:
        result.append({
            "user_id": user.id,
            "name": user.name,
        })

    return result