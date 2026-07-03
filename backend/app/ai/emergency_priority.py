import datetime
from typing import List, Dict, Any

RARE_BLOOD_GROUPS = ["O-", "AB-", "B-", "A-"]

def calculate_request_priority_score(request: Dict[str, Any]) -> float:
    """
    Computes a numerical priority score for a blood request to sort it in the queues.
    Higher score means higher priority.
    
    Priority weight factors:
    1. Urgency level:
       - Critical: 100 points
       - High: 75 points
       - Medium: 40 points
       - Low: 10 points
    2. Rare blood group bonus:
       - Rare (O-, AB-, B-, A-): +25 points
    3. Required time proximity:
       - If required within 2 hours: +50 points
       - If required within 6 hours: +30 points
       - If required within 24 hours: +15 points
       - Else: 0 points
    """
    score = 0.0
    
    # Urgency level
    urgency = request.get("urgency_level", "Low").strip().capitalize()
    if urgency == "Critical":
        score += 100
    elif urgency == "High":
        score += 75
    elif urgency == "Medium":
        score += 40
    else:
        score += 10
        
    # Rare blood group bonus
    blood_group = request.get("blood_group", "").strip().upper()
    if blood_group in RARE_BLOOD_GROUPS:
        score += 25
        
    # Time proximity check
    req_time = request.get("required_time")
    if req_time:
        if isinstance(req_time, str):
            try:
                # Parse ISO timestamp
                req_time = datetime.datetime.fromisoformat(req_time.replace("Z", "+00:00"))
            except ValueError:
                pass
                
        if isinstance(req_time, datetime.datetime):
            time_now = datetime.datetime.now(req_time.tzinfo)
            time_diff = (req_time - time_now).total_seconds() / 3600.0 # diff in hours
            
            if time_diff < 0:
                # Overdue request
                score += 60
            elif time_diff <= 2.0:
                score += 50
            elif time_diff <= 6.0:
                score += 30
            elif time_diff <= 24.0:
                score += 15
                
    return score

def rank_emergency_requests(requests: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Ranks a list of blood requests in descending order of emergency priority.
    """
    for req in requests:
        req["priority_score"] = calculate_request_priority_score(req)
        
    # Sort by priority score descending
    ranked = sorted(requests, key=lambda x: x["priority_score"], reverse=True)
    return ranked
