from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.schemas import NotificationResponse, UserSimpleResponse
from app.routers.auth import get_current_user
from app.database.db import db

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])

def build_notification_response(n: dict) -> NotificationResponse:
    sender = db.users.get(n["sender_id"], {
        "id": "unknown", "username": "system", "display_name": "System", "avatar": None, "is_verified": False
    })
    return NotificationResponse(
        id=n["id"],
        recipient_id=n["recipient_id"],
        sender_id=n["sender_id"],
        sender=UserSimpleResponse(
            id=sender["id"],
            username=sender["username"],
            display_name=sender["display_name"],
            avatar=sender.get("avatar"),
            is_verified=sender.get("is_verified", False)
        ),
        type=n["type"],
        reference_id=n.get("reference_id"),
        message=n.get("message", ""),
        read=n.get("read", False),
        created_at=n["created_at"]
    )

@router.get("", response_model=List[NotificationResponse])
def get_notifications(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    notifs = [n for n in db.notifications if n["recipient_id"] == user_id]
    notifs.sort(key=lambda n: n["created_at"], reverse=True)
    return [build_notification_response(n) for n in notifs]

@router.get("/unread-count")
def get_unread_count(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    count = sum(1 for n in db.notifications if n["recipient_id"] == user_id and not n.get("read", False))
    return {"unread_count": count}

@router.put("/{notification_id}/read")
def mark_notification_as_read(notification_id: str, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    for n in db.notifications:
        if n["id"] == notification_id and n["recipient_id"] == user_id:
            n["read"] = True
            return {"message": "Notification marked as read"}
    raise HTTPException(status_code=404, detail="Notification not found")

@router.put("/mark-all-read")
def mark_all_as_read(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    for n in db.notifications:
        if n["recipient_id"] == user_id:
            n["read"] = True
    return {"message": "All notifications marked as read"}
