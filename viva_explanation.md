# Viva & Project Presentation Q&A Guide

Prepare for your final year project viva, college demonstrations, and placement interviews with these standard questions and explanations.

---

### 1. What problem does this project solve?
Traditional blood banks operate on isolated databases with manual matching. During critical emergencies (like postpartum hemorrhage or trauma), minutes matter. 
**LifeSync AI** solves this by:
* Automating donor-to-clinic matchmaking via geospatial distance math.
* Forecasting supply depletion using Machine Learning.
* Consolidating inventories into a real-time responsive network where hospital requests instantly alert nearby eligible donors.

---

### 2. Why is Artificial Intelligence (AI) used in a Blood Bank?
In medical supply logistics, simple lookups are insufficient. AI is employed in two key areas:
1. **Multi-Factor Donor Recommendation**: Instead of returning all O- donors, a composite scoring engine ranks volunteers by compatibility, travel distance, availability, medical eligibility, and historical donation frequency.
2. **Supply Depletion Forecasting**: Blood components (like platelets) have a shelf life of just 5-7 days, while whole blood lasts 42 days. A Random Forest model forecasts next month's hospital demand, ensuring operators can preemptively host blood drives and request rare groups.

---

### 3. How does the Donor Recommendation algorithm work?
The backend calculates a matching score out of 100 points for compatible donors:
* **Blood Group Compatibility (40%)**: Identical matches receive 40 points, compatible groups (e.g. O- donating to A+) receive 25 points, and incompatible groups receive 0 points.
* **Geospatial Distance (25%)**: Computes the Haversine distance from the donor's current coordinates to the requesting hospital. Points are awarded progressively (25 pts for &lt;5km, 20 pts for &lt;15km, etc.).
* **Eligibility Check (20%)**: Eligible donors get 20 points, deferred cooldowns get 10 points, and medically excluded donors get 0 points.
* **Availability Toggle (10%)**: Marked active online users get 10 points.
* **Reliability Index (5%)**: Awarded 1 point per successfully logged past donation (max 5 points).
* **Final Rank**: Scores &gt;= 80 are classed as **Best Match**, &gt;= 50 as **Good Match**, and the rest as **Backup Match**.

---

### 4. How does the Blood Demand Prediction model work?
The forecasting module uses a **Random Forest Regressor** model:
* **Input Features**: `[Blood Group, Month, Hospital Request Volume, Emergency Frequency, Current Stock Level]`.
* **Target Label**: `[Total Units Required]`.
* **Algorithm**: Random Forest trains multiple decision trees on historical logs to predict numerical supply needs.
* **Outputs**: Predictions are cross-referenced with active stock to generate warnings: *“O- blood demand may increase in the next 7 days. B+ stock may become low within 5 days.”*

---

### 5. How does the Emergency Request Ranking work?
Pending requests are sorted by a priority score:
* **Urgency Weight**: Critical: +100 pts, High: +75 pts, Medium: +40 pts, Low: +10 pts.
* **Scarcity Factor**: Requests for rare blood groups (O-, AB-, B-, A-) receive an automatic +25 pts.
* **Proximity Timeline**: Proximity to target required time boosts priority (e.g., &lt;2 hours remaining awards +50 pts).
The admin dashboard fetches requests sorted by this score, ensuring critical cases are visible first.

---

### 6. What are the current limitations of the project?
* **Simulated Geolocation**: Coordinates are captured using the browser Geolocation API or entered manually, which might lack precision in low-connectivity areas.
* **Mock SMS Broadcast**: Due to carrier charges, SMS messages are logged to the terminal console instead of sending live SMS text messages (which is standard for educational demos).
* **Data Scale**: The ML forecasting model is pre-trained on a synthetic sample dataset of 1 year. Accuracy will increase when fed large-scale multi-year real-world datasets.

---

### 7. What are the planned future improvements?
* **Real-time SMS Integration**: Connect a Twilio or MSG91 gateway package in `routes/notifications.py`.
* **LLM Integration**: Upgrade the local rules-based chatbot to communicate with the Gemini API to answer unstructured medical FAQs.
* **Cold-Chain Sensor Integration**: Track storage temperature logs for blood inventory bags using IoT sensors.
