import logging
import os
import secrets
from datetime import datetime, timedelta, timezone
from uuid import UUID

import bcrypt
import jwt
from fastapi import Cookie, Depends, HTTPException, Response

from app.database import engine, fetch_one

COOKIE_NAME = "easytrip_session"
SESSION_DAYS = 7
ALGORITHM = "HS256"
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "false").lower() == "true"

JWT_SECRET = os.getenv("JWT_SECRET")
if not JWT_SECRET:
    JWT_SECRET = secrets.token_urlsafe(48)
    logging.getLogger("uvicorn.error").warning(
        "JWT_SECRET is not set. Using a temporary one: everyone is logged out on restart."
    )


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


# Checked when the email is unknown, so login takes the same time either way.
DUMMY_HASH = hash_password(secrets.token_urlsafe(16))


def verify_password(password: str, password_hash: str | None) -> bool:
    try:
        matches = bcrypt.checkpw(password.encode(), (password_hash or DUMMY_HASH).encode())
    except ValueError:
        # Seed users carry a placeholder instead of a real hash.
        return False
    return matches and password_hash is not None


def start_session(response: Response, user_id: UUID) -> None:
    expires = datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS)
    token = jwt.encode({"sub": str(user_id), "exp": expires}, JWT_SECRET, algorithm=ALGORITHM)
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=SESSION_DAYS * 86400,
        httponly=True,
        samesite="lax",
        secure=COOKIE_SECURE,
        path="/",
    )


def end_session(response: Response) -> None:
    response.delete_cookie(COOKIE_NAME, path="/")


def optional_user(easytrip_session: str | None = Cookie(default=None)) -> dict | None:
    if not easytrip_session:
        return None
    try:
        payload = jwt.decode(
            easytrip_session, JWT_SECRET, algorithms=[ALGORITHM], options={"require": ["exp", "sub"]}
        )
    except jwt.InvalidTokenError:
        return None
    with engine.connect() as conn:
        return fetch_one(
            conn,
            "SELECT id, name, email, avatar_url, created_at FROM users WHERE id = :id",
            id=payload["sub"],
        )


def current_user(user: dict | None = Depends(optional_user)) -> dict:
    if user is None:
        raise HTTPException(status_code=401, detail="Please log in first.")
    return user
