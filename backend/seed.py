# backend/seed.py
"""
Seed the SuqHub database from db.json (if found) and create default admin + staff users.
Run:  python seed.py
"""
import json
import os
from database import SessionLocal, engine, Base
from models import User, Category, Product, Sale, Order, Setting, StockMovement
from auth import hash_password

Base.metadata.create_all(bind=engine)

DB_JSON = os.path.join(os.path.dirname(__file__), "..", "db.json")


def load_json():
    if os.path.exists(DB_JSON):
        with open(DB_JSON, "r", encoding="utf-8") as f:
            return json.load(f)
    print("⚠️  db.json not found — skipping import, seeding defaults only")
    return {}


def seed():
    db = SessionLocal()

    # ---- Users ----
    admin_email = "admin@suqhub.com"
    if not db.query(User).filter(User.email == admin_email).first():
        db.add(User(
            firstName="System",
            lastName="Admin",
            email=admin_email,
            phone="+254700000000",
            password_hash=hash_password("admin123"),
            role="admin",
            status="active",
            city="Garissa",
        ))
        print(f"✅ Admin created → {admin_email} / admin123")

    staff_email = "staff@suqhub.com"
    if not db.query(User).filter(User.email == staff_email).first():
        db.add(User(
            firstName="Jane",
            lastName="Wanjiku",
            email=staff_email,
            phone="+254700000001",
            password_hash=hash_password("staff123"),
            role="staff",
            status="active",
            city="Garissa",
        ))
        print(f"✅ Staff created → {staff_email} / staff123")

    data = load_json()

    # ---- Categories ----
    if db.query(Category).count() == 0 and data.get("categories"):
        for c in data["categories"]:
            db.add(Category(
                name=c.get("name", "Unnamed"),
                slug=c.get("slug"),
                description=c.get("description"),
                image=c.get("image"),
                icon=c.get("icon"),
                status=c.get("status", "active"),
                featured=bool(c.get("featured", False)),
                sortOrder=int(c.get("sortOrder", 1) or 1),
            ))
        print(f"✅ Imported {len(data['categories'])} categories from db.json")

    # ---- Products ----
    if db.query(Product).count() == 0 and data.get("products"):
        for p in data["products"]:
            db.add(Product(
                name=p.get("name", "Unnamed"),
                category=p.get("category"),
                subcategory=p.get("subcategory"),
                price=float(p.get("price", 0) or 0),
                oldPrice=float(p["oldPrice"]) if p.get("oldPrice") else None,
                image=p.get("image"),
                description=p.get("description"),
                stock=int(p.get("stock", 0) or 0),
                reorder_level=int(p.get("reorder_level", 10) or 10),
                sku=p.get("sku"),
                status=p.get("status", "active"),
                featured=bool(p.get("featured", False)),
            ))
        print(f"✅ Imported {len(data['products'])} products from db.json")

    # ---- Orders ----
    if db.query(Order).count() == 0 and data.get("orders"):
        for o in data["orders"]:
            db.add(Order(
                customerName=o.get("customerName", "Guest"),
                customerEmail=o.get("customerEmail"),
                customerPhone=o.get("customerPhone"),
                items=o.get("items", []),
                subtotal=float(o.get("subtotal", 0) or 0),
                deliveryFee=float(o.get("deliveryFee", 150) or 150),
                discount=float(o.get("discount", 0) or 0),
                total=float(o.get("total", 0) or 0),
                status=o.get("status", "pending"),
                paymentMethod=o.get("paymentMethod", "M-PESA"),
                trackingNumber=o.get("trackingNumber"),
                shippingAddress=o.get("shippingAddress"),
            ))
        print(f"✅ Imported {len(data['orders'])} orders from db.json")

    # ---- Default settings ----
    defaults = {
        "storeName": "SuqHub",
        "storeEmail": "support@suqhub.com",
        "storePhone": "+254 700 000 000",
        "storeAddress": "Garissa, Kenya",
        "storeDescription": "Inventory & Sales Management System for Small Businesses",
        "timezone": "Africa/Nairobi",
        "currency": "KES",
        "deliveryFee": 150,
        "freeDeliveryThreshold": 2500,
        "lowStockThreshold": 10,
        "lowStockAlert": True,
        "paymentMethods": {"mpesa": True, "card": True, "cod": True},
    }
    for k, v in defaults.items():
        if not db.query(Setting).filter(Setting.key == k).first():
            db.add(Setting(key=k, value=v))

    db.commit()
    db.close()
    print("✅ Seed complete.")


if __name__ == "__main__":
    seed()