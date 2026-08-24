from typing import Optional
from fastapi import APIRouter, Header, Query
from app.schemas.schemas import SearchResponse
from app.routers.auth import get_current_user_optional, build_user_profile_response
from app.routers.posts import build_post_response
from app.routers.communities import build_community_response
from app.database.db import db

router = APIRouter(prefix="/api/search", tags=["Search"])

@router.get("", response_model=SearchResponse)
def search_global(q: str = Query("", min_length=1), authorization: Optional[str] = Header(None)):
    current_user = get_current_user_optional(authorization)
    query = q.lower().strip()
    
    # 1. Matching posts
    matching_posts = [
        build_post_response(p, current_user) for p in db.posts.values()
        if query in p["title"].lower() or query in p["content"].lower()
    ]
    
    # 2. Matching communities
    matching_communities = [
        build_community_response(c, current_user) for c in db.communities.values()
        if query in c["name"].lower() or query in c["description"].lower() or query in c["slug"].lower()
    ]
    
    # 3. Matching users
    matching_users = [
        build_user_profile_response(u, current_user) for u in db.users.values()
        if query in u["username"].lower() or query in u["display_name"].lower() or query in u.get("bio", "").lower()
    ]
    
    return SearchResponse(
        query=q,
        posts=matching_posts[:20],
        communities=matching_communities[:10],
        users=matching_users[:10]
    )
