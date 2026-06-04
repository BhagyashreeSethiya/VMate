from pydantic import BaseModel, Field
from typing import Optional

class PreferenceBase(BaseModel):
    sleeping_time: str
    study_time: str
    cleanliness_level: str
    cgpa: float
    noise_tolerance: str
    bed_type: str
    ac_nonac: str
    bed_style: str
    personality: str

class PreferenceCreate(PreferenceBase):
    pass

class PreferenceUpdate(BaseModel):
    sleeping_time: Optional[str] = Field(None, example="10PM-6AM")
    # ✨ Example updated to reflect our new option, baaki sab safe hai!
    study_time: Optional[str] = Field(None, example="exam_only") 
    cleanliness_level: Optional[str] = Field(None, example="High")
    cgpa: Optional[float] = Field(None, example=8.5)   # 🔥 FIXED
    noise_tolerance: Optional[str] = Field(None, example="Low")
    bed_type: Optional[str] = Field(None, example="Single")
    bed_style: Optional[str] = Field(None, example="Flat")
    ac_nonac: Optional[str] = Field(None, example="AC")
    personality: Optional[str] = Field(None, example="Introvert")

class PreferenceResponse(PreferenceBase):
    id: int
    user_id: int

    model_config = {
        "from_attributes": True
    }