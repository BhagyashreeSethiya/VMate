from pydantic import BaseModel, EmailStr
from typing import Optional
from schemas.preferences import PreferenceResponse

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    hostel: str
    block: str
    gender: str
    is_verified: bool
    phone: Optional[str] = None
    
    # ✨ Naya field add kiya, purane users ke liye default None rahega
    counseling_phase: Optional[str] = None
    
    preference: Optional[PreferenceResponse] = None
    
    model_config = {
        "from_attributes": True
    }
    
class UserUpdate(BaseModel):
    name: Optional[str] = None
    hostel: Optional[str] = None
    block: Optional[str] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    
    # ✨ PATCH request mein phase accept karne ke liye
    counseling_phase: Optional[str] = None