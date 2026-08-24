import uuid
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Header
from app.schemas.schemas import (
    UserRegister, UserLogin, TokenResponse, UserProfileResponse, PasswordChange
)
from app.core.security import (
    verify_password, get_password_hash, create_access_token, decode_access_token
)
from app.database.db import db

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

def get_current_user_optional(authorization: Optional[str] = Header(None)) -> Optional[dict]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.split(" ")[1]
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        return None
    user_id = payload["sub"]
    return db.users.get(user_id)

def get_current_user(authorization: Optional[str] = Header(None)) -> dict:
    user = get_current_user_optional(authorization)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials or session expired",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user

def build_user_profile_response(user: dict, current_user: Optional[dict] = None) -> UserProfileResponse:
    user_id = user["id"]
    # Calculate counts
    followers_count = sum(1 for f in db.follows if f["following_id"] == user_id)
    following_count = sum(1 for f in db.follows if f["follower_id"] == user_id)
    posts_count = sum(1 for p in db.posts.values() if p["author_id"] == user_id)
    
    is_following = False
    if current_user and current_user["id"] != user_id:
        is_following = any(
            f["follower_id"] == current_user["id"] and f["following_id"] == user_id 
            for f in db.follows
        )

    return UserProfileResponse(
        id=user["id"],
        username=user["username"],
        email=user["email"] if (current_user and current_user["id"] == user_id) else None,
        display_name=user["display_name"],
        avatar=user.get("avatar") or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        bio=user.get("bio", ""),
        website=user.get("website", ""),
        location=user.get("location", ""),
        followers_count=followers_count,
        following_count=following_count,
        posts_count=posts_count,
        is_verified=user.get("is_verified", False),
        is_following=is_following,
        created_at=user.get("created_at", datetime.now(timezone.utc))
    )

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(data: UserRegister):
    clean_username = data.username.lower().strip()
    clean_email = data.email.lower().strip()
    
    # Check if username or email exists
    for u in db.users.values():
        if u["username"].lower() == clean_username:
            raise HTTPException(status_code=400, detail="Username is already taken")
        if u["email"].lower() == clean_email:
            raise HTTPException(status_code=400, detail="Email is already registered")

    new_user_id = f"u-{str(uuid.uuid4())[:8]}"
    display_name = data.display_name.strip() if data.display_name else data.username
    
    user = {
        "id": new_user_id,
        "username": clean_username,
        "email": clean_email,
        "password_hash": get_password_hash(data.password),
        "display_name": display_name,
        "avatar": f"https://api.dicebear.com/7.x/bottts/svg?seed={clean_username}",
        "bio": "New member of RECTO community!",
        "website": "",
        "location": "",
        "followers_count": 0,
        "following_count": 0,
        "is_verified": False,
        "created_at": datetime.now(timezone.utc)
    }
    db.users[new_user_id] = user
    
    token = create_access_token({"sub": new_user_id, "username": clean_username})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=build_user_profile_response(user, user)
    )

@router.post("/login", response_model=TokenResponse)
def login(data: UserLogin):
    login_id = data.username.lower().strip()
    user = None
    for u in db.users.values():
        if u["username"].lower() == login_id or u["email"].lower() == login_id:
            user = u
            break
            
    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password"
        )
        
    token = create_access_token({"sub": user["id"], "username": user["username"]})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=build_user_profile_response(user, user)
    )

@router.get("/me", response_model=UserProfileResponse)
def get_me(current_user: dict = Depends(get_current_user)):
    return build_user_profile_response(current_user, current_user)

@router.post("/logout")
def logout():
    return {"message": "Successfully logged out"}

@router.put("/change-password")
def change_password(data: PasswordChange, current_user: dict = Depends(get_current_user)):
    if not verify_password(data.old_password, current_user["password_hash"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    current_user["password_hash"] = get_password_hash(data.new_password)
    return {"message": "Password updated successfully"}
