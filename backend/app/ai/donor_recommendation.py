import math
from typing import List, Dict, Any

# Blood compatibility matrix: donor_group -> list of compatible recipient groups
COMPATIBILITY_MATRIX = {
    "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    "O+": ["O+", "A+", "B+", "AB+"],
    "A-": ["A-", "A+", "AB-", "AB+"],
    "A+": ["A+", "AB+"],
    "B-": ["B-", "B+", "AB-", "AB+"],
    "B+": ["B+", "AB+"],
    "AB-": ["AB-", "AB+"],
    "AB+": ["AB+"]
}

def is_compatible(donor_group: str, recipient_group: str) -> bool:
    """Returns True if donor blood group can be received by recipient blood group."""
    # Handle rare cases or typos
    d = donor_group.strip().upper()
    r = recipient_group.strip().upper()
    return r in COMPATIBILITY_MATRIX.get(d, [])

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates geodesic distance in kilometers using the Haversine formula."""
    R = 6371.0 # Earth radius in km
    
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    
    a = math.sin(delta_phi / 2.0)**2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0)**2
    
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c

def calculate_recommendation_score(
    donor: Dict[str, Any], 
    recipient_group: str, 
    hospital_lat: float, 
    hospital_lon: float
) -> Dict[str, Any]:
    """
    Computes matching score (out of 100) for a donor against a blood request.
    
    Scoring Criteria:
    - Blood Group Match: 40 points
    - Distance from Hospital: 25 points
    - Eligibility: 20 points
    - Availability: 10 points
    - Donation History Reliability: 5 points
    """
    score = 0
    breakdown = {}
    
    # 1. Blood group match (40 pts)
    donor_group = donor.get("blood_group", "")
    if donor_group == recipient_group:
        group_points = 40
    elif is_compatible(donor_group, recipient_group):
        group_points = 25 # Compatible but not identical
    else:
        group_points = 0
    score += group_points
    breakdown["blood_match"] = group_points
    
    # 2. Distance scoring (25 pts)
    d_lat = donor.get("latitude", 0.0)
    d_lon = donor.get("longitude", 0.0)
    dist = haversine_distance(d_lat, d_lon, hospital_lat, hospital_lon)
    
    if dist <= 5.0:
        dist_points = 25
    elif dist <= 15.0:
        dist_points = 20
    elif dist <= 30.0:
        dist_points = 15
    elif dist <= 50.0:
        dist_points = 10
    else:
        dist_points = 5
    score += dist_points
    breakdown["distance_score"] = dist_points
    breakdown["distance_km"] = round(dist, 2)
    
    # 3. Eligibility scoring (20 pts)
    elig = donor.get("eligibility_status", "Eligible")
    if elig == "Eligible":
        elig_points = 20
    elif elig == "Temporarily Not Eligible":
        elig_points = 10
    else:
        elig_points = 0
    score += elig_points
    breakdown["eligibility"] = elig_points
    
    # 4. Availability scoring (10 pts)
    avail = donor.get("availability_status", False)
    avail_points = 10 if avail else 0
    score += avail_points
    breakdown["availability"] = avail_points
    
    # 5. Donation history reliability (5 pts)
    history_count = donor.get("donation_count", 0)
    reliability_points = min(history_count, 5) # 1 pt per past donation, max 5
    score += reliability_points
    breakdown["reliability"] = reliability_points
    
    # Rank categorization
    if score >= 80:
        match_type = "Best Match"
    elif score >= 50:
        match_type = "Good Match"
    else:
        match_type = "Backup Match"
        
    return {
        "score": score,
        "match_type": match_type,
        "breakdown": breakdown,
        "distance": round(dist, 2)
    }
