# FuturExpense - Personal Finance Manager

A web-based personal finance management app that tracks expenses and predicts future spending using machine learning.

---

## Features

- Track income and expenses by date, category, and type
- Set savings goals with a target amount and duration
- Get AI-powered predictions for next month's expenses
- Receive savings guidance based on your spending habits
- Visual analytics with category-wise and income vs expense charts

---

## Project Structure

```
├── frontend/
│   ├── index.html        # Main UI
│   ├── script.js         # Frontend logic & API calls
│   └── style.css         # Styling
│
├── new/
│   ├── main.py           # FastAPI backend (main server)
│   ├── future_expense_model.pkl   # RandomForest model for expense prediction
│   ├── finance_model.pkl          # DecisionTree model for savings guidance
│   ├── label_encoders.pkl         # Label encoders for categorical features
│   ├── encoded_dataset.csv        # Preprocessed dataset
│   │
│   ├── training/
│   │   ├── prediction.py  # Script to train future_expense_model
│   │   └── managing.py    # Script to train finance_model
│   │
│   └── datasets/          # Cleaned CSV datasets used for training
```

---

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript, Chart.js
- **Backend:** Python, FastAPI
- **ML Models:** scikit-learn (RandomForestRegressor, DecisionTreeRegressor)
- **Data:** pandas, numpy

---

## Getting Started

### Prerequisites

```bash
pip install fastapi uvicorn scikit-learn pandas numpy joblib
```

### Run the Backend

```bash
cd new
uvicorn main:app --reload
```

The API will be available at `http://127.0.0.1:8000`

### Open the Frontend

Open `frontend/index.html` directly in your browser.

> Make sure the backend is running before using the app.

---

## API Endpoints

| Method | Endpoint             | Description                          |
| ------ | -------------------- | ------------------------------------ |
| POST   | `/predict_expenses/` | Predicts next month's expense amount |
| POST   | `/savings_guidance/` | Returns advice based on savings goal |

### `/predict_expenses/` Request Body

```json
{
  "date": "24-04-2026",
  "category": "Food",
  "income_or_expense": "Expense",
  "amount": 1500.0
}
```

### `/savings_guidance/` Request Body

```json
{
  "target_savings": 10000,
  "duration_months": 6,
  "current_expenses": 4000,
  "current_income": 8000
}
```

---

## ML Models

### Expense Prediction (`future_expense_model.pkl`)

- Algorithm: Random Forest Regressor (100 estimators)
- Features: Day, Month, Year, Category, Income/Expense type, Amount
- Trained on cleaned personal finance transaction data

### Savings/Finance Model (`finance_model.pkl`)

- Algorithm: Decision Tree Regressor
- Used to support savings guidance logic

---

## Expense Categories

Apparel, Beauty, Cook, Culture, Documents, Domestic Help, Education, Family, Festivals, Food, Garbage Disposal, Gift, Grooming, Healthcare, Household, Investments, Miscellaneous, Money Transfer, Public Provident Fund, Recurring Deposit, Rent, Self Development, Social Life, Subscriptions, Tourism, Transportation, Water

---

## License

This project is for academic purposes.
