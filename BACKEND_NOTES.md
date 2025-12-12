# Redis, Celery, MongoDB & Flask - Quick Reference Notes

## 🎯 Your Backend Stack Overview

**Flask** → Web framework (REST API)  
**MongoDB** → Database (stores users, predictions, activity logs)  
**Redis** → Cache + Message Broker (fast storage + Celery communication)  
**Celery** → Background task processor (async email sending, data processing)

---

## 🗄️ MONGODB - Permanent Storage

### What it does:

- **Stores all persistent data** (users, predictions, activity logs)
- **NoSQL database** with JSON-like documents

### Where used:

- **Database**: `authapp`
- **Collections**: `users`, `predictions`, `user_activities`

### Key files:

- `backend/app/__init__.py` - MongoDB connection setup (lines 52-68)
- `backend/app/models.py` - User data models
- `backend/app/routes.py` - All CRUD operations
- `docker-compose.yml` - MongoDB container (port 27017)

### Code example:

```python
# Connection (line 53-62 in __init__.py)
client = MongoClient(app.config['MONGO_URI'])
app.db = client['authapp']

# Usage in routes.py
current_app.db.users.insert_one(user_data)  # Create
current_app.db.users.find_one({"email": email})  # Read
current_app.db.users.update_one({"_id": id}, {"$set": {...}})  # Update
current_app.db.users.delete_one({"_id": id})  # Delete
```

### When used:

- **Signup**: Store new user
- **Login**: Verify credentials
- **Predictions**: Store ML results permanently
- **User activities**: Log user actions

---

## ⚡ REDIS - Fast Cache & Message Broker

### What it does:

1. **Cache** - Fast temporary storage (faster than MongoDB)
2. **Message Broker** - Communicates between Flask and Celery workers

### Where used:

- **Port**: 6379
- **Database**: db=0

### Key files:

- `backend/app/__init__.py` - Redis connection (lines 72-77)
- `backend/app/routes.py` - Caching user sessions and predictions
- `backend/celery_worker.py` - Celery uses Redis as broker
- `docker-compose.yml` - Redis container

### Code example:

```python
# Connection (line 73 in __init__.py)
app.redis_client = redis.Redis(host='localhost', port=6379, db=0)

# Cache user sessions (lines 139-143 in routes.py)
user_data = {"user_id": user['_id'], "email": user['email']}
current_app.redis_client.setex(
    f"user:{user_id}",  # Key
    3600,               # Expire in 1 hour
    json.dumps(user_data)  # Value
)

# Cache predictions (lines 641-646 in routes.py)
current_app.redis_client.setex(
    f"prediction:{user_id}:{prediction_id}",
    86400,  # 24 hours
    json.dumps(prediction_data)
)
```

### When used:

- **Signup/Login**: Cache user session for 1-24 hours
- **Predictions**: Store ML results instantly (24h TTL)
- **Celery**: Queue background tasks

### Why Redis?

- **Super fast** - In-memory storage (microseconds)
- **Auto-expire** - Data auto-deletes after TTL
- **Reduces database load** - Fewer MongoDB queries

---

## 🔄 CELERY - Background Task Queue

### What it does:

- **Runs tasks asynchronously** without blocking the API
- **Sends emails** in background
- **Stores predictions** to MongoDB without slowing response

### How it works:

```
1. Flask API receives request
2. Creates task & sends to Redis queue
3. Celery worker picks task from Redis
4. Worker executes task in background
5. Flask API responds immediately (doesn't wait)
```

### Key files:

- `backend/celery_worker.py` - Where tasks are defined
- `backend/app/__init__.py` - Celery configuration (lines 33-46)
- `backend/app/routes.py` - Where tasks are triggered

### Defined tasks (in celery_worker.py):

```python
@celery.task
def store_prediction_async(prediction_data):
    # Stores prediction in MongoDB (line 15-26)
    db.predictions.insert_one(prediction_data)

@celery.task
def update_user_activity_async(user_id, activity_type, details):
    # Logs user activity (line 29-43)
    db.user_activities.insert_one(activity_data)
```

### How to trigger tasks (in routes.py):

```python
# Import tasks (line 650)
from celery_worker import store_prediction_async, update_user_activity_async

# Trigger async task (line 653)
store_prediction_async.delay(prediction_data)

# Trigger activity log (line 656-665)
update_user_activity_async.delay(user_id, "prediction_made", details)
```

### When used:

- **ML Predictions**: Store results in background (lines 649-667 in routes.py)
- **Email sending**: OTP emails (via Flask-Mail, but could be Celery)
- **Activity logging**: User actions

### Why Celery?

- **Non-blocking** - API responds instantly
- **Scalable** - Run multiple workers
- **Reliable** - Tasks retry on failure

---

## 🌐 FLASK - Web Framework

### What it does:

- **Creates REST API** endpoints
- **Handles HTTP requests** from frontend
- **Coordinates** MongoDB, Redis, Celery

### Key files:

- `backend/run.py` - App entry point
- `backend/app/__init__.py` - App initialization
- `backend/app/routes.py` - API endpoints
- `backend/config.py` - Settings

### Main features:

- **CORS** - Allow frontend on port 3000
- **JWT Auth** - Token-based authentication
- **Blueprints** - Organized routes (`/api/auth/*`)

### API Endpoints structure:

```
/api/auth/signup          - Create user → MongoDB + Redis
/api/auth/login           - Verify user → MongoDB + Redis
/api/auth/verify-otp      - Verify email → MongoDB + Redis
/api/auth/ml/predict      - ML prediction → Redis + Celery → MongoDB
/api/auth/ml/predictions/history - Get history → MongoDB
```

---

## 📊 DATA FLOW EXAMPLE: ML Prediction

```
1. Frontend sends prediction request
   ↓
2. Flask receives POST /api/auth/ml/predict
   ↓
3. Flask loads ML model & makes prediction
   ↓
4. Flask stores result in Redis INSTANTLY (fast cache)
   ↓
5. Flask queues Celery task to store in MongoDB
   ↓
6. Flask returns response to frontend (fast!)
   ↓
7. Celery worker picks task from Redis queue
   ↓
8. Worker stores prediction in MongoDB (background)
```

**Result**: User gets instant response, data saved permanently later!

---

## 🚀 How to Run Everything

### Start services (Docker):

```bash
docker-compose up  # Starts Redis + MongoDB
```

### Start Flask API:

```bash
cd backend
python run.py  # Port 5000
```

### Start Celery worker:

```bash
cd backend
celery -A celery_worker.celery worker --loglevel=info
```

---

## 🔑 Key Configuration Files

**docker-compose.yml**:

- Redis on port **6379**
- MongoDB on port **27017**

**backend/config.py**:

- MongoDB URI: `mongodb://appuser:apppassword123@localhost:27017/authapp`
- Email settings (Gmail SMTP)

**backend/app/**init**.py**:

- Celery broker: `redis://localhost:6379/0`
- Celery backend: `redis://localhost:6379/0`

---

## 💡 Quick Summary

| Tech        | Purpose            | Speed | Storage   |
| ----------- | ------------------ | ----- | --------- |
| **Flask**   | API framework      | N/A   | N/A       |
| **MongoDB** | Permanent database | Slow  | Forever   |
| **Redis**   | Cache + Queue      | FAST  | 1-24h TTL |
| **Celery**  | Background tasks   | N/A   | N/A       |

**Flow**: Flask → Redis (cache) → Celery → MongoDB (permanent)
