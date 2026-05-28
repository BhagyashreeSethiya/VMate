from pydantic import BaseModel
from datetime import datetime
from typing import List

class UserMini(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True

class ContactRequestCreate(BaseModel):
    receiver_id: int

class ContactRequestResponse(BaseModel):
    id: int
    sender: UserMini
    receiver: UserMini
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class PaginatedContactRequestResponse(BaseModel):
    total_requests: int
    total_pages: int
    current_page: int
    limit: int
    data: List[ContactRequestResponse]