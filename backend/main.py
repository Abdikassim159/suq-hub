
# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base

# Import models so SQLAlchemy knows about them before create_all
import models  # noqa

# Import routers
from routers import auth, categories, products, inventory, sales, users, orders, settings

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SuqHub API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(categories.router)
app.include_router(products.router)
app.include_router(inventory.router)
app.include_router(sales.router)
app.include_router(users.router)
app.include_router(orders.router)
app.include_router(settings.router)

@app.get("/")
def root():
    return {"status": "SuqHub API is running", "docs": "/docs"}
