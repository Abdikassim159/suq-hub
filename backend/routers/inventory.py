from typing import Optional
from typing import List
# backend/routers/inventory.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Product, StockMovement
from schemas import StockMovementCreate, StockMovementOut

router = APIRouter(tags=["inventory"])


@router.get("/inventory")
def get_inventory(db: Session = Depends(get_db)):
    return db.query(Product).all()


@router.get("/inventory/low-stock")
def low_stock(db: Session = Depends(get_db)):
    return (
        db.query(Product)
        .filter(Product.stock <= Product.reorder_level)
        .all()
    )


@router.get("/stock-movements", response_model=List[StockMovementOut])
def list_movements(product_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(StockMovement)
    if product_id:
        q = q.filter(StockMovement.product_id == product_id)
    return q.order_by(StockMovement.date.desc()).all()


@router.post("/stock-movements", response_model=StockMovementOut)
def create_movement(payload: StockMovementCreate, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    movement = StockMovement(
        product_id=payload.product_id,
        type=payload.type or "IN",
        quantity=payload.quantity,
        reason=payload.reason or ("Restock" if (payload.type or "IN") == "IN" else "Manual"),
    )

    if movement.type == "IN":
        product.stock = (product.stock or 0) + payload.quantity
    else:
        if (product.stock or 0) < payload.quantity:
            raise HTTPException(status_code=400, detail="Not enough stock to reduce")
        product.stock = (product.stock or 0) - payload.quantity

    db.add(movement)
    db.commit()
    db.refresh(movement)
    db.refresh(product)
    return movement