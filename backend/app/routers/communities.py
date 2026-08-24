import uuid
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Header, Query
from app.schemas.schemas import (
    CommunityCreate, CommunityUpdate, CommunityResponse, PostResponse
)
from app.routers.auth import get_current_user, get_current_user_optional
from app.database.db import db

router = APIRouter(prefix="/api/communities", tags=["Communities"])

def build_community_response(c: dict, current_user: Optional[dict] = None) -> CommunityResponse:
    cid = c["id"]
    is_member = False
    if current_user:
        is_member = any(m["community_id"] == cid and m["user_id"] == current_user["id"] for m in db.community_members)
    
    member_count = sum(1 for m in db.community_members if m["community_id"] == cid)
    post_count = sum(1 for p in db.posts.values() if p.get("community_id") == cid)
    
    return CommunityResponse(
        id=cid,
        name=c["name"],
        slug=c["slug"],
        description=c["description"],
        icon=c.get("icon") or "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=100&auto=format&fit=crop&q=80",
        banner=c.get("banner") or "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80",
        category=c.get("category", "General"),
        member_count=max(member_count, c.get("member_count", 1)),
        post_count=post_count,
        creator_id=c.get("creator_id"),
        is_member=is_member,
        rules=c.get("rules", []),
        created_at=c.get("created_at", datetime.now(timezone.utc))
    )

@router.get("", response_model=List[CommunityResponse])
def get_communities(
    category: Optional[str] = None,
    search: Optional[str] = None,
    authorization: Optional[str] = Header(None)
):
    current_user = get_current_user_optional(authorization)
    comms = list(db.communities.values())
    
    if category and category.lower() != "all":
        comms = [c for c in comms if c.get("category", "").lower() == category.lower()]
        
    if search:
        q = search.lower()
        comms = [c for c in comms if q in c["name"].lower() or q in c["description"].lower()]
        
    comms.sort(key=lambda c: c.get("member_count", 0), reverse=True)
    return [build_community_response(c, current_user) for c in comms]

@router.post("", response_model=CommunityResponse, status_code=status.HTTP_201_CREATED)
def create_community(data: CommunityCreate, current_user: dict = Depends(get_current_user)):
    clean_name = data.name.strip()
    slug = data.slug or clean_name.lower().replace(" ", "-").replace("/", "")
    
    for c in db.communities.values():
        if c["name"].lower() == clean_name.lower() or c["slug"].lower() == slug.lower():
            raise HTTPException(status_code=400, detail="Community name or slug already exists")

    cid = f"c-{str(uuid.uuid4())[:8]}"
    now = datetime.now(timezone.utc)
    
    comm = {
        "id": cid,
        "name": clean_name,
        "slug": slug,
        "description": data.description.strip(),
        "icon": data.icon.strip() if data.icon else f"https://api.dicebear.com/7.x/identicon/svg?seed={slug}",
        "banner": data.banner.strip() if data.banner else "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80",
        "creator_id": current_user["id"],
        "member_count": 1,
        "category": data.category or "General",
        "rules": data.rules or [
            {"title": "Be respectful", "description": "Treat all members with courtesy and kindness."},
            {"title": "Stay on topic", "description": "Keep posts relevant to the community theme."}
        ],
        "created_at": now
    }
    db.communities[cid] = comm
    db.community_members.append({
        "community_id": cid,
        "user_id": current_user["id"],
        "role": "creator",
        "joined_at": now
    })
    
    return build_community_response(comm, current_user)

@router.get("/{id_or_slug}", response_model=CommunityResponse)
def get_community(id_or_slug: str, authorization: Optional[str] = Header(None)):
    current_user = get_current_user_optional(authorization)
    comm = None
    for c in db.communities.values():
        if c["id"] == id_or_slug or c["slug"].lower() == id_or_slug.lower():
            comm = c
            break
            
    if not comm:
        raise HTTPException(status_code=404, detail="Community not found")
        
    return build_community_response(comm, current_user)

@router.post("/{id_or_slug}/join")
def join_community(id_or_slug: str, current_user: dict = Depends(get_current_user)):
    comm = None
    for c in db.communities.values():
        if c["id"] == id_or_slug or c["slug"].lower() == id_or_slug.lower():
            comm = c
            break
    if not comm:
        raise HTTPException(status_code=404, detail="Community not found")

    cid = comm["id"]
    user_id = current_user["id"]
    
    already_member = any(m["community_id"] == cid and m["user_id"] == user_id for m in db.community_members)
    if not already_member:
        db.community_members.append({
            "community_id": cid,
            "user_id": user_id,
            "role": "member",
            "joined_at": datetime.now(timezone.utc)
        })
        comm["member_count"] = comm.get("member_count", 0) + 1

    return {"is_member": True, "member_count": comm["member_count"]}

@router.delete("/{id_or_slug}/join")
def leave_community(id_or_slug: str, current_user: dict = Depends(get_current_user)):
    comm = None
    for c in db.communities.values():
        if c["id"] == id_or_slug or c["slug"].lower() == id_or_slug.lower():
            comm = c
            break
    if not comm:
        raise HTTPException(status_code=404, detail="Community not found")

    cid = comm["id"]
    user_id = current_user["id"]
    
    db.community_members = [m for m in db.community_members if not (m["community_id"] == cid and m["user_id"] == user_id)]
    comm["member_count"] = max(1, comm.get("member_count", 1) - 1)

    return {"is_member": False, "member_count": comm["member_count"]}
