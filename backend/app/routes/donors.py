from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import datetime
from app.database.database import get_db
from app.models import models
from app.schemas import schemas
from app.auth import auth
from app.ai import eligibility_predictor

router = APIRouter(prefix="/api/donors", tags=["Donors"])

@router.post("/profile", response_model=schemas.DonorResponse, status_code=status.HTTP_201_CREATED)
def create_donor_profile(
    profile: schemas.DonorCreate,
    current_user: models.User = Depends(auth.RoleChecker(["donor", "admin"])),
    db: Session = Depends(get_db)
):
    # Check if profile already exists for this user
    existing = db.query(models.Donor).filter(models.Donor.user_id == current_user.id).first()
    if existing and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Donor profile already exists for this user"
        )
        
    # Evaluate baseline eligibility
    elig_result = eligibility_predictor.predict_eligibility(
        age=profile.age,
        weight=55.0, # default if weight is not in standard input, can add default
        last_donation_date=profile.last_donation_date,
        health_conditions=profile.health_condition,
        recent_illness=""
    )
    
    db_donor = models.Donor(
        user_id=current_user.id,
        full_name=profile.full_name,
        age=profile.age,
        gender=profile.gender,
        blood_group=profile.blood_group.upper(),
        phone=profile.phone,
        email=profile.email,
        address=profile.address,
        city=profile.city,
        latitude=profile.latitude,
        longitude=profile.longitude,
        last_donation_date=profile.last_donation_date,
        health_condition=profile.health_condition,
        availability_status=profile.availability_status,
        eligibility_status=elig_result["status"]
    )
    db.add(db_donor)
    db.commit()
    db.refresh(db_donor)
    
    # Enroll rare blood group network if applicable
    if db_donor.blood_group in ["O-", "AB-", "B-", "A-"]:
        rare_entry = models.RareBloodNetwork(
            donor_id=db_donor.user_id,
            blood_group=db_donor.blood_group,
            alert_opt_in=True
        )
        db.add(rare_entry)
        db.commit()
        
    return db_donor

@router.get("/me", response_model=schemas.DonorResponse)
def get_my_donor_profile(
    current_user: models.User = Depends(auth.RoleChecker(["donor"])),
    db: Session = Depends(get_db)
):
    donor = db.query(models.Donor).filter(models.Donor.user_id == current_user.id).first()
    if not donor:
        raise HTTPException(status_code=444, detail="Donor profile not found")
    return donor

@router.put("/profile", response_model=schemas.DonorResponse)
def update_donor_profile(
    profile_update: schemas.DonorUpdate,
    current_user: models.User = Depends(auth.RoleChecker(["donor", "admin"])),
    db: Session = Depends(get_db)
):
    target_id = current_user.id
    donor = db.query(models.Donor).filter(models.Donor.user_id == target_id).first()
    if not donor:
        raise HTTPException(status_code=404, detail="Donor profile not found")
        
    update_data = profile_update.model_dump(exclude_unset=True)
    
    for key, value in update_data.items():
        setattr(donor, key, value)
        
    # Re-evaluate eligibility
    elig_result = eligibility_predictor.predict_eligibility(
        age=donor.age,
        weight=55.0,
        last_donation_date=donor.last_donation_date,
        health_conditions=donor.health_condition,
        recent_illness=""
    )
    donor.eligibility_status = elig_result["status"]
    
    db.commit()
    db.refresh(donor)
    return donor

@router.post("/location", status_code=status.HTTP_200_OK)
def update_donor_live_location(
    loc: schemas.LocationUpdate,
    current_user: models.User = Depends(auth.RoleChecker(["donor"])),
    db: Session = Depends(get_db)
):
    donor = db.query(models.Donor).filter(models.Donor.user_id == current_user.id).first()
    if not donor:
        raise HTTPException(status_code=404, detail="Donor profile not found")
        
    # Update coordinates
    donor.latitude = loc.latitude
    donor.longitude = loc.longitude
    
    # Log location history
    loc_log = models.DonorLocation(
        donor_id=current_user.id,
        latitude=loc.latitude,
        longitude=loc.longitude
    )
    db.add(loc_log)
    db.commit()
    return {"message": "Location updated successfully", "lat": loc.latitude, "lng": loc.longitude}

@router.get("/", response_model=List[schemas.DonorResponse])
def list_donors(
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff"])),
    db: Session = Depends(get_db)
):
    return db.query(models.Donor).all()

@router.post("/donations", response_model=schemas.DonationHistoryResponse)
def log_donation(
    donation: schemas.DonationHistoryCreate,
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff"])),
    db: Session = Depends(get_db)
):
    donor = db.query(models.Donor).filter(models.Donor.user_id == donation.donor_id).first()
    if not donor:
        raise HTTPException(status_code=404, detail="Donor not found")
        
    # Create record
    db_donation = models.DonationHistory(
        donor_id=donation.donor_id,
        units_donated=donation.units_donated,
        donation_date=donation.donation_date,
        blood_bank_id=donation.blood_bank_id,
        health_status_at_donation=donation.health_status_at_donation
    )
    db.add(db_donation)
    
    # Update donor profile's last donation date
    donor.last_donation_date = donation.donation_date
    
    # Recalculate eligibility status (cooldown active since they just donated)
    elig_result = eligibility_predictor.predict_eligibility(
        age=donor.age,
        weight=55.0,
        last_donation_date=donation.donation_date,
        health_conditions=donor.health_condition,
        recent_illness=""
    )
    donor.eligibility_status = elig_result["status"]
    
    # Auto-add stock to inventory
    # Check if an inventory item exists for this blood group and bank
    if donation.blood_bank_id:
        inv_item = db.query(models.BloodInventory).filter(
            models.BloodInventory.blood_bank_id == donation.blood_bank_id,
            models.BloodInventory.blood_group == donor.blood_group
        ).first()
        
        if inv_item:
            inv_item.units_available += donation.units_donated
            inv_item.last_updated = datetime.datetime.utcnow()
        else:
            new_inv = models.BloodInventory(
                blood_bank_id=donation.blood_bank_id,
                blood_group=donor.blood_group,
                units_available=donation.units_donated,
                expiry_date=datetime.date.today() + datetime.timedelta(days=42), # Blood standard shelf life is 42 days
                stock_status="Normal"
            )
            db.add(new_inv)
            
    db.commit()
    db.refresh(db_donation)
    return db_donation

@router.get("/donations/{donor_id}", response_model=List[schemas.DonationHistoryResponse])
def get_donor_donation_history(
    donor_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Ensure they can only view their own history unless they are admin/staff
    if current_user.role not in ["admin", "staff"] and current_user.id != donor_id:
        raise HTTPException(status_code=403, detail="Not authorized to view this donation history")
        
    return db.query(models.DonationHistory).filter(models.DonationHistory.donor_id == donor_id).all()
