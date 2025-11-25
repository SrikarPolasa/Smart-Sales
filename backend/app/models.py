from bson import ObjectId
import bcrypt
from datetime import datetime

class User:
    def __init__(self, db):
        self.collection = db.users
    
    def create_user(self, name, email, password):
        # Check if user already exists
        if self.collection.find_one({"email": email}):
            return None, "User already exists with this email"
        
        # Hash password
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        
        # Create user document WITH NEW FIELDS
        user_data = {
            "name": name,
            "email": email,
            "password": hashed_password.decode('utf-8'),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "verified": False,  # NEW: Email verification status
            "otp": None,       # NEW: For OTP verification
            "otp_exp": None    # NEW: OTP expiration
        }
        
        result = self.collection.insert_one(user_data)
        user_data['_id'] = str(result.inserted_id)
        
        # Remove password from returned data
        user_data.pop('password', None)
        return user_data, None
    
    def find_by_email(self, email):
        user = self.collection.find_one({"email": email})
        if user:
            user['_id'] = str(user['_id'])
        return user
    
    def verify_password(self, plain_password, hashed_password):
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    
    def find_by_id(self, user_id):
        try:
            user = self.collection.find_one({"_id": ObjectId(user_id)})
            if user:
                user['_id'] = str(user['_id'])
                user.pop('password', None)
            return user
        except:
            return None
    
    def get_all_users(self):
        users = list(self.collection.find({}, {'password': 0}))
        for user in users:
            user['_id'] = str(user['_id'])
        return users