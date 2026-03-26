from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app import schemas
from app.database import get_db
from app.models import User, Project, ProjectMember, Message
from app.api.deps import get_current_user

router = APIRouter()

def get_project_access(project_id: int, user_id: int, db: Session):
    # Check if owner
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        return None, "Project not found"
        
    if project.owner_id == user_id:
        return project, "owner"
        
    # Check if member
    member = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id, 
        ProjectMember.user_id == user_id
    ).first()
    
    if member:
        return project, member.role
        
    return None, None

@router.post("/{project_id}/invite", response_model=schemas.MemberOut)
def invite_member(
    project_id: int, 
    member_add: schemas.MemberAdd, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    project, role = get_project_access(project_id, current_user.id, db)
    if not role or role != "owner": # Only owner can invite for now
        raise HTTPException(status_code=403, detail="Not authorized to invite members")
        
    invited_user = db.query(User).filter(User.email == member_add.email).first()
    if not invited_user:
        raise HTTPException(status_code=404, detail="User with this email not found")
        
    if invited_user.id == project.owner_id:
        raise HTTPException(status_code=400, detail="User is already the owner")
        
    existing_member = db.query(ProjectMember).filter(
        ProjectMember.project_id == project_id,
        ProjectMember.user_id == invited_user.id
    ).first()
    
    if existing_member:
        raise HTTPException(status_code=400, detail="User is already a member")
        
    new_member = ProjectMember(
        project_id=project_id,
        user_id=invited_user.id,
        role="member"
    )
    db.add(new_member)
    db.commit()
    
    return schemas.MemberOut(
        user_id=invited_user.id,
        email=invited_user.email,
        full_name=invited_user.full_name,
        role="member",
        joined_at=datetime.utcnow()
    )

@router.get("/{project_id}/members", response_model=List[schemas.MemberOut])
def list_members(
    project_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    project, role = get_project_access(project_id, current_user.id, db)
    if not role:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    # Get owner
    owner = db.query(User).filter(User.id == project.owner_id).first()
    members_list = [
        schemas.MemberOut(
            user_id=owner.id,
            email=owner.email,
            full_name=owner.full_name,
            role="owner",
            joined_at=project.created_at
        )
    ]
    
    # Get other members
    members = db.query(ProjectMember).filter(ProjectMember.project_id == project_id).all()
    for m in members:
        user = db.query(User).filter(User.id == m.user_id).first()
        members_list.append(
            schemas.MemberOut(
                user_id=user.id,
                email=user.email,
                full_name=user.full_name,
                role=m.role,
                joined_at=m.joined_at
            )
        )
        
    return members_list

@router.post("/{project_id}/messages", response_model=schemas.MessageOut)
def send_message(
    project_id: int, 
    message: schemas.MessageCreate,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    project, role = get_project_access(project_id, current_user.id, db)
    if not role:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    new_msg = Message(
        content=message.content,
        project_id=project_id,
        user_id=current_user.id
    )
    db.add(new_msg)
    db.commit()
    db.refresh(new_msg)
    
    return schemas.MessageOut(
        id=new_msg.id,
        content=new_msg.content,
        user_id=new_msg.user_id,
        project_id=new_msg.project_id,
        created_at=new_msg.created_at,
        user_name=current_user.full_name or current_user.email
    )

@router.get("/{project_id}/messages", response_model=List[schemas.MessageOut])
def get_messages(
    project_id: int, 
    limit: int = 50,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    project, role = get_project_access(project_id, current_user.id, db)
    if not role:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    messages = db.query(Message).filter(
        Message.project_id == project_id
    ).order_by(Message.created_at.desc()).limit(limit).all()
    
    # Enrich with user names
    results = []
    for msg in reversed(messages): # Return chronological order
        user = db.query(User).filter(User.id == msg.user_id).first()
        results.append(schemas.MessageOut(
            id=msg.id,
            content=msg.content,
            user_id=msg.user_id,
            project_id=msg.project_id,
            created_at=msg.created_at,
            user_name=user.full_name or user.email
        ))
        
    return results
