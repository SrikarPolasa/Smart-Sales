from flask import Blueprint, request, jsonify, current_app
from app.models import User
from app.utils import generate_token, verify_token, validate_email, validate_password, generate_otp
from app.email_service import send_verification_email, send_password_reset_email
from bson import ObjectId
from datetime import datetime, timedelta
import bcrypt
from functools import wraps
import json
import pandas as pd
import warnings

auth_bp = Blueprint('auth', __name__)

# Helper function to safely predict with XGBoost models (handles gpu_id deprecation)
def safe_predict(model, X):
    """
    Safely make predictions with XGBoost models.
    The model wrapper in __init__.py handles gpu_id compatibility.
    """
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        return model.predict(X)

# Token required decorator (for new routes)
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            token = request.headers['Authorization'].split(" ")[1]
        
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            user_id = verify_token(token)
            if not user_id:
                return jsonify({'message': 'Token is invalid!'}), 401
            current_user = current_app.db.users.find_one({"_id": ObjectId(user_id)})
            if not current_user:
                 return jsonify({'message': 'User not found!'}), 401
        except Exception as e:
            return jsonify({'message': 'Token is invalid!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

# YOUR EXISTING ROUTES (unchanged)
@auth_bp.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        "success": True,
        "status": "healthy", 
        "message": "Auth API is running",
        "timestamp": datetime.utcnow().isoformat()
    })

@auth_bp.route('/signup', methods=['POST'])
def signup():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                "success": False,
                "message": "No data provided"
            }), 400
        
        name = data.get('name', '').strip()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        
        # Check required fields
        if not name or not email or not password:
            return jsonify({
                "success": False,
                "message": "All fields are required"
            }), 400
        
        # Validate email
        if not validate_email(email):
            return jsonify({
                "success": False,
                "message": "Please enter a valid email address"
            }), 400
        
        # Validate password
        if not validate_password(password):
            return jsonify({
                "success": False,
                "message": "Password must be at least 6 characters long"
            }), 400
        
        user_model = User(current_app.db)
        existing_user = user_model.find_by_email(email)
        
        if existing_user:
            if existing_user.get('verified'):
                return jsonify({"success": False, "message": "User already exists with this email"}), 400
            else:
                # User exists but not verified - Resend OTP
                otp = generate_otp()
                otp_exp = datetime.utcnow() + timedelta(minutes=10)
                
                current_app.db.users.update_one(
                    {"_id": ObjectId(existing_user["_id"])},
                    {"$set": {"otp": otp, "otp_exp": otp_exp, "name": name, "password": bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')}}
                )
                
                send_verification_email(email, otp)
                
                return jsonify({
                    "success": True, 
                    "message": "Account exists but not verified. A new verification code has been sent.",
                    "email": email
                }), 200

        # Create new user
        user, error = user_model.create_user(name, email, password)
        
        if error:
            return jsonify({
                "success": False,
                "message": error
            }), 400
        
        # Generate OTP for verification
        otp = generate_otp()
        otp_exp = datetime.utcnow() + timedelta(minutes=10)

        # Save OTP to user
        current_app.db.users.update_one(
            {"_id": ObjectId(user["_id"])},
            {"$set": {"otp": otp, "otp_exp": otp_exp}}
        )

        # Send verification email
        send_verification_email(email, otp)
        
        # ✅ YOUR REDIS STORAGE (unchanged flow)
        try:
            user_key = f"user:{user['_id']}"
            user_data_for_redis = {
                "user_id": user['_id'],
                "email": user['email'],
                "name": user.get('name', ''),
                "signup_time": datetime.utcnow().isoformat()
            }
            current_app.redis_client.setex(
                user_key, 
                3600,
                json.dumps(user_data_for_redis)
            )
            print(f"✅ User {user['email']} stored in Redis FIRST during signup")
        except Exception as e:
            print(f"Redis signup error: {e}")
        
        return jsonify({
            "success": True,
            "message": "Account created successfully! Please check your email for verification code.",
            "email": email  # Return email for OTP verification
        }), 201
        
    except Exception as e:
        print(f"Signup error: {e}")
        return jsonify({
            "success": False,
            "message": "Server error during registration"
        }), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                "success": False,
                "message": "No data provided"
            }), 400
        
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        
        # Check required fields
        if not email or not password:
            return jsonify({
                "success": False,
                "message": "Email and password are required"
            }), 400
        
        # Validate email
        if not validate_email(email):
            return jsonify({
                "success": False,
                "message": "Please enter a valid email address"
            }), 400
        
        # Find user
        user_model = User(current_app.db)
        user = user_model.find_by_email(email)
        
        if not user:
            return jsonify({
                "success": False,
                "message": "Invalid email or password"
            }), 400
        
        # Verify password
        if not user_model.verify_password(password, user['password']):
            return jsonify({
                "success": False,
                "message": "Invalid email or password"
            }), 400
        
        # Check if verified
        if not user.get('verified', False):
            return jsonify({"success": False, "message": "Email not verified. Please verify your account."}), 403

        # Remove password from user data
        user.pop('password', None)
        
        # ✅ YOUR REDIS STORAGE (unchanged flow)
        try:
            user_key = f"user:{user['_id']}"
            user_data_for_redis = {
                "user_id": user['_id'],
                "email": user['email'],
                "name": user.get('name', ''),
                "login_time": datetime.utcnow().isoformat()
            }
            current_app.redis_client.setex(
                user_key, 
                86400,
                json.dumps(user_data_for_redis)
            )
            print(f"✅ User {user['email']} stored in Redis")
        except Exception as e:
            print(f"Redis error: {e}")
        
        # Generate token
        token = generate_token(user['_id'])
        
        return jsonify({
            "success": True,
            "message": "Login successful!",
            "token": token,
            "user": user
        }), 200
        
    except Exception as e:
        print(f"Login error: {e}")
        return jsonify({
            "success": False,
            "message": "Server error during login"
        }), 500

