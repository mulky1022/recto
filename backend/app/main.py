import sys
import os

# Add root directory to sys.path for Vercel serverless execution
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(CURRENT_DIR)
if PARENT_DIR not in sys.path:
    sys.path.insert(0, PARENT_DIR)
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings

# Import all routers
from app.routers.auth import router as auth_router
from app.routers.users import router as users_router
from app.routers.posts import router as posts_router
from app.routers.comments import router as comments_router
from app.routers.communities import router as communities_router
from app.routers.follows import router as follows_router
from app.routers.saved_posts import router as saved_posts_router
from app.routers.notifications import router as notifications_router
from app.routers.messages import router as messages_router
from app.routers.search import router as search_router
from app.routers.upload import router as upload_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="RECTO Social Forum Platform - Production REST API",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins if settings.ENVIRONMENT == "production" else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global exception handler for clean error responses
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    # Log exception internally without exposing traceback to client
    print(f"[ERROR] {request.method} {request.url}: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please try again later."}
    )

# Include all sub-routers
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(posts_router)
app.include_router(comments_router)
app.include_router(communities_router)
app.include_router(follows_router)
app.include_router(saved_posts_router)
app.include_router(notifications_router)
app.include_router(messages_router)
app.include_router(search_router)
app.include_router(upload_router)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "RECTO API",
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT
    }

@app.get("/")
def root():
    return {
        "message": "Welcome to the RECTO Social Forum API",
        "docs": "/api/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.PORT, reload=True)
