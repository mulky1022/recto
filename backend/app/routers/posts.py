import uuid
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Header, Query
from app.schemas.schemas import (
    PostCreate, PostUpdate, PostResponse, PostFeedResponse, UserSimpleResponse, CommunityResponse
)
from app.routers.auth import get_current_user, get_current_user_optional
from app.database.db import db

router = APIRouter(prefix="/api/posts", tags=["Posts"])

def build_post_response(post: dict, current_user: Optional[dict] = None) -> PostResponse:
    author = db.users.get(post["author_id"], {
        "id": "unknown", "username": "deleted", "display_name": "Deleted User", "avatar": None, "is_verified": False
    })
    
    community_data = None
    if post.get("community_id") and post["community_id"] in db.communities:
        c = db.communities[post["community_id"]]
        is_member = False
        if current_user:
            is_member = any(m["community_id"] == c["id"] and m["user_id"] == current_user["id"] for m in db.community_members)
        community_data = CommunityResponse(
            id=c["id"],
            name=c["name"],
            slug=c["slug"],
            description=c["description"],
            icon=c.get("icon"),
            banner=c.get("banner"),
            category=c.get("category", "General"),
            member_count=c.get("member_count", 1),
            post_count=sum(1 for p in db.posts.values() if p.get("community_id") == c["id"]),
            creator_id=c.get("creator_id"),
            is_member=is_member,
            rules=c.get("rules", []),
            created_at=c.get("created_at", datetime.now(timezone.utc))
        )

    # Likes & Saves
    post_id = post["id"]
    like_count = sum(1 for l in db.likes if l.get("post_id") == post_id)
    comment_count = sum(1 for c in db.comments.values() if c.get("post_id") == post_id)
    
    is_liked = False
    is_saved = False
    if current_user:
        is_liked = any(l.get("post_id") == post_id and l["user_id"] == current_user["id"] for l in db.likes)
        is_saved = any(s["post_id"] == post_id and s["user_id"] == current_user["id"] for s in db.saved_posts)

    return PostResponse(
        id=post["id"],
        title=post["title"],
        content=post["content"],
        image_url=post.get("image_url", ""),
        author_id=post["author_id"],
        author=UserSimpleResponse(
            id=author["id"],
            username=author["username"],
            display_name=author["display_name"],
            avatar=author.get("avatar"),
            is_verified=author.get("is_verified", False)
        ),
        community_id=post.get("community_id"),
        community=community_data,
        like_count=like_count,
        comment_count=comment_count,
        is_liked=is_liked,
        is_saved=is_saved,
        created_at=post["created_at"],
        updated_at=post.get("updated_at", post["created_at"])
    )

@router.get("", response_model=PostFeedResponse)
def get_posts(
    feed_type: str = Query("for_you", enum=["for_you", "following", "latest", "popular"]),
    community_id: Optional[str] = None,
    author_username: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    authorization: Optional[str] = Header(None)
):
    current_user = get_current_user_optional(authorization)
    all_posts = list(db.posts.values())

    # Filter by community
    if community_id:
        all_posts = [p for p in all_posts if p.get("community_id") == community_id]

    # Filter by author
    if author_username:
        target_author = next((u for u in db.users.values() if u["username"].lower() == author_username.lower()), None)
        if target_author:
            all_posts = [p for p in all_posts if p.get("author_id") == target_author["id"]]
        else:
            all_posts = []

    # Feed type filtering & sorting
    if feed_type == "following":
        if current_user:
            following_user_ids = {f["following_id"] for f in db.follows if f["follower_id"] == current_user["id"]}
            following_user_ids.add(current_user["id"])
            all_posts = [p for p in all_posts if p["author_id"] in following_user_ids]
        else:
            all_posts = []
    elif feed_type == "popular":
        all_posts.sort(key=lambda p: (
            sum(1 for l in db.likes if l.get("post_id") == p["id"]) * 2 + 
            sum(1 for c in db.comments.values() if c.get("post_id") == p["id"])
        ), reverse=True)
    elif feed_type == "latest":
        all_posts.sort(key=lambda p: p["created_at"], reverse=True)
    else:  # for_you
        all_posts.sort(key=lambda p: p["created_at"], reverse=True)

    total = len(all_posts)
    start_idx = (page - 1) * page_size
    end_idx = start_idx + page_size
    paged_posts = all_posts[start_idx:end_idx]

    post_responses = [build_post_response(p, current_user) for p in paged_posts]
    has_more = end_idx < total

    return PostFeedResponse(
        posts=post_responses,
        total=total,
        page=page,
        page_size=page_size,
        has_more=has_more
    )