# NEW AUTHENTICATION ROUTES
@auth_bp.route('/verify-otp', methods=['POST'])
def verify_otp():
    try:
        data = request.get_json()
        email = data.get('email')
        otp = data.get('otp')

        if not email or not otp:
             return jsonify({"success": False, "message": "Email and OTP are required"}), 400

        user_model = User(current_app.db)
        user = user_model.find_by_email(email)

        if not user:
             return jsonify({"success": False, "message": "User not found"}), 404
        
        # Check OTP
        if user.get('otp') != otp:
             return jsonify({"success": False, "message": "Invalid OTP"}), 400
             
        # Check Expiry
        if user.get('otp_exp') and user.get('otp_exp') < datetime.utcnow():
             return jsonify({"success": False, "message": "OTP has expired"}), 400

        # Mark verified and clear OTP
        current_app.db.users.update_one(
            {"email": email},
            {"$set": {"verified": True}, "$unset": {"otp": "", "otp_exp": ""}}
        )

        # Generate token for auto-login
        token = generate_token(str(user['_id']))

        # ✅ STORE IN REDIS after verification (your flow)
        try:
            user_key = f"user:{user['_id']}"
            user_data_for_redis = {
                "user_id": user['_id'],
                "email": user['email'],
                "name": user.get('name', ''),
                "verified_time": datetime.utcnow().isoformat()
            }
            current_app.redis_client.setex(
                user_key, 
                86400,
                json.dumps(user_data_for_redis)
            )
            print(f"✅ Verified user {user['email']} stored in Redis")
        except Exception as e:
            print(f"Redis verification error: {e}")

        return jsonify({
            "success": True, 
            "message": "Email verified successfully!",
            "token": token,
            "user": {
                "id": str(user['_id']),
                "name": user['name'],
                "email": user['email']
            }
        })
    
    except Exception as e:
        print("Verification error:", e)
        return jsonify({"success": False, "message": "Server error"}), 500

@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    try:
        data = request.get_json()
        email = data.get('email', '').strip().lower()
        
        if not email:
            return jsonify({"success": False, "message": "Email is required"}), 400
            
        user_model = User(current_app.db)
        user = user_model.find_by_email(email)
        
        if not user:
            # Don't reveal that user doesn't exist
            return jsonify({"success": True, "message": "If your email is registered, you will receive a reset code."}), 200
            
        otp = generate_otp()
        otp_exp = datetime.utcnow() + timedelta(minutes=10)
        
        current_app.db.users.update_one(
            {"email": email},
            {"$set": {"otp": otp, "otp_exp": otp_exp}}
        )
        
        send_password_reset_email(email, otp)
        
        return jsonify({"success": True, "message": "If your email is registered, you will receive a reset code."}), 200
        
    except Exception as e:
        print(f"Forgot password error: {e}")
        return jsonify({"success": False, "message": "Server error"}), 500

