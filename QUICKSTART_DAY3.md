# ⚡ GhostFlow AI - Quick Start Guide

**Get the full stack running in 3 minutes**

---

## 📋 Prerequisites

- Node.js 18+
- Two terminal windows
- A web browser

---

## 🚀 Step 1: Start Backend (30 seconds)

```bash
# Terminal 1
cd "c:\Users\Dhruv Patel\OneDrive\Desktop\ghost ai"
npm install
npm run dev
```

**Expected output:**
```
✅ Server running on http://localhost:3000
🤖 Registered agents:
  • DataSanitizationAgent
  • WorkflowRecoveryAgent
```

---

## 🎨 Step 2: Start Frontend (30 seconds)

```bash
# Terminal 2
cd "c:\Users\Dhruv Patel\OneDrive\Desktop\ghost ai\frontend"
npm install
npm run dev
```

**Expected output:**
```
VITE ready in 338 ms
➜  Local:   http://localhost:5173/
```

---

## 🎬 Step 3: Generate Demo Data (30 seconds)

```bash
# Terminal 3 (or new)
cd "c:\Users\Dhruv Patel\OneDrive\Desktop\ghost ai"
npx ts-node src/test-day2.ts
```

**What happens:**
- Creates 2 workflow executions
- First workflow: Chained recovery (bad input + provider failover)
- Second workflow: Single recovery (provider failover only)
- Both complete with `RECOVERED` status

---

## 👀 Step 4: View Dashboard (10 seconds)

1. Open browser: **http://localhost:5173**
2. Dashboard loads with latest workflow execution
3. See:
   - ✅ Workflow Status Panel (4 steps)
   - ⏱️ Execution Timeline (vertical, with colored dots)
   - 🧠 AI Reasoning Panel (explains recovery)

---

## 🎯 Step 5: Test Live Recovery (1 minute)

### Option A: Via HTTP API
```bash
# Trigger workflow with bad input
curl -X POST http://localhost:3000/api/pay \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "  TEST-999  ",
    "amount": "$50.00",
    "email": "testgmail.com"
  }'

# Get the workflow ID from response, then recover
curl -X POST http://localhost:3000/api/recover/wf_XXXXX

# Refresh dashboard to see results
```

### Option B: Via Test Script (Easier)
```bash
npx ts-node src/test-day2.ts
# Automatically runs all scenarios and populates dashboard
```

---

## 📊 What You Should See

### Backend Terminal
```
[Motia] Starting workflow: PaymentProcessingWorkflow
[Motia] Step ValidateAndNormalizeInput failed
[Motia Recovery] Using agent: DataSanitizationAgent
[Motia] Workflow recovered successfully!
```

### Frontend Dashboard
- **Header**: "GhostFlow AI" with gradient
- **Workflow Panel**: Shows all 4 steps with status badges
- **Timeline**: Vertical list of executions
- **AI Reasoning**: 
  - "Failure Detected: Validation failed..."
  - "AI Decision: DataSanitizationAgent identified..."
  - "Action Taken: Sanitized input data..."
  - "Outcome: Workflow recovered successfully"

---

## 🔍 Quick Checks

### Is Backend Running?
```bash
curl http://localhost:3000/api/executions
# Should return JSON array
```

### Is Frontend Running?
Open: http://localhost:5173
- Should see "GhostFlow AI" header
- If showing "📡 Mock Data Mode" → backend not connected

### See Workflow Data?
- Run test script: `npx ts-node src/test-day2.ts`
- Refresh browser
- Should see RECOVERED status

---

## 🎤 30-Second Demo Script

For judges/reviewers:

1. **Open Dashboard** → "This is a self-healing workflow system"
2. **Point to Timeline** → "Here's a payment workflow that failed"
3. **Point to AI Reasoning** → "The AI detected the failure and automatically recovered"
4. **Point to Status Badge** → "Status: RECOVERED - not failed"
5. **Close** → "Zero human intervention needed"

---

## 🛑 Troubleshooting

### Backend won't start
```bash
# Check if port 3000 is in use
netstat -ano | findstr :3000

# Kill process if needed (replace PID)
taskkill /PID <PID> /F
```

### Frontend won't start
```bash
# Check if port 5173 is in use
netstat -ano | findstr :5173

# Kill process if needed
taskkill /PID <PID> /F
```

### Dashboard shows "Mock Data Mode"
- Backend is not running or not reachable
- Check: http://localhost:3000/api/executions
- Start backend: `npm run dev` in root directory

### No workflows in dashboard
- Run test script to generate data:
  ```bash
  npx ts-node src/test-day2.ts
  ```
- Refresh browser

---

## 📚 Next Steps

- **Deep Dive**: Read [DAY2_COMPLETE.md](DAY2_COMPLETE.md) for recovery logic
- **UI Details**: Read [DAY3_COMPLETE.md](DAY3_COMPLETE.md) for dashboard design
- **Architecture**: Read [ARCHITECTURE.md](ARCHITECTURE.md) for system design

---

## 🎯 Success Checklist

- [ ] Backend running on port 3000
- [ ] Frontend running on port 5173
- [ ] Test script executed successfully
- [ ] Dashboard shows workflow with RECOVERED status
- [ ] AI Reasoning panel visible
- [ ] Timeline shows colored status dots

**All checked? You're ready to demo! 🚀**

---

## ⚙️ Common Commands

```bash
# Rebuild backend after code changes
npm run build

# Run backend tests
npx ts-node src/test-day2.ts

# Build frontend for production
cd frontend && npm run build

# Preview frontend production build
cd frontend && npm run preview
```

---

**Total setup time: ~3 minutes**  
**Demo time: 30 seconds**  
**Impact: Maximum** 🎯
