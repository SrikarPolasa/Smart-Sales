try:
    import requests
    import json
except ImportError as e:
    print(f"❌ Missing dependency: {e}")
    print("💡 Run: pip install requests")
    exit(1)

def test_backend():
    base_url = "http://localhost:5000/api/auth"
    
    print("🧪 Testing Backend API Endpoints")
    print("=" * 50)
    
    # Test 1: Health endpoint
    print("1. Testing health endpoint...")
    try:
        response = requests.get(f"{base_url}/health", timeout=5)
        print(f"   ✅ Status: {response.status_code}")
        data = response.json()
        print(f"   📡 Message: {data.get('message', 'N/A')}")
        print(f"   🗄️  Database: {data.get('database', 'N/A')}")
    except requests.exceptions.ConnectionError:
        print("   ❌ Cannot connect to server. Make sure Flask is running on port 5000")
        return
    except Exception as e:
        print(f"   ❌ Health check failed: {e}")
        return
    
    # Test 2: Database connection
    print("\n2. Testing database connection...")
    try:
        response = requests.get(f"{base_url}/test-db", timeout=5)
        print(f"   ✅ Status: {response.status_code}")
        data = response.json()
        if data['success']:
            print(f"   🗄️  Database: {data['database']}")
            print(f"   👥 User count: {data['user_count']}")
            print(f"   📂 Collections: {data['collections']}")
        else:
            print(f"   ❌ Database test failed: {data['message']}")
    except Exception as e:
        print(f"   ❌ Database test failed: {e}")
    
    # Test 3: Signup
    print("\n3. Testing signup endpoint...")
    test_user = {
        "name": "Test User",
        "email": "test@example.com",
        "password": "password123"
    }
    
    token = None
    try:
        response = requests.post(f"{base_url}/signup", json=test_user, timeout=5)
        print(f"   ✅ Status: {response.status_code}")
        data = response.json()
        if data['success']:
            print(f"   ✅ Signup successful!")
            print(f"   👤 User: {data['user']['name']} ({data['user']['email']})")
            token = data['token']
            print(f"   🔑 Token received: {token[:20]}...")
        else:
            print(f"   ℹ️  Signup message: {data['message']}")
            
    except Exception as e:
        print(f"   ❌ Signup test failed: {e}")
    
    # Test 4: Login (if signup failed because user exists)
    if not token:
        print("\n4. Testing login endpoint...")
        login_data = {
            "email": "test@example.com",
            "password": "password123"
        }
        try:
            response = requests.post(f"{base_url}/login", json=login_data, timeout=5)
            print(f"   ✅ Status: {response.status_code}")
            data = response.json()
            if data['success']:
                print(f"   ✅ Login successful!")
                token = data['token']
                print(f"   🔑 Token received: {token[:20]}...")
            else:
                print(f"   ❌ Login failed: {data['message']}")
                print("   💡 Create a user manually first")
                return
        except Exception as e:
            print(f"   ❌ Login test failed: {e}")
            return
    
    # Test 5: Token verification
    if token:
        print("\n5. Testing token verification...")
        try:
            headers = {"Authorization": f"Bearer {token}"}
            response = requests.get(f"{base_url}/verify", headers=headers, timeout=5)
            print(f"   ✅ Status: {response.status_code}")
            data = response.json()
            if data['success']:
                print(f"   ✅ Token verification successful!")
                print(f"   👤 Verified user: {data['user']['name']}")
            else:
                print(f"   ❌ Token verification failed: {data['message']}")
        except Exception as e:
            print(f"   ❌ Token test failed: {e}")
    
    # Test 6: Get all users
    print("\n6. Testing get all users...")
    try:
        response = requests.get(f"{base_url}/admin/users", timeout=5)
        print(f"   ✅ Status: {response.status_code}")
        data = response.json()
        if data['success']:
            print(f"   ✅ Found {data['count']} users in database")
            if data['count'] > 0:
                for user in data['users'][:3]:  # Show first 3 users
                    print(f"      - {user['name']} ({user['email']})")
        else:
            print(f"   ❌ Get users failed: {data['message']}")
    except Exception as e:
        print(f"   ❌ Get users test failed: {e}")
    
    print("\n" + "=" * 50)
    print("🎉 Backend testing completed!")
    print("\n📋 Quick Access URLs:")
    print(f"   Health Check: http://localhost:5000/api/auth/health")
    print(f"   Database Test: http://localhost:5000/api/auth/test-db")
    print(f"   All Users: http://localhost:5000/api/auth/admin/users")

if __name__ == "__main__":
    test_backend()