import uuid
import base64
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from app.schemas.schemas import UploadResponse
from app.routers.auth import get_current_user
from app.core.config import settings

router = APIRouter(prefix="/api/upload", tags=["Uploads"])

ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]
MAX_SIZE = 5 * 1024 * 1024  # 5MB

@router.post("", response_model=UploadResponse)
async def upload_image(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Please upload a JPEG, PNG, WEBP, or GIF image."
        )

    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds maximum limit of 5MB."
        )

    filename = f"{uuid.uuid4()}-{file.filename}"
    
    # If Supabase credentials present, upload to Supabase storage
    if settings.SUPABASE_URL and settings.SUPABASE_KEY:
        try:
            from supabase import create_client
            supabase = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
            res = supabase.storage.from_("recto-media").upload(filename, content, {"content-type": file.content_type})
            public_url = supabase.storage.from_("recto-media").get_public_url(filename)
            return UploadResponse(
                url=public_url,
                filename=filename,
                size=len(content),
                content_type=file.content_type
            )
        except Exception:
            pass  # Fallback to direct data URI encoding

    # Fallback: base64 Data URI
    encoded = base64.b64encode(content).decode("utf-8")
    data_uri = f"data:{file.content_type};base64,{encoded}"
    
    return UploadResponse(
        url=data_uri,
        filename=filename,
        size=len(content),
        content_type=file.content_type
    )
