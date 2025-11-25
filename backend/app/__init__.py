from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from pymongo import MongoClient
from config import Config
import redis
import json
import os
import joblib
from datetime import timedelta
from celery import Celery
from app.email_service import mail  # NEW: Import email service

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Initialize CORS
    CORS(app, resources={
        r"/*": {
            "origins": ["http://localhost:3000", "http://127.0.0.1:3000"],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization", "X-Requested-With"],
            "supports_credentials": True
        }
    })
    
    # JWT Configuration
    app.config['JWT_SECRET_KEY'] = 'your-secret-key-change-in-production'
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=1)
    jwt = JWTManager(app)
    
    # Celery Configuration
    app.config['CELERY_BROKER_URL'] = 'redis://localhost:6379/0'
    app.config['CELERY_RESULT_BACKEND'] = 'redis://localhost:6379/0'
    
    # Initialize Celery
    celery = Celery(
        app.import_name,
        broker=app.config['CELERY_BROKER_URL'],
        backend=app.config['CELERY_RESULT_BACKEND']
    )
    celery.conf.update(app.config)
    
    # Make Celery available to the app
    app.celery = celery
    
    # NEW: Initialize Flask-Mail
    mail.init_app(app)
    
    # MongoDB connection
    try:
        client = MongoClient(
            app.config['MONGO_URI'],
            serverSelectionTimeoutMS=5000
        )
        
        # Test the connection
        client.admin.command('ping')
        
        # ✅ EXPLICITLY SPECIFY THE DATABASE NAME
        app.db = client['authapp']  # or whatever your database name is
        
        print("✅ MongoDB connected successfully to database: authapp")
        
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")
        print("💡 Make sure MongoDB is running and credentials are correct")
        raise e
    
    # Redis connection
    try:
        app.redis_client = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True)
        app.redis_client.ping()
        print("✅ Redis connected successfully")
    except Exception as e:
        print(f"❌ Redis connection failed: {e}")
    
    # Load ML Models
    app.ml_models = {}
    app.ml_encoders = {}
    
    try:
        # Load encoders
        ml_models_path = os.path.join(os.path.dirname(__file__), '..', 'ml_models')
        app.ml_encoders['branch'] = joblib.load(os.path.join(ml_models_path, 'encoders/branch_encoder.pkl'))
        app.ml_encoders['city'] = joblib.load(os.path.join(ml_models_path, 'encoders/city_encoder.pkl'))
        app.ml_encoders['product_line'] = joblib.load(os.path.join(ml_models_path, 'encoders/product_encoder.pkl'))
        
        # Load product models
        product_categories = [
            'electronic_accessories', 'fashion_accessories', 'food_and_beverages',
            'health_and_beauty', 'home_and_lifestyle', 'sports_and_travel'
        ]
        
        for category in product_categories:
            app.ml_models[category] = {
                'qty': joblib.load(os.path.join(ml_models_path, f'product_models/{category}_qty.pkl')),
                'sales': joblib.load(os.path.join(ml_models_path, f'product_models/{category}_sales.pkl'))
            }
        
        print("✅ ML Models loaded successfully!")
        
    except Exception as e:
        print(f"❌ Error loading ML models: {e}")
        print("💡 Make sure ml_models directory exists with encoders and product_models")
    
    # Register blueprints
    from app.routes import auth_bp
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    
    return app