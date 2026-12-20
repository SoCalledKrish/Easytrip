from uuid import UUID

from fastapi import APIRouter, Depends, Response
from sqlalchemy import text

from app.database import engine, fetch_all
from app.routers.destinations import DESTINATION_CARD, require_destination
from app.security import current_user

router = APIRouter(
    prefix="/me",
    tags=["My trips"]
)


@router.get("/favorites")
def list_favorites(user: dict = Depends(current_user)):
    with engine.connect() as conn:
        return fetch_all(conn, DESTINATION_CARD + """
            JOIN favorites f ON f.destination_id = d.id
            WHERE f.user_id = :user_id ORDER BY f.created_at DESC
        """, user_id=user["id"])


@router.put("/favorites/{destination_id}", status_code=204)
def add_favorite(destination_id: UUID, user: dict = Depends(current_user)):
    with engine.begin() as conn:
        require_destination(conn, destination_id)
        conn.execute(text("""
            INSERT INTO favorites (user_id, destination_id) VALUES (:user_id, :destination_id)
            ON CONFLICT DO NOTHING
        """), {"user_id": user["id"], "destination_id": destination_id})
    return Response(status_code=204)


@router.delete("/favorites/{destination_id}", status_code=204)
def remove_favorite(destination_id: UUID, user: dict = Depends(current_user)):
    with engine.begin() as conn:
        conn.execute(text("""
            DELETE FROM favorites WHERE user_id = :user_id AND destination_id = :destination_id
        """), {"user_id": user["id"], "destination_id": destination_id})
    return Response(status_code=204)


@router.get("/reviews")
def list_reviews(user: dict = Depends(current_user)):
    with engine.connect() as conn:
        return fetch_all(conn, """
            SELECT r.id, r.rating, r.comment, r.updated_at, d.id AS destination_id,
                   d.name AS destination, d.slug AS destination_slug,
                   c.name AS city, c.slug AS city_slug
            FROM reviews r
            JOIN destinations d ON d.id = r.destination_id
            JOIN cities c ON c.id = d.city_id
            WHERE r.user_id = :user_id ORDER BY r.updated_at DESC
        """, user_id=user["id"])
