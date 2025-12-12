# Smart-Sales Project: Mentor Q&A Guide

## 5 Questions Your Mentor Might Ask

---

## Question 1: What is JWT and how are you using it in your project?

**What is JWT?**

JWT (JSON Web Token) is a secure way to verify user identity. When a user logs in, we create a token and give it to them. They send this token with every request to prove who they are.

**How we use it:**

- User logs in with email and password
- We create a JWT token that expires in 24 hours
- User sends this token to access protected features (like making predictions)
- We verify the token before allowing access

**Why we use it:**

- No need to send password every time
- Fast and secure
- Standard way to handle authentication in web apps

---

## Question 2: What is Redis and what role does it play in your application?

**What is Redis?**

Redis is a super-fast temporary storage system. It stores data in computer memory (RAM) instead of disk, making it extremely fast.

**How we use it:**

1. **Cache user sessions** - When users log in, we store their info in Redis for quick access
2. **Cache predictions** - ML prediction results are saved in Redis for instant retrieval
3. **Message queue for Celery** - Redis helps Celery manage background tasks

**Why we use it:**

- Speed: Less than 1 millisecond response time
- Automatic cleanup: Data expires after 24 hours
- Multiple purposes: Works as cache and message broker

**Redis vs MongoDB:**

- Redis = Temporary, super fast
- MongoDB = Permanent, slower but reliable

---

## Question 3: What is Celery and why do you need it?

**What is Celery?**

Celery handles tasks in the background so users don't have to wait. Think of it like a to-do list that processes tasks while you do other things.

**The problem it solves:**

Without Celery: User waits for prediction + database save + activity log = 75ms

With Celery: User gets prediction instantly (6ms), database save happens in background

**How we use it:**

We have 2 background tasks:

1. Save predictions to MongoDB
2. Log user activities

**Why we use it:**

- Users get instant responses
- Heavy tasks don't slow down the app
- Can handle many users at once

---

## Question 4: What ML algorithm are you using for predictions?

**Our ML Setup:**

We use **Scikit-learn** machine learning models (not XGBoost, though it's installed). We built **12 models total**:

- 6 product categories
- 2 predictions per category (quantity + sales revenue)

**Product Categories:**

1. Electronic Accessories
2. Fashion Accessories
3. Food and Beverages
4. Health and Beauty
5. Home and Lifestyle
6. Sports and Travel

**What it predicts:**

- How many units will be sold
- How much money will be made

**Input data:**
Branch, City, Date (day/month/weekday), and Unit Price

**Why separate models?**

Each product sells differently. Food has different patterns than electronics, so separate models give better accuracy.

**How it works:**

- All models are pre-loaded when app starts
- Predictions take less than 10 milliseconds
- Very fast and accurate

---

## Question 5: How do these technologies work together?

**Complete Flow:**

**1. User Login:**

- User enters credentials → We verify → Create JWT token → Store session in Redis → User gets token

**2. Making a Prediction:**

- User sends request with JWT token
- We verify token (authentication)
- ML model makes prediction (5ms)
- Save result in Redis instantly
- Return result to user (total: 10ms)
- Celery saves to MongoDB in background

**Technology Roles:**

| Technology | Job                           |
| ---------- | ----------------------------- |
| JWT        | Security - verify users       |
| ML Models  | Predictions - calculate sales |
| Redis      | Speed - instant storage       |
| Celery     | Background - save data later  |
| MongoDB    | Permanent - long-term storage |

**Why this setup?**

- **Fast:** Users get results in 10ms
- **Secure:** Only logged-in users can access
- **Reliable:** If Redis fails, app still works
- **Scalable:** Can handle 1000+ users

**Simple Example:**

Store manager wants to predict sales:

1. Logs in → Gets JWT token
2. Enters product details → ML predicts sales
3. Sees result instantly (Redis)
4. Can view history later (MongoDB via Celery)

---

## Summary

**JWT** = User authentication and security  
**Redis** = Fast temporary storage  
**Celery** = Background task processing  
**ML Models** = Sales predictions

Together = Fast, secure, scalable sales forecasting system! 🚀
