"""Distance and cost rules shared by the trip, route and estimate endpoints."""
import math

from app.database import fetch_all

DAY_TRIP_KM = 60
WEEKEND_TRIP_KM = 300

# Used only for city pairs with no stored route.
ROAD_FACTOR = 1.35          # road distance compared with a straight line
AVERAGE_KMH = 45
CAR_COST_PER_KM = (13, 20)  # whole vehicle

SEATS_PER_CAR = 4
GUESTS_PER_ROOM = 2

# Daily costs are stored as single mid-range figures but always shown as ranges.
RANGE_LOW = 0.85
RANGE_HIGH = 1.20


def straight_line_km(lat1, lon1, lat2, lon2):
    lat1, lon1, lat2, lon2 = (math.radians(float(v)) for v in (lat1, lon1, lat2, lon2))
    a = (
        math.sin((lat2 - lat1) / 2) ** 2
        + math.cos(lat1) * math.cos(lat2) * math.sin((lon2 - lon1) / 2) ** 2
    )
    return 2 * 6371 * math.asin(math.sqrt(a))


def estimate_route(origin, target):
    """Approximate car route between two cities, or None without coordinates."""
    coords = (origin["latitude"], origin["longitude"], target["latitude"], target["longitude"])
    if any(value is None for value in coords):
        return None
    km = round(straight_line_km(*coords) * ROAD_FACTOR)
    return {
        "travel_mode": "Car",
        "distance_km": km,
        "travel_time_minutes": max(5, round(km / AVERAGE_KMH * 60 / 5) * 5),
        "cost_min": round(km * CAR_COST_PER_KM[0], -1),
        "cost_max": round(km * CAR_COST_PER_KM[1], -1),
        "is_estimate": True,
    }


def stored_routes(conn, city_id=None, other_id=None, mode=None):
    """Stored routes in both directions, seen from each starting city."""
    return fetch_all(conn, """
        WITH two_way AS (
            SELECT source_city_id AS from_id, destination_city_id AS to_id,
                   travel_mode, distance_km, travel_time_minutes, cost_min, cost_max
            FROM travel_routes
            UNION ALL
            SELECT r.destination_city_id, r.source_city_id,
                   r.travel_mode, r.distance_km, r.travel_time_minutes, r.cost_min, r.cost_max
            FROM travel_routes r
            WHERE NOT EXISTS (
                SELECT 1 FROM travel_routes x
                WHERE x.source_city_id = r.destination_city_id
                  AND x.destination_city_id = r.source_city_id
                  AND x.travel_mode = r.travel_mode
            )
        )
        SELECT a.name AS from_name, a.slug AS from_slug,
               b.name AS to_name, b.slug AS to_slug,
               t.travel_mode, t.distance_km, t.travel_time_minutes,
               t.cost_min, t.cost_max, FALSE AS is_estimate
        FROM two_way t
        JOIN cities a ON a.id = t.from_id
        JOIN cities b ON b.id = t.to_id
        WHERE (CAST(:city_id AS uuid) IS NULL OR t.from_id = CAST(:city_id AS uuid))
          AND (CAST(:other_id AS uuid) IS NULL OR t.to_id = CAST(:other_id AS uuid))
          AND (CAST(:mode AS text) IS NULL OR lower(t.travel_mode) = lower(CAST(:mode AS text)))
        ORDER BY a.name, t.distance_km, b.name, t.travel_time_minutes
    """, city_id=city_id, other_id=other_id, mode=mode)


def routes_between(conn, origin, target):
    """Stored routes for the pair, or one estimated car route."""
    routes = stored_routes(conn, origin["id"], target["id"])
    if routes:
        return routes
    estimate = estimate_route(origin, target)
    if estimate is None:
        return []
    return [{
        "from_name": origin["name"], "from_slug": origin["slug"],
        "to_name": target["name"], "to_slug": target["slug"],
        **estimate,
    }]


def travel_cost(route, travellers):
    """Return-trip cost range for the whole group."""
    units = math.ceil(travellers / SEATS_PER_CAR) if route["travel_mode"] == "Car" else travellers
    return tuple(float(route[key] or 0) * units * 2 for key in ("cost_min", "cost_max"))


def trip_costs(daily, days, travellers):
    """Cost range per heading for a stay, excluding travel to the city."""
    rooms = math.ceil(travellers / GUESTS_PER_ROOM)
    person_days = days * travellers
    amounts = [
        ("Stay", daily["stay_cost"], rooms * (days - 1)),
        ("Food", daily["food_cost"], person_days),
        ("Local transport", daily["transport_cost"], person_days),
        ("Entry fees and activities", daily["activity_cost"], person_days),
        ("Extras", daily["miscellaneous_cost"], person_days),
    ]
    return [
        {
            "label": label,
            "min": round(float(amount or 0) * units * RANGE_LOW, -1),
            "max": round(float(amount or 0) * units * RANGE_HIGH, -1),
        }
        for label, amount, units in amounts
    ]
