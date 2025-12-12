# SMART SALES - SYSTEM ARCHITECTURE DIAGRAM

## 1. HIGH-LEVEL ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────────────┐
│                            USER BROWSER                                 │
│                         (Client Interface)                              │
└────────────────┬────────────────────────────────────────────────────────┘
                 │
                 │ HTTP Requests
                 │ (Port 3000)
                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         REACT FRONTEND                                  │
│  ┌──────────────┬──────────────┬──────────────┬──────────────────┐    │
│  │    Home      │    Login     │   Signup     │    Dashboard     │    │
│  └──────────────┴──────────────┴──────────────┴──────────────────┘    │
│  ┌──────────────┬──────────────┬──────────────┬──────────────────┐    │
│  │ Prediction   │  Analytics   │   Profile    │  Account Settings│    │
│  └──────────────┴──────────────┴──────────────┴──────────────────┘    │
│                                                                         │
│                   AuthContext (Global State)                           │
│                   React Router (Navigation)                            │
└────────────────┬────────────────────────────────────────────────────────┘
                 │
                 │ REST API Calls
                 │ JWT Token in Headers
                 │ (Port 5000)
                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         FLASK BACKEND                                   │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │                     API ROUTES (routes.py)                      │   │
│  │  /signup  /login  /verify-otp  /ml/predict  /profile  etc.    │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────┬──────────────┬──────────────┬───────────────────┐   │
│  │  JWT Auth   │  CORS Config │  ML Models   │  Email Service    │   │
│  └─────────────┴──────────────┴──────────────┴───────────────────┘   │
│                                                                         │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │                   BUSINESS LOGIC LAYER                         │   │
│  │  • Token Verification      • Password Hashing (bcrypt)         │   │
│  │  • OTP Generation          • ML Predictions                    │   │
│  │  • Data Validation         • Feature Encoding                  │   │
│  └────────────────────────────────────────────────────────────────┘   │
└────┬──────────────┬────────────────────┬──────────────────┬───────────┘
     │              │                    │                  │
     │              │                    │                  │
     ▼              ▼                    ▼                  ▼
┌─────────┐   ┌──────────┐      ┌──────────────┐   ┌────────────────┐
│ MongoDB │   │  Redis   │      │ ML Models    │   │ Celery Worker  │
│(Permanent)  │ (Cache)  │      │  (6 Product  │   │ (Background)   │
│ Storage │   │ Storage  │      │  Categories) │   │    Tasks       │
└─────────┘   └──────────┘      └──────────────┘   └────────────────┘
     │              │                    │                  │
     │              │                    │                  │
     └──────────────┴────────────────────┴──────────────────┘
                            │
                    ┌───────▼──────────┐
                    │  Email Service   │
                    │  (SMTP/Gmail)    │
                    └──────────────────┘
