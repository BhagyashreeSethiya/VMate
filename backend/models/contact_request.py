from sqlalchemy import Column, Integer, ForeignKey, String, DateTime
from datetime import datetime
from db.database import Base
from sqlalchemy import Boolean
from sqlalchemy.orm import relationship

class ContactRequest(Base):
    __tablename__ = "contact_requests"

    id = Column(Integer, primary_key=True, index=True)

    sender_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    receiver_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))

    status = Column(String, default="pending")
    created_at = Column(DateTime, default=datetime.utcnow)

    is_contact_shared = Column(Boolean, default=False)

    sender = relationship("User", foreign_keys=[sender_id])
    receiver = relationship("User", foreign_keys=[receiver_id])