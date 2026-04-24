from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import numpy as np
import pandas as pd
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)

# Load models
try:
    expense_model = joblib.load("D:/awinter/BI/new/future_expense_model.pkl")
    savings_model = joblib.load("D:/awinter/BI/new/finance_model.pkl")
    label_encoders = joblib.load("D:/awinter/BI/new/label_encoders.pkl")
    logging.info("Models loaded successfully.")
except Exception as e:
    logging.error(f"Error loading models: {e}")
    raise

app = FastAPI()

# Enable CORS (Allow frontend to communicate with backend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Change this to your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Define request schema for expense prediction
class ExpensePredictionRequest(BaseModel):
    date: str  # Expecting date as string in "DD-MM-YYYY"
    category: str
    income_or_expense: str
    amount: float

# Define request schema for savings guidance
class SavingsGuidanceRequest(BaseModel):
    target_savings: float
    duration_months: int
    current_expenses: float
    current_income: float

# Function to encode categorical variables
def encode_category(value, column):
    if column not in label_encoders:
        raise ValueError(f"Label encoder for {column} not found.")
    if value in label_encoders[column].classes_:
        return int(label_encoders[column].transform([value])[0])
    return 0  # Default if not found

@app.post("/predict_expenses/")
def predict_expenses(request: ExpensePredictionRequest):
    try:
        # Parse date
        date_obj = datetime.strptime(request.date, "%d-%m-%Y")
        day, month, year = date_obj.day, date_obj.month, date_obj.year

        # Encode categorical values
        category_encoded = encode_category(request.category, "Category")
        income_expense_encoded = encode_category(request.income_or_expense, "Expense_/_Income")

        # Prepare input data
        input_data = np.array([[day, month, year, category_encoded, income_expense_encoded, request.amount]])

        # Predict next month's expenses
        predicted_expense = expense_model.predict(input_data)[0]

        return {"predicted_expenses": round(float(predicted_expense), 2)}

    except Exception as e:
        logging.error(f"Error in /predict_expenses/: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/savings_guidance/")
def savings_guidance(request: SavingsGuidanceRequest):
    try:
        # Calculate required savings per month
        required_savings_per_month = request.target_savings / request.duration_months
        recommended_spending_limit = request.current_income - required_savings_per_month

        # Provide advice based on spending habits
        if request.current_expenses > recommended_spending_limit:
            advice = f"Reduce expenses by ${round(request.current_expenses - recommended_spending_limit, 2)} per month."
        else:
            advice = f"You are on track! Keep spending under ${round(recommended_spending_limit, 2)} per month."

        return {"savings_advice": advice}

    except Exception as e:
        logging.error(f"Error in /savings_guidance/: {e}")
        raise HTTPException(status_code=500, detail=str(e))
