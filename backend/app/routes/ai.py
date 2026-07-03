from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import datetime
from app.database.database import get_db
from app.models import models
from app.schemas import schemas
from app.auth import auth
from app.ai import demand_prediction, eligibility_predictor

router = APIRouter(prefix="/api/ai", tags=["AI & Analytics"])

@router.get("/forecast")
def get_demand_forecast(
    blood_group: str,
    month: Optional[int] = None,
    current_stock: Optional[int] = 0,
    hospital_demand: Optional[int] = 50,
    emergency_frequency: Optional[int] = 5,
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff"])),
    db: Session = Depends(get_db)
):
    if not month:
        month = datetime.date.today().month
        
    try:
        prediction = demand_prediction.predict_demand(
            blood_group=blood_group.upper(),
            month=month,
            hospital_demand=hospital_demand,
            emergency_frequency=emergency_frequency,
            current_stock=current_stock
        )
        
        # Save forecast to database for future reference
        db_pred = models.AIPrediction(
            blood_group=prediction["blood_group"],
            month=str(month),
            predicted_demand_units=float(prediction["predicted_demand_units"]),
            explanation=prediction["explanation"]
        )
        db.add(db_pred)
        db.commit()
        
        return prediction
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error executing demand prediction model: {str(e)}"
        )

@router.get("/eligibility")
def check_eligibility(
    age: int,
    weight: float,
    last_donation_days_ago: Optional[int] = None,
    health_conditions: Optional[str] = "",
    recent_illness: Optional[str] = ""
):
    last_donation_date = None
    if last_donation_days_ago is not None:
        last_donation_date = datetime.date.today() - datetime.timedelta(days=last_donation_days_ago)
        
    result = eligibility_predictor.predict_eligibility(
        age=age,
        weight=weight,
        last_donation_date=last_donation_date,
        health_conditions=health_conditions,
        recent_illness=recent_illness
    )
    return result

@router.get("/rare-network", response_model=List[schemas.RareBloodResponse])
def get_rare_blood_network(
    current_user: models.User = Depends(auth.RoleChecker(["admin", "staff", "hospital"])),
    db: Session = Depends(get_db)
):
    return db.query(models.RareBloodNetwork).filter(models.RareBloodNetwork.alert_opt_in == True).all()