@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    try:
        data = request.get_json()
        email = data.get('email')
        otp = data.get('otp')
        new_password = data.get('password')
        
        if not email or not otp or not new_password:
            return jsonify({"success": False, "message": "Missing fields"}), 400
            
        if len(new_password) < 6:
            return jsonify({"success": False, "message": "Password must be at least 6 characters"}), 400
            
        user_model = User(current_app.db)
        user = user_model.find_by_email(email)
        
        if not user:
             return jsonify({"success": False, "message": "User not found"}), 404
             
        # Check OTP
        if user.get('otp') != otp:
             return jsonify({"success": False, "message": "Invalid OTP"}), 400
             
        # Check Expiry
        if user.get('otp_exp') and user.get('otp_exp') < datetime.utcnow():
             return jsonify({"success": False, "message": "OTP has expired"}), 400
            
        # Update password and clear OTP
        hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt())
        
        current_app.db.users.update_one(
            {"email": email},
            {"$set": {"password": hashed_password.decode('utf-8')}, "$unset": {"otp": "", "otp_exp": ""}}
        )
        
        return jsonify({"success": True, "message": "Password has been reset successfully. You can now login."}), 200
        
    except Exception as e:
        print(f"Reset password error: {e}")
        return jsonify({"success": False, "message": "Server error"}), 500

@auth_bp.route('/change-password', methods=['POST'])
@token_required
def change_password(current_user):
    try:
        data = request.get_json()
        current_password = data.get('currentPassword')
        new_password = data.get('newPassword')
        
        if not current_password or not new_password:
            return jsonify({"success": False, "message": "Missing fields"}), 400
            
        if not bcrypt.checkpw(current_password.encode('utf-8'), current_user['password'].encode('utf-8')): 
             return jsonify({"success": False, "message": "Incorrect current password"}), 400
             
        if len(new_password) < 6:
             return jsonify({"success": False, "message": "New password must be at least 6 characters"}), 400
             
        hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt())
        
        current_app.db.users.update_one(
            {"_id": current_user["_id"]},
            {"$set": {"password": hashed_password.decode('utf-8')}}
        )
        
        return jsonify({"success": True, "message": "Password changed successfully"}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@auth_bp.route('/delete-account', methods=['DELETE'])
@token_required
def delete_account(current_user):
    try:
        # Delete the user
        result = current_app.db.users.delete_one({"_id": current_user["_id"]})
        
        if result.deleted_count == 1:
            return jsonify({"success": True, "message": "Account deleted successfully"}), 200
        else:
            return jsonify({"success": False, "message": "User not found"}), 404
            
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

# YOUR EXISTING ROUTES (unchanged)
@auth_bp.route('/verify', methods=['GET'])
def verify_token_route():
    try:
        auth_header = request.headers.get('Authorization')
        
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({
                "success": False,
                "message": "No token provided"
            }), 401
        
        token = auth_header.split(' ')[1]
        user_id = verify_token(token)
        
        if not user_id:
            return jsonify({
                "success": False,
                "message": "Invalid or expired token"
            }), 401
        
        # Get user data
        user_model = User(current_app.db)
        user = user_model.find_by_id(user_id)
        
        if not user:
            return jsonify({
                "success": False,
                "message": "User not found"
            }), 404
        
        return jsonify({
            "success": True,
            "user": user
        }), 200
        
    except Exception as e:
        print(f"Token verification error: {e}")
        return jsonify({
            "success": False,
            "message": "Token verification failed"
        }), 401

@auth_bp.route('/profile', methods=['GET'])
def get_profile():
    try:
        auth_header = request.headers.get('Authorization')
        
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({
                "success": False,
                "message": "No token provided"
            }), 401
        
        token = auth_header.split(' ')[1]
        user_id = verify_token(token)
        
        if not user_id:
            return jsonify({
                "success": False,
                "message": "Invalid or expired token"
            }), 401
        
        # Get user data
        user_model = User(current_app.db)
        user = user_model.find_by_id(user_id)
        
        if not user:
            return jsonify({
                "success": False,
                "message": "User not found"
            }), 404
        
        return jsonify({
            "success": True,
            "user": user
        }), 200
        
    except Exception as e:
        print(f"Profile fetch error: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to fetch profile"
        }), 500

@auth_bp.route('/admin/users', methods=['GET'])
def get_all_users():
    try:
        # Get all users (without passwords)
        user_model = User(current_app.db)
        users = user_model.get_all_users()
        
        return jsonify({
            "success": True,
            "count": len(users),
            "users": users
        }), 200
        
    except Exception as e:
        print(f"Error fetching users: {e}")
        return jsonify({
            "success": False,
            "message": f"Error fetching users: {str(e)}"
        }), 500

