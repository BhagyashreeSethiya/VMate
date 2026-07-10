from sqlalchemy import Column, Integer, String, DateTime
from db.database import Base
from sqlalchemy.orm import relationship
from sqlalchemy import Boolean, DateTime, func

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True)

    hashed_password = Column(String, nullable=False)
    role = Column(String, default="user")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

   
    hostel = Column(String)
    block = Column(String)
    gender = Column(String)

    phone = Column(String, nullable=True)
    counseling_phase = Column(String, default="Phase 1", nullable=True)

    verification_token = Column(String, nullable=True)
    verification_token_expiry = Column(DateTime, nullable=True)
    is_verified = Column(Boolean, default=False)

    reset_token = Column(String, nullable=True)
    reset_token_expiry = Column(DateTime, nullable=True)

    preference = relationship("Preference", back_populates="user", uselist=False, cascade="all, delete")