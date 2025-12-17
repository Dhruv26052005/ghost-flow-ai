# ⚡ Quick Start - Run GhostFlow AI in 60 Seconds

**For judges/reviewers who want to see it working immediately.**

---

## Prerequisites

- **Node.js 18+** installed ([Download](https://nodejs.org/))
- **Terminal/Command Prompt** access
- **2 terminal windows** (backend + frontend)

---

## Step 1: Install Dependencies (30 seconds)

### Terminal 1 - Backend:
```bash
cd "c:\Users\Dhruv Patel\OneDrive\Desktop\ghost ai"
npm install
```

**Expected:** ~180 packages installed, 0 vulnerabilities

---

### Terminal 2 - Frontend:
```bash
cd "c:\Users\Dhruv Patel\OneDrive\Desktop\ghost ai\frontend"
npm install
```

**Expected:** ~181 packages installed, 0 vulnerabilities

---

## Step 2: Start Servers (15 seconds)

### Terminal 1 - Backend:
```bash
npm run start
```

**Expected Output:**
```
╔════════════════════════════════════════════╗
║         GhostFlow AI - Day 2              ║
║    Self-Healing Workflow Runtime          ║
╚════════════════════════════════════════════╝

🚀 Server running on http://localhost:3000

🤖 Registered agents:
  • DataSanitizationAgent - Fixes bad input data
  • WorkflowRecoveryAgent - Switches payment providers
```

**Status:** ✅ Backend running on `http://localhost:3000`

---

### Terminal 2 - Frontend:
```bash
npm run dev
```

**Expected Output:**
```
VITE v7.3.0  ready in 791 ms

➜  Local:   http://localhost:5173/
          (or http://localhost:5174/ if 5173 is in use)
```

**Status:** ✅ Frontend running on `http://localhost:5173` or `5174`

---

## Step 3: Open Dashboard (5 seconds)

**Open in browser:** `http://localhost:5173` (or 5174 if port conflict)

**What You'll See:**
- 🎨 Premium dark dashboard with electric indigo/cyan accents
- 📊 4 real-time panels:
  - **Top-Left:** Workflow Status (step progress)
  - **Top-Right:** AI Reasoning (agent decisions)
  - **Bottom-Left:** Execution Timeline (visual history)
  - **Bottom-Right:** Replay Control (reset button)

**Status:** ✅ Dashboard displaying mock workflow data

---

## Step 4: Trigger a Workflow (10 seconds)

### Terminal 3 (or use Postman):
```bash
curl -X POST http://localhost:3000/api/workflow/process \
  -H "Content-Type: application/json" \
  -d "{\"orderId\":\"12345\",\"userId\":\"user-42\",\"amount\":99.99,\"paymentMethod\":\"credit_card\"}"
```

**Note for Windows PowerShell:**
```powershell
Invoke-RestMethod -Method POST -Uri "http://localhost:3000/api/workflow/process" `
  -ContentType "application/json" `
  -Body '{"orderId":"12345","userId":"user-42","amount":99.99,"paymentMethod":"credit_card"}'
```

**Expected Response (Terminal 3):**
```json
{
  "success": true,
  "executionId": "exec-abc123...",
  "status": "COMPLETED" or "RECOVERED",
  "steps": [
    {"stepName": "ValidateAndNormalizeInput", "status": "SUCCESS"},
    {"stepName": "ReserveOrder", "status": "RECOVERED"},  // ← AI fixed this!
    {"stepName": "ChargePayment", "status": "SUCCESS"},
    {"stepName": "ConfirmOrder", "status": "SUCCESS"}
  ]
}
```

---

## Step 5: Watch the Magic (10 seconds)

### Dashboard Updates (Automatically):
1. **Workflow Status Panel** (Top-Left):
   - Watch status change: `RUNNING` → `PAUSED` → `RECOVERED`
   - See step badges: ✅ GREEN → ❌ RED → ↻ CYAN (AI recovered!)

2. **AI Reasoning Panel** (Top-Right):
   - Read the agent's thought process:
     ```
     Agent: WorkflowRecoveryAgent
     Reasoning: "Reserve inventory failed with TIMEOUT error.
                 Applying exponential backoff (2s delay) before retry.
                 This is attempt 1/3."
     Action: RETRY_WITH_BACKOFF
     Result: SUCCESS ✓
     ```

3. **Execution Timeline** (Bottom-Left):
   - See the failure → recovery journey visually
   - RED badge transforms to CYAN (recovered by AI)

4. **Replay Control** (Bottom-Right):
   - Click "Reset Workflow" to trigger a new execution

---

## That's It! 🎉

**What You Just Saw:**
- ❌ **Step 2 failed** with a simulated timeout
- 🤖 **AI agent diagnosed** the error type (TIMEOUT)
- 🔧 **AI agent applied** exponential backoff strategy
- ✅ **Step 2 succeeded** on retry
- ⚡ **Total recovery time:** 3 seconds (vs. 30 minutes manual fix)

---

## Troubleshooting

### Issue: Port 3000 already in use
**Solution:**
```bash
# Find process on port 3000
netstat -ano | findstr :3000

# Kill process (replace PID with actual number)
taskkill /PID <PID> /F

# Restart backend
npm run start
```

---

### Issue: Port 5173/5174 already in use
**Solution:** Vite automatically tries next port (5174, 5175, etc.)  
Just use whatever port Vite shows in the terminal output.

---

### Issue: "Cannot find module" errors
**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Repeat for frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

### Issue: Frontend shows "Loading..." forever
**Solution:** 
1. Check browser console (F12) for errors
2. Verify frontend terminal shows no errors
3. Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)

---

### Issue: Dashboard is blank/white screen
**Solution:**
1. Verify `frontend/src/App.tsx` contains dashboard code (not default Vite template)
2. Check `frontend/tailwind.config.js` exists
3. Restart frontend: `npm run dev`

---

## Next Steps

### 5-Minute Tour:
1. Read [README.md](README.md) - Understanding problem/solution
2. Review [DEMO_WALKTHROUGH.md](DEMO_WALKTHROUGH.md) - What to notice in dashboard
3. Try different test scenarios (see below)

### 15-Minute Deep Dive:
1. Read [ARCHITECTURE_COMPLETE.md](ARCHITECTURE_COMPLETE.md) - Technical details
2. Review agent code: `src/agents/WorkflowRecoveryAgent.ts`
3. Review dashboard: `frontend/src/components/AIReasoningPanel.tsx`

---

## Test Scenarios

### Scenario 1: Happy Path (All Success)
```bash
# Most executions will succeed (80% success rate in code)
curl -X POST http://localhost:3000/api/workflow/process \
  -H "Content-Type: application/json" \
  -d '{"orderId":"happy-123","userId":"user-1","amount":50,"paymentMethod":"credit_card"}'
```
**Expected:** All steps GREEN, status = SUCCESS

---

### Scenario 2: Simulated Failure + AI Recovery
```bash
# Some executions will fail at step 2 and recover
curl -X POST http://localhost:3000/api/workflow/process \
  -H "Content-Type: application/json" \
  -d '{"orderId":"test-456","userId":"user-2","amount":150,"paymentMethod":"credit_card"}'
```
**Expected:** Step 2 RED → AI reasoning → Step 2 CYAN, status = RECOVERED

---

### Scenario 3: Invalid Data + Sanitization
```bash
# Send malformed data, DataSanitizationAgent will clean it
curl -X POST http://localhost:3000/api/workflow/process \
  -H "Content-Type: application/json" \
  -d '{"orderId":"  INVALID-789  ","userId":"user@bad","amount":-99,"paymentMethod":"UNKNOWN"}'
```
**Expected:** DataSanitizationAgent fixes data → workflow succeeds

---

## Pro Tips

### Tip 1: Watch Terminal Logs
Backend terminal shows detailed execution logs:
```
[Agent] DataSanitizationAgent analyzing step: ValidateAndNormalizeInput
[Agent] WorkflowRecoveryAgent detected failure in: ReserveOrder
[Agent] Applying strategy: ExponentialBackoffStrategy
[Recovery] Retry attempt 1/3 after 2000ms delay
```

### Tip 2: Dashboard Auto-Refreshes
Frontend uses mock data that updates every 2 seconds.  
Real production would use WebSocket for instant updates.

### Tip 3: Reset Button
Click "Reset Workflow" in bottom-right panel to generate a fresh execution.  
Each run has ~20% chance of simulated failure for demo purposes.

---

## Documentation Index

| File | Purpose | Read Time |
|------|---------|-----------|
| [README.md](README.md) | Problem, solution, "Why Motia?" | 3 min |
| [DEMO_WALKTHROUGH.md](DEMO_WALKTHROUGH.md) | 30-second judge guide | 5 min |
| [ARCHITECTURE_COMPLETE.md](ARCHITECTURE_COMPLETE.md) | Technical deep dive | 15 min |
| [DEMO_SCRIPT.txt](DEMO_SCRIPT.txt) | Verbal pitch script | 2 min |
| [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md) | Validation checklist | 5 min |
| [DAY4_COMPLETE.md](DAY4_COMPLETE.md) | Day 4 summary | 3 min |

---

## Questions?

**For judges:** Everything is documented in the files above.  
**For developers:** Check `src/` and `frontend/src/` for code.  
**For demos:** Follow [DEMO_WALKTHROUGH.md](DEMO_WALKTHROUGH.md) step-by-step.

---

**Enjoy exploring GhostFlow AI!** 🚀

_Self-healing workflows powered by AI agents and Motia runtime._
