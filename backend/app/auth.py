from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session
import jwt
from app.config import get_settings
from app.database import get_db
from app.models import User, LoginSession, PasswordReset
from app.schemas import LoginRequest, ForgotPasswordRequest, ResetPasswordRequest, UserResponse
from app.security import verify_password, hash_password, new_refresh_token, sha256, create_access_token, decode_access_token

router = APIRouter(prefix="/api/v1/auth", tags=["authentication"])
settings = get_settings()


def _set_auth_cookies(response: Response, access: str, refresh: str):
    common = {"secure": settings.cookie_secure, "samesite": settings.cookie_samesite, "path": "/", "httponly": True}
    response.set_cookie(settings.access_cookie_name, access, max_age=settings.access_token_minutes * 60, **common)
    response.set_cookie(settings.refresh_cookie_name, refresh, max_age=settings.refresh_token_days * 86400, **common)


def _clear_auth_cookies(response: Response):
    for name in (settings.access_cookie_name, settings.refresh_cookie_name):
        response.delete_cookie(name, path="/", secure=settings.cookie_secure, httponly=True, samesite=settings.cookie_samesite)


def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = request.cookies.get(settings.access_cookie_name)
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = decode_access_token(token)
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Session expired. Please sign in again.")
    session = db.get(LoginSession, payload["sid"])
    user = db.get(User, payload["sub"])
    now = datetime.now(timezone.utc)
    if not session or session.revoked_at or session.expires_at <= now or not user or not user.is_active or session.user_id != user.id:
        raise HTTPException(status_code=401, detail="Session is no longer valid")
    return user


@router.post("/login")
def login(data: LoginRequest, response: Response, db: Session = Depends(get_db)):
    email = str(data.email).lower().strip()
    user = db.scalar(select(User).where(User.email == email))
    if not user or not user.is_active or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    refresh = new_refresh_token()
    expires = datetime.now(timezone.utc) + timedelta(days=settings.refresh_token_days)
    session = LoginSession(user_id=user.id, refresh_token_hash=sha256(refresh), expires_at=expires)
    db.add(session)
    db.commit()
    _set_auth_cookies(response, create_access_token(user.id, session.id), refresh)
    return {"message": "Signed in successfully"}


@router.get("/me", response_model=UserResponse)
def me(user: User = Depends(current_user)):
    return user


@router.post("/refresh")
def refresh_session(request: Request, response: Response, db: Session = Depends(get_db)):
    raw = request.cookies.get(settings.refresh_cookie_name)
    if not raw:
        raise HTTPException(status_code=401, detail="Refresh session missing")
    session = db.scalar(select(LoginSession).where(LoginSession.refresh_token_hash == sha256(raw)))
    now = datetime.now(timezone.utc)
    if not session or session.revoked_at or session.expires_at <= now:
        _clear_auth_cookies(response)
        raise HTTPException(status_code=401, detail="Refresh session expired")
    user = db.get(User, session.user_id)
    if not user or not user.is_active:
        _clear_auth_cookies(response)
        raise HTTPException(status_code=401, detail="Account unavailable")
    replacement = new_refresh_token()
    session.refresh_token_hash = sha256(replacement)
    session.expires_at = now + timedelta(days=settings.refresh_token_days)
    db.commit()
    _set_auth_cookies(response, create_access_token(user.id, session.id), replacement)
    return {"message": "Session refreshed"}


@router.post("/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    raw = request.cookies.get(settings.refresh_cookie_name)
    if raw:
        session = db.scalar(select(LoginSession).where(LoginSession.refresh_token_hash == sha256(raw)))
        if session and not session.revoked_at:
            session.revoked_at = datetime.now(timezone.utc)
            db.commit()
    _clear_auth_cookies(response)
    return {"message": "Signed out"}


@router.post("/password/forgot")
def forgot_password(data: ForgotPasswordRequest, db: Session = Depends(get_db)):
    # Always return the same response to avoid revealing whether an email has an account.
    user = db.scalar(select(User).where(User.email == str(data.email).lower().strip(), User.is_active.is_(True)))
    if user:
        import secrets
        from app.config import get_settings
        raw = secrets.token_urlsafe(36)
        token = PasswordReset(user_id=user.id, token_hash=sha256(raw), expires_at=datetime.now(timezone.utc) + timedelta(minutes=settings.password_reset_minutes))
        db.add(token)
        db.commit()
        # Delivery is intentionally not logged or returned. Configure a transactional email provider before production use.
    return {"message": "If an account exists for that email, password-reset instructions will be sent."}


@router.post("/password/reset")
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    token = db.scalar(select(PasswordReset).where(PasswordReset.token_hash == sha256(data.token)))
    now = datetime.now(timezone.utc)
    if not token or token.used_at or token.expires_at <= now:
        raise HTTPException(status_code=400, detail="Password reset link is invalid or expired")
    user = db.get(User, token.user_id)
    if not user or not user.is_active:
        raise HTTPException(status_code=400, detail="Password reset link is invalid or expired")
    user.password_hash = hash_password(data.new_password)
    token.used_at = now
    db.execute(update(LoginSession).where(LoginSession.user_id == user.id, LoginSession.revoked_at.is_(None)).values(revoked_at=now))
    db.commit()
    return {"message": "Password updated. Please sign in again."}
