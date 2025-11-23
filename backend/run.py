from app import create_app

app = create_app()

if __name__ == '__main__':
    print("🚀 Starting Flask Server...")
    print("📡 API Base URL: http://localhost:5000")
    print("🔗 MongoDB: localhost:27017/authapp")
    print("🌐 CORS Enabled for: http://localhost:3000")
    print("-" * 50)
    app.run(debug=True, host='0.0.0.0', port=5000)