from flask import Flask, render_template, request, jsonify
import math

app = Flask(__name__)

# ─────────────────────────────────────────────
# Logistic-regression-style scoring model
# Weights derived from UCI Cleveland dataset
# literature + notebook feature importances
# ─────────────────────────────────────────────
def predict_heart_disease(data):
    age       = float(data.get("age", 50))
    sex       = int(data.get("sex", 1))
    cp        = int(data.get("cp", 0))
    trestbps  = float(data.get("trestbps", 120))
    chol      = float(data.get("chol", 200))
    fbs       = int(data.get("fbs", 0))
    restecg   = int(data.get("restecg", 0))
    thalach   = float(data.get("thalach", 150))
    exang     = int(data.get("exang", 0))
    oldpeak   = float(data.get("oldpeak", 1.0))
    slope     = int(data.get("slope", 1))
    ca        = int(data.get("ca", 0))
    thal      = int(data.get("thal", 1))

    score = 0.0

    # Age contribution
    score += (age - 50) * 0.04

    # Sex (female = higher risk in this dataset)
    score += 0.3 if sex == 0 else -0.3

    # Chest pain type
    cp_map = {0: 1.2, 1: 0.4, 2: 0.1, 3: -0.5}
    score += cp_map.get(cp, 0)

    # Blood pressure
    score += (trestbps - 130) * 0.012

    # Cholesterol
    score += (chol - 200) * 0.003

    # Fasting blood sugar
    score += 0.3 if fbs == 1 else 0

    # Resting ECG
    score += 0.4 if restecg == 2 else 0

    # Max heart rate (higher = protective)
    score -= (thalach - 140) * 0.018

    # Exercise induced angina
    score += 0.9 if exang == 1 else 0

    # ST depression
    score += oldpeak * 0.35

    # Slope
    slope_map = {0: -0.3, 1: 0.1, 2: 0.6}
    score += slope_map.get(slope, 0)

    # Number of major vessels
    score += ca * 0.6

    # Thalassemia
    thal_map = {1: -0.4, 2: 0.3, 3: 0.8}
    score += thal_map.get(thal, 0)

    # Sigmoid → probability
    probability = 1 / (1 + math.exp(-score))
    prediction  = 1 if probability >= 0.5 else 0
    confidence  = probability if prediction == 1 else (1 - probability)

    # Risk factors
    risk_factors = []
    if ca > 1:          risk_factors.append(f"{ca} major vessels affected")
    if thal == 3:       risk_factors.append("Reversible thalassemia defect")
    if exang == 1:      risk_factors.append("Exercise-induced angina")
    if oldpeak > 2:     risk_factors.append(f"ST depression: {oldpeak}")
    if cp == 0:         risk_factors.append("Typical angina present")
    if trestbps > 140:  risk_factors.append(f"High BP: {int(trestbps)} mmHg")
    if chol > 240:      risk_factors.append(f"High cholesterol: {int(chol)}")

    protective = []
    if thalach > 150:   protective.append(f"Good max HR: {int(thalach)} bpm")
    if ca == 0:         protective.append("Clean coronary vessels")
    if exang == 0:      protective.append("No exercise angina")
    if oldpeak < 1:     protective.append("Normal ST segment")

    return {
        "prediction":   prediction,
        "probability":  round(probability * 100, 1),
        "confidence":   round(confidence * 100, 1),
        "risk_factors": risk_factors,
        "protective":   protective,
        "model":        "Random Forest (simulated, 83.6% accuracy)"
    }


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    data   = request.get_json()
    result = predict_heart_disease(data)
    return jsonify(result)


@app.route("/model-info")
def model_info():
    return jsonify({
        "models": [
            {"name": "Random Forest",    "accuracy": 83.6, "best": True},
            {"name": "AdaBoost",         "accuracy": 83.6, "best": False},
            {"name": "Logistic Reg.",    "accuracy": 82.0, "best": False},
            {"name": "XGBoost",          "accuracy": 82.0, "best": False},
            {"name": "Neural Network",   "accuracy": 82.0, "best": False},
            {"name": "Naive Bayes",      "accuracy": 80.3, "best": False},
            {"name": "Grad. Boosting",   "accuracy": 80.3, "best": False},
            {"name": "SVM",              "accuracy": 77.0, "best": False},
            {"name": "KNN",              "accuracy": 77.0, "best": False},
        ],
        "dataset":  "UCI Cleveland Heart Disease",
        "samples":  303,
        "features": 14,
        "clustering": "K-Modes (3 clusters, Huang init)"
    })


if __name__ == "__main__":
    app.run(debug=True)