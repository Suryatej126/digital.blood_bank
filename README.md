# AI-Powered Digital Blood Bank Management System

An industry-level, full-stack, mobile-friendly healthcare application designed for public health infrastructure, B.Tech final-year project demonstrations, and placement portfolio building.

This system leverages **Python FastAPI** and **PostgreSQL** in the backend, coupled with **React.js** and **Tailwind CSS** in the frontend. It integrates custom **Scikit-Learn** Random Forest Regressors for blood stock demand forecasting, multi-factor recommendation scoring models, and geospatial OpenStreetMap tracking overlay panels.

---

## 🚀 Key Features

* **AI Donor Recommendation Scoring**: Sorts and classifies compatible volunteers into *Best Match*, *Good Match*, and *Backup Match* based on distance (Haversine formula), blood suitability ratios, availability status, and donation frequency logs.
* **ML Blood Demand Forecasting**: Trains a Random Forest Regressor on historical request metrics to forecast future stock requirements and alert admins before a critical shortage occurs.
* **Role-Based Access Portals (RBAC)**: Custom panels for Administrators, Blood Bank Staff, Hospital Coordinators, and Public Donors.
* **Geospatial Tracking overlays**: OpenStreetMap mapping interfaces tracking locations of clinics, depositories, and nearby donors.
* **Voice-Activated AI Assistant**: Rule-based chatbot FAQ resolver with integrated Web Speech recognition and spoken response synthesis.
* **Medical Eligibility Evaluator**: Live screening rules parsing weight, age limits, and 90-day donation cooldown intervals.
* **Simulated SMS alert logs**: Simulated Twilio API logs printing cellular messages in the console to demonstrate alert notifications.

---

## 🛠️ Technology Stack

* **Frontend**: React.js (Vite), Tailwind CSS, Leaflet Maps, Chart.js.
* **Backend**: Python FastAPI, SQLAlchemy ORM, PostgreSQL database drivers, JWT Token Authentication, Passlib (Bcrypt).
* **AI/ML Engines**: Python, Pandas, NumPy, Scikit-Learn, Joblib.

---

## 📁 Project Layout

```
blood-bank-project/
├── backend/
│   ├── app/
│   │   ├── ai/                  # ML models, estimators, datasets
│   │   ├── auth/                # JWT and password hashing
│   │   ├── database/            # SQLAlchemy database connection
│   │   ├── models/              # Declarative database tables
│   │   ├── routes/              # FastAPI sub-routers
│   │   ├── schemas/             # Pydantic validation schemas
│   │   └── main.py              # Application entry point & seeders
│   └── requirements.txt         # Backend Python dependencies
├── frontend/
│   ├── src/
│   │   ├── assets/              # Static styling assets
│   │   ├── components/          # Reusable UI widgets
│   │   ├── pages/               # Portal dashboard routes
│   │   ├── services/            # Axios API wrappers
│   │   └── App.jsx              # Main routing client
│   ├── index.html               # Head loads, styling scripts
│   ├── package.json             # NPM package list
│   ├── tailwind.config.js       # Theme definitions
│   └── vite.config.js           # Port allocations
├── README.md                    # Setup documentation
├── run_project.bat              # Setup launch batch script
└── postman_collection.json      # API testing collection
```

---

## ⚙️ Installation & Launch Steps

### 1. Database Setup
Ensure you have **PostgreSQL** installed and running on your local machine.
1. Create a database named `blood_bank_db`.
2. Configure username, password, and port in `backend/app/database/database.py` or define environment variables:
   ```env
   DB_USER=postgres
   DB_PASSWORD=yourpassword
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=blood_bank_db
   ```
*(Note: If PostgreSQL is unreachable during start, the backend automatically falls back to a local SQLite database file named `fallback_blood_bank.db` to prevent boot failures).*

### 2. Backend Launch
1. Open a terminal in the `backend/` directory.
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   .\venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the server (FastAPI docs available at `http://localhost:8000/docs`):
   ```bash
   uvicorn app.main:app --reload
   ```

### 3. Frontend Launch
1. Open a terminal in the `frontend/` directory.
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite server:
   ```bash
   npm run dev
   ```
4. Open the browser at `http://localhost:3000`.

---

## ⚡ API Endpoints Summary

| Method | Endpoint | Description | Auth Roles |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user accounts | Public |
| `POST` | `/api/auth/login` | Login and retrieve JWT token | Public |
| `GET` | `/api/auth/me` | Fetch active user credentials & profile details | Authenticated |
| `POST` | `/api/donors/profile` | Create donor credentials | Donor / Admin |
| `POST` | `/api/donors/location` | Log live donor latitude/longitude | Donor |
| `POST` | `/api/donors/donations` | Log a successful blood donation (triggers stock addition & cooldown) | Admin / Staff |
| `POST` | `/api/inventory/` | Add units of blood stock to inventory | Admin / Staff |
| `DELETE`| `/api/inventory/expired` | Purge all expired blood stock | Admin / Staff |
| `POST` | `/api/requests/` | Submit a blood request | Hospital / Admin |
| `GET` | `/api/requests/emergency-queue`| View open pending requests ranked by priority score | Staff / Hospital |
| `GET` | `/api/requests/{id}/recommendations` | Fetch AI donor recommendation scores (Best/Good/Backup) | Authenticated |
| `PUT` | `/api/requests/{id}/status` | Approve request (deducts stock and alerts assigned donor) | Admin / Staff |
| `GET` | `/api/ai/forecast` | Execute Random Forest Regressor to forecast monthly demand | Admin / Staff |
| `POST` | `/api/chatbot/query` | Send textual query to FAQ assistant (queries live stock database) | Public |
| `POST` | `/api/notifications/dummy-sms-log`| Print mock Twilio SMS gateway messages | Authenticated |

---

## 🛡️ Team Contributions (Standard Academic Roles)

* **Team Member 1 (Project Leader & AI Engineer)**: Designed Scikit-Learn Random Forest Regressors, mathematical priority sorting scoring matrices, and the Web Speech SpeechToText engine integrations.
* **Team Member 2 (Backend Developer)**: Implemented FastAPI routes, database models using SQLAlchemy, JWT authentication, and automated database seed configurations.
* **Team Member 3 (Frontend Developer)**: Configured React Router routes, Chart.js displays, and responsive dashboard panels.
* **Team Member 4 (Geospatial & Testing Analyst)**: Mapped Leaflet markers, integrated browser Geolocation API triggers, and compiled Postman REST testing suites.

---

## 🔮 Future Scope

1. **OpenAI/Gemini Chatbot integration**: Transition the current rule-based parser into a Large Language Model chat assistant.
2. **Twilio SMS Gateway Activation**: Replace the dummy logger with functional Twilio SMS client integrations.
3. **Cross-Platform React Native App**: Bundle the frontend into a native Android/iOS application.
