from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers.auth import router as auth_router
from app.routers.cities import router as cities_router
from app.routers.countries import router as countries_router
from app.routers.destinations import router as destinations_router
from app.routers.me import router as me_router
from app.routers.planner import router as planner_router

app = FastAPI(
    title="EasyTrip API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://easytrip-easy.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(countries_router)
app.include_router(cities_router)
app.include_router(destinations_router)
app.include_router(planner_router)
app.include_router(auth_router)
app.include_router(me_router)

@app.get("/")
def root():
    return {"message": "EasyTrip API Running"}