```

---

## 2. COMPLETE SYSTEM ARCHITECTURE (DETAILED)

```
                              ┌─────────────────────────┐
                              │      USER DEVICE        │
                              │   (Web Browser)         │
                              └───────────┬─────────────┘
                                          │
                                          │ HTTP(S)
                                          │
                    ┌─────────────────────▼──────────────────────┐
                    │                                             │
                    │         FRONTEND LAYER (React)              │
                    │         Port: 3000                          │
                    │                                             │
                    │  ┌───────────────────────────────────────┐ │
                    │  │         COMPONENTS                    │ │
                    │  │                                       │ │
                    │  │  • Home.jsx                          │ │
                    │  │  • Login.jsx / Signup.jsx           │ │
                    │  │  • VerifyOtp.jsx                    │ │
                    │  │  • Dashboard.jsx                     │ │
                    │  │  • LuxPrediction.jsx  (ML UI)       │ │
                    │  │  • SalesAnalytics.jsx               │ │
                    │  │  • ProfileSettings.jsx              │ │
                    │  │  • Navbar.jsx / Sidebar.jsx         │ │
                    │  └───────────────────────────────────────┘ │
                    │                                             │
                    │  ┌───────────────────────────────────────┐ │
                    │  │    GLOBAL STATE MANAGEMENT            │ │
                    │  │  • AuthContext (User State)          │ │
                    │  │  • React Router (Navigation)         │ │
                    │  │  • LocalStorage (Token Storage)      │ │
                    │  └───────────────────────────────────────┘ │
                    │                                             │
                    └────────────────┬────────────────────────────┘
                                     │
                                     │ REST API Calls
                                     │ Authorization: Bearer <JWT>
                                     │
                    ┌────────────────▼────────────────────────────┐
                    │                                             │
                    │       BACKEND LAYER (Flask/Python)          │
                    │       Port: 5000                            │
                    │                                             │
                    │  ┌───────────────────────────────────────┐ │
                    │  │      APP INITIALIZATION               │ │
                    │  │      (__init__.py)                    │ │
                    │  │                                       │ │
                    │  │  ✓ Flask App Setup                   │ │
                    │  │  ✓ CORS Configuration                │ │
                    │  │  ✓ JWT Manager Init                  │ │
                    │  │  ✓ Database Connections              │ │
                    │  │  ✓ ML Models Loading                 │ │
                    │  │  ✓ Celery Configuration              │ │
                    │  │  ✓ Email Service Init                │ │
                    │  └───────────────────────────────────────┘ │
                    │                                             │
                    │  ┌───────────────────────────────────────┐ │
                    │  │         API ENDPOINTS                 │ │
                    │  │         (routes.py)                   │ │
                    │  │                                       │ │
                    │  │  Authentication Routes:               │ │
                    │  │  • POST /api/auth/signup             │ │
                    │  │  • POST /api/auth/login              │ │
                    │  │  • POST /api/auth/verify-otp         │ │
                    │  │  • POST /api/auth/forgot-password    │ │
                    │  │  • POST /api/auth/reset-password     │ │
                    │  │  • GET  /api/auth/profile            │ │
                    │  │                                       │ │
                    │  │  ML Prediction Routes:                │ │
                    │  │  • POST /api/auth/ml/predict         │ │
                    │  │  • GET  /api/auth/ml/predictions/    │ │
                    │  │         history                       │ │
                    │  │  • GET  /api/auth/ml/health          │ │
                    │  └───────────────────────────────────────┘ │
                    │                                             │
                    │  ┌───────────────────────────────────────┐ │
                    │  │      BUSINESS LOGIC LAYER             │ │
                    │  │                                       │ │
                    │  │  • models.py (User Model)            │ │
                    │  │  • utils.py (JWT, OTP, Validation)   │ │
                    │  │  • email_service.py (Emails)         │ │
                    │  └───────────────────────────────────────┘ │
                    │                                             │
                    └──┬────────┬──────────┬──────────┬──────────┘
                       │        │          │          │
                       │        │          │          │
    ┌──────────────────▼──┐  ┌─▼────────┐ ▼          ▼
    │                     │  │          │ │          │
    │   DATABASE LAYER    │  │  CACHE   │ │   ML     │   TASK QUEUE
    │                     │  │  LAYER   │ │  LAYER   │
    │                     │  │          │ │          │
    │  ┌───────────────┐ │  │ ┌──────┐ │ │ ┌──────┐ │  ┌──────────────┐
    │  │   MongoDB     │ │  │ │Redis │ │ │ │Models│ │  │    Celery    │
    │  │  Port: 27017  │ │  │ │ Port │ │ │ │      │ │  │    Worker    │
    │  │               │ │  │ │ 6379 │ │ │ │.pkl  │ │  │              │
    │  │ Collections:  │ │  │ │      │ │ │ │files │ │  │ Tasks:       │
    │  │               │ │  │ │Keys: │ │ │ │      │ │  │              │
    │  │ • users       │ │  │ │user: │ │ │ │6 Cat.│ │  │• store_      │
    │  │ • predictions │ │  │ │pred: │ │ │ │      │ │  │  prediction  │
    │  │ • user_       │ │  │ │      │ │ │ │Qty + │ │  │• log_user_   │
    │  │   activities  │ │  │ │TTL:  │ │ │ │Sales │ │  │  activity    │
    │  │               │ │  │ │24hrs │ │ │ │Models│ │  │              │
    │  └───────────────┘ │  │ └──────┘ │ │ └──────┘ │  └──────────────┘
    │                     │  │          │ │          │
    └─────────────────────┘  └──────────┘ └──────────┘
                                                │
                                                │
                                        ┌───────▼────────┐
                                        │ Email Service  │
                                        │ (SMTP Gmail)   │
                                        │ Port: 587      │
                                        └────────────────┘
