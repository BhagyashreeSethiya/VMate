from pydantic import BaseModel
from typing import List
from schemas.users import UserResponse

class MatchResponse(BaseModel):
    user: UserResponse
    similarity: float
    reasons: list[str]

# 🔹 NAYA SCHEMA PAGINATION KE LIYE
class PaginatedMatchResponse(BaseModel):
    total_matches: int
    total_pages: int
    current_page: int
    limit: int
    data: List[MatchResponse]