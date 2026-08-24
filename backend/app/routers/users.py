from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Header
from app.schemas.schemas import (
    UserProfileResponse, UserUpdate, UserSimpleResponse, PostResponse
)
from app.routers.auth import get_current_user, get_current_user_optional, build_user_profile_response
from app.database.db import db

router = APIRouter(prefix="/api/users", tags=["Users"])

@router.get("/suggested", response_model=List[UserProfileResponse])
def get_suggested_users(authorization: Optional[str] = Header(None)):
    current_user = get_current_user_optional(authorization)
    users = []
    for u in db.users.values():
        if current_user and u["id"] == current_user["id"]:
            continue
        users.append(build_user_profile_response(u, current_user))
    return users[:6]

@router.get("/{username}", response_model=UserProfileResponse)
def get_user_profile(username: str, authorization: Optional[str] = Header(None)):
    current_user = get_current_user_optional(authorization)
    user = None
    for u in db.users.values():
        if u["username"].lower() == username.lower() or u["id"] == username:
            user = u
            break
            
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    return build_user_profile_response(user, current_user)

@router.put("/me", response_model=UserProfileResponse)
def update_profile(data: UserUpdate, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    user = db.users[user_id]
    
    if data.display_name is not None:
        user["display_name"] = data.display_name.strip()
    if data.avatar is not None:
        user["avatar"] = data.avatar.strip()
    if data.bio is not None:
        user["bio"] = data.bio.strip()
    if data.website is not None:
        user["website"] = data.website.strip()
    if data.location is not None:
        user["location"] = data.location.strip()
        
    return build_user_profile_response(user, user)

@router.get("/{username}/followers", response_model=List[UserSimpleResponse])
def get_followers(username: str):
    target_user = None
    for u in db.users.values():
        if u["username"].lower() == username.lower() or u["id"] == username:
            target_user = u
            break
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    follower_ids = [f["follower_id"] for f in db.follows if f["following_id"] == target_user["id"]]
    result = []
    for fid in follower_ids:
        if fid in db.users:
            u = db.users[fid]
            result.append(UserSimpleResponse(
                id=u["id"],
                username=u["username"],
                display_name=u["display_name"],
                avatar=u.get("avatar"),
                is_verified=u.get("is_verified", False)
            ))
    return result

@router.get("/{username}/following", response_model=List[UserSimpleResponse])
def get_following(username: str):
    target_user = None
    for u in db.users.values():
        if u["username"].lower() == username.lower() or u["id"] == username:
            target_user = u
            break
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    following_ids = [f["following_id"] for f in db.follows if f["follower_id"] == target_user["id"]]
    result = []
    for fid in following_ids:
        if fid in db.users:
            u = db.users[fid]
            result.append(UserSimpleResponse(
                id=u["id"],
                username=u["username"],
                display_name=u["display_name"],
                avatar=u.get("avatar"),
                is_verified=u.get("is_verified", False)
            ))
    return result
