from typing import List
from fastapi import APIRouter, Depends
from app.schemas.schemas import PostResponse
from app.routers.auth import get_current_user
from app.routers.posts import build_post_response
from app.database.db import db

router = APIRouter(prefix="/api/saved-posts", tags=["Saved Posts"])

@router.get("", response_model=List[PostResponse])
def get_saved_posts(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    saved_ids = [s["post_id"] for s in db.saved_posts if s["user_id"] == user_id]
    posts = [db.posts[pid] for pid in saved_ids if pid in db.posts]
    posts.sort(key=lambda p: p["created_at"], reverse=True)
    return [build_post_response(p, current_user) for p in posts]
