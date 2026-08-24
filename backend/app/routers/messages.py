import uuid
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.schemas import (
    MessageCreate, MessageResponse, ConversationResponse, UserSimpleResponse
)
from app.routers.auth import get_current_user
from app.database.db import db

router = APIRouter(prefix="/api/messages", tags=["Messages"])

def get_or_create_conversation(user1_id: str, user2_id: str) -> dict:
    for conv in db.conversations.values():
        if (conv["user1_id"] == user1_id and conv["user2_id"] == user2_id) or \
           (conv["user1_id"] == user2_id and conv["user2_id"] == user1_id):
            return conv
            
    conv_id = f"conv-{str(uuid.uuid4())[:8]}"
    now = datetime.now(timezone.utc)
    conv = {
        "id": conv_id,
        "user1_id": user1_id,
        "user2_id": user2_id,
        "last_message": "",
        "last_message_at": now,
        "created_at": now
    }
    db.conversations[conv_id] = conv
    return conv

@router.get("/conversations", response_model=List[ConversationResponse])
def get_conversations(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    user_convs = [
        c for c in db.conversations.values() 
        if c["user1_id"] == user_id or c["user2_id"] == user_id
    ]
    user_convs.sort(key=lambda c: c["last_message_at"], reverse=True)

    result = []
    for c in user_convs:
        other_user_id = c["user2_id"] if c["user1_id"] == user_id else c["user1_id"]
        other_user = db.users.get(other_user_id, {
            "id": other_user_id, "username": "unknown", "display_name": "User", "avatar": None, "is_verified": False
        })
        
        unread_count = sum(
            1 for m in db.messages 
            if m["conversation_id"] == c["id"] and m["receiver_id"] == user_id and not m.get("read", False)
        )
        
        result.append(ConversationResponse(
            id=c["id"],
            other_user=UserSimpleResponse(
                id=other_user["id"],
                username=other_user["username"],
                display_name=other_user["display_name"],
                avatar=other_user.get("avatar"),
                is_verified=other_user.get("is_verified", False)
            ),
            last_message=c.get("last_message", ""),
            last_message_at=c["last_message_at"],
            unread_count=unread_count,
            created_at=c["created_at"]
        ))
    return result

@router.get("/conversations/{other_user_id}/messages", response_model=List[MessageResponse])
def get_messages_with_user(other_user_id: str, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    conv = get_or_create_conversation(user_id, other_user_id)
    
    # Mark messages as read
    conv_messages = [m for m in db.messages if m["conversation_id"] == conv["id"]]
    for m in conv_messages:
        if m["receiver_id"] == user_id:
            m["read"] = True
            
    conv_messages.sort(key=lambda m: m["created_at"])
    
    result = []
    for m in conv_messages:
        sender = db.users.get(m["sender_id"], {
            "id": m["sender_id"], "username": "user", "display_name": "User", "avatar": None, "is_verified": False
        })
        result.append(MessageResponse(
            id=m["id"],
            conversation_id=m["conversation_id"],
            sender_id=m["sender_id"],
            receiver_id=m["receiver_id"],
            sender=UserSimpleResponse(
                id=sender["id"],
                username=sender["username"],
                display_name=sender["display_name"],
                avatar=sender.get("avatar"),
                is_verified=sender.get("is_verified", False)
            ),
            content=m["content"],
            read=m["read"],
            created_at=m["created_at"]
        ))
    return result

@router.post("", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def send_message(data: MessageCreate, current_user: dict = Depends(get_current_user)):
    sender_id = current_user["id"]
    receiver_id = data.receiver_id
    
    if sender_id == receiver_id:
        raise HTTPException(status_code=400, detail="Cannot send message to yourself")
        
    receiver = db.users.get(receiver_id)
    if not receiver:
        raise HTTPException(status_code=404, detail="Recipient user not found")

    conv = get_or_create_conversation(sender_id, receiver_id)
    now = datetime.now(timezone.utc)
    
    msg_id = f"m-{str(uuid.uuid4())[:8]}"
    msg = {
        "id": msg_id,
        "conversation_id": conv["id"],
        "sender_id": sender_id,
        "receiver_id": receiver_id,
        "content": data.content.strip(),
        "read": False,
        "created_at": now
    }
    db.messages.append(msg)
    
    conv["last_message"] = data.content.strip()
    conv["last_message_at"] = now
    
    return MessageResponse(
        id=msg["id"],
        conversation_id=conv["id"],
        sender_id=sender_id,
        receiver_id=receiver_id,
        sender=UserSimpleResponse(
            id=current_user["id"],
            username=current_user["username"],
            display_name=current_user["display_name"],
            avatar=current_user.get("avatar"),
            is_verified=current_user.get("is_verified", False)
        ),
        content=msg["content"],
        read=False,
        created_at=now
    )
