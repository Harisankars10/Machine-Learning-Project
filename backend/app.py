import json
from datetime import datetime
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS

BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"
DATASET_PATH = BASE_DIR / "dataset" / "housing_price_dataset.csv"
HISTORY_PATH = MODELS_DIR / "prediction_history.json"

app = Flask(__name__)
CORS(app)

MODEL_NAMES = {
    "linear": "Linear Regression",
    "logistic": "Logistic Regression",
    "decisiontree": "Decision Tree Regressor",
    "randomforest": "Random Forest Regressor",
}
REQUIRED_FIELDS = ["area", "bedrooms", "bathrooms", "floors", "parking"]
DEFAULTS = {"location": "suburban", "furnishing status": "semi-furnished"}

MODELS = {}
METRICS = {}
ENCODERS = {}
PRICE_CLASSES = {}
USD_TO_INR = 83.0


def load_artifacts():
    """Load trained models and metadata from disk."""
    global MODELS, METRICS, ENCODERS, PRICE_CLASSES
    MODELS = {
        "linear": joblib.load(MODELS_DIR / "linear_regression.pkl"),
        "logistic": joblib.load(MODELS_DIR / "logistic_regression.pkl"),
        "decisiontree": joblib.load(MODELS_DIR / "decision_tree.pkl"),
        "randomforest": joblib.load(MODELS_DIR / "random_forest.pkl"),
    }
    ENCODERS = joblib.load(MODELS_DIR / "label_encoders.pkl")
    PRICE_CLASSES = joblib.load(MODELS_DIR / "price_classes.pkl")
    with open(MODELS_DIR / "metrics.json", "r", encoding="utf-8") as file:
        METRICS = json.load(file)


def ensure_history():
    if not HISTORY_PATH.exists():
        HISTORY_PATH.write_text("[]", encoding="utf-8")


def read_history():
    ensure_history()
    return json.loads(HISTORY_PATH.read_text(encoding="utf-8"))


def write_history(items):
    HISTORY_PATH.write_text(json.dumps(items, indent=2), encoding="utf-8")


def encode_category(column: str, value: str) -> int:
    encoder = ENCODERS[column]
    options = list(encoder.classes_)
    normalized = value.strip().lower()
    if normalized not in options:
        normalized = options[0]
    return int(encoder.transform([normalized])[0])


def parse_input(payload):
    if not isinstance(payload, dict):
        raise ValueError("Invalid payload.")

    missing = [field for field in REQUIRED_FIELDS if field not in payload]
    if missing:
        raise ValueError(f"Missing required fields: {missing}")

    parsed = {
        "area": float(payload["area"]),
        "bedrooms": int(payload["bedrooms"]),
        "bathrooms": int(payload["bathrooms"]),
        "floors": int(payload["floors"]),
        "parking": int(payload["parking"]),
    }
    if parsed["area"] <= 0:
        raise ValueError("Area must be greater than 0.")

    location = str(payload.get("location", DEFAULTS["location"]))
    furnishing = str(payload.get("furnishing status", DEFAULTS["furnishing status"]))
    parsed["location"] = encode_category("location", location)
    parsed["furnishing status"] = encode_category("furnishing status", furnishing)
    return parsed


def build_feature_row(payload: dict):
    """Build a single inference row from request payload."""
    features = parse_input(payload)
    return np.array(
        [[
            features["area"],
            features["bedrooms"],
            features["bathrooms"],
            features["floors"],
            features["parking"],
            features["location"],
            features["furnishing status"],
        ]]
    )


def run_prediction(model_key: str, payload: dict, record_history: bool = True):
    row = build_feature_row(payload)
    prediction = MODELS[model_key].predict(row)[0]

    if model_key == "logistic":
        result = {
            "model_name": MODEL_NAMES[model_key],
            "predicted_price": None,
            "price_segment": PRICE_CLASSES.get(int(prediction), "unknown"),
            "model_accuracy": METRICS["metrics"][model_key]["accuracy"],
            "currency": "INR",
            "currency_symbol": "₹",
        }
    else:
        predicted_price_inr = round(float(prediction) * USD_TO_INR, 2)
        result = {
            "model_name": MODEL_NAMES[model_key],
            "predicted_price": predicted_price_inr,
            "predicted_price_inr": predicted_price_inr,
            "price_segment": None,
            "model_accuracy": METRICS["metrics"][model_key]["accuracy"],
            "currency": "INR",
            "currency_symbol": "₹",
        }

    if record_history:
        history = read_history()
        history.append(
            {
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "model": model_key,
                "input": payload,
                "result": result,
            }
        )
        write_history(history[-200:])
    return result


