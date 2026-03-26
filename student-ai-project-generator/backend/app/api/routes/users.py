from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Project
from app.schemas import User as UserSchema, UserUpdate
from app.api.deps import get_current_user
from collections import Counter

router = APIRouter()

@router.get("/me")
def read_users_me(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Fetch projects for stats
    user_projects = db.query(Project).filter(Project.owner_id == current_user.id).all()
    domain_counts = Counter(p.domain for p in user_projects)
    lang_counts = Counter(p.language for p in user_projects)
    most_used_lang = lang_counts.most_common(1)[0][0] if lang_counts else None
    top_domains = [d for d, _ in domain_counts.most_common(3)]
    recent_projects = sorted(user_projects, key=lambda p: p.created_at, reverse=True)[:5]

    return {
        "id": current_user.id,
        "email": current_user.email,
        "username": current_user.username,
        "phone_number": current_user.phone_number,
        "full_name": current_user.full_name,
        "avatar_url": current_user.avatar_url,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at,
        "stats": {
            "total_projects": len(user_projects),
            "domains_explored": len(domain_counts),
            "most_used_language": most_used_lang,
            "top_domains": top_domains,
            "language_breakdown": dict(lang_counts),
            "domain_breakdown": dict(domain_counts),
        },
        "recent_projects": [
            {
                "id": p.id,
                "title": p.title,
                "domain": p.domain,
                "difficulty": p.difficulty,
                "language": p.language,
                "created_at": p.created_at,
            }
            for p in recent_projects
        ],
    }

@router.put("/me")
def update_user_me(user_update: UserUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user = db.query(User).filter(User.id == current_user.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user_update.full_name is not None:
        user.full_name = user_update.full_name
    if user_update.username is not None:
        user.username = user_update.username
    if user_update.phone_number is not None:
        user.phone_number = user_update.phone_number
    if user_update.avatar_url is not None:
        user.avatar_url = user_update.avatar_url
    db.commit()
    db.refresh(user)
    return {"message": "Profile updated successfully"}
