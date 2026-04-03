from fastapi import APIRouter, Depends, HTTPException, Response, Request
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from uuid import uuid4

from authentication.database import get_db
from authentication.models import Admin, RefreshToken
from authentication.schemas import AdminSignup, AdminLogin
from authentication.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    REFRESH_TOKEN_EXPIRE_DAYS,
    SECRET_KEY,
    ALGORITHM,
)
from constants.errors import (
    ADMIN_ALREADY_EXISTS,
    INVALID_CREDENTIALS,
    REFRESH_TOKEN_MISSING,
    INVALID_TOKEN_TYPE,
    INVALID_REFRESH_TOKEN,
    REFRESH_TOKEN_EXPIRED,
    ADMIN_NOT_FOUND,
)
from jose import jwt, JWTError
import os

COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/signup")
def signup(data: AdminSignup, response: Response, db: Session = Depends(get_db)):
    if db.query(Admin).filter(Admin.email == data.email).first():
        raise HTTPException(status_code=400, detail=ADMIN_ALREADY_EXISTS)

    admin = Admin(
        name=data.name,
        email=data.email,
        hashed_password=hash_password(data.password)
    )
    db.add(admin)
    db.commit()
    access_token = create_access_token(
        email=admin.email,
        name=admin.name
    )

    jti = str(uuid4())
    refresh_token = create_refresh_token(email=admin.email, jti=jti)
    expires_at = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    db.add(RefreshToken(admin_id=admin.id, jti=jti, expires_at=expires_at))
    db.commit()

    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        max_age=REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/"
    )

    return {
        "message": "Admin registered successfully",
        "access_token": access_token,
        "token_type": "bearer"
    }

@router.post("/login")
def login(data: AdminLogin, response: Response, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.email == data.email).first()

    if not admin or not verify_password(data.password, admin.hashed_password):
        raise HTTPException(status_code=401, detail=INVALID_CREDENTIALS)

    access_token = create_access_token(
        email=admin.email,
        name=admin.name
    )

    jti = str(uuid4())
    refresh_token = create_refresh_token(email=admin.email, jti=jti)
    expires_at = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    db.add(RefreshToken(admin_id=admin.id, jti=jti, expires_at=expires_at))
    db.commit()

    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        max_age=REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/"
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.post("/refresh")
def refresh_token(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail=REFRESH_TOKEN_MISSING)

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail=INVALID_TOKEN_TYPE)
        email = payload.get("sub")
        jti = payload.get("jti")
        if not email or not jti:
            raise HTTPException(status_code=401, detail=INVALID_REFRESH_TOKEN)
    except JWTError:
        raise HTTPException(status_code=401, detail=INVALID_REFRESH_TOKEN)

    stored = db.query(RefreshToken).filter(RefreshToken.jti == jti).first()
    if not stored or stored.revoked or stored.expires_at < datetime.utcnow():
        raise HTTPException(status_code=401, detail=REFRESH_TOKEN_EXPIRED)

    admin = db.query(Admin).filter(Admin.email == email).first()
    if not admin:
        raise HTTPException(status_code=401, detail=ADMIN_NOT_FOUND)

    # Rotate refresh token
    stored.revoked = True
    new_jti = str(uuid4())
    new_refresh_token = create_refresh_token(email=admin.email, jti=new_jti)
    new_expires_at = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    db.add(RefreshToken(admin_id=admin.id, jti=new_jti, expires_at=new_expires_at))

    access_token = create_access_token(email=admin.email, name=admin.name)
    db.commit()

    response.set_cookie(
        key="refresh_token",
        value=new_refresh_token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        max_age=REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/"
    )

    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get("refresh_token")
    if token:
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            jti = payload.get("jti")
            if jti:
                stored = db.query(RefreshToken).filter(RefreshToken.jti == jti).first()
                if stored:
                    stored.revoked = True
                    db.commit()
        except JWTError:
            pass

    response.delete_cookie("refresh_token", path="/")
    return {"message": "Logged out"}