@app.route("/", methods=["GET"])
def index():
    return jsonify({"status": "ok", "message": "House Price Prediction API is running."})


@app.route("/predict/<model_key>", methods=["POST"])
def predict_model(model_key):
    if model_key not in MODEL_NAMES:
        return jsonify({"error": "Unknown model endpoint."}), 404
    try:
        payload = request.get_json(force=True)
        return jsonify(run_prediction(model_key, payload))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    except Exception as error:
        return jsonify({"error": f"Internal server error: {error}"}), 500


@app.route("/predict", methods=["POST"])
def predict_all_models():
    """
    Run all algorithms with one request and return best model prediction.
    """
    try:
        payload = request.get_json(force=True)
        # Validate once to provide clear error messages early.
        parse_input(payload)

        model_keys = ["linear", "logistic", "decisiontree", "randomforest"]
        predictions = {key: run_prediction(key, payload, record_history=False) for key in model_keys}

        regression_keys = [key for key in model_keys if predictions[key]["predicted_price"] is not None]
        best_model_key = max(
            regression_keys,
            key=lambda key: float(METRICS["metrics"][key]["accuracy"]),
        )
        best_prediction = predictions[best_model_key]

        combined_result = {
            "model_name": best_prediction["model_name"],
            "best_model_key": best_model_key,
            "predicted_price": best_prediction["predicted_price"],
            "predicted_price_inr": best_prediction.get("predicted_price_inr"),
            "price_segment": predictions["logistic"]["price_segment"],
            "model_accuracy": best_prediction["model_accuracy"],
            "currency": "INR",
            "currency_symbol": "₹",
            "all_predictions": predictions,
        }

        history = read_history()
        history.append(
            {
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "model": "all-models",
                "input": payload,
                "result": combined_result,
            }
        )
        write_history(history[-200:])
        return jsonify(combined_result)
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    except Exception as error:
        return jsonify({"error": f"Internal server error: {error}"}), 500


@app.route("/predict/linear", methods=["POST"])
def predict_linear():
    return predict_model("linear")


@app.route("/predict/logistic", methods=["POST"])
def predict_logistic():
    return predict_model("logistic")


@app.route("/predict/decisiontree", methods=["POST"])
def predict_decisiontree():
    return predict_model("decisiontree")


@app.route("/predict/randomforest", methods=["POST"])
def predict_randomforest():
    return predict_model("randomforest")


@app.route("/metrics", methods=["GET"])
def get_metrics():
    return jsonify(METRICS)


@app.route("/history", methods=["GET"])
def get_history():
    return jsonify(read_history())


@app.route("/upload-dataset", methods=["POST"])
def upload_dataset():
    if "file" not in request.files:
        return jsonify({"error": "Missing file. Use multipart/form-data with key 'file'."}), 400
    file = request.files["file"]
    if not file.filename.lower().endswith(".csv"):
        return jsonify({"error": "Only CSV files are supported."}), 400

    try:
        uploaded = pd.read_csv(file)
        uploaded.columns = [c.strip().lower() for c in uploaded.columns]
        required_cols = {
            "area",
            "bedrooms",
            "bathrooms",
            "floors",
            "parking",
            "location",
            "furnishing status",
            "price",
        }
        if not required_cols.issubset(set(uploaded.columns)):
            return jsonify({"error": f"CSV must contain columns: {sorted(required_cols)}"}), 400
        uploaded.to_csv(DATASET_PATH, index=False)
        return jsonify({"message": "Dataset uploaded successfully. Re-run train_model.py to retrain models."})
    except Exception as error:
        return jsonify({"error": f"Failed to process CSV: {error}"}), 400


@app.route("/report", methods=["GET"])
def download_report():
    history = read_history()
    report_path = MODELS_DIR / "prediction_report.csv"
    pd.DataFrame(history).to_csv(report_path, index=False)
    return jsonify({"records": len(history), "report_path": str(report_path)})


if __name__ == "__main__":
    load_artifacts()
    app.run(host="0.0.0.0", port=5000, debug=True)
else:
    load_artifacts()
