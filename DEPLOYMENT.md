# Smart-Sales - Start & Stop Guide

## 🚀 START

```bash
cd d:\Smart-Sales
docker compose -f docker-compose.prod.yml up -d
```

Open **http://localhost**

---

## 🌐 SHARE WITH OTHERS (ngrok)

In Windows PowerShell:

```bash
ngrok http 80
```

Share the `https://xxx.ngrok-free.app` URL

---

## 🛑 STOP

```bash
cd d:\Smart-Sales
docker compose -f docker-compose.prod.yml down
```
