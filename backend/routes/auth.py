"""Auth routes for Emergent Google OAuth + admin whitelist."""
from fastapi import APIRouter, HTTPException, Request, Response, Header
from typing import Optional
from datetime import datetime, timedelta, timezone
import httpx
import uuid
import os
import sys
sys.path.append('/app/backend')
from database import get_db

router = APIRouter(prefix="/auth", tags=["auth"])

# Admin whitelist: comma-separated emails. Empty means "first user becomes admin (bootstrap)".
ADMIN_EMAILS = [e.strip().lower() for e in os.environ.get('ADMIN_EMAILS', '').split(',') if e.strip()]


def is_admin_email(email: str) -> bool:
    """Check if this email is authorized as admin."""
    email_lower = email.lower()
    if not ADMIN_EMAILS:
        # Bootstrap mode: first user is admin
        return True
    return email_lower in ADMIN_EMAILS


async def get_current_user(request: Request) -> dict:
    """Validate session_token (from cookie OR Authorization header) and return user."""
    db = get_db()
    # Try cookie first
    session_token = request.cookies.get('session_token')
    # Fall back to Authorization header
    if not session_token:
        auth_header = request.headers.get('authorization', '')
        if auth_header.startswith('Bearer '):
            session_token = auth_header[7:]
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    session = await db.admin_sessions.find_one({'session_token': session_token}, {'_id': 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")

    expires_at = session['expires_at']
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")

    user = await db.admin_users.find_one({'user_id': session['user_id']}, {'_id': 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    return user


@router.post("/session")
async def create_session(request: Request, response: Response, x_session_id: Optional[str] = Header(None)):
    """Exchange Emergent session_id for our own session_token cookie."""
    if not x_session_id:
        raise HTTPException(status_code=400, detail="Missing X-Session-ID header")

    # Call Emergent auth to resolve session
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            r = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": x_session_id}
            )
            if r.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session_id")
            data = r.json()
        except httpx.RequestError:
            raise HTTPException(status_code=503, detail="Auth service unreachable")

    email = data.get('email', '').lower()
    if not is_admin_email(email):
        raise HTTPException(status_code=403, detail=f"{email} is not authorized as admin")

    db = get_db()
    # Upsert user
    existing = await db.admin_users.find_one({'email': email}, {'_id': 0})
    if existing:
        user_id = existing['user_id']
        await db.admin_users.update_one(
            {'email': email},
            {'$set': {
                'name': data.get('name', existing.get('name', '')),
                'picture': data.get('picture', existing.get('picture', '')),
            }}
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.admin_users.insert_one({
            'user_id': user_id,
            'email': email,
            'name': data.get('name', ''),
            'picture': data.get('picture', ''),
            'is_admin': True,
            'created_at': datetime.now(timezone.utc).isoformat(),
        })

    # Create session
    session_token = data.get('session_token') or uuid.uuid4().hex
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.admin_sessions.insert_one({
        'user_id': user_id,
        'session_token': session_token,
        'expires_at': expires_at.isoformat(),
        'created_at': datetime.now(timezone.utc).isoformat(),
    })

    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=7 * 24 * 60 * 60,
        path="/",
    )
    return {
        'user_id': user_id,
        'email': email,
        'name': data.get('name', ''),
        'picture': data.get('picture', ''),
    }


@router.get("/me")
async def me(request: Request):
    user = await get_current_user(request)
    return {
        'user_id': user['user_id'],
        'email': user['email'],
        'name': user['name'],
        'picture': user.get('picture', ''),
    }


@router.post("/logout")
async def logout(request: Request, response: Response):
    db = get_db()
    session_token = request.cookies.get('session_token')
    if not session_token:
        auth_header = request.headers.get('authorization', '')
        if auth_header.startswith('Bearer '):
            session_token = auth_header[7:]
    if session_token:
        await db.admin_sessions.delete_one({'session_token': session_token})
    response.delete_cookie('session_token', path='/', samesite='none', secure=True)
    return {'message': 'Logged out'}
