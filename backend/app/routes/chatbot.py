from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
from app.database.database import get_db
from app.models import models
from app.schemas import schemas
from app.auth import auth

router = APIRouter(prefix="/api/chatbot", tags=["AI Chatbot"])

# Custom FAQ responses
FAQ_RESPONSES = {
    "can i donate blood": "To donate blood, you must be 18-65 years old, weigh at least 50 kg, and be in good health. If you recently donated, there is a 90-day cooldown period. Try updating your profile or using our Eligibility Predictor page for a precise test!",
    "how to request blood": "Hospitals can log in and submit requests via the Request Blood page. Choose the patient name, blood group, required units, and urgency level (Low, Medium, High, or Critical). Real-time matching scoring will run instantly.",
    "when can i donate again": "Standard medical guidelines require a 90-day (3 months) cooldown interval between successive whole blood donations. This allows your red blood cells to fully replenish.",
    "what is rare blood group": "Rare blood groups include O-, AB-, B-, and A-. O- is particularly crucial as it is the universal donor type and is utilized in major emergencies when a patient's blood group is unknown.",
    "blood groups list": "The system monitors eight primary blood categories: O-, O+, A-, A+, B-, B+, AB-, and AB+.",
}

@router.post("/query", response_model=schemas.ChatbotResponse)
def handle_chatbot_query(
    payload: schemas.ChatbotRequest,
    current_user: Optional[models.User] = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    query_text = payload.query.lower().strip()
    response_text = ""
    
    # 1. Check for specific inventory request
    if "available" in query_text or "stock" in query_text or "is" in query_text:
        # Try to identify blood group in query
        found_group = None
        for bg in ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"]:
            if bg.lower() in query_text:
                found_group = bg
                break
                
        if found_group:
            # Query inventory sum
            inv_sum = db.query(models.BloodInventory).filter(
                models.BloodInventory.blood_group == found_group
            ).all()
            total_units = sum(item.units_available for item in inv_sum)
            
            if total_units > 0:
                response_text = f"Yes! There are currently {total_units} units of {found_group} blood in stock across our partner blood banks. You can view locations on the Blood Availability page."
            else:
                response_text = f"Unfortunately, we are currently experiencing a shortage of {found_group} blood. No units are available in inventory. If this is an emergency, please submit a Critical request to alert nearby donors."
        
    # 2. Check FAQ matching
    if not response_text:
        for faq_key, faq_val in FAQ_RESPONSES.items():
            if faq_key in query_text:
                response_text = faq_val
                break
                
    # 3. Default fallback response
    if not response_text:
        response_text = "I'm the Blood Bank Assistant! I can help you check blood stock, outline donation eligibility criteria, guide you through hospital requests, or explain rare blood group priorities. Ask me something like: 'Is O- blood available?' or 'Can I donate blood?'"
        
    # Log query
    db_query = models.ChatbotQuery(
        user_id=current_user.id if current_user else None,
        query_text=payload.query,
        response_text=response_text
    )
    db.add(db_query)
    db.commit()
    
    return {"response": response_text}
