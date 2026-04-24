import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib

# Load the dataset
df = pd.read_csv("D:/awinter/BI/new/encoded_dataset.csv")

# Convert 'Date' to datetime format, assuming it's in DD-MM-YYYY format
df['Date'] = pd.to_datetime(df['Date'], format='%d-%m-%Y')


# Feature Engineering: Extract day, month, and year
df['Day'] = df['Date'].dt.day
df['Month'] = df['Date'].dt.month
df['Year'] = df['Date'].dt.year

# Select relevant columns for training
X = df[['Day', 'Month', 'Year', 'Category', 'Expense_/_Income', 'Amount']]
y = df['Amount']

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train Random Forest Regressor
rf_model = RandomForestRegressor(n_estimators=100, random_state=42)
rf_model.fit(X_train, y_train)

# Predictions
y_pred = rf_model.predict(X_test)

# Model Evaluation
mae = mean_absolute_error(y_test, y_pred)
mse = mean_squared_error(y_test, y_pred)
rmse = mse ** 0.5
r2 = r2_score(y_test, y_pred)

print(f'MAE: {mae}')
print(f'MSE: {mse}')
print(f'RMSE: {rmse}')
print(f'R-squared (R2): {r2}')

# Save the trained model
joblib.dump(rf_model, "D:/awinter/BI/new/future_expense_model.pkl")

print("Model trained and saved as 'future_expense_model.pkl'")
