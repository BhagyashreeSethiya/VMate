from sqlalchemy import Column, Integer, String, ForeignKey, Float
from sqlalchemy.orm import relationship
from db.database import Base

class Preference(Base):
    __tablename__ = "preferences"

    id = Column(Integer, primary_key=True, index=True)
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True)

    sleeping_time = Column(String)
    study_time = Column(String)
    cleanliness_level = Column(String)
    cgpa = Column(Float)
    noise_tolerance = Column(String)
    bed_type = Column(String)
    ac_nonac = Column(String)
    bed_style = Column(String)
    personality = Column(String)
   
    # relationship
    user = relationship("User", back_populates="preference")