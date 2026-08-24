import uuid
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Header
from app.schemas.schemas import (
    CommentCreate, CommentUpdate, CommentResponse, UserSimpleResponse
)
from app.routers.auth import get_current_user, get_current_user_optional
from app.database.db import db

router = APIRouter(tags=["Comments"])

def build_comment_node(comment: dict, all_comments: List[dict], current_user: Optional[dict] = None) -> CommentResponse:
    author = db.users.get(comment["author_id"], {
        "id": "unknown", "username": "deleted", "display_name": "Deleted User", "avatar": None, "is_verified": False
    })
    
    cid = comment["id"]
    like_count = sum(1 for l in db.likes if l.get("comment_id") == cid)
    is_liked = False
    if current_user:
        is_liked = any(l.get("comment_id") == cid and l["user_id"] == current_user["id"] for l in db.likes)

    # Find direct children
    children = [c for c in all_comments if c.get("parent_id") == cid]
    children.sort(key=lambda c: c["created_at"])
    reply_nodes = [build_comment_node(c, all_comments, current_user) for c in children]

    return CommentResponse(
        id=cid,
        post_id=comment["post_id"],
        author_id=comment["author_id"],
        author=UserSimpleResponse(
            id=author["id"],
            username=author["username"],
            display_name=author["display_name"],
            avatar=author.get("avatar"),
            is_verified=author.get("is_verified", False)
        ),
        parent_id=comment.get("parent_id"),
        content=comment["content"],
        like_count=like_count,
        is_liked=is_liked,
        replies=reply_nodes,
        created_at=comment["created_at"],
        updated_at=comment.get("updated_at", comment["created_at"])
    )

@router.get("/api/posts/{post_id}/comments", response_model=List[CommentResponse])
def get_post_comments(post_id: str, authorization: Optional[str] = Header(None)):
    current_user = get_current_user_optional(authorization)
    post_comments = [c for c in db.comments.values() if c.get("post_id") == post_id]
    
    # Root level comments
    root_comments = [c for c in post_comments if not c.get("parent_id")]
    root_comments.sort(key=lambda c: c["created_at"], reverse=False)

    return [build_comment_node(c, post_comments, current_user) for c in root_comments]

@router.post("/api/posts/{post_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def create_comment(post_id: str, data: CommentCreate, current_user: dict = Depends(get_current_user)):
    post = db.posts.get(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
        
    parent_id = data.parent_id
    if parent_id and parent_id not in db.comments:
        raise HTTPException(status_code=404, detail="Parent comment not found")

    cid = f"com-{str(uuid.uuid4())[:8]}"
    now = datetime.now(timezone.utc)
    comment = {
        "id": cid,
        "post_id": post_id,
        "author_id": current_user["id"],
        "parent_id": parent_id,
        "content": data.content.strip(),
        "like_count": 0,
        "created_at": now,
        "updated_at": now
    }
    db.comments[cid] = comment
    
    # Send notification
    user_id = current_user["id"]
    if parent_id:
        parent_comment = db.comments[parent_id]
        if parent_comment["author_id"] != user_id:
            db.notifications.append({
                "id": f"n-{str(uuid.uuid4())[:8]}",
                "recipient_id": parent_comment["author_id"],
                "sender_id": user_id,
                "type": "reply",
                "reference_id": post_id,
                "message": "replied to your comment",
                "read": False,
                "created_at": now
            })
    else:
        if post["author_id"] != user_id:
            db.notifications.append({
                "id": f"n-{str(uuid.uuid4())[:8]}",
                "recipient_id": post["author_id"],
                "sender_id": user_id,
                "type": "comment",
                "reference_id": post_id,
                "message": f"commented on your post '{post['title'][:40]}...'",
                "read": False,
                "created_at": now
            })

    all_comments = [c for c in db.comments.values() if c.get("post_id") == post_id]
    return build_comment_node(comment, all_comments, current_user)

@router.put("/api/comments/{comment_id}", response_model=CommentResponse)
def update_comment(comment_id: str, data: CommentUpdate, current_user: dict = Depends(get_current_user)):
    comment = db.comments.get(comment_id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    if comment["author_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="You do not have permission to edit this comment")

    comment["content"] = data.content.strip()
    comment["updated_at"] = datetime.now(timezone.utc)
    
    all_comments = [c for c in db.comments.values() if c.get("post_id") == comment["post_id"]]
    return build_comment_node(comment, all_comments, current_user)

@router.delete("/api/comments/{comment_id}")
def delete_comment(comment_id: str, current_user: dict = Depends(get_current_user)):
    comment = db.comments.get(comment_id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    if comment["author_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="You do not have permission to delete this comment")

    del db.comments[comment_id]
    db.likes = [l for l in db.likes if l.get("comment_id") != comment_id]
    return {"message": "Comment deleted successfully"}

@router.post("/api/comments/{comment_id}/like")
def toggle_like_comment(comment_id: str, current_user: dict = Depends(get_current_user)):
    comment = db.comments.get(comment_id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
        
    user_id = current_user["id"]
    existing_idx = None
    for idx, l in enumerate(db.likes):
        if l.get("comment_id") == comment_id and l["user_id"] == user_id:
            existing_idx = idx
            break
            
    if existing_idx is not None:
        db.likes.pop(existing_idx)
        is_liked = False
    else:
        db.likes.append({
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "post_id": None,
            "comment_id": comment_id,
            "created_at": datetime.now(timezone.utc)
        })
        is_liked = True

    like_count = sum(1 for l in db.likes if l.get("comment_id") == comment_id)
    return {"is_liked": is_liked, "like_count": like_count}
