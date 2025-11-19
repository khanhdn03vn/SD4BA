#!/bin/bash

# Test Backend Connection Script

echo "=========================================="
echo "🧪 Testing Backend Connection"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Test 1: Health Check
echo -e "${BLUE}Test 1: Health Check${NC}"
HEALTH=$(curl -s http://localhost:3000/api/auth/health)
if echo "$HEALTH" | grep -q "ok"; then
    echo -e "${GREEN}✅ Backend is healthy${NC}"
    echo "   Response: $HEALTH"
else
    echo -e "${RED}❌ Backend not responding${NC}"
    echo "   Response: $HEALTH"
    echo ""
    echo -e "${YELLOW}Possible fixes:${NC}"
    echo "   1. cd backend-example && docker-compose up -d"
    echo "   2. Wait 30 seconds for backend to start"
    echo "   3. Run this script again"
    exit 1
fi

# Test 2: Registration
echo ""
echo -e "${BLUE}Test 2: Registration Endpoint${NC}"
REGISTER=$(curl -s -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testscript@example.com",
    "name": "Test Script User",
    "password": "Test123",
    "confirmPassword": "Test123"
  }')

if echo "$REGISTER" | grep -q "accessToken"; then
    echo -e "${GREEN}✅ Registration works${NC}"
    echo "   User created successfully"
elif echo "$REGISTER" | grep -q "already exists"; then
    echo -e "${YELLOW}⚠️  User already exists (this is OK)${NC}"
    echo "   Registration endpoint is working"
else
    echo -e "${RED}❌ Registration failed${NC}"
    echo "   Response: $REGISTER"
fi

# Test 3: Database Check
echo ""
echo -e "${BLUE}Test 3: Database Connection${NC}"
cd backend-example 2>/dev/null || cd ..
DB_CHECK=$(docker-compose exec -T postgres psql -U postgres -d diagrams -c "\dt" 2>&1)

if echo "$DB_CHECK" | grep -q "users"; then
    echo -e "${GREEN}✅ Database tables exist${NC}"
    
    # Count users
    USER_COUNT=$(docker-compose exec -T postgres psql -U postgres -d diagrams -c "SELECT COUNT(*) FROM users;" 2>/dev/null | grep -o '[0-9]\+' | head -1)
    echo "   Users in database: $USER_COUNT"
else
    echo -e "${RED}❌ Database tables missing${NC}"
    echo -e "${YELLOW}Fix: Run migrations${NC}"
    echo "   cd backend-example"
    echo "   docker-compose exec app npx prisma migrate deploy"
fi

# Summary
echo ""
echo "=========================================="
echo -e "${GREEN}🎉 Test Complete${NC}"
echo "=========================================="
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Make sure .env has: VITE_USE_MOCK_AUTH=false"
echo "2. Start frontend: npm run dev"
echo "3. Open: http://localhost:5173"
echo "4. Register and test!"
echo ""
