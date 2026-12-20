from fastapi import APIRouter, HTTPException, Query

from app.database import engine, fetch_all, fetch_one
from app.planning import DAY_TRIP_KM, WEEKEND_TRIP_KM, estimate_route, stored_routes
from app.routers.destinations import DESTINATION_CARD, PHOTO_CREDIT, photo_source

router = APIRouter(
    prefix="/cities",
    tags=["Cities"]
)

# A city is shown with the photo of its top place.
CITY_PHOTO = f"""
    LEFT JOIN LATERAL (
        SELECT i.image_url, {PHOTO_CREDIT} AS image_credit
        FROM destinations d JOIN destination_images i ON i.destination_id = d.id
        WHERE d.city_id = c.id
        ORDER BY d.is_featured DESC, d.name, i.display_order, i.created_at LIMIT 1
    ) p ON TRUE
"""

# Daily budget is per person, with two people sharing a room.
CITY_SELECT = """
    SELECT c.id, c.name, c.slug, s.name AS state, c.latitude, c.longitude,
           c.best_time_to_visit, c.ideal_trip_days, c.description,
           p.image_url, p.image_credit,
           (SELECT COUNT(*) FROM destinations d WHERE d.city_id = c.id) AS place_count,
           b.daily_min, b.daily_max
    FROM cities c
    JOIN states s ON s.id = c.state_id
    LEFT JOIN LATERAL (
        SELECT MIN(total) AS daily_min, MAX(total) AS daily_max
        FROM (
            SELECT COALESCE(stay_cost, 0) / 2 + COALESCE(food_cost, 0) + COALESCE(transport_cost, 0)
                 + COALESCE(activity_cost, 0) + COALESCE(miscellaneous_cost, 0) AS total
            FROM cost_estimates e WHERE e.city_id = c.id
        ) totals
    ) b ON TRUE
""" + CITY_PHOTO

TIER_ORDER = "CASE budget_type WHEN 'Budget' THEN 1 WHEN 'Standard' THEN 2 WHEN 'Premium' THEN 3 WHEN 'Luxury' THEN 4 ELSE 5 END"


def get_city_or_404(conn, slug):
    city = fetch_one(conn, CITY_SELECT + " WHERE c.slug = :slug", slug=slug)
    if city is None:
        raise HTTPException(status_code=404, detail="City not found.")
    return city


@router.get("")
def list_cities(q: str | None = Query(default=None, max_length=100)):
    with engine.connect() as conn:
        return fetch_all(conn, CITY_SELECT + """
            WHERE CAST(:q AS text) IS NULL
               OR strpos(lower(c.name), lower(CAST(:q AS text))) > 0
               OR strpos(lower(s.name), lower(CAST(:q AS text))) > 0
            ORDER BY place_count DESC, c.name
        """, q=q)


@router.get("/{slug}")
def get_city(slug: str):
    """City overview with places, experiences, stay areas and daily costs."""
    with engine.connect() as conn:
        city = get_city_or_404(conn, slug)
        return {
            **city,
            "image_source_url": photo_source(city["image_url"]),
            "destinations": fetch_all(conn, DESTINATION_CARD + """
                WHERE d.city_id = :id ORDER BY d.is_featured DESC, d.name
            """, id=city["id"]),
            "experiences": fetch_all(conn, """
                SELECT id, title, slug, description, duration_minutes, price_min, price_max
                FROM experiences WHERE city_id = :id ORDER BY title
            """, id=city["id"]),
            "stay_areas": fetch_all(conn, f"""
                SELECT id, name, slug, budget_type, description, near_transport, family_friendly
                FROM stay_areas WHERE city_id = :id ORDER BY {TIER_ORDER}, name
            """, id=city["id"]),
            "cost_estimates": fetch_all(conn, f"""
                SELECT budget_type, stay_cost, food_cost, transport_cost, activity_cost, miscellaneous_cost
                FROM cost_estimates WHERE city_id = :id ORDER BY {TIER_ORDER}
            """, id=city["id"]),
            "routes": stored_routes(conn, city["id"]),
        }


@router.get("/{slug}/trips")
def get_trips(slug: str):
    """Cities close enough for a day trip or a weekend, nearest first."""
    with engine.connect() as conn:
        origin = get_city_or_404(conn, slug)
        others = fetch_all(conn, """
            SELECT c.id, c.name, c.slug, c.latitude, c.longitude, c.description,
                   p.image_url, p.image_credit,
                   ARRAY(SELECT d.name FROM destinations d WHERE d.city_id = c.id
                         ORDER BY d.is_featured DESC, d.name LIMIT 3) AS top_places
            FROM cities c
        """ + CITY_PHOTO + " WHERE c.id <> :id", id=origin["id"])
        shortest = {}
        for route in stored_routes(conn, origin["id"]):
            if route["travel_mode"] in ("Car", "Bus", "Road"):
                # Ordered by distance then time, so the first road route is the best one.
                shortest.setdefault(route["to_slug"], route)

    trips = []
    for city in others:
        route = shortest.get(city["slug"]) or estimate_route(origin, city)
        if route is None or route["distance_km"] > WEEKEND_TRIP_KM:
            continue
        trips.append({
            **{key: city[key] for key in
               ("name", "slug", "description", "image_url", "image_credit", "top_places")},
            **{key: route[key] for key in
               ("travel_mode", "distance_km", "travel_time_minutes", "cost_min", "cost_max", "is_estimate")},
        })
    trips.sort(key=lambda trip: trip["distance_km"])
    return {
        "day_trips": [t for t in trips if t["distance_km"] <= DAY_TRIP_KM],
        "weekend_trips": [t for t in trips if t["distance_km"] > DAY_TRIP_KM],
    }
