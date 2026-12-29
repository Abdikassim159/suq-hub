# backend/models.py
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    firstName = Column(String(100), nullable=True)
    lastName = Column(String(100), nullable=True)
    email = Column(String(150), unique=True, index=True, nullable=False)
    phone = Column(String(30), nullable=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(30), default="customer")  # customer | staff | admin
    status = Column(String(20), default="active")
    address = Column(String(255), nullable=True)
    city = Column(String(100), nullable=True)
    createdAt = Column(DateTime, default=datetime.utcnow)


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    slug = Column(String(150), nullable=True)
    description = Column(Text, nullable=True)
    image = Column(String(500), nullable=True)
    icon = Column(String(100), nullable=True)
    status = Column(String(20), default="active")
    featured = Column(Boolean, default=False)
    sortOrder = Column(Integer, default=1)


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    category = Column(String(100), nullable=True)
    subcategory = Column(String(100), nullable=True)
    price = Column(Float, default=0)
    oldPrice = Column(Float, nullable=True)
    image = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)
    stock = Column(Integer, default=0)
    reorder_level = Column(Integer, default=10)
    sku = Column(String(100), nullable=True)
    status = Column(String(20), default="active")
    featured = Column(Boolean, default=False)
    createdAt = Column(DateTime, default=datetime.utcnow)


class StockMovement(Base):
    __tablename__ = "stock_movements"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    type = Column(String(10), nullable=False)  # IN | OUT
    quantity = Column(Integer, nullable=False)
    reason = Column(String(255), nullable=True)
    date = Column(DateTime, default=datetime.utcnow)


class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    items = Column(JSON, nullable=False)  # [{ product_id, name, price, qty, category }]
    total = Column(Float, nullable=False)
    payment_method = Column(String(50), default="Cash")
    customer_name = Column(String(200), default="Walk-in Customer")
    cashier = Column(String(100), default="Admin")
    date = Column(DateTime, default=datetime.utcnow)


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    customerName = Column(String(200), nullable=True)
    customerEmail = Column(String(150), nullable=True)
    customerPhone = Column(String(30), nullable=True)
    items = Column(JSON, nullable=True)
    subtotal = Column(Float, default=0)
    deliveryFee = Column(Float, default=150)
    discount = Column(Float, default=0)
    total = Column(Float, default=0)
    status = Column(String(30), default="pending")
    paymentMethod = Column(String(50), default="M-PESA")
    trackingNumber = Column(String(100), nullable=True)
    shippingAddress = Column(JSON, nullable=True)
    createdAt = Column(DateTime, default=datetime.utcnow)


class Setting(Base):
    __tablename__ = "settings"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, index=True)
    value = Column(JSON, nullable=True)