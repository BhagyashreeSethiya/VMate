from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload

from dependencies import get_db, get_current_user, require_role
from models.users import User
from schemas.users import UserResponse, UserUpdate

from core.exceptions import NotFoundException

router = APIRouter(prefix="/users", tags=["Users"])

# 🔹 ADMIN: Get all users (Optimized with Pagination)
@router.get("/admin", response_model=list[UserResponse])
def get_all_users(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(50, ge=1, le=100, description="Max users per page"),
    db: Session = Depends(get_db),
    admin=Depends(require_role("admin"))
):
    skip = (page - 1) * limit
    # Fetch paginated users only
    return db.query(User).options(joinedload(User.preference)).offset(skip).limit(limit).all()


# 🔹 USER: Get own profile  
@router.get("/me", response_model=UserResponse)
def get_me(current_user=Depends(get_current_user)):
    return current_user


# 🔹 USER: Update own profile
@router.patch("/me", response_model=UserResponse)
def update_me(
    user: UserUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    for key, value in user.model_dump(exclude_unset=True).items():
        setattr(current_user, key, value)

    db.commit()
    db.refresh(current_user)
    return current_user

# 🔹 DELETE CURRENT USER ACCOUNT (✨ Soft Delete Implemented)
@router.delete("/me")
def delete_my_account(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1.  User ko inactive kar diya (Ab ye matches mein nahi dikhega)
    current_user.is_active = False
    
    # 2.  Email Scrambling: Email ko badal diya taaki agar ye user 
    # bhavishya mein same email se naya account banana chahe, toh UNIQUE constraint error na aaye.
    current_user.email = f"deleted_{current_user.id}_{current_user.email}"

    # 3.  Database mein changes save kiye
    db.commit()

    # Frontend ke liye message bilkul same rakha hai taaki user ko lage account delete ho gaya!
    return {"message": "Your account has been deleted successfully"}



#  ADMIN: Delete any user
@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_role("admin"))
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise NotFoundException("User not found")

    db.delete(user)
    db.commit()

    return {"message": f"User with id {user_id} has been deleted successfully"}