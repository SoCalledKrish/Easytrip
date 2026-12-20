"""API tests. They need a seeded local database and are skipped on a remote one.

    python manage_db.py setup
    pytest
"""
import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.database import engine
from app.main import app

if engine.url.host not in ("localhost", "127.0.0.1", "db"):
    pytest.skip(
        "These tests create and delete users, so they only run on a local database.",
        allow_module_level=True,
    )


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def account(client):
    email = f"test-{uuid.uuid4().hex}@example.com"
    response = client.post(
        "/auth/signup", json={"name": "Test User", "email": email, "password": "correct horse"}
    )
    assert response.status_code == 201
    yield email
    with engine.begin() as conn:
        conn.execute(text("DELETE FROM users WHERE email = :email"), {"email": email})


def place(client, city="mysore", slug="mysore-palace"):
    return client.get(f"/cities/{city}/destinations/{slug}").json()


def test_countries(client):
    assert [c["slug"] for c in client.get("/countries/").json()] == ["india"]


def test_city_list_and_search(client):
    assert len(client.get("/cities").json()) == 11
    assert [c["slug"] for c in client.get("/cities?q=MYS").json()] == ["mysore"]
    assert client.get("/cities?q=%25").json() == []


def test_city_overview_has_every_section(client):
    for summary in client.get("/cities").json():
        city = client.get(f"/cities/{summary['slug']}").json()
        for section in ("destinations", "experiences", "stay_areas", "cost_estimates", "routes"):
            assert city[section], f"{city['name']} has no {section}"
        assert city["daily_min"] > 0
    assert client.get("/cities/atlantis").status_code == 404


def test_trips_respect_distance_limits(client):
    trips = client.get("/cities/mangalore/trips").json()
    assert {"udupi", "karkala"} <= {t["slug"] for t in trips["day_trips"]}
    assert all(t["distance_km"] <= 60 for t in trips["day_trips"])
    assert all(60 < t["distance_km"] <= 300 for t in trips["weekend_trips"])
    assert "bangalore" not in {t["slug"] for t in trips["weekend_trips"]}


def test_destination_filters(client):
    beaches = client.get("/destinations?category=beach&city=mangalore").json()
    assert {d["slug"] for d in beaches} == {"panambur-beach", "tannirbhavi-beach"}
    assert all(d["entry_fee_min"] == 0 for d in client.get("/destinations?max_fee=0").json())
    assert client.get("/destinations?tag=sunset").json()
    assert client.get("/destinations?q=zzzz").json() == []
    assert client.get("/destinations?max_fee=nan").status_code == 422


def test_destination_detail(client):
    palace = place(client)
    assert len(palace["operating_hours"]) == 7
    assert palace["operating_hours"][0]["open_time"] == "10:00"
    assert palace["images"][0]["credit"]
    assert client.get("/cities/udupi/destinations/mysore-palace").status_code == 404


def test_routes_work_both_ways(client):
    there = client.get("/routes?from=bangalore&to=mysore").json()
    back = client.get("/routes?from=mysore&to=bangalore").json()
    assert {r["travel_mode"] for r in there} == {"Car", "Bus", "Train"}
    assert {r["distance_km"] for r in there} == {r["distance_km"] for r in back}
    assert back[0]["from_slug"] == "mysore"


def test_missing_route_is_estimated(client):
    (route,) = client.get("/routes?from=hampi&to=murudeshwar").json()
    assert route["is_estimate"] is True
    assert 250 < route["distance_km"] < 450


def test_estimate_arithmetic(client):
    url = "/estimate?from=bangalore&to=mysore&days=3&travellers=5&budget=Budget&mode=Car"
    result = client.get(url).json()
    items = {i["label"]: i for i in result["items"]}
    # Five people need two cars each way and three rooms for two nights.
    assert items["Return travel"]["min"] == 2000 * 2 * 2
    assert items["Stay"]["min"] == round(1200 * 3 * 2 * 0.85, -1)
    assert items["Food"]["max"] == 500 * 5 * 3 * 1.2
    assert result["total"]["min"] == sum(i["min"] for i in result["items"])


def test_day_visit_has_no_stay_cost(client):
    result = client.get("/estimate?to=mysore&days=1").json()
    assert result["route"] is None
    assert next(i for i in result["items"] if i["label"] == "Stay")["max"] == 0


def test_estimate_errors(client):
    assert client.get("/estimate?to=karkala&budget=Luxury").status_code == 404
    assert client.get("/estimate?to=mysore&days=0").status_code == 422


def test_signup_login_logout(client, account):
    assert client.get("/auth/me").json()["email"] == account
    duplicate = {"name": "X", "email": account.upper(), "password": "another one"}
    assert client.post("/auth/signup", json=duplicate).status_code == 409

    client.post("/auth/logout")
    assert client.get("/auth/me").status_code == 401

    assert client.post("/auth/login", json={"email": account, "password": "wrong"}).status_code == 401
    response = client.post("/auth/login", json={"email": account, "password": "correct horse"})
    assert response.status_code == 200
    assert "password_hash" not in response.json()
    assert "httponly" in response.headers["set-cookie"].lower()


def test_bad_logins_and_tokens(client):
    seeded = {"email": "john@example.com", "password": "dummy_password_hash"}
    assert client.post("/auth/login", json=seeded).status_code == 401
    unknown = {"email": "nobody@example.com", "password": "x" * 150}
    assert client.post("/auth/login", json=unknown).status_code == 401
    client.cookies.set("easytrip_session", "not-a-token")
    assert client.get("/auth/me").status_code == 401


def test_favorites(client, account):
    palace_id = place(client)["id"]
    for _ in range(2):
        assert client.put(f"/me/favorites/{palace_id}").status_code == 204
    assert [f["slug"] for f in client.get("/me/favorites").json()] == ["mysore-palace"]
    assert client.get("/auth/session").json()["favorite_ids"] == [palace_id]
    assert client.delete(f"/me/favorites/{palace_id}").status_code == 204
    assert client.get("/me/favorites").json() == []
    assert client.put(f"/me/favorites/{uuid.uuid4()}").status_code == 404


def test_reviews_update_in_place(client, account):
    url = f"/destinations/{place(client)['id']}/review"
    assert client.put(url, json={"rating": 6}).status_code == 422
    assert client.put(url, json={"rating": 3, "comment": " Busy "}).status_code == 200
    assert client.put(url, json={"rating": 5, "comment": ""}).json()["comment"] is None
    palace = place(client)
    assert palace["review_count"] == 1 and palace["rating"] == 5
    assert len(client.get("/me/reviews").json()) == 1
    assert client.delete(url).status_code == 204
    assert client.delete(url).status_code == 404


def test_private_endpoints_need_login(client):
    assert client.get("/auth/session").json() == {"user": None, "favorite_ids": []}
    some_id = uuid.uuid4()
    assert client.get("/me/favorites").status_code == 401
    assert client.put(f"/me/favorites/{some_id}").status_code == 401
    assert client.put(f"/destinations/{some_id}/review", json={"rating": 5}).status_code == 401
