from pymongo import MongoClient

def check_users():
    # Connect to MongoDB
    client = MongoClient('mongodb://localhost:27017/')
    db = client.authapp
    
    # Count users
    count = db.users.count_documents({})
    print(f"👥 Total users in database: {count}")
    
    if count > 0:
        print("\n📋 All Users:")
        print("-" * 50)
        
        # Get all users (hide passwords for security)
        users = db.users.find({}, {'password': 0})
        
        for user in users:
            print(f"Name: {user['name']}")
            print(f"Email: {user['email']}")
            print(f"ID: {user['_id']}")
            print(f"Created: {user.get('created_at', 'N/A')}")
            print("-" * 30)
    else:
        print("❌ No users found in database!")

if __name__ == "__main__":
    check_users()