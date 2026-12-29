from typing import List
# backend/routers/sales.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from database import get_db
from models import Sale, Product, StockMovement
from schemas import SaleCreate, SaleOut

router = APIRouter(tags=["sales"])


@router.get("/sales", response_model=List[SaleOut])
def list_sales(db: Session = Depends(get_db)):
    return db.query(Sale).order_by(Sale.date.desc()).all()


@router.get("/sales/{sale_id}", response_model=SaleOut)
def get_sale(sale_id: int, db: Session = Depends(get_db)):
    s = db.query(Sale).filter(Sale.id == sale_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Sale not found")
    return s


@router.post("/sales", response_model=SaleOut)
def create_sale(payload: SaleCreate, db: Session = Depends(get_db)):
    """Create a sale AND auto-reduce stock + log stock movements."""
    if not payload.items:
        raise HTTPException(status_code=400, detail="Sale must have items")

    # Validate stock first
    for item in payload.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        if (product.stock or 0) < item.qty:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough stock for {product.name} (only {product.stock} left)",
            )

    # Save sale
    sale = Sale(
        items=[i.model_dump() for i in payload.items],
        total=payload.total,
        payment_method=payload.payment_method or "Cash",
        customer_name=payload.customer_name or "Walk-in Customer",
        cashier=payload.cashier or "Admin",
        date=payload.date or datetime.utcnow(),
    )
    db.add(sale)
    db.flush()  # get sale.id

    # Reduce stock + log movement
    for item in payload.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        product.stock = (product.stock or 0) - item.qty
        db.add(StockMovement(
            product_id=product.id,
            type="OUT",
            quantity=item.qty,
            reason=f"Sale #{sale.id}",
        ))

    db.commit()
    db.refresh(sale)
    return sale