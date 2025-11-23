from flask import Blueprint, request, jsonify, current_app
from app.models import User
from app.utils import generate_token, verify_token, validate_email, validate_password
from datetime import datetime
import json

auth_bp = Blueprint('auth', __name__)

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
        
        # Create user
        user_model = User(current_app.db)
        user, error = user_model.create_user(name, email, password)
        
        if error:
            return jsonify({
                "success": False,
                "message": error
            }), 400
        
        # ✅ STORE IN REDIS FIRST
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
        
        # Generate token
        token = generate_token(user['_id'])
        
        return jsonify({
            "success": True,
            "message": "Account created successfully!",
            "token": token,
            "user": user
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
        
        # Remove password from user data
        user.pop('password', None)
        
        # ✅ STORE IN REDIS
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
                3600,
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