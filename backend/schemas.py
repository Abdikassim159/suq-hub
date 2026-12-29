# backend/schemas.py
from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime


# ---------- Auth ----------
class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    firstName: Optional[str] = ""
    lastName: Optional[str] = ""
    email: str
    phone: Optional[str] = ""
    password: str
    role: Optional[str] = "staff"


# ---------- User ----------
class UserOut(BaseModel):
    id: int
    firstName: Optional[str] = None
    lastName: Optional[str] = None
    email: str
    phone: Optional[str] = None
    role: str
    status: str
    address: Optional[str] = None
    city: Optional[str] = None
    createdAt: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserCreate(BaseModel):
    firstName: Optional[str] = ""
    lastName: Optional[str] = ""
    email: str
    phone: Optional[str] = ""
    password: str
    role: Optional[str] = "customer"
    status: Optional[str] = "active"
    address: Optional[str] = ""
    city: Optional[str] = ""


class UserUpdate(BaseModel):
    firstName: Optional[str] = None
    lastName: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None
    status: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None


# ---------- Category ----------
class CategoryBase(BaseModel):
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None
    image: Optional[str] = None
    icon: Optional[str] = None
    status: Optional[str] = "active"
    featured: Optional[bool] = False
    sortOrder: Optional[int] = 1


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    image: Optional[str] = None
    icon: Optional[str] = None
    status: Optional[str] = None
    featured: Optional[bool] = None
    sortOrder: Optional[int] = None


class CategoryOut(CategoryBase):
    id: int

    class Config:
        from_attributes = True


# ---------- Product ----------
class ProductBase(BaseModel):
    name: str
    category: Optional[str] = None
    subcategory: Optional[str] = None
    price: Optional[float] = 0
    oldPrice: Optional[float] = None
    image: Optional[str] = None
    description: Optional[str] = None
    stock: Optional[int] = 0
    reorder_level: Optional[int] = 10
    sku: Optional[str] = None
    status: Optional[str] = "active"
    featured: Optional[bool] = False


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    price: Optional[float] = None
    oldPrice: Optional[float] = None
    image: Optional[str] = None
    description: Optional[str] = None
    stock: Optional[int] = None
    reorder_level: Optional[int] = None
    sku: Optional[str] = None
    status: Optional[str] = None
    featured: Optional[bool] = None


class ProductOut(ProductBase):
    id: int
    createdAt: Optional[datetime] = None

    class Config:
        from_attributes = True


# ---------- Stock Movement ----------
class StockMovementCreate(BaseModel):
    product_id: int
    quantity: int
    reason: Optional[str] = ""
    type: Optional[str] = "IN"


class StockMovementOut(BaseModel):
    id: int
    product_id: int
    type: str
    quantity: int
    reason: Optional[str] = None
    date: Optional[datetime] = None

    class Config:
        from_attributes = True


# ---------- Sale ----------
class SaleItem(BaseModel):
    product_id: int
    name: str
    price: float
    qty: int
    category: Optional[str] = "Other"


class SaleCreate(BaseModel):
    items: List[SaleItem]
    total: float
    payment_method: Optional[str] = "Cash"
    customer_name: Optional[str] = "Walk-in Customer"
    cashier: Optional[str] = "Admin"
    date: Optional[datetime] = None


class SaleOut(BaseModel):
    id: int
    items: Any
    total: float
    payment_method: Optional[str] = None
    customer_name: Optional[str] = None
    cashier: Optional[str] = None
    date: Optional[datetime] = None

    class Config:
        from_attributes = True


# ---------- Order ----------
class OrderCreate(BaseModel):
    customerName: Optional[str] = ""
    customerEmail: Optional[str] = ""
    customerPhone: Optional[str] = ""
    items: Optional[List[Any]] = []
    subtotal: Optional[float] = 0
    deliveryFee: Optional[float] = 150
    discount: Optional[float] = 0
    total: Optional[float] = 0
    status: Optional[str] = "pending"
    paymentMethod: Optional[str] = "M-PESA"
    trackingNumber: Optional[str] = None
    shippingAddress: Optional[Any] = None


class OrderUpdate(BaseModel):
    status: Optional[str] = None
    customerName: Optional[str] = None
    customerEmail: Optional[str] = None
    customerPhone: Optional[str] = None
    items: Optional[List[Any]] = None
    subtotal: Optional[float] = None
    deliveryFee: Optional[float] = None
    discount: Optional[float] = None
    total: Optional[float] = None
    paymentMethod: Optional[str] = None
    trackingNumber: Optional[str] = None
    shippingAddress: Optional[Any] = None


class OrderOut(BaseModel):
    id: int
    customerName: Optional[str] = None
    customerEmail: Optional[str] = None
    customerPhone: Optional[str] = None
    items: Optional[Any] = None
    subtotal: Optional[float] = None
    deliveryFee: Optional[float] = None
    discount: Optional[float] = None
    total: Optional[float] = None
    status: Optional[str] = None
    paymentMethod: Optional[str] = None
    trackingNumber: Optional[str] = None
    shippingAddress: Optional[Any] = None
    createdAt: Optional[datetime] = None

    class Config:
        from_attributes = True


# ---------- Settings ----------
class SettingsPayload(BaseModel):
    data: Any = None