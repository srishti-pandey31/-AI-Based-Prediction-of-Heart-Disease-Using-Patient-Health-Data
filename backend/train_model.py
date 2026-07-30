import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from kmodes.kmodes import KModes
import joblib
import os

# Create model directory if it doesn't exist
os.makedirs('model', exist_ok=True)

# Load dataset
df = pd.read_csv('heart_modif.csv')

# Preprocessing
df = df.drop_duplicates()
df = df.dropna()
df['chol'] = pd.to_numeric(df['chol'], errors='coerce')
df['chol'] = df['chol'].fillna(df['chol'].mean())

# Features & Target Split
X_orig = df.drop("target", axis=1)
y = df["target"]

# K-Modes Clustering on FEATURES ONLY
X_km = X_orig.copy()
for col in X_km.columns:
    X_km[col] = X_km[col].astype(str)

print("Starting K-Modes clustering on features...")
km = KModes(n_clusters=3, init='Huang', n_init=5, verbose=0)
clusters = km.fit_predict(X_km)
X_orig['cluster'] = clusters

# Train-Test Split with clustered features
X_train, X_test, y_train, y_test = train_test_split(
    X_orig, y, test_size=0.2, random_state=42
)

# Feature Scaling
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Train Random Forest
print("Training Random Forest model...")
model = RandomForestClassifier(
    n_estimators=200, 
    max_depth=10, 
    min_samples_split=2, 
    random_state=42
)
model.fit(X_train_scaled, y_train)

# Save model and components
joblib.dump(model, 'model/heart_model.pkl')
joblib.dump(scaler, 'model/scaler.pkl')
joblib.dump(km, 'model/kmodes.pkl')

print("Model saved to model/heart_model.pkl")
print("Scaler saved to model/scaler.pkl")
print(f"Accuracy on test set: {model.score(X_test_scaled, y_test):.4f}")
