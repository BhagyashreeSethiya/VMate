from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload, aliased
from sqlalchemy import or_, and_

from dependencies import get_db, get_current_user, require_role
from models import ContactRequest
from schemas.contact_request import ContactRequestResponse, PaginatedContactRequestResponse

from models.users import User
from models.block import Block

from core.exceptions import (
    AppException,
    NotFoundException,
    BadRequestException,
    ForbiddenException
)

import math

router = APIRouter(prefix="/requests", tags=["Contact Requests"])


@router.post("/send", response_model=ContactRequestResponse)
def send_request(
    receiver_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    # 🔹 check receiver exists
    receiver = db.query(User).filter(User.id == receiver_id).first()
    if not receiver:
        raise NotFoundException("User not found")

    # 🔹 prevent self request
    if receiver_id == current_user.id:
        raise BadRequestException("Cannot send request to yourself")

    # 🔥 BLOCK CHECK (Optimized)
    is_blocked = db.query(Block).filter(
        or_(
            and_(Block.blocker_id == current_user.id, Block.blocked_id == receiver_id),
            and_(Block.blocker_id == receiver_id, Block.blocked_id == current_user.id)
        )
    ).count() > 0

    if is_blocked:
        raise ForbiddenException("User is blocked")

    # 🔹 reverse request check
    existing_reverse = db.query(ContactRequest).filter(
        ContactRequest.sender_id == receiver_id,
        ContactRequest.receiver_id == current_user.id
    ).first()

    if existing_reverse:
        raise BadRequestException("User already sent you a request")

    # 🔹 prevent duplicate request
    existing = db.query(ContactRequest).filter(
        ContactRequest.sender_id == current_user.id,
        ContactRequest.receiver_id == receiver_id
    ).first()

    if existing:
        raise BadRequestException("Request already sent")

    # 🔹 create request
    request = ContactRequest(
        sender_id=current_user.id,
        receiver_id=receiver_id,
        status="pending"
    )

    db.add(request)
    db.commit()
    db.refresh(request)

    return request


@router.get("/outgoing", response_model=PaginatedContactRequestResponse)
def get_outgoing(
    page: int = Query(1, ge=1),
    limit: int = Query(5, ge=1, le=50),
    db: Session = Depends(get_db), 
    current_user=Depends(get_current_user)
):
    base_query = db.query(ContactRequest).filter(ContactRequest.sender_id == current_user.id)
    
    total_requests = base_query.count()
    total_pages = math.ceil(total_requests / limit) if total_requests > 0 else 1
    
    skip = (page - 1) * limit
    
    paginated_data = base_query.options(
        joinedload(ContactRequest.sender),
        joinedload(ContactRequest.receiver)
    ).offset(skip).limit(limit).all()

    return {
        "total_requests": total_requests,
        "total_pages": total_pages,
        "current_page": page,
        "limit": limit,
        "data": paginated_data
    }


@router.get("/incoming", response_model=PaginatedContactRequestResponse)
def get_incoming(
    page: int = Query(1, ge=1),
    limit: int = Query(5, ge=1, le=50),
    db: Session = Depends(get_db), 
    current_user=Depends(get_current_user)
):
    base_query = db.query(ContactRequest).filter(ContactRequest.receiver_id == current_user.id)
    
    total_requests = base_query.count()
    total_pages = math.ceil(total_requests / limit) if total_requests > 0 else 1
    
    skip = (page - 1) * limit
    
    paginated_data = base_query.options(
        joinedload(ContactRequest.sender),
        joinedload(ContactRequest.receiver)
    ).offset(skip).limit(limit).all()

    return {
        "total_requests": total_requests,
        "total_pages": total_pages,
        "current_page": page,
        "limit": limit,
        "data": paginated_data
    }


@router.patch("/{request_id}/accept")
def accept_request(request_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    req = db.query(ContactRequest).filter(ContactRequest.id == request_id).first()

    if not req:
        raise NotFoundException("Request not found")
    if req.receiver_id != current_user.id:
        raise ForbiddenException("Not allowed")
    if req.status != "pending":
        raise BadRequestException("Request already processed")

    req.status = "accepted"
    req.is_contact_shared = True
    db.commit()

    return {"message": "Request accepted"}


@router.patch("/{request_id}/reject")
def reject_request(request_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    req = db.query(ContactRequest).filter(ContactRequest.id == request_id).first()

    if not req:
        raise NotFoundException("Request not found")
    if req.status != "pending":
        raise BadRequestException("Request already processed")
    if req.receiver_id != current_user.id:
        raise ForbiddenException("Not allowed")

    req.status = "rejected"
    db.commit()

    return {"message": "Request rejected"}


@router.delete("/{request_id}")
def cancel_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    req = db.query(ContactRequest).filter(ContactRequest.id == request_id).first()

    if not req:
        raise NotFoundException("Request not found")
    if req.sender_id != current_user.id:
        raise ForbiddenException("Not allowed")
    if req.status != "pending":
        raise BadRequestException("Cannot cancel processed request")

    db.delete(req)
    db.commit()

    return {"message": "Request cancelled successfully"}


@router.get("/matches")
def get_matches(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    # 🚀 Optimized: No for-loop queries. We fetch everything in one go.
    
    # 1. Get blocked IDs (Subquery style for memory efficiency)
    blocked_by_me = db.query(Block.blocked_id).filter(Block.blocker_id == current_user.id).all()
    blocked_me = db.query(Block.blocker_id).filter(Block.blocked_id == current_user.id).all()
    blocked_ids = set([id[0] for id in blocked_by_me] + [id[0] for id in blocked_me])

    # 2. Fetch all accepted requests WITH the associated user data loaded
    Sender = aliased(User)
    Receiver = aliased(User)
    
    requests = db.query(ContactRequest, Sender, Receiver).join(
        Sender, ContactRequest.sender_id == Sender.id
    ).join(
        Receiver, ContactRequest.receiver_id == Receiver.id
    ).filter(
        or_(
            ContactRequest.sender_id == current_user.id,
            ContactRequest.receiver_id == current_user.id
        ),
        ContactRequest.status == "accepted"
    ).all()

    result = []
    for req, sender, receiver in requests:
        # Identify the "other" user
        other_user = receiver if req.sender_id == current_user.id else sender

        if other_user.id in blocked_ids:
            continue

        user_data = {
            "user_id": other_user.id,
            "name": other_user.name
        }

        if req.is_contact_shared:
            user_data["email"] = other_user.email
            if getattr(other_user, "phone", None):
                user_data["phone"] = other_user.phone

        result.append(user_data)

    return result
    