```

---

## 3. DATA FLOW ARCHITECTURE

### A) USER SIGNUP & VERIFICATION FLOW

```
┌──────────┐         ┌──────────┐         ┌──────────┐         ┌──────────┐
│  User    │         │  React   │         │  Flask   │         │ MongoDB  │
│ Browser  │         │ Frontend │         │ Backend  │         │ Database │
└────┬─────┘         └────┬─────┘         └────┬─────┘         └────┬─────┘
     │                    │                    │                    │
     │  1. Fill Signup    │                    │                    │
     │     Form           │                    │                    │
     ├───────────────────>│                    │                    │
     │                    │                    │                    │
     │                    │ 2. POST /signup    │                    │
     │                    ├───────────────────>│                    │
     │                    │   {name, email,    │                    │
     │                    │    password}       │                    │
     │                    │                    │                    │
     │                    │                    │ 3. Validate Data   │
     │                    │                    │    Hash Password   │
     │                    │                    │                    │
     │                    │                    │ 4. Create User     │
     │                    │                    ├───────────────────>│
     │                    │                    │   INSERT user      │
     │                    │                    │   verified=false   │
     │                    │                    │<───────────────────┤
     │                    │                    │   user_id          │
     │                    │                    │                    │
     │                    │                    │ 5. Generate OTP    │
     │                    │                    │    (123456)        │
     │                    │                    │                    │
     │                    │                    │ 6. Save OTP        │
     │                    │                    ├───────────────────>│
     │                    │                    │   UPDATE user      │
     │                    │                    │   SET otp, otp_exp │
     │                    │                    │                    │
     │                    │                    │ 7. Send Email      │
     │                    │                    ├─────────────────┐  │
     │                    │                    │   SMTP: OTP     │  │
     │                    │                    │<────────────────┘  │
     │                    │                    │                    │
     │                    │ 8. Success Response│                    │
     │                    │<───────────────────┤                    │
     │                    │   {success: true}  │                    │
     │                    │                    │                    │
     │  9. "Check Email"  │                    │                    │
     │<───────────────────┤                    │                    │
     │                    │                    │                    │
     │ 10. Receive Email  │                    │                    │
     │     with OTP       │                    │                    │
     │<───────────────────┘                    │                    │
     │                    │                    │                    │
     │ 11. Enter OTP      │                    │                    │
     ├───────────────────>│                    │                    │
     │                    │ 12. POST /verify-  │                    │
     │                    │     otp            │                    │
     │                    ├───────────────────>│                    │
     │                    │   {email, otp}     │                    │
     │                    │                    │ 13. Verify OTP     │
     │                    │                    ├───────────────────>│
     │                    │                    │   FIND user        │
     │                    │                    │   CHECK otp match  │
     │                    │                    │<───────────────────┤
     │                    │                    │                    │
     │                    │                    │ 14. Update User    │
     │                    │                    ├───────────────────>│
     │                    │                    │   SET verified=true│
     │                    │                    │   UNSET otp        │
     │                    │                    │                    │
     │                    │                    │ 15. Generate JWT   │
     │                    │                    │     Token          │
     │                    │                    │                    │
     │                    │ 16. Return Token   │                    │
     │                    │<───────────────────┤                    │
     │                    │   {token, user}    │                    │
     │                    │                    │                    │
     │ 17. Auto Login     │                    │                    │
     │     Redirect to    │                    │                    │
     │     Dashboard      │                    │                    │
     │<───────────────────┤                    │                    │
     │                    │                    │                    │
