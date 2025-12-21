#!/bin/bash

# Auto-Repair System Quick Start Script

echo "================================================"
echo "🤖 GhostFlow AI - Auto-Repair System Setup"
echo "================================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install it first."
    exit 1
fi

echo "✓ Node.js detected: $(node --version)"
echo ""

# Check if in correct directory
if [ ! -f "package.json" ]; then
    echo "❌ Please run this script from the backend directory"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install @octokit/rest axios node-cron

if [ $? -eq 0 ]; then
    echo "✓ Dependencies installed"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "================================================"
echo "📝 Configuration Required"
echo "================================================"
echo ""
echo "To use the auto-repair system, you need:"
echo ""
echo "1. GitHub Personal Access Token"
echo "   → Go to: https://github.com/settings/tokens"
echo "   → Generate new token with 'repo' permissions"
echo ""
echo "2. Repository Information"
echo "   → Owner: your-github-username"
echo "   → Repo: ghost-flow-ai"
echo "   → Branch: main"
echo ""
echo "================================================"
echo "🚀 Start the Backend"
echo "================================================"
echo ""
echo "Run: npm run dev"
echo ""
echo "Then open the frontend and navigate to:"
echo "  → 🤖 Auto-Repair Monitor tab"
echo "  → Click 'Configure'"
echo "  → Enter your GitHub details"
echo ""
echo "================================================"
echo "📚 Documentation"
echo "================================================"
echo ""
echo "• Full Guide: ../AUTO_REPAIR_GUIDE.md"
echo "• Flow Diagrams: ../AUTO_REPAIR_FLOW.md"
echo "• Example Code: src/examples/auto-repair-example.ts"
echo ""
echo "✨ Setup complete! Happy monitoring! 🎉"
