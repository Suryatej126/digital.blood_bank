from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import datetime
from app.database.database import get_db
from app.models import models
from app.schemas import schemas
from app.auth import auth

router = APIRouter(prefix="/api/inventory", tags=["Blood Inventory"])

# --- Blood Bank Endpoints ---
@router.post("/banks", response_model=schemas.BloodBankResponse, status_code=status.HTTP_201_CREATED)
def create_blood_bank(
    bank: schemas.BloodBankCreate,
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff"])),
    db: Session = Depends(get_db)
):
    db_bank = models.BloodBank(
        name=bank.name,
        email=bank.email,
        phone=bank.phone,
        address=bank.address,
        city=bank.city,
        latitude=bank.latitude,
        longitude=bank.longitude
    )
    db.add(db_bank)
    db.commit()
    db.refresh(db_bank)
    return db_bank

@router.get("/banks", response_model=List[schemas.BloodBankResponse])
def get_blood_banks(db: Session = Depends(get_db)):
    return db.query(models.BloodBank).all()

# --- Inventory Endpoints ---
@router.get("/", response_model=List[schemas.BloodInventoryResponse])
def get_inventory(
    blood_group: Optional[str] = None,
    city: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.BloodInventory).join(models.BloodBank)
    
    if blood_group:
        query = query.filter(models.BloodInventory.blood_group == blood_group.upper())
    if city:
        query = query.filter(models.BloodBank.city.ilike(f"%{city}%"))
        
    return query.all()

@router.post("/", response_model=schemas.BloodInventoryResponse, status_code=status.HTTP_201_CREATED)
def add_inventory_stock(
    stock: schemas.BloodInventoryCreate,
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff"])),
    db: Session = Depends(get_db)
):
    # Check if this group already exists in the selected blood bank
    existing = db.query(models.BloodInventory).filter(
        models.BloodInventory.blood_bank_id == stock.blood_bank_id,
        models.BloodInventory.blood_group == stock.blood_group.upper()
    ).first()
    
    # Calculate stock status
    status_str = "Normal"
    if stock.units_available < 10:
        status_str = "Low"
    elif stock.units_available > 50:
        status_str = "Overstock"
        
    if existing:
        existing.units_available += stock.units_available
        existing.expiry_date = stock.expiry_date
        existing.stock_status = "Normal" if existing.units_available >= 10 else "Low"
        existing.last_updated = datetime.datetime.utcnow()
        db.commit()
        db.refresh(existing)
        db_stock = existing
    else:
        db_stock = models.BloodInventory(
            blood_bank_id=stock.blood_bank_id,
            blood_group=stock.blood_group.upper(),
            units_available=stock.units_available,
            expiry_date=stock.expiry_date,
            stock_status=status_str
        )
        db.add(db_stock)
        db.commit()
        db.refresh(db_stock)
        
    # Trigger Low Stock notification if applicable
    if db_stock.units_available < 10:
        bank = db.query(models.BloodBank).filter(models.BloodBank.id == db_stock.blood_bank_id).first()
        notif = models.Notification(
            title="Low Stock Alert",
            message=f"Blood group {db_stock.blood_group} is low at {bank.name if bank else 'Blood Bank'} ({db_stock.units_available} units left).",
            type="low_stock",
            read_status=False
        )
        db.add(notif)
        db.commit()
        
    return db_stock

@router.put("/{stock_id}", response_model=schemas.BloodInventoryResponse)
def update_inventory_stock(
    stock_id: int,
    stock_update: schemas.BloodInventoryUpdate,
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff"])),
    db: Session = Depends(get_db)
):
    stock = db.query(models.BloodInventory).filter(models.BloodInventory.id == stock_id).first()
    if not stock:
        raise HTTPException(status_code=404, detail="Stock record not found")
        
    update_data = stock_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(stock, key, value)
        
    # Re-evaluate stock status
    if stock.units_available < 10:
        stock.stock_status = "Low"
        
        # Trigger Low Stock notification
        bank = db.query(models.BloodBank).filter(models.BloodBank.id == stock.blood_bank_id).first()
        notif = models.Notification(
            title="Low Stock Alert",
            message=f"Blood group {stock.blood_group} has critical low stock of {stock.units_available} units at {bank.name if bank else 'Blood Bank'}.",
            type="low_stock",
            read_status=False
        )
        db.add(notif)
    elif stock.units_available > 50:
        stock.stock_status = "Overstock"
    else:
        stock.stock_status = "Normal"
        
    stock.last_updated = datetime.datetime.utcnow()
    db.commit()
    db.refresh(stock)
    return stock

@router.delete("/expired", status_code=status.HTTP_200_OK)
def clear_expired_stock(
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff"])),
    db: Session = Depends(get_db)
):
    today = datetime.date.today()
    expired_items = db.query(models.BloodInventory).filter(models.BloodInventory.expiry_date < today).all()
    count = len(expired_items)
    
    for item in expired_items:
        # Create a notification about expired stock being purged
        bank = db.query(models.BloodBank).filter(models.BloodBank.id == item.blood_bank_id).first()
        notif = models.Notification(
            title="Expired Stock Purged",
            message=f"Purged {item.units_available} units of expired {item.blood_group} blood from {bank.name if bank else 'Blood Bank'}.",
            type="low_stock",
            read_status=False
        )
        db.add(notif)
        db.delete(item)
        
    db.commit()
    return {"message": f"Successfully deleted {count} expired stock records"}

@router.get("/alerts", response_model=List[schemas.BloodInventoryResponse])
def get_low_stock_alerts(db: Session = Depends(get_db)):
    return db.query(models.BloodInventory).filter(models.BloodInventory.stock_status == "Low").all()