```

### B) ML PREDICTION FLOW (MOST IMPORTANT)

```
┌─────────┐   ┌─────────┐   ┌─────────┐   ┌──────┐   ┌────────┐   ┌────────┐
│  User   │   │ React   │   │ Flask   │   │Redis │   │MongoDB │   │ Celery │
│ Browser │   │Frontend │   │ Backend │   │      │   │        │   │ Worker │
└────┬────┘   └────┬────┘   └────┬────┘   └───┬──┘   └───┬────┘   └───┬────┘
     │             │             │            │          │            │
     │ 1. Fill     │             │            │          │            │
     │ Prediction  │             │            │          │            │
     │ Form        │             │            │          │            │
     ├────────────>│             │            │          │            │
     │  • Product  │             │            │          │            │
     │  • Branch   │             │            │          │            │
     │  • City     │             │            │          │            │
     │  • Price    │             │            │          │            │
     │  • Date     │             │            │          │            │
     │             │             │            │          │            │
     │             │ 2. POST     │            │          │            │
     │             │ /ml/predict │            │          │            │
     │             ├────────────>│            │          │            │
     │             │ + JWT Token │            │          │            │
     │             │             │            │          │            │
     │             │             │ 3. Verify  │          │            │
     │             │             │    Token   │          │            │
     │             │             │            │          │            │
     │             │             │ 4. Extract │          │            │
     │             │             │    Features│          │            │
     │             │             │  • day=1   │          │            │
     │             │             │  • month=12│          │            │
     │             │             │  • weekday │          │            │
     │             │             │            │          │            │
     │             │             │ 5. Encode  │          │            │
     │             │             │    Values  │          │            │
     │             │             │  branch→0  │          │            │
     │             │             │  city→2    │          │            │
     │             │             │            │          │            │
     │             │             │ 6. Load ML │          │            │
     │             │             │    Models  │          │            │
     │             │             │  (6 cat.)  │          │            │
     │             │             │            │          │            │
     │             │             │ 7. Predict │          │            │
     │             │             │    Qty: 5  │          │            │
     │             │             │    Sales:  │          │            │
     │             │             │    $245.50 │          │            │
     │             │             │            │          │            │
     │             │             │ 8. Store   │          │            │
     │             │             │    in Redis├─────────>│            │
     │             │             │    (Fast)  │  SET key │            │
     │             │             │            │  TTL 24h │            │
     │             │             │            │<─────────┤            │
     │             │             │            │          │            │
     │             │             │ 9. Queue   │          │            │
     │             │             │    Celery  │          │            │
     │             │             │    Task    ├──────────┼───────────>│
     │             │             │            │          │            │
     │             │             │            │          │  10. Save  │
     │             │             │            │          │<───────────┤
     │             │             │            │          │  INSERT    │
     │             │             │            │          │  prediction│
     │             │             │            │          │            │
     │             │  11. Return │            │          │            │
     │             │<────────────┤            │          │            │
     │             │  Prediction │            │          │            │
     │             │  Result     │            │          │            │
     │             │             │            │          │            │
     │ 12. Display │             │            │          │            │
     │<────────────┤             │            │          │            │
     │  "Units: 5" │             │            │          │            │
     │  "Sales:    │             │            │          │            │
     │  $245.50"   │             │            │          │            │
     │             │             │            │          │            │
```

---

## 4. TECHNOLOGY STACK DIAGRAM

```
┌────────────────────────────────────────────────────────────────────┐
│                        PRESENTATION LAYER                          │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  React 18         React Router      TailwindCSS      Axios         │
│  (UI Library)     (Navigation)      (Styling)        (HTTP)        │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
                                  │
                                  │ REST API
                                  │ JSON
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│                        APPLICATION LAYER                           │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  Flask 2.x        Flask-CORS     Flask-JWT       Flask-Mail        │
│  (Web Framework)  (Cross-Origin) (Auth)          (Emails)          │
│                                                                    │
│  Python 3.x       Bcrypt         PyJWT           Pandas            │
│  (Language)       (Password)     (Tokens)        (Data)            │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    │             │             │
                    ▼             ▼             ▼
