# Smart-Sales Project Architecture Map

## Overview

The Smart-Sales project is organized into **3 main tiers**: Frontend, Middleware, and Backend, following a modern full-stack architecture.

---

## 🎨 FRONTEND (Client Layer)

**Technology Stack**: React + Vite + TailwindCSS  
**Location**: `d:\Smart-Sales\frontend\`

### Core Files

- `index.html` - Main HTML entry point
- `package.json` - Frontend dependencies (React, Vite, TailwindCSS, etc.)
- `vite.config.js` - Build configuration
- `tailwind.config.js` - Styling configuration

### Source Code (`src/`)

#### Main Application

- `main.jsx` - Application entry point
- `App.jsx` - Root component with routing
- `App.css` - Global styles

#### Components (`src/Components/`)

**Authentication & User Management:**

- `Login.jsx` - User login interface
- `Signup.jsx` - User registration
- `ForgotPassword.jsx` - Password recovery
- `ResetPassword.jsx` - Password reset
- `VerifyOtp.jsx` - OTP verification
- `Verify.jsx` - Email verification

**Dashboard & Analytics:**

- `Dashboard.jsx` - Main dashboard view
- `SalesAnalytics.jsx` - Sales analytics and charts
- `Prediction.jsx` - Basic prediction interface
- `LuxPrediction.jsx` - Advanced luxury prediction interface
- `Prediction.css` - Prediction component styles

**Navigation & Layout:**

- `Navbar.jsx` - Top navigation bar
- `Sidebar.jsx` - Side navigation menu
- `Home.jsx` - Landing/home page

**Settings & User:**

- `ProfileSettings.jsx` - User profile management
- `AccountSettings.jsx` - Account configuration
- `Notifications.jsx` - User notifications

**Support:**

- `HelpSupport.jsx` - Help and support page
- `AboutUs.jsx` - About page

**UI Components** (`src/Components/ui/`)

- Reusable UI components (buttons, cards, inputs, etc.)

#### State Management (`src/context/`)

- Context providers for global state

#### Utilities (`src/lib/`)

- Helper functions and utilities

---

## ⚙️ MIDDLEWARE (Orchestration Layer)

**Technology Stack**: Docker Compose + Redis + Celery  
**Location**: Root directory

### Infrastructure Files

- `docker-compose.yml` - Container orchestration
  - Frontend container
  - Backend container
  - MongoDB database
  - Redis (message broker)

### Database Initialization

- `mongo-init.js` - MongoDB initialization script

### Task Queue (Backend)

- `backend/celery_worker.py` - Asynchronous task processing
  - Email sending
  - Background ML predictions
  - Data processing tasks

### Configuration

- Redis - Message broker for Celery
- Docker network - Inter-service communication

---

## 🔧 BACKEND (Server Layer)

**Technology Stack**: Python Flask + MongoDB + Machine Learning  
**Location**: `d:\Smart-Sales\backend\`

### Core Files

- `run.py` - Application entry point
- `config.py` - Configuration management
- `requirements.txt` - Python dependencies
- `.env` - Environment variables (DB, API keys, etc.)

### Application (`app/`)

#### Main Application

- `__init__.py` - Flask app initialization with:
  - Flask app setup
  - MongoDB connection
  - CORS configuration
  - JWT authentication
  - Celery integration

#### API Routes

- `routes.py` - Main API endpoints:

  - User authentication (signup, login, logout)
  - Password management (forgot, reset)
  - OTP verification
  - Profile management
  - Sales data operations (CRUD)
  - Dashboard analytics

- `ml_routes.py` - Machine Learning endpoints:
  - Demand prediction
  - Sales forecasting
  - Product recommendations

#### Database Models

- `models.py` - Data schemas:
  - User model
  - Sales model
  - Product model

#### Services

- `email_service.py` - Email functionality:
  - OTP emails
  - Password reset emails
  - Notification emails

#### Utilities

- `utils.py` - Helper functions

### Machine Learning (`ml_models/`)

#### Trained Models (`product_models/`)

- Pre-trained ML models for different product categories:
  - All products model
  - Category-specific models (clothing, cosmetics, electronics, etc.)

#### Encoders (`encoders/`)

- Label encoders for categorical data
- Feature transformers

#### Data

- `SuperMarket_Analysis.csv` - Training/reference data

### Testing

- `test_backend.py` - Backend API tests
- `check_users.py` - User database verification

---

## 📊 Data Flow Summary

```
┌─────────────┐
│  FRONTEND   │  (React + Vite)
│   Port:3000 │  - User Interface
└──────┬──────┘  - State Management
       │         - API Calls
       │
       ↓ HTTP/AJAX
┌──────────────┐
│ MIDDLEWARE   │  (Docker + Redis + Celery)
│              │  - Container orchestration
└──────┬───────┘  - Task queue
       │          - Service discovery
       │
       ↓ API Requests
┌──────────────┐
│   BACKEND    │  (Flask + MongoDB + ML)
│  Port:5000   │  - Business logic
└──────────────┘  - Data persistence
                  - ML predictions
                  - Email services
```

---

## 🔑 Key Integration Points

1. **Frontend → Backend**: REST API calls over HTTP
2. **Backend → Database**: MongoDB for data persistence
3. **Backend → Redis**: Celery task queue for async operations
4. **Backend → ML Models**: Prediction engine integration
5. **Docker Compose**: Orchestrates all services

---

## 📁 File Count Summary

- **Frontend**: ~35 files (components, configs, styles)
- **Backend**: ~20 files (routes, models, ML models, configs)
- **Middleware**: 2 files (docker-compose, mongo-init)
- **Documentation**: 4 files (README, PROJECT_DESCRIPTION, ARCHITECTURE_DIAGRAM, LICENSE)

**Total**: 3-tier architecture with clear separation of concerns
