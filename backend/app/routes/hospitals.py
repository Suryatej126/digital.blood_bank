from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.database import get_db
from app.models import models
from app.schemas import schemas
from app.auth import auth

router = APIRouter(prefix="/api/hospitals", tags=["Hospitals"])

@router.post("/profile", response_model=schemas.HospitalResponse, status_code=status.HTTP_201_CREATED)
def create_hospital_profile(
    profile: schemas.HospitalCreate,
    current_user: models.User = Depends(auth.RoleChecker(["hospital", "admin"])),
    db: Session = Depends(get_db)
):
    # Check if profile already exists
    existing = db.query(models.Hospital).filter(models.Hospital.user_id == current_user.id).first()
    if existing and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Hospital profile already exists for this user"
        )
        
    db_hospital = models.Hospital(
        user_id=current_user.id,
        name=profile.name,
        registration_number=profile.registration_number,
        contact_person=profile.contact_person,
        email=profile.email,
        phone=profile.phone,
        address=profile.address,
        city=profile.city,
        latitude=profile.latitude,
        longitude=profile.longitude
    )
    db.add(db_hospital)
    db.commit()
    db.refresh(db_hospital)
    return db_hospital

@router.get("/me", response_model=schemas.HospitalResponse)
def get_my_hospital_profile(
    current_user: models.User = Depends(auth.RoleChecker(["hospital"])),
    db: Session = Depends(get_db)
):
    hosp = db.query(models.Hospital).filter(models.Hospital.user_id == current_user.id).first()
    if not hosp:
        raise HTTPException(status_code=404, detail="Hospital profile not found")
    return hosp

@router.put("/profile", response_model=schemas.HospitalResponse)
def update_hospital_profile(
    profile_update: schemas.HospitalUpdate,
    current_user: models.User = Depends(auth.RoleChecker(["hospital", "admin"])),
    db: Session = Depends(get_db)
):
    hosp = db.query(models.Hospital).filter(models.Hospital.user_id == current_user.id).first()
    if not hosp:
        raise HTTPException(status_code=404, detail="Hospital profile not found")
        
    update_data = profile_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(hosp, key, value)
        
    db.commit()
    db.refresh(hosp)
    return hosp

@router.get("/", response_model=List[schemas.HospitalResponse])
def list_hospitals(
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff"])),
    db: Session = Depends(get_db)
):
    return db.query(models.Hospital).all()