┌──────────────┐  ┌────────────┐  ┌──────────────────────┐
│ DATA LAYER   │  │ CACHE      │  │ ML LAYER             │
├──────────────┤  ├────────────┤  ├──────────────────────┤
│              │  │            │  │                      │
│  MongoDB     │  │  Redis     │  │  Scikit-learn        │
│  (NoSQL DB)  │  │  (In-Mem)  │  │  (ML Library)        │
│              │  │            │  │                      │
│  PyMongo     │  │  redis-py  │  │  Joblib              │
│  (Driver)    │  │  (Client)  │  │  (Model Persist)     │
│              │  │            │  │                      │
└──────────────┘  └────────────┘  │  NumPy, Pandas       │
                                  │  (Data Processing)   │
                                  │                      │
                                  └──────────────────────┘
                                              │
                                              ▼
                                  ┌──────────────────────┐
                                  │   TASK QUEUE LAYER   │
                                  ├──────────────────────┤
                                  │                      │
                                  │  Celery              │
                                  │  (Async Tasks)       │
                                  │                      │
                                  │  Redis               │
                                  │  (Broker/Backend)    │
                                  │                      │
                                  └──────────────────────┘
```

---

## 5. SECURITY ARCHITECTURE

```
┌────────────────────────────────────────────────────────────────────┐
│                        SECURITY LAYERS                             │
└────────────────────────────────────────────────────────────────────┘

Layer 1: FRONTEND SECURITY
┌─────────────────────────────────────────────────────────────┐
│  • JWT Token stored in localStorage                         │
│  • Token included in Authorization header                   │
│  • Protected routes check authentication                    │
│  • Input validation before sending to backend              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
Layer 2: TRANSPORT SECURITY
┌─────────────────────────────────────────────────────────────┐
│  • HTTPS (in production)                                    │
│  • CORS configuration (whitelist origins)                   │
│  • Content-Type validation                                  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
Layer 3: API SECURITY
┌─────────────────────────────────────────────────────────────┐
│  • JWT Token Verification                                   │
│  • Token expiration check (24 hours)                        │
│  • @token_required decorator for protected routes          │
│  • Email and password validation                            │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
Layer 4: DATA SECURITY
┌─────────────────────────────────────────────────────────────┐
│  • Password hashing with bcrypt (salt rounds)              │
│  • Passwords never stored in plain text                     │
│  • OTP with 10-minute expiration                           │
│  • Secure OTP generation (secrets module)                   │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
Layer 5: DATABASE SECURITY
┌─────────────────────────────────────────────────────────────┐
│  • MongoDB authentication                                   │
│  • Password field excluded from queries                     │
│  • Redis TTL for automatic data expiry                     │
│  • Environment variables for credentials                    │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. DEPLOYMENT ARCHITECTURE (DOCKER)

```
┌────────────────────────────────────────────────────────────────┐
│                      HOST MACHINE                              │
│                      (Windows/Linux/Mac)                       │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │            Docker Compose (Orchestration)                │ │
│  │                                                          │ │
│  │  ┌─────────────────┐        ┌─────────────────┐        │ │
│  │  │                 │        │                 │        │ │
│  │  │  Redis Container│        │ MongoDB Container│       │ │
│  │  │                 │        │                 │        │ │
│  │  │  Image:         │        │  Image:         │        │ │
│  │  │  redis:alpine   │        │  mongo:latest   │        │ │
│  │  │                 │        │                 │        │ │
│  │  │  Port: 6379     │        │  Port: 27017    │        │ │
│  │  │                 │        │                 │        │ │
│  │  │  Volume:        │        │  Volume:        │        │ │
│  │  │  redis_data     │        │  mongodb_data   │        │ │
│  │  │                 │        │                 │        │ │
│  │  └─────────────────┘        └─────────────────┘        │ │
│  │                                                          │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │           Native Processes (Outside Docker)              │ │
│  │                                                          │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │ │
│  │  │              │  │              │  │              │  │ │
│  │  │ Flask Server │  │Celery Worker │  │React Dev Svr │  │ │
│  │  │              │  │              │  │              │  │ │
│  │  │ Port: 5000   │  │ Background   │  │ Port: 3000   │  │ │
│  │  │              │  │ Tasks        │  │              │  │ │
│  │  │              │  │              │  │              │  │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │ │
│  │                                                          │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                │
└────────────────────────────────────────────────────────────────┘
                              │
                              │ Internet
                              ▼
                    ┌──────────────────┐
                    │  Gmail SMTP      │
                    │  (Email Service) │
                    │  Port: 587       │
                    └──────────────────┘
```

