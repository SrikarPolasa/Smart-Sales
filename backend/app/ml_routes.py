from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
import json
import pandas as pd
import warnings
from datetime import datetime

ml_bp = Blueprint('ml', __name__)

# Helper function to safely predict with XGBoost models (handles gpu_id deprecation)
def safe_predict(model, X):
    """Safely make predictions with XGBoost models that may have deprecated gpu_id attribute."""
    try:
        if hasattr(model, 'gpu_id'):
            delattr(model, 'gpu_id')
    except Exception:
        pass
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        return model.predict(X)

@ml_bp.route('/api/ml/predict', methods=['POST'])
@jwt_required()
def predict_sales():
    try:
        current_user_id = get_jwt_identity()
        data = request.get_json()

        # Extract and validate input
        product_line = data["product_line"].lower().strip()
        branch = data["branch"].lower().strip()
        city = data["city"].lower().strip()
        unit_price = float(data["unit_price"])
        date = pd.to_datetime(data["date"])

        # Extract date features
        day = date.day
        month = date.month
        weekday = date.weekday()

        # Encode categorical features
        try:
            branch_code = current_app.ml_encoders['branch'].transform([branch])[0]
            city_code = current_app.ml_encoders['city'].transform([city])[0]
            pl_code = current_app.ml_encoders['product_line'].transform([product_line])[0]
        except Exception as e:
            return jsonify({"success": False, "error": f"Invalid Branch/City/Product line: {str(e)}"}), 400

        # Prepare features for model
        X = [[branch_code, city_code, day, month, weekday, unit_price]]
        category_key = product_line.replace(" ", "_")

        # Get predictions
        if category_key not in current_app.ml_models:
            return jsonify({"success": False, "error": "Model not found for this product line"}), 404

        qty_model = current_app.ml_models[category_key]['qty']
        sales_model = current_app.ml_models[category_key]['sales']

        qty_pred = int(safe_predict(qty_model, X)[0])
        sales_pred = float(safe_predict(sales_model, X)[0])

        # Prepare prediction data for storage
        prediction_data = {
            "user_id": current_user_id,
            "prediction_id": f"pred_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}",
            "input_features": {
                "product_line": product_line,
                "branch": branch,
                "city": city,
                "unit_price": unit_price,
                "date": date.isoformat()
            },
            "prediction_result": {
                "predicted_units_sold": qty_pred,
                "predicted_sales_amount": round(sales_pred, 2),
                "confidence": 0.85  # You can calculate this from model if available
            },
            "timestamp": datetime.utcnow().isoformat(),
            "status": "completed"
        }

        # Store in Redis instantly (24-hour TTL)
        redis_key = f"prediction:{current_user_id}:{prediction_data['prediction_id']}"
        current_app.redis_client.setex(
            redis_key, 
            86400,  # 24 hours
            json.dumps(prediction_data)
        )

        # Store in MongoDB permanently
        store_prediction_in_mongodb(prediction_data)

        print(f"✅ Prediction stored in Redis: {redis_key}")
        
        return jsonify({
            "success": True,
            "prediction": prediction_data['prediction_result'],
            "prediction_id": prediction_data['prediction_id'],
            "input_features": prediction_data['input_features']
        })
        
    except Exception as e:
        print(f"❌ Prediction error: {e}")
        return jsonify({"success": False, "error": str(e)}), 500

def store_prediction_in_mongodb(prediction_data):
    """Store prediction in MongoDB"""
    try:
        current_app.db.predictions.insert_one(prediction_data)
        print(f"✅ Prediction stored in MongoDB: {prediction_data['prediction_id']}")
    except Exception as e:
        print(f"❌ Error storing in MongoDB: {e}")

@ml_bp.route('/api/ml/predictions/history', methods=['GET'])
@jwt_required()
def get_prediction_history():
    """Get user's prediction history"""
    try:
        current_user_id = get_jwt_identity()
        
        # Get from MongoDB
        predictions = list(current_app.db.predictions.find(
            {"user_id": current_user_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(10))
        
        return jsonify({
            "success": True,
            "predictions": predictions
        })
        
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500