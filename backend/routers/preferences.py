from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from dependencies import get_db, get_current_user, require_role
from models.preferences import Preference
from models.users import User
from schemas.preferences import (
    PreferenceCreate,
    PreferenceUpdate,
    PreferenceResponse
)

from core.exceptions import NotFoundException

router = APIRouter(prefix="/preferences", tags=["Preferences"])


# 🔐 CREATE or UPDATE Preference
@router.post("/", response_model=PreferenceResponse)
def create_or_update_preference(
    preference: PreferenceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 🛑 Backend Guardrail: Validation for CGPA
    if preference.cgpa is not None and (preference.cgpa < 0 or preference.cgpa > 10):
        raise HTTPException(status_code=400, detail="CGPA must be between 0.0 and 10.0")

    existing = db.query(Preference).filter(
        Preference.user_id == current_user.id
    ).first()

    # UPDATE if exists
    if existing:
        for key, value in preference.model_dump(exclude_unset=True).items():
            setattr(existing, key, value)

        db.commit()
        db.refresh(existing)
        return existing

    # CREATE new
    new_preference = Preference(
        **preference.model_dump(exclude_unset=True),
        user_id=current_user.id
    )

    db.add(new_preference)
    db.commit()
    db.refresh(new_preference)

    return new_preference


# 🔐 GET my Preference
@router.get("/me", response_model=PreferenceResponse)
def get_my_preference(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    preference = db.query(Preference).filter(
        Preference.user_id == current_user.id
    ).first()

    if not preference:
        raise NotFoundException("Preference not found")

    return preference


# 🔐 UPDATE my Preference
@router.patch("/me", response_model=PreferenceResponse)
def update_my_preference(
    updated_data: PreferenceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 🛑 Backend Guardrail: Validation for CGPA on patch update
    if updated_data.cgpa is not None and (updated_data.cgpa < 0 or updated_data.cgpa > 10):
        raise HTTPException(status_code=400, detail="CGPA must be between 0.0 and 10.0")

    preference = db.query(Preference).filter(
        Preference.user_id == current_user.id
    ).first()

    if not preference:
        raise NotFoundException("Preference not found")

    for key, value in updated_data.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(preference, key, value)

    db.commit()
    db.refresh(preference)

    return preference


# 🔹 ADMIN: Get any user's preference
@router.get("/{user_id}", response_model=PreferenceResponse)
def get_any_pref(
    user_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_role("admin"))
):

    pref = db.query(Preference).filter(
        Preference.user_id == user_id
    ).first()

    if not pref:
        raise NotFoundException("Preference not found")

    return pref


# 🔐 DELETE my Preference
@router.delete("/me")
def delete_my_preference(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    preference = db.query(Preference).filter(
        Preference.user_id == current_user.id
    ).first()

    if not preference:
        raise NotFoundException("Preference not found")

    db.delete(preference)
    db.commit()

    return {"message": "Preference deleted successfully"}