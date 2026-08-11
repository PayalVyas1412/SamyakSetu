from datetime import datetime, timezone
from operator import or_
from uuid import uuid4

from fastapi import APIRouter,Depends,HTTPException,status
from sqlalchemy import func
from sqlalchemy.orm import Session
from db.database import get_db
from core.security import hash_password, verify_password,create_access_token
from models.Users import User
from schemas.auth import LoginRequest, TokenResponse,MessageResponse,RegisterRequest

router=APIRouter(prefix="/auth",tags=["auth"])

@router.post("/register", response_model=MessageResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    # Check if email already exists
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    existing_mobile = db.query(User).filter(User.mobileno == payload.mobileno).first()
    if existing_mobile:
        raise HTTPException(status_code=400, detail="Mobile number already registered")
    # Create new user with hashed password
    user = User(
        ID=str(uuid4()),
        username=payload.username,
        fullname=payload.fullname,
        email=payload.email,
        password=hash_password(payload.password),
        createdAt=datetime.now(),
        mobileno=payload.mobileno,
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"message": "Account created successfully"}


# @router.post("/login", response_model=TokenResponse)
# def login(payload: LoginRequest, db: Session = Depends(get_db)):
#     user = db.query(User).filter(User.email == payload.email).first()
#     if not user or not verify_password(payload.password, user.password):
#         raise HTTPException(status_code=401, detail="Invalid credentials")
#     token = create_access_token({"sub": user.email})
#     return {"access_token": token, "token_type": "bearer"}
@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    login_value = payload.identifier.strip().lower()
    user = (
        db.query(User)
        .filter(
            or_(
                func.lower(User.email) == login_value,
                func.lower(User.username) == login_value
            )
        )
        .first()
    )
    if not user or not verify_password(payload.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token({"sub": user.email})
    return {"access_token": token, "token_type": "bearer"}