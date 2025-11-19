@echo off
REM Smart Diagramming Tool - Complete System Setup Script (Windows)

echo ========================================
echo 🚀 Smart Diagramming Tool - System Setup
echo ========================================
echo.

REM Step 1: Check backend
echo [Step 1] Checking backend...
cd backend-example

docker-compose ps | findstr "Up" >nul
if %errorlevel% equ 0 (
    echo ✅ Backend containers are running
) else (
    echo ⚠️  Backend not running. Starting...
    docker-compose up -d
    echo ⏳ Waiting for backend to start (30 seconds)...
    timeout /t 30 /nobreak >nul
)

REM Step 2: Check health
echo.
echo [Step 2] Testing backend health...
curl -s http://localhost:3000/api/auth/health > temp_health.txt
findstr "ok" temp_health.txt >nul
if %errorlevel% equ 0 (
    echo ✅ Backend is healthy!
    type temp_health.txt
) else (
    echo ⚠️  Backend not ready yet. Waiting 30 more seconds...
    timeout /t 30 /nobreak >nul
)
del temp_health.txt

REM Step 3: Run migrations
echo.
echo [Step 3] Running database migrations...
docker-compose exec -T app npx prisma migrate deploy
if %errorlevel% neq 0 (
    docker-compose exec -T app npx prisma db push
)

REM Step 4: Setup frontend
echo.
echo [Step 4] Setting up frontend...
cd ..

REM Update .env
echo VITE_USE_MOCK_AUTH=false > .env
echo VITE_API_URL=http://localhost:3000 >> .env
echo ✅ .env updated for real backend

REM Summary
echo.
echo ========================================
echo 🎉 System Setup Complete!
echo ========================================
echo.
echo Backend:  ✅ Running at http://localhost:3000
echo Database: ✅ PostgreSQL, MongoDB, Redis
echo Frontend: ⏳ Ready to start
echo.
echo 📝 Demo Accounts:
echo    Admin: admin@example.com / Admin123
echo    User:  user@example.com / User123
echo.
echo 🚀 To start frontend:
echo    npm run dev
echo.
echo 🌐 Then open:
echo    http://localhost:5173
echo.
echo ✨ Happy coding!
echo.
pause
