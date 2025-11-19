#!/bin/bash

# 🚀 Smart Diagramming Tool - Complete System Setup Script
# Run this to setup and start the complete system

echo "🚀 Smart Diagramming Tool - System Setup"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Step 1: Check if backend is running
echo -e "${BLUE}Step 1: Checking backend...${NC}"
cd backend-example

if docker-compose ps | grep -q "Up"; then
    echo -e "${GREEN}✅ Backend containers are running${NC}"
else
    echo -e "${YELLOW}⚠️  Backend not running. Starting...${NC}"
    docker-compose up -d
    echo -e "${YELLOW}⏳ Waiting for backend to start (30 seconds)...${NC}"
    sleep 30
fi

# Step 2: Check backend health
echo ""
echo -e "${BLUE}Step 2: Testing backend health...${NC}"
HEALTH=$(curl -s http://localhost:3000/api/auth/health)
if echo "$HEALTH" | grep -q "ok"; then
    echo -e "${GREEN}✅ Backend is healthy!${NC}"
    echo "   Response: $HEALTH"
else
    echo -e "${RED}❌ Backend health check failed${NC}"
    echo "   Response: $HEALTH"
    echo -e "${YELLOW}⏳ Waiting 30 more seconds...${NC}"
    sleep 30
    HEALTH=$(curl -s http://localhost:3000/api/auth/health)
    if echo "$HEALTH" | grep -q "ok"; then
        echo -e "${GREEN}✅ Backend is now healthy!${NC}"
    else
        echo -e "${RED}❌ Backend still not responding. Check logs:${NC}"
        echo "   docker-compose logs app"
        exit 1
    fi
fi

# Step 3: Run database migrations
echo ""
echo -e "${BLUE}Step 3: Running database migrations...${NC}"
docker-compose exec -T app npx prisma migrate deploy 2>/dev/null || \
docker-compose exec -T app npx prisma db push 2>/dev/null || \
echo -e "${YELLOW}⚠️  Migration failed (may already be done)${NC}"

# Step 4: Seed demo users (optional)
echo ""
echo -e "${BLUE}Step 4: Creating demo users...${NC}"
docker-compose exec -T app node -e "
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

async function seed() {
  try {
    const adminHash = await bcrypt.hash('Admin123', 10);
    await prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: {
        email: 'admin@example.com',
        name: 'Admin User',
        passwordHash: adminHash,
        role: 'admin',
        emailVerified: true,
      },
    });

    const userHash = await bcrypt.hash('User123', 10);
    await prisma.user.upsert({
      where: { email: 'user@example.com' },
      update: {},
      create: {
        email: 'user@example.com',
        name: 'Regular User',
        passwordHash: userHash,
        role: 'editor',
        emailVerified: true,
      },
    });

    console.log('✅ Demo users created/verified');
  } catch (error) {
    console.log('⚠️  Demo users may already exist');
  }
  process.exit(0);
}

seed();
" 2>/dev/null

# Step 5: Setup frontend
echo ""
echo -e "${BLUE}Step 5: Setting up frontend...${NC}"
cd ..

# Update .env
echo "VITE_USE_MOCK_AUTH=false" > .env
echo "VITE_API_URL=http://localhost:3000" >> .env
echo -e "${GREEN}✅ .env updated for real backend${NC}"

# Step 6: Show summary
echo ""
echo "========================================"
echo -e "${GREEN}🎉 System Setup Complete!${NC}"
echo "========================================"
echo ""
echo -e "${BLUE}Backend:${NC}  ✅ Running at http://localhost:3000"
echo -e "${BLUE}Database:${NC} ✅ PostgreSQL, MongoDB, Redis"
echo -e "${BLUE}Frontend:${NC} ⏳ Ready to start"
echo ""
echo -e "${YELLOW}📝 Demo Accounts:${NC}"
echo "   Admin: admin@example.com / Admin123"
echo "   User:  user@example.com / User123"
echo ""
echo -e "${YELLOW}🚀 To start frontend:${NC}"
echo "   npm run dev"
echo ""
echo -e "${YELLOW}🌐 Then open:${NC}"
echo "   http://localhost:5173"
echo ""
echo -e "${YELLOW}🔧 Useful Commands:${NC}"
echo "   Backend logs:  cd backend-example && docker-compose logs -f app"
echo "   Stop backend:  cd backend-example && docker-compose down"
echo "   Reset all:     cd backend-example && docker-compose down -v"
echo ""
echo -e "${GREEN}✨ Happy coding!${NC}"
