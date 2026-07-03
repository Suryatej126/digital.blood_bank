from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
import datetime

# User schemas
class UserBase(BaseModel):
    email: EmailStr
    role: str

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime.datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    email: str
    user_id: int

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

# Donor schemas
class DonorBase(BaseModel):
    full_name: str
    age: int
    gender: str
    blood_group: str
    phone: str
    email: str
    address: Optional[str] = None
    city: str
    latitude: float
    longitude: float
    last_donation_date: Optional[datetime.date] = None
    health_condition: Optional[str] = None
    availability_status: Optional[bool] = True

class DonorCreate(DonorBase):
    pass

class DonorUpdate(BaseModel):
    full_name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    last_donation_date: Optional[datetime.date] = None
    health_condition: Optional[str] = None
    availability_status: Optional[bool] = None
    eligibility_status: Optional[str] = None

class DonorResponse(DonorBase):
    user_id: int
    eligibility_status: str
    
    class Config:
        from_attributes = True

# Hospital schemas
class HospitalBase(BaseModel):
    name: str
    registration_number: str
    contact_person: str
    email: str
    phone: str
    address: Optional[str] = None
    city: str
    latitude: float
    longitude: float

class HospitalCreate(HospitalBase):
    pass

class HospitalUpdate(BaseModel):
    name: Optional[str] = None
    contact_person: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class HospitalResponse(HospitalBase):
    user_id: int
    
    class Config:
        from_attributes = True

# Blood Bank schemas
class BloodBankBase(BaseModel):
    name: str
    email: EmailStr
    phone: str
    address: str
    city: str
    latitude: float
    longitude: float

class BloodBankCreate(BloodBankBase):
    pass

class BloodBankResponse(BloodBankBase):
    id: int
    
    class Config:
        from_attributes = True

# Inventory schemas
class BloodInventoryBase(BaseModel):
    blood_group: str
    units_available: int
    expiry_date: datetime.date

class BloodInventoryCreate(BloodInventoryBase):
    blood_bank_id: int

class BloodInventoryUpdate(BaseModel):
    units_available: Optional[int] = None
    expiry_date: Optional[datetime.date] = None
    stock_status: Optional[str] = None

class BloodInventoryResponse(BloodInventoryBase):
    id: int
    blood_bank_id: int
    last_updated: datetime.datetime
    stock_status: str
    
    class Config:
        from_attributes = True

# Request schemas
class BloodRequestBase(BaseModel):
    patient_name: str
    blood_group: str
    units_needed: int
    urgency_level: str # Low, Medium, High, Critical
    required_time: datetime.datetime
    location: str

class BloodRequestCreate(BloodRequestBase):
    hospital_id: int

class BloodRequestStatusUpdate(BaseModel):
    status: str # Pending, Approved, Rejected, Completed
    assigned_donor_id: Optional[int] = None

class BloodRequestResponse(BloodRequestBase):
    id: int
    hospital_id: int
    status: str
    created_at: datetime.datetime
    assigned_donor_id: Optional[int] = None
    
    class Config:
        from_attributes = True

# Donation History schemas
class DonationHistoryBase(BaseModel):
    units_donated: int
    donation_date: datetime.date
    health_status_at_donation: Optional[str] = "Good"

class DonationHistoryCreate(DonationHistoryBase):
    donor_id: int
    blood_bank_id: Optional[int] = None

class DonationHistoryResponse(DonationHistoryBase):
    id: int
    donor_id: int
    blood_bank_id: Optional[int] = None
    
    class Config:
        from_attributes = True

# Notification schemas
class NotificationResponse(BaseModel):
    id: int
    user_id: Optional[int]
    title: str
    message: str
    type: str
    read_status: bool
    created_at: datetime.datetime
    
    class Config:
        from_attributes = True

# AI Predicitons schemas
class AIPredictionResponse(BaseModel):
    id: int
    blood_group: str
    month: str
    predicted_demand_units: float
    explanation: Optional[str]
    created_at: datetime.datetime
    
    class Config:
        from_attributes = True

# Chatbot schemas
class ChatbotRequest(BaseModel):
    query: str

class ChatbotResponse(BaseModel):
    response: str

# Location schema
class LocationUpdate(BaseModel):
    latitude: float
    longitude: float

# Rare Blood schemas
class RareBloodResponse(BaseModel):
    id: int
    donor_id: int
    blood_group: str
    alert_opt_in: bool
    enrolled_date: datetime.date
    
    class Config:
        from_attributes = True
