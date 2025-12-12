from celery import Celery
from pymongo import MongoClient
import redis
import json
import os
from datetime import datetime

# Get URLs from environment variables (Docker) or use localhost (development)
REDIS_URL = os.environ.get('REDIS_URL', 'redis://localhost:6379/0')
MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/')

# Celery configuration
celery = Celery('tasks', broker=REDIS_URL, backend=REDIS_URL)

# MongoDB connection
client = MongoClient(MONGO_URI)
db = client.authapp

@celery.task
def store_prediction_async(prediction_data):
    """Celery task to store prediction in MongoDB asynchronously"""
    try:
        # Store in MongoDB
        db.predictions.insert_one(prediction_data)
        print(f"✅ Celery: Prediction stored in MongoDB - {prediction_data['prediction_id']}")
        
        # Optional: You can also update Redis here if needed
        return True
    except Exception as e:
        print(f"❌ Celery: Error storing prediction: {e}")
        return False

@celery.task
def update_user_activity_async(user_id, activity_type, details):
    """Celery task to update user activity logs"""
    try:
        activity_data = {
            "user_id": user_id,
            "activity_type": activity_type,
            "details": details,
            "timestamp": datetime.utcnow()
        }
        db.user_activities.insert_one(activity_data)
        print(f"✅ Celery: User activity logged - {user_id}")
        return True
    except Exception as e:
        print(f"❌ Celery: Error logging activity: {e}")
        return False