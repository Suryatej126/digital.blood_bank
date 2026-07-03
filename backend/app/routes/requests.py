from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import datetime
from app.database.database import get_db
from app.models import models
from app.schemas import schemas
from app.auth import auth
from app.ai import donor_recommendation, emergency_priority

router = APIRouter(prefix="/api/requests", tags=["Blood Requests"])

@router.post("/", response_model=schemas.BloodRequestResponse, status_code=status.HTTP_201_CREATED)
def create_blood_request(
    request: schemas.BloodRequestCreate,
    current_user: models.User = Depends(auth.RoleChecker(["hospital", "admin"])),
    db: Session = Depends(get_db)
):
    # Verify hospital exists
    hospital = db.query(models.Hospital).filter(models.Hospital.user_id == request.hospital_id).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital profile not found")
        
    db_request = models.BloodRequest(
        patient_name=request.patient_name,
        hospital_id=request.hospital_id,
        blood_group=request.blood_group.upper(),
        units_needed=request.units_needed,
        urgency_level=request.urgency_level.strip().capitalize(),
        required_time=request.required_time,
        location=request.location,
        status="Pending"
    )
    db.add(db_request)
    db.commit()
    db.refresh(db_request)
    
    # Broadcast alert notifications
    notif_title = f"New {db_request.urgency_level} Blood Request"
    notif_msg = f"{hospital.name} in {hospital.city} needs {db_request.units_needed} units of {db_request.blood_group} blood. Urgency: {db_request.urgency_level}."
    
    notif_type = "emergency_alert" if db_request.urgency_level in ["Critical", "High"] else "request_alert"
    
    # Send broadcast notification (null user_id)
    db_notif = models.Notification(
        title=notif_title,
        message=notif_msg,
        type=notif_type,
        read_status=False
    )
    db.add(db_notif)
    db.commit()
    
    return db_request

@router.get("/", response_model=List[schemas.BloodRequestResponse])
def list_all_requests(
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff", "hospital"])),
    db: Session = Depends(get_db)
):
    if current_user.role == "hospital":
        # Return only their requests
        return db.query(models.BloodRequest).filter(models.BloodRequest.hospital_id == current_user.id).all()
    return db.query(models.BloodRequest).all()

@router.get("/emergency-queue")
def get_emergency_queue(
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff", "hospital"])),
    db: Session = Depends(get_db)
):
    # Retrieve all pending requests
    requests = db.query(models.BloodRequest).filter(models.BloodRequest.status == "Pending").all()
    
    req_dicts = []
    for r in requests:
        req_dicts.append({
            "id": r.id,
            "patient_name": r.patient_name,
            "hospital_id": r.hospital_id,
            "hospital_name": r.hospital.name if r.hospital else "Hospital",
            "blood_group": r.blood_group,
            "units_needed": r.units_needed,
            "urgency_level": r.urgency_level,
            "required_time": r.required_time,
            "location": r.location,
            "status": r.status,
            "created_at": r.created_at
        })
        
    # Rank them using emergency ranking logic
    ranked = emergency_priority.rank_emergency_requests(req_dicts)
    return ranked

@router.get("/{request_id}/recommendations")
def get_recommended_donors(
    request_id: int,
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff", "hospital"])),
    db: Session = Depends(get_db)
):
    # Fetch request
    req = db.query(models.BloodRequest).filter(models.BloodRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Blood request not found")
        
    hospital = db.query(models.Hospital).filter(models.Hospital.user_id == req.hospital_id).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="Associated hospital not found")
        
    # Get all donors
    donors = db.query(models.Donor).all()
    matched_donors = []
    
    for d in donors:
        # Check compatibility
        if donor_recommendation.is_compatible(d.blood_group, req.blood_group):
            # Calculate total past donations count
            donation_count = db.query(models.DonationHistory).filter(models.DonationHistory.donor_id == d.user_id).count()
            
            donor_dict = {
                "user_id": d.user_id,
                "full_name": d.full_name,
                "age": d.age,
                "gender": d.gender,
                "blood_group": d.blood_group,
                "latitude": d.latitude,
                "longitude": d.longitude,
                "availability_status": d.availability_status,
                "eligibility_status": d.eligibility_status,
                "donation_count": donation_count
            }
            
            # Run AI scoring engine
            scoring = donor_recommendation.calculate_recommendation_score(
                donor=donor_dict,
                recipient_group=req.blood_group,
                hospital_lat=hospital.latitude,
                hospital_lon=hospital.longitude
            )
            
            donor_dict["match_score"] = scoring["score"]
            donor_dict["match_type"] = scoring["match_type"]
            donor_dict["distance_km"] = scoring["distance"]
            donor_dict["breakdown"] = scoring["breakdown"]
            
            matched_donors.append(donor_dict)
            
    # Sort matched donors by score descending
    matched_donors.sort(key=lambda x: x["match_score"], reverse=True)
    return matched_donors

@router.put("/{request_id}/status", response_model=schemas.BloodRequestResponse)
def update_request_status(
    request_id: int,
    status_update: schemas.BloodRequestStatusUpdate,
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff"])),
    db: Session = Depends(get_db)
):
    req = db.query(models.BloodRequest).filter(models.BloodRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
        
    old_status = req.status
    new_status = status_update.status.strip().capitalize()
    
    req.status = new_status
    if status_update.assigned_donor_id:
        req.assigned_donor_id = status_update.assigned_donor_id
        
    # Core business logic: If request is approved/completed, we should deduct units from inventory
    if new_status in ["Approved", "Completed"] and old_status not in ["Approved", "Completed"]:
        # Find matching inventory in the city of the hospital
        hospital = db.query(models.Hospital).filter(models.Hospital.user_id == req.hospital_id).first()
        city = hospital.city if hospital else None
        
        # Query inventory matching blood group
        inv_query = db.query(models.BloodInventory).filter(
            models.BloodInventory.blood_group == req.blood_group
        )
        if city:
            inv_query = inv_query.join(models.BloodBank).filter(models.BloodBank.city.ilike(city))
            
        inventory_items = inv_query.order_by(models.BloodInventory.expiry_date.asc()).all() # FIFO: deduct near-expiry first
        
        needed = req.units_needed
        for item in inventory_items:
            if item.units_available >= needed:
                item.units_available -= needed
                needed = 0
                item.stock_status = "Normal" if item.units_available >= 10 else "Low"
                break
            else:
                needed -= item.units_available
                item.units_available = 0
                item.stock_status = "Low"
                
        # Commit inventory changes
        db.flush()
        
    # Trigger notifications
    hospital = db.query(models.Hospital).filter(models.Hospital.user_id == req.hospital_id).first()
    
    # Notify hospital
    h_notif = models.Notification(
        user_id=req.hospital_id,
        title=f"Request {new_status}",
        message=f"Your request for {req.units_needed} units of {req.blood_group} has been {new_status.lower()}.",
        type="request_status",
        read_status=False
    )
    db.add(h_notif)
    
    # Notify assigned donor if matched
    if status_update.assigned_donor_id:
        d_notif = models.Notification(
            user_id=status_update.assigned_donor_id,
            title="Urgent Donation Match",
            message=f"You have been recommended and assigned to donate {req.blood_group} blood for an urgent request at {hospital.name if hospital else 'Hospital'}.",
            type="donor_match",
            read_status=False
        )
        db.add(d_notif)
        
    db.commit()
    db.refresh(req)
    return req
