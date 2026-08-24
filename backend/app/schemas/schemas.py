from datetime import datetime
from typing import Optional, List, Any, Dict
from pydantic import BaseModel, EmailStr, Field

# ================= USER SCHEMAS =================
class UserBase(BaseModel):
    username: str
    email: EmailStr
    display_name: str
    avatar: Optional[str] = None
    bio: Optional[str] = "Hey there! I am using RECTO."
    website: Optional[str] = ""
    location: Optional[str] = ""

class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str
    display_name: Optional[str] = None

class UserLogin(BaseModel):
    username: str  # Can be username or email
    password: str

class UserUpdate(BaseModel):
    display_name: Optional[str] = None
    avatar: Optional[str] = None
    bio: Optional[str] = None
    website: Optional[str] = None
    location: Optional[str] = None

class PasswordChange(BaseModel):
    old_password: str
    new_password: str

class UserSimpleResponse(BaseModel):
    id: str
    username: str
    display_name: str
    avatar: Optional[str] = None
    is_verified: Optional[bool] = False

class UserProfileResponse(BaseModel):
    id: str
    username: str
    email: Optional[str] = None
    display_name: str
    avatar: Optional[str] = None
    bio: Optional[str] = None
    website: Optional[str] = None
    location: Optional[str] = None
    followers_count: int = 0
    following_count: int = 0
    posts_count: int = 0
    is_verified: bool = False
    is_following: Optional[bool] = False
    created_at: datetime

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserProfileResponse

# ================= COMMUNITY SCHEMAS =================
class CommunityRule(BaseModel):
    title: str
    description: str

class CommunityBase(BaseModel):
    name: str
    description: str
    icon: Optional[str] = None
    banner: Optional[str] = None
    category: Optional[str] = "General"
    rules: Optional[List[Dict[str, str]]] = []

class CommunityCreate(CommunityBase):
    slug: Optional[str] = None

class CommunityUpdate(BaseModel):
    description: Optional[str] = None
    icon: Optional[str] = None
    banner: Optional[str] = None
    category: Optional[str] = None
    rules: Optional[List[Dict[str, str]]] = None

class CommunityResponse(BaseModel):
    id: str
    name: str
    slug: str
    description: str
    icon: Optional[str] = None
    banner: Optional[str] = None
    category: str = "General"
    member_count: int = 1
    post_count: int = 0
    creator_id: Optional[str] = None
    is_member: Optional[bool] = False
    rules: List[Dict[str, str]] = []
    created_at: datetime

# ================= POST SCHEMAS =================
class PostCreate(BaseModel):
    title: str
    content: str
    image_url: Optional[str] = ""
    community_id: Optional[str] = None

class PostUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    image_url: Optional[str] = None

class PostResponse(BaseModel):
    id: str
    title: str
    content: str
    image_url: Optional[str] = ""
    author_id: str
    author: UserSimpleResponse
    community_id: Optional[str] = None
    community: Optional[CommunityResponse] = None
    like_count: int = 0
    comment_count: int = 0
    is_liked: Optional[bool] = False
    is_saved: Optional[bool] = False
    created_at: datetime
    updated_at: datetime

class PostFeedResponse(BaseModel):
    posts: List[PostResponse]
    total: int
    page: int
    page_size: int
    has_more: bool

# ================= COMMENT SCHEMAS =================
class CommentCreate(BaseModel):
    content: str
    parent_id: Optional[str] = None

class CommentUpdate(BaseModel):
    content: str

class CommentResponse(BaseModel):
    id: str
    post_id: str
    author_id: str
    author: UserSimpleResponse
    parent_id: Optional[str] = None
    content: str
    like_count: int = 0
    is_liked: Optional[bool] = False
    replies: List["CommentResponse"] = []
    created_at: datetime
    updated_at: datetime

CommentResponse.model_rebuild()

# ================= NOTIFICATION SCHEMAS =================
class NotificationResponse(BaseModel):
    id: str
    recipient_id: str
    sender_id: str
    sender: UserSimpleResponse
    type: str  # follow, post_like, comment_like, comment, reply, mention
    reference_id: Optional[str] = None
    message: str
    read: bool
    created_at: datetime

# ================= MESSAGE & CHAT SCHEMAS =================
class MessageCreate(BaseModel):
    receiver_id: str
    content: str

class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    sender_id: str
    receiver_id: str
    sender: UserSimpleResponse
    content: str
    read: bool
    created_at: datetime

class ConversationResponse(BaseModel):
    id: str
    other_user: UserSimpleResponse
    last_message: Optional[str] = None
    last_message_at: datetime
    unread_count: int = 0
    created_at: datetime

# ================= SEARCH SCHEMAS =================
class SearchResponse(BaseModel):
    query: str
    posts: List[PostResponse] = []
    communities: List[CommunityResponse] = []
    users: List[UserProfileResponse] = []

# ================= UPLOAD SCHEMAS =================
class UploadResponse(BaseModel):
    url: str
    filename: str
    size: int
    content_type: str
