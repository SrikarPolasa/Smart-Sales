# Smart-Sales Startup Guide

Quick guide to start the application and share it via ngrok.

---

## Prerequisites

- Docker Desktop running
- Node.js installed
- Python with dependencies installed
- ngrok installed and authenticated

---

## Step 1: Start Docker Services

Open PowerShell in the project root (`d:\Smart-Sales`) and run:

```powershell
docker compose up -d
```

**Verify:** You should see Redis and MongoDB containers running.

---

## Step 2: Start Backend (Production Mode)

Open a **new PowerShell terminal** and run:

```powershell
cd d:\Smart-Sales\backend
python -c "from waitress import serve; from app import create_app; app = create_app(); print('Backend running on http://localhost:5000'); serve(app, host='0.0.0.0', port=5000)"
```

**Verify:** You should see:

- ✅ MongoDB connected successfully
- ✅ Redis connected successfully
- ✅ ML Models loaded successfully!

> **Keep this terminal open!**

---

## Step 3: Start Frontend

Open a **new PowerShell terminal** and run:

```powershell
cd d:\Smart-Sales\frontend
npm run dev -- --host
```

**Verify:** You should see:

- `VITE ready`
- `Local: http://localhost:3000/`

> **Keep this terminal open!**

---

## Step 4: Start ngrok (For External Access)

Open a **new PowerShell terminal** and run:

```powershell
ngrok http 3000
```

**Share the ngrok URL** (e.g., `https://xxxx-xxxx.ngrok.io`) with your friends.

> ⚠️ **Important:** The backend API also needs to be accessible. If your frontend makes API calls to `localhost:5000`, you may need to run a second ngrok tunnel:
>
> ```powershell
> ngrok http 5000
> ```
>
> Then update the frontend API URL to use the ngrok backend URL.

---

## Quick Reference Table

| Step        | Command                                       | Directory                 |
| ----------- | --------------------------------------------- | ------------------------- |
| 1. Docker   | `docker compose up -d`                        | `d:\Smart-Sales`          |
| 2. Backend  | `python -c "from waitress import serve; ..."` | `d:\Smart-Sales\backend`  |
| 3. Frontend | `npm run dev -- --host`                       | `d:\Smart-Sales\frontend` |
| 4. ngrok    | `ngrok http 3000`                             | Any                       |

---

## Shutting Down

1. Press `Ctrl+C` in ngrok terminal
2. Press `Ctrl+C` in frontend terminal
3. Press `Ctrl+C` in backend terminal
4. Run `docker compose down` to stop Docker services

---

## Troubleshooting

| Issue                     | Solution                                                                        |
| ------------------------- | ------------------------------------------------------------------------------- |
| MongoDB connection failed | Run `docker compose up -d` first                                                |
| Port already in use       | Kill the process: `netstat -ano \| findstr :5000` then `taskkill /PID <PID> /F` |
| Site can't be reached     | Check all 3 terminals are running                                               |
| XGBoost gpu_id error      | Restart the backend server                                                      |
