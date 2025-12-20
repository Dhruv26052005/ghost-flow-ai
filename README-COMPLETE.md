# 🚀 GhostFlow AI - Self-Healing Backend Platform

**Production-grade workflow orchestration with intelligent failure recovery**

---

## 🎯 Overview

GhostFlow AI is a **complete, runnable self-healing backend platform** that demonstrates advanced workflow orchestration with:
- ✅ Automatic failure recovery
- ✅ Smart risk-based decision making
- ✅ Circuit breaker pattern for provider routing
- ✅ Human-in-the-loop approvals
- ✅ Beautiful observability dashboard

**Perfect for hackathon demos** - runs locally, looks professional, fully functional.

---

## 🏗️ Architecture

### Backend (`/backend`)
```
/src
  /workflows     → PaymentWorkflow.ts (4-step orchestration)
  /steps         → ValidateInput, ReserveOrder, ChargePayment, ConfirmOrder
  /state         → workflowStore.ts (execution-as-state tracking)
  api.ts         → REST endpoints (execute, approve, retry, AI commands)
  index.ts       → Express server
```

### Frontend (`/frontend`)
```
/src
  /components    → Header, WorkflowOverview, Timeline, AiReasoning, ControlPanel
  App.tsx        → Main dashboard
  index.css      → Tailwind + custom styles
```

### Tech Stack
- **Backend**: Node.js + TypeScript + Express + Motia-inspired runtime
- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS
- **Design**: Motia-inspired color system (premium, calm, developer-grade)

---

## ✨ Production Features

### 1. Smart Risk Policy
```typescript
Amount < $50  → AUTO_RECOVER (no human needed)
Amount ≥ $50  → SUSPEND_HIGH_RISK (wait for approval)
```

### 2. Circuit Breaker
```
Stripe fails 3 times in 10min → Circuit OPEN
System routes directly to PayPal (backup)
Prevents cascading failures
```

### 3. Execution-as-State
- Every step input/output saved
- Resume from last successful step
- Complete time-travel debugging

### 4. AI Command Center
```bash
Natural language ops:
  "retry workflow exec_12345"
  "approve exec_67890"
  "list failed workflows"
```

### 5. Human-in-the-Loop
- High-risk workflows suspend automatically
- Human approves or cancels via API
- System resumes from saved state

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm

### Run Backend
```bash
cd backend
npm install
npm run dev
```

**Expected:**
```
🚀 GhostFlow AI - Production v3.0
✓ Server running on http://localhost:3000

🎯 Production Features:
   ✓ Smart Risk Policy (threshold: $50)
   ✓ Circuit Breaker (adaptive routing)
   ✓ AI Command Center (natural language)
   ✓ Human-in-the-loop approvals
   ✓ Complete observability
```

### Run Frontend
```bash
cd frontend
npm install
npm run dev
```

**Expected:**
```
VITE v7.3.0  ready in 415 ms
➜  Local:   http://localhost:5173/
```

---

## 🎮 Usage

### Open Dashboard
Navigate to **http://localhost:5173**

You'll see:
1. **Workflow Overview** - 4 steps with status badges
2. **Timeline** - Visual execution flow
3. **AI Reasoning** - Plain English recovery explanation
4. **Control Panel** - Approve/Stop/Replay buttons

### Execute Workflow (LOW RISK - Auto Recovery)
```bash
curl -X POST http://localhost:3000/api/workflow/execute \
  -H "Content-Type: application/json" \
  -d '{"orderId":"ORDER123","amount":25,"email":"test@example.com"}'
```

**What Happens:**
1. Step 3 (ChargePayment) fails with Stripe 503
2. System detects LOW RISK ($25 < $50)
3. **AUTO_RECOVER** decision
4. Switches to PayPal provider
5. Workflow completes successfully

### Execute Workflow (HIGH RISK - Human Approval)
```bash
curl -X POST http://localhost:3000/api/workflow/execute \
  -H "Content-Type: application/json" \
  -d '{"orderId":"ORDER456","amount":150,"email":"test@example.com"}'
```

**What Happens:**
1. Step 3 fails
2. System detects HIGH RISK ($150 > $50)
3. Status: **SUSPENDED_HIGH_RISK**
4. Waits for human approval

### Check Status
```bash
curl http://localhost:3000/api/workflow/<executionId>
```

### Natural Language Command
```bash
curl -X POST http://localhost:3000/api/ai-command \
  -H "Content-Type: application/json" \
  -d '{"command":"list failed workflows"}'
```

---

## 📁 Complete Project Structure

```
ghost-ai/
├── backend/
│   ├── src/
│   │   ├── workflows/
│   │   │   └── PaymentWorkflow.ts
│   │   ├── steps/
│   │   │   ├── ValidateInput.ts
│   │   │   ├── ReserveOrder.ts
│   │   │   ├── ChargePayment.ts
│   │   │   └── ConfirmOrder.ts
│   │   ├── state/
│   │   │   └── workflowStore.ts
│   │   ├── api.ts
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx
│   │   │   ├── WorkflowOverview.tsx
│   │   │   ├── Timeline.tsx
│   │   │   ├── AiReasoning.tsx
│   │   │   └── ControlPanel.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── package.json
└── README.md
```

---

## 🎨 Design System

### Colors (Motia-Inspired)
| Purpose | Hex |
|---------|-----|
| Background | `#0B0F1A` |
| Panel | `#0F172A` |
| Primary | `#7C7CFF` |
| Success | `#22C55E` |
| Error | `#F43F5E` |
| Recovered | `#22D3EE` |

### Typography
- **Display**: Space Grotesk (Bold)
- **Body**: Inter
- **Code**: JetBrains Mono

---

## 🎯 Demo Script for Hackathon

**1. Show Dashboard** (1 min)
- Open http://localhost:5173
- Point to step 3: FAILED → RECOVERED
- Highlight AI reasoning panel

**2. Execute Live Workflow** (2 min)
```bash
curl -X POST http://localhost:3000/api/workflow/execute \
  -H "Content-Type: application/json" \
  -d '{"orderId":"LIVE","amount":25,"email":"judge@demo.com"}'
```
Show in terminal: Stripe fails → LOW RISK → AUTO_RECOVER → PayPal succeeds

**3. Explain Features** (2 min)
- Smart Risk Policy: $50 threshold
- Circuit Breaker: Skip failing providers
- Execution-as-State: Time-travel debugging

---

## 🏆 What Makes This Special

### Production-Ready
✅ No TODOs or placeholders  
✅ Complete TypeScript implementation  
✅ Real-world patterns (circuit breaker, risk policy)  
✅ Professional architecture  
✅ Comprehensive documentation

### Hackathon-Ready
✅ Runs with 2 commands  
✅ Works offline (no external deps)  
✅ Visually impressive  
✅ Live demo-able  
✅ Self-explanatory dashboard

---

## 📞 Quick Reference

### Endpoints
```
GET  /health
POST /api/workflow/execute
GET  /api/workflow/:id
GET  /api/workflows
POST /api/recovery/approve
POST /api/recovery/stop
POST /api/recovery/retry
POST /api/ai-command
GET  /api/circuit-breaker/status
```

### Ports
- **Backend**: http://localhost:3000
- **Frontend**: http://localhost:5173

---

## 🔮 Future Enhancements

- [ ] PostgreSQL persistence
- [ ] WebSocket real-time updates
- [ ] Multiple workflow types
- [ ] Prometheus metrics
- [ ] Slack/PagerDuty integration

---

**Built with ❤️ for AI-powered backend automation**

**Version**: 3.0.0 (Production)  
**License**: MIT
