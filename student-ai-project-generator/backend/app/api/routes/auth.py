from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app import schemas
from app.database import get_db
from app.models import User
from app.core import security
from app.core.config import settings
from app.api import deps
import pyotp
import qrcode
import io
import base64

router = APIRouter()

@router.post("/signup", response_model=schemas.User)
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # Check if email exists
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if username exists (if provided)
    if user.username:
        db_user = db.query(User).filter(User.username == user.username).first()
        if db_user:
            raise HTTPException(status_code=400, detail="Username already taken")

    # Check if phone exists (if provided)
    if user.phone_number:
        db_user = db.query(User).filter(User.phone_number == user.phone_number).first()
        if db_user:
            raise HTTPException(status_code=400, detail="Phone number already registered")
            
    hashed_password = security.get_password_hash(user.password)
    db_user = User(
        email=user.email,
        username=user.username,
        phone_number=user.phone_number,
        hashed_password=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@router.post("/login-password", response_model=schemas.LoginResponse)
def login_password(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    # Find user by email, username, or phone
    user = db.query(User).filter(
        (User.email == user_credentials.identifier) | 
        (User.username == user_credentials.identifier) |
        (User.phone_number == user_credentials.identifier)
    ).first()
    
    if not user:
        raise HTTPException(status_code=400, detail="Invalid credentials")

    if not user.hashed_password:
        raise HTTPException(
            status_code=400,
            detail="This account uses OTP login. Please use 'Login with OTP' instead."
        )

    if not security.verify_password(user_credentials.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Invalid credentials")
        
    # Check 2FA
    if user.is_2fa_enabled:
         # Create a temporary token for 2FA verification
        temp_token_expires = timedelta(minutes=5)
        temp_token = security.create_access_token(
            subject=f"2fa_pending:{user.id}", expires_delta=temp_token_expires
        )
        return {"require_2fa": True, "temp_token": temp_token, "message": "2FA required"}

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        subject=user.id, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer", "require_2fa": False, "user": user}

@router.post("/login", response_model=dict)
def login_otp(request: schemas.OTPRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        user = User(email=request.email)
        db.add(user)
        db.commit()
        db.refresh(user)
    
    otp = security.generate_otp()
    user.otp = otp
    user.otp_expiry = datetime.utcnow() + timedelta(minutes=10)
    db.commit()
    
    # Mock Email Send
    print(f"------------ OTP for {request.email}: {otp} ------------")
    
    return {"message": "OTP sent successfully"}

@router.post("/verify", response_model=schemas.LoginResponse)
def verify_otp(request: schemas.OTPVerify, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        raise HTTPException(status_code=400, detail="User not found")
    
    # Magic OTP for development
    if request.otp == "123456":
         pass # Skip checks
    elif user.otp != request.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
        
    if request.otp != "123456" and user.otp_expiry < datetime.utcnow():
        raise HTTPException(status_code=400, detail="OTP expired")
        
    # Clear OTP
    user.otp = None
    db.commit()
    
    # Check if 2FA is enabled
    if user.is_2fa_enabled:
        # Create a temporary token for 2FA verification
        temp_token_expires = timedelta(minutes=5)
        temp_token = security.create_access_token(
            subject=f"2fa_pending:{user.id}", expires_delta=temp_token_expires
        )
        return {"require_2fa": True, "temp_token": temp_token, "message": "2FA required"}

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        subject=user.id, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer", "require_2fa": False}

@router.post("/2fa/setup", response_model=schemas.TwoFactorSetupResponse)
def setup_2fa(db: Session = Depends(get_db), current_user: User = Depends(deps.get_current_user)):
    # Generate a random secret
    secret = pyotp.random_base32()
    
    # Generate QR Code
    totp = pyotp.TOTP(secret)
    provisioning_uri = totp.provisioning_uri(name=current_user.email, issuer_name="StudentProjectAI")
    
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(provisioning_uri)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    buffered = io.BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    
    return {"secret": secret, "qr_code": f"data:image/png;base64,{img_str}"}

@router.post("/2fa/enable", response_model=dict)
def enable_2fa(request: schemas.TwoFactorEnableRequest, db: Session = Depends(get_db), current_user: User = Depends(deps.get_current_user)):
    totp = pyotp.TOTP(request.secret)
    if not totp.verify(request.code):
        raise HTTPException(status_code=400, detail="Invalid 2FA code")
    
    current_user.two_factor_secret = request.secret
    current_user.is_2fa_enabled = True
    db.commit()
    
    return {"message": "2FA enabled successfully"}

@router.post("/2fa/disable", response_model=dict)
def disable_2fa(db: Session = Depends(get_db), current_user: User = Depends(deps.get_current_user)):
    current_user.is_2fa_enabled = False
    current_user.two_factor_secret = None
    db.commit()
    return {"message": "2FA disabled successfully"}

@router.post("/2fa/verify-login", response_model=schemas.LoginResponse)
def verify_2fa_login(request: schemas.TwoFactorLoginRequest, db: Session = Depends(get_db)):
    try:
        # Decode temp token
        payload = security.decode_token(request.temp_token)
        sub = payload.get("sub")
        if not sub or not sub.startswith("2fa_pending:"):
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user_id = int(sub.split(":")[1])
        user = db.query(User).filter(User.id == user_id).first()
        if not user or not user.is_2fa_enabled:
            raise HTTPException(status_code=400, detail="Invalid user or 2FA not enabled")
            
        totp = pyotp.TOTP(user.two_factor_secret)
        if not totp.verify(request.code):
            raise HTTPException(status_code=400, detail="Invalid 2FA code")
            
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = security.create_access_token(
            subject=user.id, expires_delta=access_token_expires
        )
        
        return {"access_token": access_token, "token_type": "bearer", "require_2fa": False}
        
    except Exception as e:
        print(e)
        raise HTTPException(status_code=401, detail="Invalid or expired session")
