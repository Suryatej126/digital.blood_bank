from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import datetime

# Database and Models
from app.database.database import engine, Base, SessionLocal
from app.models import models
from app.auth import auth

# Routers
from app.routes import auth as auth_routes
from app.routes import donors as donor_routes
from app.routes import hospitals as hospital_routes
from app.routes import inventory as inventory_routes
from app.routes import requests as request_routes
from app.routes import ai as ai_routes
from app.routes import chatbot as chatbot_routes
from app.routes import notifications as notification_routes

# ML pre-training trigger
from app.ai import demand_prediction

app = FastAPI(
    title="AI-Powered Digital Blood Bank Management System API",
    description="Industry-level backend using FastAPI, PostgreSQL, and Scikit-Learn for blood supply management.",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all local ports for React integration
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_routes.router)
app.include_router(donor_routes.router)
app.include_router(hospital_routes.router)
app.include_router(inventory_routes.router)
app.include_router(request_routes.router)
app.include_router(ai_routes.router)
app.include_router(chatbot_routes.router)
app.include_router(notification_routes.router)

def seed_database(db):
    """Seeds default demo roles and configurations if database is empty."""
    # Check if we already have users
    if db.query(models.User).first():
        return
        
    print("Seeding demo database tables...")
    
    # 1. Create default users
    admin_pwd = auth.get_password_hash("password123")
    demo_users = [
        models.User(email="admin@bloodbank.org", hashed_password=admin_pwd, role="admin"),
        models.User(email="staff@bloodbank.org", hashed_password=admin_pwd, role="staff"),
        models.User(email="hospital@citygeneral.org", hashed_password=admin_pwd, role="hospital"),
        models.User(email="donor@example.com", hashed_password=admin_pwd, role="donor"),
        models.User(email="donor2@example.com", hashed_password=admin_pwd, role="donor")
    ]
    db.add_all(demo_users)
    db.commit()
    
    # Fetch IDs
    admin_user = db.query(models.User).filter(models.User.email == "admin@bloodbank.org").first()
    staff_user = db.query(models.User).filter(models.User.email == "staff@bloodbank.org").first()
    hospital_user = db.query(models.User).filter(models.User.email == "hospital@citygeneral.org").first()
    donor_user = db.query(models.User).filter(models.User.email == "donor@example.com").first()
    donor_user2 = db.query(models.User).filter(models.User.email == "donor2@example.com").first()
    
    # 2. Create Blood Banks
    bank1 = models.BloodBank(
        name="Metro City Blood Bank",
        email="metro@bloodbank.org",
        phone="555-0199",
        address="122 Health Blvd, Central District",
        city="Metroville",
        latitude=40.7128,
        longitude=-74.0060
    )
    bank2 = models.BloodBank(
        name="St. Jude Blood Depository",
        email="stjude@bloodbank.org",
        phone="555-0210",
        address="45 East Avenue, North Hill",
        city="Metroville",
        latitude=40.7306,
        longitude=-73.9352
    )
    db.add_all([bank1, bank2])
    db.commit()
    
    # 3. Add default Inventory Stock
    stock_items = [
        models.BloodInventory(blood_bank_id=bank1.id, blood_group="A+", units_available=45, expiry_date=datetime.date.today() + datetime.timedelta(days=30), stock_status="Normal"),
        models.BloodInventory(blood_bank_id=bank1.id, blood_group="O-", units_available=4, expiry_date=datetime.date.today() + datetime.timedelta(days=15), stock_status="Low"),
        models.BloodInventory(blood_bank_id=bank1.id, blood_group="B+", units_available=35, expiry_date=datetime.date.today() + datetime.timedelta(days=25), stock_status="Normal"),
        models.BloodInventory(blood_bank_id=bank2.id, blood_group="A+", units_available=20, expiry_date=datetime.date.today() + datetime.timedelta(days=20), stock_status="Normal"),
        models.BloodInventory(blood_bank_id=bank2.id, blood_group="AB-", units_available=2, expiry_date=datetime.date.today() + datetime.timedelta(days=12), stock_status="Low"),
    ]
    db.add_all(stock_items)
    
    # 4. Create profiles for hospital & donor
    hosp_profile = models.Hospital(
        user_id=hospital_user.id,
        name="City General Hospital",
        registration_number="REG-99210",
        contact_person="Dr. Sarah Jenkins",
        email="hospital@citygeneral.org",
        phone="555-0900",
        address="78 Hospital Square",
        city="Metroville",
        latitude=40.7150,
        longitude=-74.0080
    )
    db.add(hosp_profile)
    
    donor1_profile = models.Donor(
        user_id=donor_user.id,
        full_name="John Doe",
        age=29,
        gender="Male",
        blood_group="O-",
        phone="555-0455",
        email="donor@example.com",
        address="12 Main St, Apt 4B",
        city="Metroville",
        latitude=40.7100,
        longitude=-74.0020,
        last_donation_date=datetime.date.today() - datetime.timedelta(days=110),
        health_condition="Excellent",
        availability_status=True,
        eligibility_status="Eligible"
    )
    donor2_profile = models.Donor(
        user_id=donor_user2.id,
        full_name="Jane Smith",
        age=34,
        gender="Female",
        blood_group="A+",
        phone="555-0811",
        email="donor2@example.com",
        address="89 Pine Rd",
        city="Metroville",
        latitude=40.7200,
        longitude=-74.0120,
        last_donation_date=datetime.date.today() - datetime.timedelta(days=45),
        health_condition="Normal",
        availability_status=True,
        eligibility_status="Temporarily Not Eligible" # Donated 45 days ago (cooldown 90 days)
    )
    db.add_all([donor1_profile, donor2_profile])
    
    # Enroll John Doe in rare blood network (O-)
    rare = models.RareBloodNetwork(
        donor_id=donor_user.id,
        blood_group="O-",
        alert_opt_in=True,
        enrolled_date=datetime.date.today()
    )
    db.add(rare)
    
    # Commit changes
    db.commit()
    print("Database seeding completed.")

@app.on_event("startup")
def on_startup():
    """Initializes database tables, runs seeds, and pre-trains Scikit-Learn models."""
    try:
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        try:
            seed_database(db)
        finally:
            db.close()
    except Exception as e:
        print(f"Database setup during startup skipped/failed: {e}")
        
    # Pre-train ML model
    try:
        demand_prediction.get_model_and_encoder()
    except Exception as e:
        print(f"ML Model training skipped/failed: {e}")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "project": "AI-Powered Digital Blood Bank Management System",
        "documentation": "/docs"
    }
