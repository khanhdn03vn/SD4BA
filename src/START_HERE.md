# 🚀 START HERE - Backend is Running!

## ✅ Current Status

```
Backend:    ✅ Running (Docker containers up)
Database:   ✅ Running (PostgreSQL, MongoDB, Redis)
Frontend:   ⏳ Need to start
```

---

## ⚡ Quick Start (2 Commands)

### **Step 1: Run Setup**

**Option A - Automatic (Recommended):**
```bash
# Linux/Mac:
chmod +x setup-system.sh && ./setup-system.sh

# Windows:
setup-system.bat
```

**Option B - Manual:**
```bash
# Update .env
echo "VITE_USE_MOCK_AUTH=false" > .env
echo "VITE_API_URL=http://localhost:3000" >> .env

# Run migrations
cd backend-example && docker-compose exec app npx prisma migrate deploy && cd ..
```

### **Step 2: Start Frontend**
```bash
npm run dev
```

### **Step 3: Open Browser**
```
http://localhost:5173
```

### **✅ Done! Start using the app!**

---

## 🎯 What Happens Next

```
1. Open http://localhost:5173
   ↓
2. Redirected to /login
   ↓
3. Click "Đăng ký ngay" (Register)
   ↓
4. Fill form:
   - Name:     Your Name
   - Email:    your@email.com
   - Password: YourPass123
   ↓
5. Submit → Auto login
   ↓
6. Redirected to /dashboard
   ↓
7. Create your first project!
   ↓
8. Start designing diagrams! 🎨
```

---

## 🔍 Verification

### **Test Backend:**
```bash
curl http://localhost:3000/api/auth/health
```
Expected: `{"status":"ok",...}`

### **Test Frontend:**
1. Start: `npm run dev`
2. Open: `http://localhost:5173`
3. Console (F12) should show:
   ```
   🚀 Auth Service: Using REAL backend at http://localhost:3000
   ```

---

## 📊 Available Services

Once started, you have access to:

```
Frontend:         http://localhost:5173       (Main app)
Backend API:      http://localhost:3000       (REST API)
Grafana:          http://localhost:3001       (Monitoring)
Redis UI:         http://localhost:8081       (Redis Commander)
MongoDB UI:       http://localhost:8082       (Mongo Express)
Prometheus:       http://localhost:9090       (Metrics)
```

---

## 🎁 Features Available

```
Authentication:
✅ User registration
✅ Login/Logout
✅ JWT tokens
✅ Password security
✅ Session management

User Features:
✅ User profile
✅ Data isolation (each user sees only their data)
✅ Role-based access (admin/editor/viewer)
✅ Multi-user support

Diagram Features:
✅ Create projects
✅ Create folders
✅ Create BPMN/Flowchart diagrams
✅ Save to database
✅ Version control
✅ Real-time collaboration (if enabled)
✅ Comments & requirements
✅ Template library
✅ Export/Import
```

---

## 🐛 Quick Troubleshooting

### **Backend not responding?**
```bash
# Check status
cd backend-example && docker-compose ps

# Restart
docker-compose restart app

# Wait 30 seconds
```

### **Frontend shows mock mode?**
```bash
# Check .env
cat .env

# Should have:
# VITE_USE_MOCK_AUTH=false

# If not, update:
echo "VITE_USE_MOCK_AUTH=false" > .env
echo "VITE_API_URL=http://localhost:3000" >> .env

# Restart frontend
```

### **Database errors?**
```bash
cd backend-example
docker-compose exec app npx prisma migrate deploy
```

---

## 📚 Documentation

```
This File:         /START_HERE.md              ← You are here
Quick Start:       /QUICK_START.md             ← Step by step
Checklist:         /NEXT_STEPS_CHECKLIST.md    ← Todo list
Complete Guide:    /SETUP_COMPLETE_SYSTEM.md   ← Full details
Auth Guide:        /docs/AUTHENTICATION_GUIDE.md
Troubleshooting:   /QUICK_FIX_GUIDE.md
```

---

## 🎯 Recommended Commands

```bash
# 1. Run setup (one time)
./setup-system.sh

# 2. Start frontend (every time)
npm run dev

# 3. Open browser
http://localhost:5173

# That's it! 🎉
```

---

## 🔑 Demo Accounts (Optional)

If you ran the seed script, you can login with:

```
Admin:
  Email:    admin@example.com
  Password: Admin123

User:
  Email:    user@example.com
  Password: User123
```

Or just register a new account! ✨

---

## ✨ You're All Set!

Your backend is running. Now just:

```bash
# 1. Quick setup
./setup-system.sh

# 2. Start frontend
npm run dev

# 3. Open browser
http://localhost:5173

# 4. Register & start creating!
```

---

## 🆘 Need Help?

```bash
# Backend logs
cd backend-example && docker-compose logs -f app

# Check health
curl http://localhost:3000/api/auth/health

# Check database
docker-compose exec postgres psql -U postgres -d diagrams -c "\dt"

# Restart everything
docker-compose restart
```

**Read the guides above or ask me!** 😊

---

## 🎉 Let's Go!

**Next Command:**
```bash
./setup-system.sh && npm run dev
```

**Then open:** `http://localhost:5173`

**Happy coding! 🚀✨**

---

*Smart Diagramming Tool for Business Analysts*  
*Complete System Setup - December 2024*
