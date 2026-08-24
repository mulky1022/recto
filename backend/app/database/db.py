import uuid
from datetime import datetime, timezone
from typing import Dict, List, Optional, Any
from app.core.security import get_password_hash

class InMemoryDatabase:
    def __init__(self):
        self.users: Dict[str, Dict[str, Any]] = {}
        self.communities: Dict[str, Dict[str, Any]] = {}
        self.community_members: List[Dict[str, Any]] = []
        self.posts: Dict[str, Dict[str, Any]] = {}
        self.comments: Dict[str, Dict[str, Any]] = {}
        self.likes: List[Dict[str, Any]] = []
        self.saved_posts: List[Dict[str, Any]] = []
        self.follows: List[Dict[str, Any]] = []
        self.notifications: List[Dict[str, Any]] = []
        self.conversations: Dict[str, Dict[str, Any]] = {}
        self.messages: List[Dict[str, Any]] = []
        self.seed_data()

    def seed_data(self):
        now = datetime.now(timezone.utc)
        
        # 1. Seed Users
        user_alex = {
            "id": "u-alex-1",
            "username": "alexrivera",
            "email": "alex@recto.io",
            "password_hash": get_password_hash("password123"),
            "display_name": "Alex Rivera",
            "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
            "bio": "Senior Product Designer & Frontend Architect. Obsessed with design systems, typography, and community-driven products.",
            "website": "https://alexrivera.design",
            "location": "San Francisco, CA",
            "followers_count": 1420,
            "following_count": 318,
            "is_verified": True,
            "created_at": now
        }
        user_sarah = {
            "id": "u-sarah-2",
            "username": "sarahchen",
            "email": "sarah@recto.io",
            "password_hash": get_password_hash("password123"),
            "display_name": "Sarah Chen",
            "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80",
            "bio": "AI Researcher & Open Source Contributor. Building the future of generative intelligence.",
            "website": "https://sarahchen.ai",
            "location": "New York, NY",
            "followers_count": 2840,
            "following_count": 412,
            "is_verified": True,
            "created_at": now
        }
        user_marcus = {
            "id": "u-marcus-3",
            "username": "marcustech",
            "email": "marcus@recto.io",
            "password_hash": get_password_hash("password123"),
            "display_name": "Marcus Vance",
            "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
            "bio": "Full-stack engineer & creator of open-source tooling. Writing about distributed systems.",
            "website": "https://marcusvance.dev",
            "location": "Austin, TX",
            "followers_count": 940,
            "following_count": 205,
            "is_verified": False,
            "created_at": now
        }
        user_elena = {
            "id": "u-elena-4",
            "username": "elenarostova",
            "email": "elena@recto.io",
            "password_hash": get_password_hash("password123"),
            "display_name": "Elena Rostova",
            "avatar": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80",
            "bio": "Design Systems Lead @ FinTech. Passionate about accessibility and micro-interactions.",
            "website": "https://elenarostova.design",
            "location": "Berlin, Germany",
            "followers_count": 1820,
            "following_count": 190,
            "is_verified": True,
            "created_at": now
        }
        
        for u in [user_alex, user_sarah, user_marcus, user_elena]:
            self.users[u["id"]] = u

        # Follow relationships
        self.follows.append({"id": str(uuid.uuid4()), "follower_id": "u-sarah-2", "following_id": "u-alex-1", "created_at": now})
        self.follows.append({"id": str(uuid.uuid4()), "follower_id": "u-marcus-3", "following_id": "u-alex-1", "created_at": now})
        self.follows.append({"id": str(uuid.uuid4()), "follower_id": "u-alex-1", "following_id": "u-sarah-2", "created_at": now})
        self.follows.append({"id": str(uuid.uuid4()), "follower_id": "u-alex-1", "following_id": "u-marcus-3", "created_at": now})

        # 2. Seed Communities
        comm_design = {
            "id": "c-design-1",
            "name": "Design Systems",
            "slug": "design-systems",
            "description": "A collaborative haven for UI/UX engineers, token architects, and component library enthusiasts.",
            "icon": "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=100&auto=format&fit=crop&q=80",
            "banner": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80",
            "creator_id": "u-alex-1",
            "member_count": 18450,
            "category": "Design",
            "rules": [
                {"title": "Be constructive", "description": "Provide meaningful design feedback."},
                {"title": "No unsolicited self-promotion", "description": "Share work in designated critique threads."},
                {"title": "Attribute original creators", "description": "Always credit authors and sources."}
            ],
            "created_at": now
        }
        comm_tech = {
            "id": "c-tech-2",
            "name": "Frontend Architecture",
            "slug": "frontend-architecture",
            "description": "Deep-dives into React, Next.js, Vite, Web Performance, and scalable client-side infrastructure.",
            "icon": "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=100&auto=format&fit=crop&q=80",
            "banner": "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80",
            "creator_id": "u-marcus-3",
            "member_count": 24300,
            "category": "Technology",
            "rules": [
                {"title": "Share reproducible examples", "description": "Code snippets or sandboxes preferred."},
                {"title": "Keep discussions respectful", "description": "Constructive technical debate welcomed."}
            ],
            "created_at": now
        }
        comm_ai = {
            "id": "c-ai-3",
            "name": "Generative AI & ML",
            "slug": "generative-ai",
            "description": "Exploring foundation models, multi-modal systems, fine-tuning, and the societal impact of AI.",
            "icon": "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=100&auto=format&fit=crop&q=80",
            "banner": "https://images.unsplash.com/photo-1677442136019-21780efad99a?w=1200&auto=format&fit=crop&q=80",
            "creator_id": "u-sarah-2",
            "member_count": 31200,
            "category": "AI",
            "rules": [
                {"title": "Cite benchmark papers", "description": "Include DOI/arXiv links when discussing model breakthroughs."},
                {"title": "No hype-only content", "description": "Focus on real-world engineering and benchmarks."}
            ],
            "created_at": now
        }
        comm_startups = {
            "id": "c-startups-4",
            "name": "Builders & Founders",
            "slug": "builders-founders",
            "description": "Lessons learned shipping products from 0 to 1, fundraising, hiring, and community building.",
            "icon": "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=100&auto=format&fit=crop&q=80",
            "banner": "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1200&auto=format&fit=crop&q=80",
            "creator_id": "u-elena-4",
            "member_count": 12800,
            "category": "Startups",
            "rules": [
                {"title": "Transparent metrics", "description": "Share real insights and learnings."}
            ],
            "created_at": now
        }

        for c in [comm_design, comm_tech, comm_ai, comm_startups]:
            self.communities[c["id"]] = c
            self.community_members.append({"community_id": c["id"], "user_id": c["creator_id"], "role": "creator", "joined_at": now})
            self.community_members.append({"community_id": c["id"], "user_id": "u-alex-1", "role": "member", "joined_at": now})

        # 3. Seed Posts matching Stitch UI mockups
        post1 = {
            "id": "p-post-1",
            "title": "Why Fluid Design Systems are Replacing Rigid 8pt Grids in 2026",
            "content": "Over the past year, our team migrated our entire design tokens architecture from fixed px increments to fluid clamp() functions and tonal layering. The reduction in breakpoint boilerplate is astonishing. Has anyone else experimented with viewport-proportional container queries?",
            "image_url": "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80",
            "author_id": "u-alex-1",
            "community_id": "c-design-1",
            "like_count": 142,
            "comment_count": 28,
            "created_at": now,
            "updated_at": now
        }
        post2 = {
            "id": "p-post-2",
            "title": "Benchmarking React 19 Server Components with Fast HTTP/3 Streams",
            "content": "We tested full-page streaming with zero client-side hydration cost on heavy dashboard views. TTFB dropped by 45% and Largest Contentful Paint (LCP) was reduced to under 380ms globally. Here is a breakdown of our edge architecture.",
            "image_url": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80",
            "author_id": "u-marcus-3",
            "community_id": "c-tech-2",
            "like_count": 289,
            "comment_count": 45,
            "created_at": now,
            "updated_at": now
        }
        post3 = {
            "id": "p-post-3",
            "title": "Autonomous Coding Agents in Production: How we structure multi-step tool verification",
            "content": "Deterministic guardrails, sandbox executions, and structured JSON tool calls are the real secret to shipping reliable agentic workflows. Here are the 5 core lessons we learned after running 500k background jobs.",
            "image_url": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
            "author_id": "u-sarah-2",
            "community_id": "c-ai-3",
            "like_count": 512,
            "comment_count": 89,
            "created_at": now,
            "updated_at": now
        }
        post4 = {
            "id": "p-post-4",
            "title": "Bootstrapping RECTO: How we built a community-first social platform",
            "content": "Today we are officially launching RECTO! Built with modern web principles, minimal distraction, rich typography, and lightning-fast discussions. Welcome to everyone joining today!",
            "image_url": "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80",
            "author_id": "u-elena-4",
            "community_id": "c-startups-4",
            "like_count": 870,
            "comment_count": 114,
            "created_at": now,
            "updated_at": now
        }

        for p in [post1, post2, post3, post4]:
            self.posts[p["id"]] = p

        # Likes & Saved
        self.likes.append({"id": str(uuid.uuid4()), "user_id": "u-alex-1", "post_id": "p-post-2", "comment_id": None, "created_at": now})
        self.likes.append({"id": str(uuid.uuid4()), "user_id": "u-alex-1", "post_id": "p-post-3", "comment_id": None, "created_at": now})
        self.saved_posts.append({"id": str(uuid.uuid4()), "user_id": "u-alex-1", "post_id": "p-post-3", "created_at": now})
        self.saved_posts.append({"id": str(uuid.uuid4()), "user_id": "u-alex-1", "post_id": "p-post-1", "created_at": now})

        # 4. Comments & Nested replies
        com1 = {
            "id": "com-1",
            "post_id": "p-post-1",
            "author_id": "u-sarah-2",
            "parent_id": None,
            "content": "This is brilliant Alex! We adopted container queries across our dashboard widgets recently and it simplified our responsive breakpoint logic immensely.",
            "like_count": 14,
            "created_at": now,
            "updated_at": now
        }
        com1_reply = {
            "id": "com-2",
            "post_id": "p-post-1",
            "author_id": "u-alex-1",
            "parent_id": "com-1",
            "content": "Totally agreed Sarah! The nesting also pairs cleanly with CSS Grid subgrid.",
            "like_count": 6,
            "created_at": now,
            "updated_at": now
        }
        com2 = {
            "id": "com-3",
            "post_id": "p-post-2",
            "author_id": "u-elena-4",
            "parent_id": None,
            "content": "Did you measure the memory overhead on edge workers during peak concurrent stream bursts?",
            "like_count": 9,
            "created_at": now,
            "updated_at": now
        }
        for c in [com1, com1_reply, com2]:
            self.comments[c["id"]] = c

        # 5. Seed Notifications
        notif1 = {
            "id": "n-1",
            "recipient_id": "u-alex-1",
            "sender_id": "u-sarah-2",
            "type": "post_like",
            "reference_id": "p-post-1",
            "message": "liked your post 'Why Fluid Design Systems are Replacing Rigid 8pt Grids'",
            "read": False,
            "created_at": now
        }
        notif2 = {
            "id": "n-2",
            "recipient_id": "u-alex-1",
            "sender_id": "u-marcus-3",
            "type": "comment",
            "reference_id": "p-post-1",
            "message": "commented on your post",
            "read": False,
            "created_at": now
        }
        notif3 = {
            "id": "n-3",
            "recipient_id": "u-alex-1",
            "sender_id": "u-elena-4",
            "type": "follow",
            "reference_id": "u-elena-4",
            "message": "started following you",
            "read": True,
            "created_at": now
        }
        self.notifications.extend([notif1, notif2, notif3])

        # 6. Seed Conversations & Messages
        conv1 = {
            "id": "conv-1",
            "user1_id": "u-alex-1",
            "user2_id": "u-sarah-2",
            "last_message": "Hey Alex! Loved your new design tokens post.",
            "last_message_at": now,
            "created_at": now
        }
        self.conversations[conv1["id"]] = conv1
        
        msg1 = {
            "id": "m-1",
            "conversation_id": "conv-1",
            "sender_id": "u-sarah-2",
            "receiver_id": "u-alex-1",
            "content": "Hey Alex! Loved your new design tokens post.",
            "read": True,
            "created_at": now
        }
        msg2 = {
            "id": "m-2",
            "conversation_id": "conv-1",
            "sender_id": "u-alex-1",
            "receiver_id": "u-sarah-2",
            "content": "Thanks Sarah! Would love to get your thoughts on the typography scales as well.",
            "read": True,
            "created_at": now
        }
        self.messages.extend([msg1, msg2])

db = InMemoryDatabase()
