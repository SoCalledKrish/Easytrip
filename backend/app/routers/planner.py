from typing import Literal

from fastapi import APIRouter, HTTPException, Query

from app.database import engine, fetch_one
from app.planning import routes_between, stored_routes, travel_cost, trip_costs
from app.routers.cities import get_city_or_404

router = APIRouter(
    tags=["Planning"]
)


@router.get("/routes")
def list_routes(
    from_city: str | None = Query(default=None, alias="from"),
    to_city: str | None = Query(default=None, alias="to"),
    mode: Literal["Car", "Bus", "Train", "Road"] | None = None,
):
    """Distance, time and cost table. Each row is one way."""
    with engine.connect() as conn:
        origin = get_city_or_404(conn, from_city) if from_city else None
        target = get_city_or_404(conn, to_city) if to_city else None
        if origin and target and origin["id"] == target["id"]:
            return []
        if origin and target:
            routes = routes_between(conn, origin, target)
            return [r for r in routes if mode is None or r["travel_mode"] == mode]
        return stored_routes(
            conn,
            origin["id"] if origin else None,
            target["id"] if target else None,
            mode,
        )


@router.get("/estimate")
def estimate_trip(
    to_city: str = Query(alias="to"),
    from_city: str | None = Query(default=None, alias="from"),
    days: int = Query(default=2, ge=1, le=30),
    travellers: int = Query(default=2, ge=1, le=20),
    budget: Literal["Budget", "Standard", "Premium", "Luxury"] = "Standard",
    mode: Literal["Car", "Bus", "Train", "Road"] | None = None,
):
    """Total trip cost range for a group, with return travel when 'from' is given."""
    with engine.connect() as conn:
        target = get_city_or_404(conn, to_city)
        origin = get_city_or_404(conn, from_city) if from_city else None
        daily = fetch_one(conn, """
            SELECT * FROM cost_estimates WHERE city_id = :id AND budget_type = :budget
        """, id=target["id"], budget=budget)
        if daily is None:
            raise HTTPException(
                status_code=404,
                detail=f"There is no {budget} estimate for {target['name']} yet. Try another budget.",
            )
        routes = (
            routes_between(conn, origin, target)
            if origin and origin["id"] != target["id"] else []
        )

    route = next((r for r in routes if r["travel_mode"] == mode), None)
    if route is None and routes:
        route = min(routes, key=lambda r: travel_cost(r, travellers)[0])

    items = trip_costs(daily, days, travellers)
    if route:
        low, high = travel_cost(route, travellers)
        items.insert(0, {"label": "Return travel", "min": low, "max": high})
    total = {key: sum(item[key] for item in items) for key in ("min", "max")}
    return {
        "city": target["name"],
        "city_slug": target["slug"],
        "origin": origin["name"] if origin else None,
        "days": days,
        "nights": days - 1,
        "travellers": travellers,
        "budget": budget,
        "route": route,
        "available_modes": [r["travel_mode"] for r in routes],
        "items": items,
        "total": total,
        "per_person": {key: round(value / travellers, -1) for key, value in total.items()},
    }
