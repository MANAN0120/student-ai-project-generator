from pydantic import BaseModel, EmailStr
from typing import List, Optional, Any
from datetime import datetime

# Token
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenPayload(BaseModel):
    sub: Optional[int] = None

# User
class UserBase(BaseModel):
    email: EmailStr
    username: Optional[str] = None
    phone_number: Optional[str] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool
    full_name: Optional[str] = None
    
    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    username: Optional[str] = None
    phone_number: Optional[str] = None
    avatar_url: Optional[str] = None

class UserLogin(BaseModel):
    identifier: str # Can be username, email, or phone
    password: str

class OTPRequest(BaseModel):
    email: EmailStr

class OTPVerify(BaseModel):
    email: EmailStr
    otp: str

class TwoFactorSetupResponse(BaseModel):
    secret: str
    qr_code: str

class TwoFactorEnableRequest(BaseModel):
    secret: str
    code: str

class TwoFactorLoginRequest(BaseModel):
    temp_token: str
    code: str

class LoginResponse(BaseModel):
    access_token: Optional[str] = None
    token_type: Optional[str] = None
    require_2fa: bool = False
    temp_token: Optional[str] = None
    message: Optional[str] = None
    user: Optional[User] = None

# Project
class ProjectBase(BaseModel):
    title: str
    problem_statement: str
    domain: str
    difficulty: str
    language: str

class ProjectCreate(BaseModel):
    domain: str
    difficulty: str
    language: str

class ProjectOut(ProjectBase):
    id: int
    owner_id: int
    is_locked: bool
    created_at: datetime
    
    # Optional fields (unlocked only)
    real_world_application: Optional[str] = None
    features: Optional[List[str]] = None
    tech_stack: Optional[List[str]] = None
    folder_structure: Optional[str] = None
    starter_code: Optional[str] = None
    readme: Optional[str] = None
    ppt_outline: Optional[str] = None
    viva_questions: Optional[List[str]] = None
    resume_points: Optional[List[str]] = None
    implementation_steps: Optional[List[str]] = None
    
    class Config:
        from_attributes = True

# AI Assistant
class AskRequest(BaseModel):
    question: str

class AskResponse(BaseModel):
    answer: str

# Payment
class OrderCreate(BaseModel):
    project_id: int

class OrderOut(BaseModel):
    order_id: str
    amount: int
    currency: str = "INR"
    key_id: str

# Collaboration
class MemberAdd(BaseModel):
    email: EmailStr

class MessageCreate(BaseModel):
    content: str

class MessageOut(BaseModel):
    id: int
    content: str
    user_id: int
    project_id: int
    created_at: datetime
    user_name: Optional[str] = None
    
    class Config:
        from_attributes = True

class MemberOut(BaseModel):
    user_id: int
    email: str
    full_name: Optional[str] = None
    role: str
    joined_at: datetime
    
    class Config:
        from_attributes = True
