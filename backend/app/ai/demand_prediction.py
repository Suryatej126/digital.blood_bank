import os
import pandas as pd
import numpy as np
import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "sample_dataset.csv")
MODEL_PATH = os.path.join(BASE_DIR, "demand_model.joblib")
ENCODER_PATH = os.path.join(BASE_DIR, "label_encoder.joblib")

# Blood group mapping list to maintain order
BLOOD_GROUPS = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"]

def train_model():
    """Trains a Random Forest Regressor on the synthetic dataset."""
    if not os.path.exists(DATASET_PATH):
        raise FileNotFoundError(f"Training dataset not found at: {DATASET_PATH}")
        
    df = pd.read_csv(DATASET_PATH)
    
    # Encode blood groups
    le = LabelEncoder()
    le.fit(BLOOD_GROUPS)
    df["blood_group_encoded"] = le.transform(df["blood_group"])
    
    # Define features and target
    features = ["blood_group_encoded", "month", "hospital_demand", "emergency_frequency", "current_stock"]
    X = df[features]
    y = df["target_demand"]
    
    # Train Random Forest Regressor
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    # Save model and label encoder
    joblib.dump(model, MODEL_PATH)
    joblib.dump(le, ENCODER_PATH)
    print("AI demand forecasting model trained and saved successfully.")
    return model, le

def get_model_and_encoder():
    """Loads the model and encoder, training them first if they don't exist."""
    if not os.path.exists(MODEL_PATH) or not os.path.exists(ENCODER_PATH):
        print("Model files not found. Initializing training...")
        return train_model()
    try:
        model = joblib.load(MODEL_PATH)
        le = joblib.load(ENCODER_PATH)
        return model, le
    except Exception as e:
        print(f"Error loading model: {e}. Retraining...")
        return train_model()

def predict_demand(blood_group: str, month: int, hospital_demand: int, emergency_frequency: int, current_stock: int) -> dict:
    """
    Predicts the blood demand (in units) for the upcoming month using Random Forest.
    
    Returns:
        A dictionary containing the predicted units and a descriptive status message.
    """
    model, le = get_model_and_encoder()
    
    # Ensure blood group is uppercase and clean
    bg = blood_group.strip().upper()
    if bg not in BLOOD_GROUPS:
        bg = "O+" # default fallback
        
    encoded_bg = le.transform([bg])[0]
    
    # Create feature input array
    features = np.array([[encoded_bg, month, hospital_demand, emergency_frequency, current_stock]])
    prediction = model.predict(features)[0]
    
    predicted_units = max(0, int(round(prediction)))
    
    # Generate explanations
    gap = predicted_units - current_stock
    if gap > 10:
        status = f"Critical shortage warning: Predicted demand of {predicted_units} units exceeds current stock ({current_stock} units). B+ stock may become low within 5 days."
        urgency = "High"
    elif gap > 0:
        status = f"Moderate concern: Predicted demand of {predicted_units} units is slightly higher than stock ({current_stock} units). Monitor inventory closely."
        urgency = "Medium"
    else:
        status = f"Stable stock: Current stock of {current_stock} units is sufficient to cover predicted demand of {predicted_units} units."
        urgency = "Low"
        
    return {
        "blood_group": bg,
        "predicted_demand_units": predicted_units,
        "current_stock": current_stock,
        "explanation": status,
        "urgency_level": urgency
    }