@auth_bp.route('/test-db', methods=['GET'])
def test_database():
    try:
        # Test database connection and operations
        user_model = User(current_app.db)
        
        # Count users
        user_count = current_app.db.users.count_documents({})
        
        # Get database info
        db_stats = current_app.db.command("dbstats")
        
        return jsonify({
            "success": True,
            "database": "authapp",
            "user_count": user_count,
            "collections": current_app.db.list_collection_names(),
            "db_stats": {
                "collections": db_stats.get('collections', 0),
                "objects": db_stats.get('objects', 0),
                "dataSize": db_stats.get('dataSize', 0)
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Database test failed: {str(e)}"
        }), 500

# YOUR ML ROUTES (COMPLETELY UNCHANGED - KEPT EXACTLY AS IS)
@auth_bp.route('/ml/predict', methods=['POST'])
def predict_sales():
    try:
        # Manual token verification (using your existing verify_token function)
        auth_header = request.headers.get('Authorization')
        
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({"success": False, "error": "No token provided"}), 401
        
        token = auth_header.split(' ')[1]
        current_user_id = verify_token(token)
        
        if not current_user_id:
            return jsonify({"success": False, "error": "Invalid or expired token"}), 401
        
        data = request.get_json()
        print(f"🔍 DEBUG: Prediction request from user {current_user_id}: {data}")
        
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
                "confidence": 0.85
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

        # ✅ Use Celery for async MongoDB storage
        try:
            from celery_worker import store_prediction_async, update_user_activity_async
            
            # Store prediction via Celery (async)
            store_prediction_async.delay(prediction_data)
            
            # Log user activity via Celery (async)
            update_user_activity_async.delay(
                current_user_id, 
                "prediction_made", 
                {
                    "product_line": product_line, 
                    "prediction_id": prediction_data['prediction_id'],
                    "branch": branch,
                    "city": city
                }
            )
            
            print(f"✅ Prediction queued for MongoDB via Celery: {prediction_data['prediction_id']}")
        except Exception as e:
            print(f"⚠️ Celery not available, storing directly: {e}")
            # Fallback: store directly if Celery fails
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
    """Store prediction in MongoDB (fallback if Celery fails)"""
    try:
        current_app.db.predictions.insert_one(prediction_data)
        print(f"✅ Prediction stored in MongoDB: {prediction_data['prediction_id']}")
    except Exception as e:
        print(f"❌ Error storing in MongoDB: {e}")

@auth_bp.route('/ml/predictions/history', methods=['GET'])
def get_prediction_history():
    """Get user's prediction history"""
    try:
        # Manual token verification
        auth_header = request.headers.get('Authorization')
        
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({"success": False, "error": "No token provided"}), 401
        
        token = auth_header.split(' ')[1]
        current_user_id = verify_token(token)
        
        if not current_user_id:
            return jsonify({"success": False, "error": "Invalid or expired token"}), 401
        
        # Get from MongoDB
        predictions = list(current_app.db.predictions.find(
            {"user_id": current_user_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(20))
        
        return jsonify({
            "success": True,
            "predictions": predictions
        })
        
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@auth_bp.route('/ml/health', methods=['GET'])
def ml_health_check():
    """Check ML models health"""
    try:
        model_status = {
            'encoders_loaded': len(current_app.ml_encoders) > 0,
            'models_loaded': len(current_app.ml_models) > 0,
            'available_product_lines': list(current_app.ml_models.keys())
        }
        
        return jsonify({
            "success": True,
            "status": "ML models loaded successfully",
            "model_status": model_status
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"ML health check failed: {str(e)}"
        }), 500

@auth_bp.route('/ml/celery-test', methods=['GET'])
def celery_test():
    """Test Celery integration"""
    try:
        from celery_worker import store_prediction_async
        
        test_data = {
            "user_id": "test_user",
            "prediction_id": f"test_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}",
            "input_features": {"test": "data"},
            "prediction_result": {"test": "result"},
            "timestamp": datetime.utcnow().isoformat(),
            "status": "test"
        }
        
        # Test Celery task
        result = store_prediction_async.delay(test_data)
        
        return jsonify({
            "success": True,
            "message": "Celery task queued successfully",
            "task_id": result.id
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Celery test failed: {str(e)}"
        }), 500

# DEBUG ROUTE - Check what branches the ML model actually knows
@auth_bp.route('/ml/debug-branches', methods=['GET'])
def debug_branches():
    """Check what branches the ML model actually recognizes"""
    try:
        branch_encoder = current_app.ml_encoders['branch']
        city_encoder = current_app.ml_encoders['city']
        product_encoder = current_app.ml_encoders['product_line']
        
        return jsonify({
            "success": True,
            "known_branches": branch_encoder.classes_.tolist(),
            "known_cities": city_encoder.classes_.tolist(),
            "known_product_lines": product_encoder.classes_.tolist()
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})