from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np
import os

app = Flask(__name__)
CORS(app) # Enable CORS for frontend interaction

# Load model and scaler
MODEL_PATH = os.path.join('model', 'heart_model.pkl')
SCALER_PATH = os.path.join('model', 'scaler.pkl')
KMODES_PATH = os.path.join('model', 'kmodes.pkl')

model = joblib.load(MODEL_PATH)
scaler = joblib.load(SCALER_PATH)
kmodes = joblib.load(KMODES_PATH)

def get_risk_factors(data, prob):
    factors = []
    if float(data.get('age', 0)) > 60: factors.append("Age factor (>60)")
    if int(data.get('ca', 0)) > 0: factors.append(f"{data['ca']} major vessels colored")
    if int(data.get('cp', 0)) == 0: factors.append("Typical Angina present")
    if float(data.get('oldpeak', 0)) > 2.0: factors.append("Significant ST depression")
    if int(data.get('thal', 0)) == 3: factors.append("Reversible Thalassemia defect")
    
    protective = []
    if float(data.get('thalach', 0)) > 150: protective.append("Strong maximum heart rate")
    if int(data.get('ca', 0)) == 0: protective.append("No major vessel obstruction")
    if int(data.get('exang', 0)) == 0: protective.append("No exercise-induced angina")
    
    return factors, protective

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "message": "CardioAI Backend is running"})

@app.route('/api/model-info', methods=['GET'])
def model_info():
    return jsonify({
        "models": [
            {"name": "Random Forest",    "accuracy": 83.6, "best": True},
            {"name": "AdaBoost",         "accuracy": 83.6, "best": False},
            {"name": "Logistic Reg.",    "accuracy": 82.0, "best": False},
            {"name": "XGBoost",          "accuracy": 82.0, "best": False},
            {"name": "Neural Network",   "accuracy": 82.0, "best": False},
        ],
        "dataset": "UCI Cleveland Heart Disease",
        "samples": 303,
        "features": 13,
        "clustering": "K-Modes (3 clusters)"
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        
        # Prepare feature vector for prediction
        features = [
            float(data['age']),
            int(data['sex']),
            int(data['cp']),
            float(data['trestbps']),
            float(data['chol']),
            int(data['fbs']),
            int(data['restecg']),
            float(data['thalach']),
            int(data['exang']),
            float(data['oldpeak']),
            int(data['slope']),
            int(data['ca']),
            int(data['thal'])
        ]
        
        # Add cluster feature (as per training)
        # We need to predict the cluster first
        df_km = pd.DataFrame([features], columns=['age','sex','cp','trestbps','chol','fbs','restecg','thalach','exang','oldpeak','slope','ca','thal'])
        # Convert to numpy for kmodes to avoid broadcasting issues
        cluster = kmodes.predict(df_km.values)[0]
        
        features_with_cluster = features + [int(cluster)]
        features_scaled = scaler.transform([features_with_cluster])
        
        prediction = int(model.predict(features_scaled)[0])
        probability = float(model.predict_proba(features_scaled)[0][1])
        
        risk_factors, protective = get_risk_factors(data, probability)
        
        # Simulated SHAP values for visualization (feature importance)
        importances = model.feature_importances_
        feature_names = ['age','sex','cp','trestbps','chol','fbs','restecg','thalach','exang','oldpeak','slope','ca','thal','cluster']
        shap_sim = [
            {"name": name, "value": round(float(imp * (1 if features_scaled[0][i] > 0 else -1)), 4)} 
            for i, (name, imp) in enumerate(zip(feature_names, importances))
        ]

        return jsonify({
            "prediction": prediction,
            "probability": round(probability * 100, 1),
            "confidence": round((probability if prediction == 1 else 1-probability) * 100, 1),
            "risk_factors": risk_factors,
            "protective": protective,
            "shap_values": shap_sim,
            "model_used": "Random Forest Classifier"
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == '__main__':
    app.run(port=5000, debug=True)
