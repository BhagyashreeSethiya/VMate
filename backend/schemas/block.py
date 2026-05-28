from pydantic import BaseModel

class BlockResponse(BaseModel):
    blocker_id: int
    blocked_id: int

    model_config = {
        "from_attributes": True
    }