from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.database import get_db
from app.models import models
from app.schemas import schemas
from app.auth import auth

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])

@router.get("/", response_model=List[schemas.NotificationResponse])
def get_user_notifications(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Retrieve user-specific notifications or broadcast alerts (user_id is None)
    return db.query(models.Notification).filter(
        (models.Notification.user_id == current_user.id) | 
        (models.Notification.user_id == None)
    ).order_by(models.Notification.created_at.desc()).all()

@router.put("/{notif_id}/read", response_model=schemas.NotificationResponse)
def mark_notification_as_read(
    notif_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    notif = db.query(models.Notification).filter(models.Notification.id == notif_id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
        
    # Ensure they own this notification (unless it is a broadcast notification)
    if notif.user_id is not None and notif.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to edit this notification")
        
    notif.read_status = True
    db.commit()
    db.refresh(notif)
    return notif

@router.post("/dummy-sms-log")
def log_dummy_sms(
    phone: str,
    message: str,
    current_user: models.User = Depends(auth.get_current_user)
):
    """
    Creates dummy SMS log lines to simulate SMS notification system
    """
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    log_line = f"[{timestamp}] SMS sent to {phone}: '{message}' (SIMULATED SMS STATUS: SUCCESS)"
    print(log_line)
    return {"status": "success", "log": log_line}
import datetime
