import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from app.routers.auth import get_current_user
from app.database.db import db

router = APIRouter(prefix="/api/users", tags=["Follows"])

@router.post("/{user_id}/follow")
def follow_user(user_id: str, current_user: dict = Depends(get_current_user)):
    follower_id = current_user["id"]
    if follower_id == user_id:
        raise HTTPException(status_code=400, detail="You cannot follow yourself")
        
    target_user = db.users.get(user_id)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    already_following = any(
        f["follower_id"] == follower_id and f["following_id"] == user_id 
        for f in db.follows
    )
    
    if not already_following:
        db.follows.append({
            "id": str(uuid.uuid4()),
            "follower_id": follower_id,
            "following_id": user_id,
            "created_at": datetime.now(timezone.utc)
        })
        # Send notification
        db.notifications.append({
            "id": f"n-{str(uuid.uuid4())[:8]}",
            "recipient_id": user_id,
            "sender_id": follower_id,
            "type": "follow",
            "reference_id": follower_id,
            "message": "started following you",
            "read": False,
            "created_at": datetime.now(timezone.utc)
        })

    followers_count = sum(1 for f in db.follows if f["following_id"] == user_id)
    return {"is_following": True, "followers_count": followers_count}

@router.delete("/{user_id}/follow")
def unfollow_user(user_id: str, current_user: dict = Depends(get_current_user)):
    follower_id = current_user["id"]
    target_user = db.users.get(user_id)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    db.follows = [
        f for f in db.follows 
        if not (f["follower_id"] == follower_id and f["following_id"] == user_id)
    ]
    
    followers_count = sum(1 for f in db.follows if f["following_id"] == user_id)
    return {"is_following": False, "followers_count": followers_count}
