from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, EmailStr, Field, field_validator
from sqlalchemy.exc import IntegrityError

from app.database import engine, fetch_all, fetch_one
from app.security import (
    current_user, end_session, hash_password, optional_user, start_session, verify_password,
)

router = APIRouter(
    prefix="/auth",
    tags=["Auth"]
)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)

    @field_validator("email")
    @classmethod
    def lower_email(cls, value):
        return value.lower()


class SignupIn(LoginIn):
    name: str = Field(max_length=80)
    password: str = Field(min_length=8, max_length=72)

    @field_validator("name")
    @classmethod
    def name_required(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Enter your name.")
        return value

    @field_validator("password")
    @classmethod
    def fits_bcrypt(cls, value):
        # bcrypt reads at most 72 bytes, and some characters take several.
        if len(value.encode()) > 72:
            raise ValueError("Use a shorter password.")
        return value


@router.post("/signup", status_code=201)
def signup(data: SignupIn, response: Response):
    try:
        with engine.begin() as conn:
            user = fetch_one(conn, """
                INSERT INTO users (name, email, password_hash)
                VALUES (:name, :email, :password_hash)
                RETURNING id, name, email, avatar_url, created_at
            """, name=data.name, email=data.email, password_hash=hash_password(data.password))
    except IntegrityError:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    start_session(response, user["id"])
    return user


@router.post("/login")
def login(data: LoginIn, response: Response):
    with engine.connect() as conn:
        user = fetch_one(conn, """
            SELECT id, name, email, avatar_url, created_at, password_hash
            FROM users WHERE lower(email) = :email
        """, email=data.email)
    # bcrypt rejects anything over 72 bytes, so no stored password can match it.
    too_long = len(data.password.encode()) > 72
    if too_long or not verify_password(data.password, user and user["password_hash"]):
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    start_session(response, user["id"])
    del user["password_hash"]
    return user


@router.post("/logout", status_code=204)
def logout():
    response = Response(status_code=204)
    end_session(response)
    return response


@router.get("/me")
def me(user: dict = Depends(current_user)):
    return user


@router.get("/session")
def session(user: dict | None = Depends(optional_user)):
    """Login state for the site header. Unlike /me, being logged out is not an error."""
    if user is None:
        return {"user": None, "favorite_ids": []}
    with engine.connect() as conn:
        rows = fetch_all(
            conn, "SELECT destination_id FROM favorites WHERE user_id = :id", id=user["id"]
        )
    return {"user": user, "favorite_ids": [row["destination_id"] for row in rows]}
