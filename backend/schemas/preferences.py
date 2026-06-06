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
    
    # ✨ TEMPORARY FIX: Inko Optional banaiye taaki Response crash na ho
    class_timing: Optional[str] = None
    sleep_lighting: Optional[str] = None

class PreferenceCreate(PreferenceBase):
    pass

class PreferenceUpdate(BaseModel):
    sleeping_time: Optional[str] = Field(None, example="10PM-6AM")
    study_time: Optional[str] = Field(None, example="exam_only") 
    cleanliness_level: Optional[str] = Field(None, example="High")
    cgpa: Optional[float] = Field(None, example=8.5)   
    noise_tolerance: Optional[str] = Field(None, example="Low")
    bed_type: Optional[str] = Field(None, example="Single")
    bed_style: Optional[str] = Field(None, example="Flat")
    ac_nonac: Optional[str] = Field(None, example="AC")
    personality: Optional[str] = Field(None, example="Introvert")
    
    class_timing: Optional[str] = Field(None, example="Flexible (can vary from sem to sem)")
    sleep_lighting: Optional[str] = Field(None, example="Only during exams/urgent work")

class PreferenceResponse(PreferenceBase):
    id: int
    user_id: int

    model_config = {
        "from_attributes": True
    }