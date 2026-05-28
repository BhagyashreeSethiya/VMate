import math
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List

from models.users import User
from schemas.matches import MatchResponse, PaginatedMatchResponse
from services.match_service import match
from dependencies import get_db, get_current_user, require_role

from core.exceptions import NotFoundException

router = APIRouter(prefix="/matches", tags=["Matches"])

# 🔹 USER: Get own matches (PAGINATED)
@router.get("/me", response_model=PaginatedMatchResponse)
def get_my_matches(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(2, ge=1, le=50, description="Items per page"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1. Sirf top 10 matches mangwaye
    top_k_pool = match(db, current_user.id, k=10) 
    
    # 2. Pagination ab sirf is top 10 ke pool par lagega
    total_matches = len(top_k_pool)
    total_pages = math.ceil(total_matches / limit) if total_matches > 0 else 1
    
    skip = (page - 1) * limit
    paginated_data = top_k_pool[skip : skip + limit]
    
    return {
        "total_matches": total_matches,
        "total_pages": total_pages,
        "current_page": page,
        "limit": limit,
        "data": paginated_data
    }
# 🔹 ADMIN: Get matches for any user (PAGINATED)
@router.get("/{user_id}", response_model=PaginatedMatchResponse)
def get_matches_for_user(
    user_id: int,
    page: int = Query(1, ge=1),
    limit: int = Query(6, ge=1, le=50),
    db: Session = Depends(get_db),
    admin=Depends(require_role("admin"))
):
    # 🔹 Check user exists
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise NotFoundException("User not found")

    all_matches = match(db, user_id)
    
    total_matches = len(all_matches)
    total_pages = math.ceil(total_matches / limit) if total_matches > 0 else 1
    
    skip = (page - 1) * limit
    paginated_data = all_matches[skip : skip + limit]

    return {
        "total_matches": total_matches,
        "total_pages": total_pages,
        "current_page": page,
        "limit": limit,
        "data": paginated_data
    }