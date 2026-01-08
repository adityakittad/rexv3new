from fastapi import FastAPI, APIRouter, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta, timezone
import jwt
import os
from dotenv import load_dotenv
from pathlib import Path
import uuid

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Environment variables
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'adityakittad23@gmail.com')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'Sneha@1054')
JWT_SECRET = os.environ.get('JWT_SECRET', 'rexora_local_secret')
CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:3000')

app = FastAPI()
api_router = APIRouter(prefix="/api")

# In-memory storage
projects_db = []
reviews_db = []
site_content_db = {
    "hero_title": "Rexora Media",
    "hero_subtitle": "Crafting Visual Stories That Captivate",
    "about_text": "We are a creative media agency specializing in stunning visual content for brands worldwide."
}
contact_submissions_db = []

# Pydantic Models
class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    token: str
    message: str

class Project(BaseModel):
    id: str
    title: str
    description: str
    media_type: str  # "image" or "video"
    media_url: str
    thumbnail_url: Optional[str] = None
    created_at: str

class ProjectCreate(BaseModel):
    title: str
    description: str
    media_type: str
    media_url: str
    thumbnail_url: Optional[str] = None

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    media_type: Optional[str] = None
    media_url: Optional[str] = None
    thumbnail_url: Optional[str] = None

class Review(BaseModel):
    id: str
    client_name: str
    review_text: str
    rating: int
    created_at: str

class ReviewCreate(BaseModel):
    client_name: str
    review_text: str
    rating: int

class ReviewUpdate(BaseModel):
    client_name: Optional[str] = None
    review_text: Optional[str] = None
    rating: Optional[int] = None

class SiteContent(BaseModel):
    hero_title: str
    hero_subtitle: str
    about_text: str

class ContactSubmission(BaseModel):
    id: str
    name: str
    email: str
    message: str
    created_at: str

class ContactCreate(BaseModel):
    name: str
    email: str
    message: str

# Helper functions
def create_jwt_token(email: str) -> str:
    payload = {
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def verify_jwt_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def verify_admin_token(authorization: str = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="No authorization header")
    
    try:
        token = authorization.replace("Bearer ", "")
        payload = verify_jwt_token(token)
        return payload
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))

# Routes
@api_router.get("/health")
async def health_check():
    return {"status": "healthy"}

@api_router.post("/admin/login", response_model=LoginResponse)
async def admin_login(login_data: LoginRequest):
    if login_data.email == ADMIN_EMAIL and login_data.password == ADMIN_PASSWORD:
        token = create_jwt_token(login_data.email)
        return LoginResponse(token=token, message="Login successful")
    else:
        raise HTTPException(status_code=401, detail="Invalid credentials")

@api_router.get("/admin/verify")
async def verify_admin(authorization: str = Header(None)):
    verify_admin_token(authorization)
    return {"message": "Token valid", "authenticated": True}

# Projects endpoints
@api_router.get("/projects", response_model=List[Project])
async def get_projects():
    return projects_db

@api_router.post("/projects", response_model=Project)
async def create_project(project: ProjectCreate, authorization: str = Header(None)):
    verify_admin_token(authorization)
    
    new_project = Project(
        id=str(uuid.uuid4()),
        title=project.title,
        description=project.description,
        media_type=project.media_type,
        media_url=project.media_url,
        thumbnail_url=project.thumbnail_url,
        created_at=datetime.now(timezone.utc).isoformat()
    )
    projects_db.append(new_project.model_dump())
    return new_project

@api_router.put("/projects/{project_id}", response_model=Project)
async def update_project(project_id: str, project_update: ProjectUpdate, authorization: str = Header(None)):
    verify_admin_token(authorization)
    
    for i, project in enumerate(projects_db):
        if project["id"] == project_id:
            if project_update.title is not None:
                projects_db[i]["title"] = project_update.title
            if project_update.description is not None:
                projects_db[i]["description"] = project_update.description
            if project_update.media_type is not None:
                projects_db[i]["media_type"] = project_update.media_type
            if project_update.media_url is not None:
                projects_db[i]["media_url"] = project_update.media_url
            if project_update.thumbnail_url is not None:
                projects_db[i]["thumbnail_url"] = project_update.thumbnail_url
            return Project(**projects_db[i])
    
    raise HTTPException(status_code=404, detail="Project not found")

@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str, authorization: str = Header(None)):
    verify_admin_token(authorization)
    
    for i, project in enumerate(projects_db):
        if project["id"] == project_id:
            projects_db.pop(i)
            return {"message": "Project deleted"}
    
    raise HTTPException(status_code=404, detail="Project not found")

# Reviews endpoints
@api_router.get("/reviews", response_model=List[Review])
async def get_reviews():
    return reviews_db

@api_router.post("/reviews", response_model=Review)
async def create_review(review: ReviewCreate, authorization: str = Header(None)):
    verify_admin_token(authorization)
    
    new_review = Review(
        id=str(uuid.uuid4()),
        client_name=review.client_name,
        review_text=review.review_text,
        rating=review.rating,
        created_at=datetime.now(timezone.utc).isoformat()
    )
    reviews_db.append(new_review.model_dump())
    return new_review

@api_router.put("/reviews/{review_id}", response_model=Review)
async def update_review(review_id: str, review_update: ReviewUpdate, authorization: str = Header(None)):
    verify_admin_token(authorization)
    
    for i, review in enumerate(reviews_db):
        if review["id"] == review_id:
            if review_update.client_name is not None:
                reviews_db[i]["client_name"] = review_update.client_name
            if review_update.review_text is not None:
                reviews_db[i]["review_text"] = review_update.review_text
            if review_update.rating is not None:
                reviews_db[i]["rating"] = review_update.rating
            return Review(**reviews_db[i])
    
    raise HTTPException(status_code=404, detail="Review not found")

@api_router.delete("/reviews/{review_id}")
async def delete_review(review_id: str, authorization: str = Header(None)):
    verify_admin_token(authorization)
    
    for i, review in enumerate(reviews_db):
        if review["id"] == review_id:
            reviews_db.pop(i)
            return {"message": "Review deleted"}
    
    raise HTTPException(status_code=404, detail="Review not found")

# Site content endpoints
@api_router.get("/site-content", response_model=SiteContent)
async def get_site_content():
    return SiteContent(**site_content_db)

@api_router.put("/site-content", response_model=SiteContent)
async def update_site_content(content: SiteContent, authorization: str = Header(None)):
    verify_admin_token(authorization)
    
    site_content_db["hero_title"] = content.hero_title
    site_content_db["hero_subtitle"] = content.hero_subtitle
    site_content_db["about_text"] = content.about_text
    
    return SiteContent(**site_content_db)

# Contact endpoints
@api_router.post("/contact", response_model=ContactSubmission)
async def submit_contact(contact: ContactCreate):
    new_submission = ContactSubmission(
        id=str(uuid.uuid4()),
        name=contact.name,
        email=contact.email,
        message=contact.message,
        created_at=datetime.now(timezone.utc).isoformat()
    )
    contact_submissions_db.append(new_submission.model_dump())
    print(f"New contact submission: {new_submission.model_dump()}")  # Log to console
    return new_submission

@api_router.get("/contact", response_model=List[ContactSubmission])
async def get_contact_submissions(authorization: str = Header(None)):
    verify_admin_token(authorization)
    return contact_submissions_db

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=CORS_ORIGINS.split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)