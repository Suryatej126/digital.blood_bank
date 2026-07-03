import datetime
from typing import Dict, Any, Optional

def predict_eligibility(
    age: int,
    weight: float,
    last_donation_date: Optional[datetime.date],
    health_conditions: Optional[str] = "",
    recent_illness: Optional[str] = ""
) -> Dict[str, Any]:
    """
    Predicts donor eligibility based on health criteria:
    - Age must be between 18 and 65.
    - Weight must be at least 50 kg.
    - Last donation date must be at least 90 days ago (3 months cooldown).
    - Certain chronic health conditions permanently exclude donors.
    - Recent temporary illnesses or medications temporarily defer donation.
    
    Returns:
        dict: {
            "status": "Eligible" | "Not Eligible" | "Temporarily Not Eligible",
            "reason": str,
            "days_until_eligible": int
        }
    """
    # 1. Age check
    if age < 18:
        return {
            "status": "Not Eligible",
            "reason": f"Underage: Donors must be at least 18 years old. Current age: {age}.",
            "days_until_eligible": -1
        }
    if age > 65:
        return {
            "status": "Not Eligible",
            "reason": f"Overage: Maximum donation age is 65 years. Current age: {age}.",
            "days_until_eligible": -1
        }
        
    # 2. Weight check
    if weight < 50.0:
        return {
            "status": "Not Eligible",
            "reason": f"Underweight: Minimum weight required is 50 kg. Current weight: {weight} kg.",
            "days_until_eligible": -1
        }
        
    # 3. Last donation date check (90 days cooldown)
    if last_donation_date:
        if isinstance(last_donation_date, str):
            try:
                last_donation_date = datetime.datetime.strptime(last_donation_date, "%Y-%m-%d").date()
            except ValueError:
                pass
        
        days_since = (datetime.date.today() - last_donation_date).days
        if days_since < 90:
            remaining = 90 - days_since
            return {
                "status": "Temporarily Not Eligible",
                "reason": f"Cooldown Active: Last donation was {days_since} days ago. Must wait 90 days between donations.",
                "days_until_eligible": remaining
            }
            
    # 4. Permanent chronic health conditions check
    permanent_conditions = ["hiv", "hepatitis", "cancer", "heart disease", "active tuberculosis", "kidney disease"]
    hc_lower = (health_conditions or "").lower()
    for condition in permanent_conditions:
        if condition in hc_lower:
            return {
                "status": "Not Eligible",
                "reason": f"Chronic Health Exclusion: Permanent restriction due to diagnosis of {condition.title()}.",
                "days_until_eligible": -1
            }
            
    # 5. Temporary illness check (fever, flu, antibiotics)
    temporary_illness = ["fever", "flu", "antibiotics", "malaria", "typhoid", "covid", "tattoo"]
    ri_lower = (recent_illness or "").lower()
    for illness in temporary_illness:
        if illness in ri_lower:
            # tattoo usually requires 6 months (180 days), others standard 14 days
            days_defer = 180 if illness == "tattoo" else 14
            return {
                "status": "Temporarily Not Eligible",
                "reason": f"Temporary Deferral: Deferral active due to recent {illness.title()} or related treatment.",
                "days_until_eligible": days_defer
            }
            
    return {
        "status": "Eligible",
        "reason": "Meets all baseline medical eligibility criteria.",
        "days_until_eligible": 0
    }
