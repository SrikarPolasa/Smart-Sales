from flask import Flask, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from config import Config
import redis
import json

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
    
        # MongoDB connection
    try:
        client = MongoClient(
            app.config['MONGO_URI'],
            serverSelectionTimeoutMS=5000,
            authSource='authapp'
        )
        
        # Test the connection
        client.admin.command('ping')
        app.db = client.get_database()
        print("✅ MongoDB connected successfully to:", app.config['MONGO_URI'])
        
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
    
    # Register blueprints
    from app.routes import auth_bp
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    
    return app