@echo off
REM Test Backend Connection Script (Windows)

echo ==========================================
echo 🧪 Testing Backend Connection
echo ==========================================
echo.

REM Test 1: Health Check
echo [Test 1] Health Check
curl -s http://localhost:3000/api/auth/health > temp_test.txt
findstr "ok" temp_test.txt >nul
if %errorlevel% equ 0 (
    echo ✅ Backend is healthy
    type temp_test.txt
) else (
    echo ❌ Backend not responding
    type temp_test.txt
    echo.
    echo Possible fixes:
    echo   1. cd backend-example ^&^& docker-compose up -d
    echo   2. Wait 30 seconds
    echo   3. Run this script again
    del temp_test.txt
    pause
    exit /b 1
)
del temp_test.txt

REM Test 2: Database Check
echo.
echo [Test 2] Database Connection
cd backend-example 2>nul
if %errorlevel% neq 0 cd ..

docker-compose exec -T postgres psql -U postgres -d diagrams -c "\dt" > temp_db.txt 2>&1
findstr "users" temp_db.txt >nul
if %errorlevel% equ 0 (
    echo ✅ Database tables exist
    
    REM Count users
    docker-compose exec -T postgres psql -U postgres -d diagrams -c "SELECT COUNT(*) FROM users;" > temp_count.txt 2>nul
    echo Users in database: 
    type temp_count.txt | findstr /r "[0-9]"
    del temp_count.txt
) else (
    echo ❌ Database tables missing
    echo Fix: Run migrations
    echo    cd backend-example
    echo    docker-compose exec app npx prisma migrate deploy
)
del temp_db.txt

REM Summary
echo.
echo ==========================================
echo 🎉 Test Complete
echo ==========================================
echo.
echo Next Steps:
echo 1. Make sure .env has: VITE_USE_MOCK_AUTH=false
echo 2. Start frontend: npm run dev
echo 3. Open: http://localhost:5173
echo 4. Register and test!
echo.
pause
