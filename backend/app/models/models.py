import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False) # admin, staff, hospital, donor
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    donor_profile = relationship("Donor", back_populates="user", uselist=False)
    hospital_profile = relationship("Hospital", back_populates="user", uselist=False)
    notifications = relationship("Notification", back_populates="user")
    chatbot_queries = relationship("ChatbotQuery", back_populates="user")


class Donor(Base):
    __tablename__ = "donors"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    full_name = Column(String, nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String, nullable=False)
    blood_group = Column(String, index=True, nullable=False)
    phone = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    address = Column(String, nullable=True)
    city = Column(String, index=True, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    last_donation_date = Column(Date, nullable=True)
    health_condition = Column(String, nullable=True)
    availability_status = Column(Boolean, default=True)
    eligibility_status = Column(String, default="Eligible") # Eligible, Not Eligible, Temporarily Not Eligible
    
    user = relationship("User", back_populates="donor_profile")
    donation_history = relationship("DonationHistory", back_populates="donor")
    locations = relationship("DonorLocation", back_populates="donor")
    rare_enrollment = relationship("RareBloodNetwork", back_populates="donor", uselist=False)
    assigned_requests = relationship("BloodRequest", back_populates="assigned_donor")


class Hospital(Base):
    __tablename__ = "hospitals"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    name = Column(String, nullable=False)
    registration_number = Column(String, unique=True, nullable=False)
    contact_person = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    phone = Column(String, nullable=False)
    address = Column(String, nullable=True)
    city = Column(String, index=True, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    
    user = relationship("User", back_populates="hospital_profile")
    blood_requests = relationship("BloodRequest", back_populates="hospital")


class BloodBank(Base):
    __tablename__ = "blood_banks"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    phone = Column(String, nullable=False)
    address = Column(String, nullable=False)
    city = Column(String, index=True, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    
    inventory = relationship("BloodInventory", back_populates="blood_bank")
    donations = relationship("DonationHistory", back_populates="blood_bank")


class BloodInventory(Base):
    __tablename__ = "blood_inventory"
    
    id = Column(Integer, primary_key=True, index=True)
    blood_bank_id = Column(Integer, ForeignKey("blood_banks.id", ondelete="CASCADE"), nullable=False)
    blood_group = Column(String, index=True, nullable=False)
    units_available = Column(Integer, default=0)
    expiry_date = Column(Date, nullable=False)
    last_updated = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    stock_status = Column(String, default="Normal") # Low, Normal, Overstock
    
    blood_bank = relationship("BloodBank", back_populates="inventory")


class BloodRequest(Base):
    __tablename__ = "blood_requests"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_name = Column(String, nullable=False)
    hospital_id = Column(Integer, ForeignKey("hospitals.user_id", ondelete="CASCADE"), nullable=False)
    blood_group = Column(String, index=True, nullable=False)
    units_needed = Column(Integer, nullable=False)
    urgency_level = Column(String, nullable=False) # Low, Medium, High, Critical
    required_time = Column(DateTime, nullable=False)
    location = Column(String, nullable=False)
    status = Column(String, default="Pending") # Pending, Approved, Rejected, Completed
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    assigned_donor_id = Column(Integer, ForeignKey("donors.user_id", ondelete="SET NULL"), nullable=True)
    
    hospital = relationship("Hospital", back_populates="blood_requests")
    assigned_donor = relationship("Donor", back_populates="assigned_requests")


class DonationHistory(Base):
    __tablename__ = "donation_history"
    
    id = Column(Integer, primary_key=True, index=True)
    donor_id = Column(Integer, ForeignKey("donors.user_id", ondelete="CASCADE"), nullable=False)
    units_donated = Column(Integer, default=1)
    donation_date = Column(Date, default=datetime.date.today)
    blood_bank_id = Column(Integer, ForeignKey("blood_banks.id", ondelete="SET NULL"), nullable=True)
    health_status_at_donation = Column(String, default="Good")
    
    donor = relationship("Donor", back_populates="donation_history")
    blood_bank = relationship("BloodBank", back_populates="donations")


class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True) # null means broadcast
    title = Column(String, nullable=False)
    message = Column(String, nullable=False)
    type = Column(String, nullable=False) # request_alert, emergency_alert, low_stock, donor_match, request_status, rare_blood
    read_status = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    user = relationship("User", back_populates="notifications")


class AIPrediction(Base):
    __tablename__ = "ai_predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    blood_group = Column(String, index=True, nullable=False)
    month = Column(String, nullable=False)
    predicted_demand_units = Column(Float, nullable=False)
    explanation = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class ChatbotQuery(Base):
    __tablename__ = "chatbot_queries"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    query_text = Column(String, nullable=False)
    response_text = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    user = relationship("User", back_populates="chatbot_queries")


class DonorLocation(Base):
    __tablename__ = "donor_locations"
    
    id = Column(Integer, primary_key=True, index=True)
    donor_id = Column(Integer, ForeignKey("donors.user_id", ondelete="CASCADE"), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    donor = relationship("Donor", back_populates="locations")


class RareBloodNetwork(Base):
    __tablename__ = "rare_blood_network"
    
    id = Column(Integer, primary_key=True, index=True)
    donor_id = Column(Integer, ForeignKey("donors.user_id", ondelete="CASCADE"), nullable=False)
    blood_group = Column(String, nullable=False)
    alert_opt_in = Column(Boolean, default=True)
    enrolled_date = Column(Date, default=datetime.date.today)
    
    donor = relationship("Donor", back_populates="rare_enrollment")