---

## 7. MACHINE LEARNING ARCHITECTURE

```
┌────────────────────────────────────────────────────────────────────┐
│                    ML PREDICTION PIPELINE                          │
└────────────────────────────────────────────────────────────────────┘

                        USER INPUT
                            │
                    ┌───────▼────────┐
                    │  Raw Features  │
                    │                │
                    │ • Product Line │
                    │ • Branch       │
                    │ • City         │
                    │ • Unit Price   │
                    │ • Date         │
                    └───────┬────────┘
                            │
                    ┌───────▼────────────┐
                    │  PREPROCESSING     │
                    │                    │
                    │ Date Parsing:      │
                    │ • day              │
                    │ • month            │
                    │ • weekday          │
                    └───────┬────────────┘
                            │
                    ┌───────▼────────────┐
                    │  ENCODING          │
                    │                    │
                    │ LabelEncoders:     │
                    │ • branch_encoder   │
                    │ • city_encoder     │
                    │ • product_encoder  │
                    │                    │
                    │ Text → Numbers     │
                    └───────┬────────────┘
                            │
                    ┌───────▼────────────┐
                    │  FEATURE VECTOR    │
                    │                    │
                    │ [branch_code,      │
                    │  city_code,        │
                    │  day,              │
                    │  month,            │
                    │  weekday,          │
                    │  unit_price]       │
                    └───────┬────────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
        ┌───────▼────────┐      ┌──────▼────────┐
        │  QTY MODEL     │      │  SALES MODEL  │
        │                │      │               │
        │ Random Forest  │      │ Random Forest │
        │ Regressor      │      │ Regressor     │
        │                │      │               │
        │ Input: [6]     │      │ Input: [6]    │
        │ Output: [1]    │      │ Output: [1]   │
        └───────┬────────┘      └──────┬────────┘
                │                       │
                └───────────┬───────────┘
                            │
                    ┌───────▼──────────┐
                    │  PREDICTIONS     │
                    │                  │
                    │ • Units Sold: 5  │
                    │ • Sales: $245.50 │
                    └──────────────────┘


PRODUCT CATEGORIES (6):
┌─────────────────────────────────────┐
│ 1. Electronic Accessories           │
│    • qty model + sales model        │
├─────────────────────────────────────┤
│ 2. Fashion Accessories              │
│    • qty model + sales model        │
├─────────────────────────────────────┤
│ 3. Food and Beverages               │
│    • qty model + sales model        │
├─────────────────────────────────────┤
│ 4. Health and Beauty                │
│    • qty model + sales model        │
├─────────────────────────────────────┤
│ 5. Home and Lifestyle               │
│    • qty model + sales model        │
├─────────────────────────────────────┤
│ 6. Sports and Travel                │
│    • qty model + sales model        │
└─────────────────────────────────────┘

Total Models: 6 × 2 = 12 models
```

---

## 8. DATABASE SCHEMA ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                          MONGODB                                │
│                      Database: authapp                          │
└─────────────────────────────────────────────────────────────────┘

