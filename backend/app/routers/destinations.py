from urllib.parse import urlsplit
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from pydantic import BaseModel, Field, field_validator

from app.database import engine, fetch_all, fetch_one
from app.security import current_user

router = APIRouter(
    tags=["Destinations"]
)

# Captions of credited photos read "<name>. Photo: <credit>".
PHOTO_CREDIT = "NULLIF(split_part(caption, '. Photo: ', 2), '')"

DESTINATION_CARD = f"""
    SELECT d.id, d.name, d.slug, d.short_description,
           d.entry_fee_min, d.entry_fee_max, d.visit_duration_minutes,
           d.latitude, d.longitude, d.is_featured,
           c.name AS city, c.slug AS city_slug,
           k.name AS category, k.slug AS category_slug,
           i.image_url, i.image_credit,
           r.rating, r.review_count
    FROM destinations d
    JOIN cities c ON c.id = d.city_id
    JOIN categories k ON k.id = d.category_id
    LEFT JOIN LATERAL (
        SELECT image_url, {PHOTO_CREDIT} AS image_credit FROM destination_images
        WHERE destination_id = d.id ORDER BY display_order, created_at LIMIT 1
    ) i ON TRUE
    LEFT JOIN LATERAL (
        SELECT ROUND(AVG(rating), 1) AS rating, COUNT(*) AS review_count
        FROM reviews WHERE destination_id = d.id
    ) r ON TRUE
"""


def photo_source(url):
    """Page that describes a Wikimedia photo. None for photos hosted elsewhere."""
    parts = urlsplit(url or "")
    if not (parts.hostname or "").endswith(".wikimedia.org"):
        return None
    names = parts.path.split("/")
    name = names[-2] if "thumb" in names else names[-1]
    return f"https://commons.wikimedia.org/wiki/File:{name}"


