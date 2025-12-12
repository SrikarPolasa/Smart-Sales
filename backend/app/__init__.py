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
    
    # Celery Configuration - use environment variable for Docker support
    redis_url = os.environ.get('REDIS_URL', 'redis://localhost:6379/0')
    app.config['CELERY_BROKER_URL'] = redis_url
    app.config['CELERY_RESULT_BACKEND'] = redis_url
    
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
    
    # Redis connection - use environment variable for Docker support
    try:
        redis_url = os.environ.get('REDIS_URL', 'redis://localhost:6379/0')
        # Parse redis URL to get host and port
        if redis_url.startswith('redis://'):
            redis_parts = redis_url.replace('redis://', '').split(':')
            redis_host = redis_parts[0]
            redis_port = int(redis_parts[1].split('/')[0]) if len(redis_parts) > 1 else 6379
        else:
            redis_host = 'localhost'
            redis_port = 6379
        app.redis_client = redis.Redis(host=redis_host, port=redis_port, db=0, decode_responses=True)
        app.redis_client.ping()
        print(f"✅ Redis connected successfully to {redis_host}:{redis_port}")
    except Exception as e:
        print(f"❌ Redis connection failed: {e}")
    
    # Load ML Models
    app.ml_models = {}
    app.ml_encoders = {}
    
    # Helper function to fix XGBoost gpu_id attribute issue
    def fix_xgboost_model(model):
        """
        Fix gpu_id attribute for models trained with older XGBoost versions.
        This extracts just the booster and creates a wrapper for predictions.
        """
        import xgboost as xgb
        import numpy as np
        
        try:
            # Get the internal booster (which doesn't have gpu_id issues)
            booster = model.get_booster()
            
            # Get feature names from the booster
            feature_names = booster.feature_names
            
            # Create a minimal wrapper class that only uses the booster for predictions
            class XGBWrapper:
                def __init__(self, booster, feature_names):
                    self._booster = booster
                    self._feature_names = feature_names
                    
                def predict(self, X):
                    # Convert to DMatrix for prediction with feature names
                    if not isinstance(X, xgb.DMatrix):
                        dmatrix = xgb.DMatrix(np.array(X), feature_names=self._feature_names)
                    else:
                        dmatrix = X
                    return self._booster.predict(dmatrix)
                    
                def get_booster(self):
                    return self._booster
            
            return XGBWrapper(booster, feature_names)
            
        except Exception as e:
            print(f"⚠️ Could not wrap model: {e}, using original")
            # Fallback: try to delete gpu_id if it exists
            if hasattr(model, 'gpu_id'):
                try:
                    delattr(model, 'gpu_id')
                except:
                    pass
            return model
    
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
            qty_model = joblib.load(os.path.join(ml_models_path, f'product_models/{category}_qty.pkl'))
            sales_model = joblib.load(os.path.join(ml_models_path, f'product_models/{category}_sales.pkl'))
            
            # Fix gpu_id attribute for XGBoost models
            app.ml_models[category] = {
                'qty': fix_xgboost_model(qty_model),
                'sales': fix_xgboost_model(sales_model)
            }
        
        print("✅ ML Models loaded successfully!")
        
    except Exception as e:
        print(f"❌ Error loading ML models: {e}")
        print("💡 Make sure ml_models directory exists with encoders and product_models")
    
    # Register blueprints
    from app.routes import auth_bp
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    
    return app