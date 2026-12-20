from sqlalchemy import create_engine, text
from dotenv import load_dotenv
import os

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not set. Copy .env.example to .env and fill it in.")

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)


def fetch_all(conn, sql, **params):
    return [dict(row._mapping) for row in conn.execute(text(sql), params)]


def fetch_one(conn, sql, **params):
    row = conn.execute(text(sql), params).first()
    return dict(row._mapping) if row else None
