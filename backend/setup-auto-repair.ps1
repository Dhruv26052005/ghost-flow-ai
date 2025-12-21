# Auto-Repair System Quick Start Script (PowerShell)

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "🤖 GhostFlow AI - Auto-Repair System Setup" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
$nodeVersion = node --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Node.js is not installed. Please install it first." -ForegroundColor Red
    exit 1
}

Write-Host "✓ Node.js detected: $nodeVersion" -ForegroundColor Green
Write-Host ""

# Check if in correct directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Please run this script from the backend directory" -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install @octokit/rest axios node-cron

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Dependencies installed" -ForegroundColor Green
}
else {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "📝 Configuration Required" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To use the auto-repair system, you need:"
Write-Host ""
Write-Host "1. GitHub Personal Access Token" -ForegroundColor Yellow
Write-Host "   → Go to: https://github.com/settings/tokens"
Write-Host "   → Generate new token with 'repo' permissions"
Write-Host ""
Write-Host "2. Repository Information" -ForegroundColor Yellow
Write-Host "   → Owner: your-github-username"
Write-Host "   → Repo: ghost-flow-ai"
Write-Host "   → Branch: main"
Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "🚀 Start the Backend" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Run: npm run dev" -ForegroundColor Green
Write-Host ""
Write-Host "Then open the frontend and navigate to:"
Write-Host "  → 🤖 Auto-Repair Monitor tab"
Write-Host "  → Click 'Configure'"
Write-Host "  → Enter your GitHub details"
Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "📚 Documentation" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "• Full Guide: ..\AUTO_REPAIR_GUIDE.md"
Write-Host "• Flow Diagrams: ..\AUTO_REPAIR_FLOW.md"
Write-Host "• Example Code: src\examples\auto-repair-example.ts"
Write-Host ""
Write-Host "✨ Setup complete! Happy monitoring! 🎉" -ForegroundColor Green