Collection: users
┌───────────────────────────────────────────────────────────────┐
│ {                                                             │
│   "_id": ObjectId("..."),                                    │
│   "name": String,                                            │
│   "email": String (unique index),                           │
│   "password": String (bcrypt hashed),                       │
│   "verified": Boolean,                                       │
│   "otp": String | null,                                     │
│   "otp_exp": DateTime | null,                               │
│   "created_at": DateTime,                                    │
│   "updated_at": DateTime                                     │
│ }                                                             │
└───────────────────────────────────────────────────────────────┘

Collection: predictions
┌───────────────────────────────────────────────────────────────┐
│ {                                                             │
│   "user_id": String,                                         │
│   "prediction_id": String,                                   │
│   "input_features": {                                        │
│     "product_line": String,                                  │
│     "branch": String,                                        │
│     "city": String,                                          │
│     "unit_price": Number,                                    │
│     "date": DateTime                                         │
│   },                                                          │
│   "prediction_result": {                                     │
│     "predicted_units_sold": Integer,                         │
│     "predicted_sales_amount": Float,                         │
│     "confidence": Float                                      │
│   },                                                          │
│   "timestamp": DateTime,                                     │
│   "status": String                                           │
│ }                                                             │
└───────────────────────────────────────────────────────────────┘

Collection: user_activities
┌───────────────────────────────────────────────────────────────┐
│ {                                                             │
│   "user_id": String,                                         │
│   "activity_type": String,                                   │
│   "details": Object,                                         │
│   "timestamp": DateTime                                      │
│ }                                                             │
└───────────────────────────────────────────────────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│                            REDIS                                │
│                      In-Memory Key-Value Store                  │
└─────────────────────────────────────────────────────────────────┘

Key Pattern: user:{user_id}
┌───────────────────────────────────────────────────────────────┐
│ Value: JSON String                                            │
│ {                                                             │
│   "user_id": String,                                         │
│   "email": String,                                           │
│   "name": String,                                            │
│   "login_time": DateTime                                     │
│ }                                                             │
│ TTL: 86400 seconds (24 hours)                                │
└───────────────────────────────────────────────────────────────┘

Key Pattern: prediction:{user_id}:{prediction_id}
┌───────────────────────────────────────────────────────────────┐
│ Value: JSON String (Full Prediction Object)                  │
│ TTL: 86400 seconds (24 hours)                                │
└───────────────────────────────────────────────────────────────┘
```

---

## 9. NETWORK ARCHITECTURE

```
                    LOCALHOST ENVIRONMENT
┌──────────────────────────────────────────────────────┐
│                                                      │
│  Port 3000                React Frontend             │
│  ────────────────────────────────────────────────    │
│  http://localhost:3000                               │
│                                                      │
│                         │                            │
│                         │ HTTP                       │
│                         ▼                            │
│  Port 5000                Flask Backend              │
│  ────────────────────────────────────────────────    │
│  http://localhost:5000                               │
│                                                      │
│                         │                            │
│               ┌─────────┼─────────┐                  │
│               │         │         │                  │
│               ▼         ▼         ▼                  │
│  Port 27017   Port 6379           SMTP               │
│  MongoDB      Redis               Port 587           │
│  ──────────   ──────────           Gmail             │
│  Internal     Internal             External          │
│                                                      │
└──────────────────────────────────────────────────────┘

Network Flow:
1. Browser → React (Port 3000)
2. React → Flask (Port 5000) with CORS
3. Flask → MongoDB (Port 27017)
4. Flask → Redis (Port 6379)
5. Flask → Gmail SMTP (Port 587)
6. Celery Worker → MongoDB (Port 27017)
7. Celery Worker ← Redis (Port 6379) for task queue
```

---

## SUMMARY

This architecture demonstrates:

- **Separation of Concerns**: Frontend, Backend, Database, ML, Tasks
- **Scalability**: Microservices-ready with Docker, Celery workers
- **Performance**: Redis caching, async task processing
- **Security**: JWT, bcrypt, OTP, CORS
- **Maintainability**: Modular structure, clear data flow
- **Modern Stack**: React, Flask, MongoDB, Redis, ML
