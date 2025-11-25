import jwt
from datetime import datetime, timedelta
from config import Config
import secrets  # NEW: For OTP generation

def generate_token(user_id):
    payload = {
        'user_id': user_id,
        'exp': datetime.utcnow() + timedelta(days=1),
        'iat': datetime.utcnow()
    }
    return jwt.encode(payload, Config.JWT_SECRET_KEY, algorithm='HS256')

def verify_token(token):
    try:
        payload = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=['HS256'])
        return payload['user_id']
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def validate_email(email):
    return '@' in email and '.' in email and len(email) > 5

def validate_password(password):
    return len(password) >= 6

# NEW: Generate OTP (ONLY ADDITION - NO CHANGES TO EXISTING CODE)
def generate_otp(length=6):
    return ''.join(secrets.choice('0123456789') for _ in range(length))