@router.post("", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
def create_post(data: PostCreate, current_user: dict = Depends(get_current_user)):
    post_id = f"p-{str(uuid.uuid4())[:8]}"
    now = datetime.now(timezone.utc)
    
    post = {
        "id": post_id,
        "title": data.title.strip(),
        "content": data.content.strip(),
        "image_url": data.image_url.strip() if data.image_url else "",
        "author_id": current_user["id"],
        "community_id": data.community_id,
        "like_count": 0,
        "comment_count": 0,
        "created_at": now,
        "updated_at": now
    }
    db.posts[post_id] = post
    return build_post_response(post, current_user)

@router.get("/{post_id}", response_model=PostResponse)
def get_post_detail(post_id: str, authorization: Optional[str] = Header(None)):
    current_user = get_current_user_optional(authorization)
    post = db.posts.get(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return build_post_response(post, current_user)

@router.put("/{post_id}", response_model=PostResponse)
def update_post(post_id: str, data: PostUpdate, current_user: dict = Depends(get_current_user)):
    post = db.posts.get(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    if post["author_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="You do not have permission to edit this post")
        
    if data.title is not None:
        post["title"] = data.title.strip()
    if data.content is not None:
        post["content"] = data.content.strip()
    if data.image_url is not None:
        post["image_url"] = data.image_url.strip()
    post["updated_at"] = datetime.now(timezone.utc)
    
    return build_post_response(post, current_user)

@router.delete("/{post_id}")
def delete_post(post_id: str, current_user: dict = Depends(get_current_user)):
    post = db.posts.get(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    if post["author_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="You do not have permission to delete this post")
        
    del db.posts[post_id]
    # Delete related likes, comments, saved
    db.likes = [l for l in db.likes if l.get("post_id") != post_id]
    db.comments = {k: v for k, v in db.comments.items() if v.get("post_id") != post_id}
    db.saved_posts = [s for s in db.saved_posts if s.get("post_id") != post_id]
    
    return {"message": "Post deleted successfully"}

@router.post("/{post_id}/like")
def toggle_like_post(post_id: str, current_user: dict = Depends(get_current_user)):
    post = db.posts.get(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
        
    user_id = current_user["id"]
    existing_idx = None
    for idx, l in enumerate(db.likes):
        if l.get("post_id") == post_id and l["user_id"] == user_id:
            existing_idx = idx
            break
            
    if existing_idx is not None:
        db.likes.pop(existing_idx)
        is_liked = False
    else:
        db.likes.append({
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "post_id": post_id,
            "comment_id": None,
            "created_at": datetime.now(timezone.utc)
        })
        is_liked = True
        
        # Create notification if liker is not author
        if post["author_id"] != user_id:
            db.notifications.append({
                "id": f"n-{str(uuid.uuid4())[:8]}",
                "recipient_id": post["author_id"],
                "sender_id": user_id,
                "type": "post_like",
                "reference_id": post_id,
                "message": f"liked your post '{post['title'][:40]}...'",
                "read": False,
                "created_at": datetime.now(timezone.utc)
            })

    like_count = sum(1 for l in db.likes if l.get("post_id") == post_id)
    return {"is_liked": is_liked, "like_count": like_count}

@router.post("/{post_id}/save")
def toggle_save_post(post_id: str, current_user: dict = Depends(get_current_user)):
    post = db.posts.get(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
        
    user_id = current_user["id"]
    existing_idx = None
    for idx, s in enumerate(db.saved_posts):
        if s.get("post_id") == post_id and s["user_id"] == user_id:
            existing_idx = idx
            break
            
    if existing_idx is not None:
        db.saved_posts.pop(existing_idx)
        is_saved = False
    else:
        db.saved_posts.append({
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "post_id": post_id,
            "created_at": datetime.now(timezone.utc)
        })
        is_saved = True

    return {"is_saved": is_saved}