class ReviewIn(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str | None = Field(default=None, max_length=2000)

    @field_validator("comment")
    @classmethod
    def blank_is_none(cls, value):
        return (value or "").strip() or None


@router.get("/filters")
def get_filters():
    """Categories and tags that have at least one destination."""
    with engine.connect() as conn:
        return {
            "categories": fetch_all(conn, """
                SELECT name, slug FROM categories k
                WHERE EXISTS (SELECT 1 FROM destinations d WHERE d.category_id = k.id)
                ORDER BY name
            """),
            "tags": fetch_all(conn, """
                SELECT name, slug FROM tags t
                WHERE EXISTS (SELECT 1 FROM destination_tags dt WHERE dt.tag_id = t.id)
                ORDER BY name
            """),
        }


@router.get("/destinations")
def list_destinations(
    q: str | None = Query(default=None, max_length=100),
    city: str | None = None,
    category: str | None = None,
    tag: str | None = None,
    max_fee: float | None = Query(default=None, ge=0, allow_inf_nan=False),
    featured: bool | None = None,
    limit: int = Query(default=60, ge=1, le=100),
    offset: int = Query(default=0, ge=0, le=100_000),
):
    with engine.connect() as conn:
        return fetch_all(conn, DESTINATION_CARD + """
            WHERE (CAST(:q AS text) IS NULL
                   OR strpos(lower(concat_ws(' ', d.name, c.name, k.name, d.short_description)),
                             lower(CAST(:q AS text))) > 0)
              AND (CAST(:city AS text) IS NULL OR c.slug = CAST(:city AS text))
              AND (CAST(:category AS text) IS NULL OR k.slug = CAST(:category AS text))
              AND (CAST(:max_fee AS numeric) IS NULL
                   OR COALESCE(d.entry_fee_min, 0) <= CAST(:max_fee AS numeric))
              AND (CAST(:featured AS boolean) IS NULL OR d.is_featured = CAST(:featured AS boolean))
              AND (CAST(:tag AS text) IS NULL OR EXISTS (
                    SELECT 1 FROM destination_tags dt JOIN tags t ON t.id = dt.tag_id
                    WHERE dt.destination_id = d.id AND t.slug = CAST(:tag AS text)))
            ORDER BY d.is_featured DESC, d.name, c.name
            LIMIT :limit OFFSET :offset
        """, q=q, city=city, category=category, tag=tag, max_fee=max_fee,
            featured=featured, limit=limit, offset=offset)


@router.get("/cities/{city}/destinations/{slug}")
def get_destination(city: str, slug: str):
    with engine.connect() as conn:
        place = fetch_one(
            conn,
            DESTINATION_CARD + " WHERE c.slug = :city AND d.slug = :slug",
            city=city, slug=slug,
        )
        if place is None:
            raise HTTPException(status_code=404, detail="Place not found.")
        params = {"id": place["id"]}
        return {
            **place,
            **fetch_one(conn, """
                SELECT full_description, google_maps_url, official_website
                FROM destinations WHERE id = :id
            """, **params),
            "images": [
                {**image, "source_url": photo_source(image["image_url"])}
                for image in fetch_all(conn, f"""
                    SELECT image_url, split_part(caption, '. Photo: ', 1) AS caption,
                           {PHOTO_CREDIT} AS credit
                    FROM destination_images
                    WHERE destination_id = :id ORDER BY display_order, created_at
                """, **params)
            ],
            "tags": fetch_all(conn, """
                SELECT t.name, t.slug FROM tags t JOIN destination_tags dt ON dt.tag_id = t.id
                WHERE dt.destination_id = :id ORDER BY t.name
            """, **params),
            "facilities": fetch_all(conn, """
                SELECT f.name, f.slug FROM facilities f
                JOIN destination_facilities df ON df.facility_id = f.id
                WHERE df.destination_id = :id ORDER BY f.name
            """, **params),
            "operating_hours": fetch_all(conn, """
                SELECT day_of_week, to_char(open_time, 'HH24:MI') AS open_time,
                       to_char(close_time, 'HH24:MI') AS close_time, is_closed
                FROM operating_hours WHERE destination_id = :id ORDER BY day_of_week
            """, **params),
            "reviews": fetch_all(conn, """
                SELECT r.id, r.rating, r.comment, r.updated_at, u.name AS author
                FROM reviews r JOIN users u ON u.id = r.user_id
                WHERE r.destination_id = :id ORDER BY r.updated_at DESC LIMIT 50
            """, **params),
        }


def require_destination(conn, destination_id):
    if not fetch_one(conn, "SELECT 1 FROM destinations WHERE id = :id", id=destination_id):
        raise HTTPException(status_code=404, detail="Place not found.")


@router.put("/destinations/{destination_id}/review")
def save_review(destination_id: UUID, review: ReviewIn, user: dict = Depends(current_user)):
    """Create the user's review, or replace the one they already wrote."""
    with engine.begin() as conn:
        require_destination(conn, destination_id)
        # Locking the user's row stops two quick clicks from adding two reviews.
        fetch_one(conn, "SELECT 1 FROM users WHERE id = :id FOR UPDATE", id=user["id"])
        values = {"user_id": user["id"], "destination_id": destination_id, **review.model_dump()}
        return fetch_one(conn, """
            UPDATE reviews SET rating = :rating, comment = :comment, updated_at = NOW()
            WHERE user_id = :user_id AND destination_id = :destination_id
            RETURNING id, rating, comment, updated_at
        """, **values) or fetch_one(conn, """
            INSERT INTO reviews (user_id, destination_id, rating, comment)
            VALUES (:user_id, :destination_id, :rating, :comment)
            RETURNING id, rating, comment, updated_at
        """, **values)


@router.delete("/destinations/{destination_id}/review", status_code=204)
def delete_review(destination_id: UUID, user: dict = Depends(current_user)):
    with engine.begin() as conn:
        deleted = fetch_one(conn, """
            DELETE FROM reviews WHERE user_id = :user_id AND destination_id = :destination_id
            RETURNING id
        """, user_id=user["id"], destination_id=destination_id)
    if deleted is None:
        raise HTTPException(status_code=404, detail="You have not reviewed this place.")
    return Response(status_code=204)
