#!/bin/bash

# GhostFlow AI - Quick Setup Script
# Sets up both backend and frontend in one command

echo "🤖 GhostFlow AI - Quick Setup"
echo "=============================="
echo ""

# Check Node.js version
echo "Checking Node.js version..."
node_version=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$node_version" -lt 18 ]; then
    echo "❌ Error: Node.js 18+ required. Found: $(node -v)"
    exit 1
fi
echo "✅ Node.js $(node -v)"
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Backend installation failed"
    exit 1
fi
echo "✅ Backend ready"
echo ""

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Frontend installation failed"
    exit 1
fi
echo "✅ Frontend ready"
echo ""

# Success message
echo "=============================="
echo "✅ Setup Complete!"
echo ""
echo "Start backend:   cd backend && npm run dev"
echo "Start frontend:  cd frontend && npm run dev"
echo ""
echo "Or use: npm run start:all (if configured)"
echo "=============================="
