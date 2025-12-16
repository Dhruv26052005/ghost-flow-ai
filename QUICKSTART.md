# 🚀 Quick Start Guide

## Installation & Setup

```bash
# Navigate to project
cd "c:\Users\Dhruv Patel\OneDrive\Desktop\ghost ai"

# Install dependencies
npm install

# Build TypeScript
npm run build
```

## Running Tests

### Option 1: Direct Workflow Test (Recommended)
```bash
npx ts-node src/test-workflow.ts
```

**What it does:**
- Tests workflow directly without HTTP server
- Runs 4 test scenarios automatically
- Shows complete execution state
- Best for development and debugging

### Option 2: HTTP Server + API Tests
```bash
# Terminal 1: Start server
npm start

# Terminal 2: Test API
Invoke-RestMethod -Uri http://localhost:3000/api/pay `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"orderId": "ORDER-123", "amount": 99.99, "email": "user@example.com"}'
```

## Quick Test Examples

### Valid Payment (fails at ChargePayment)
```json
{
  "orderId": "ORDER-123",
  "amount": 99.99,
  "email": "user@example.com"
}
```
**Expected**: Steps 1-2 succeed, Step 3 fails with ProviderA timeout

### Missing Field (fails at validation)
```json
{
  "amount": 50.00,
  "email": "test@example.com"
}
```
**Expected**: Step 1 fails with "orderId is required"

### Invalid Amount (fails at validation)
```json
{
  "orderId": "ORDER-456",
  "amount": -10,
  "email": "invalid@example.com"
}
```
**Expected**: Step 1 fails with "amount must be a positive number"

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/pay` | Execute payment workflow |
| GET | `/api/executions` | Get all workflow executions |
| GET | `/api/executions/:id` | Get specific execution by ID |
| GET | `/` | Health check |

## Project Files

### Core Files
- [src/core/types.ts](src/core/types.ts) - Type definitions
- [src/core/engine.ts](src/core/engine.ts) - Workflow engine

### Steps
- [src/steps/ValidateAndNormalizeInput.ts](src/steps/ValidateAndNormalizeInput.ts)
- [src/steps/ReserveOrder.ts](src/steps/ReserveOrder.ts)
- [src/steps/ChargePayment.ts](src/steps/ChargePayment.ts)
- [src/steps/ConfirmOrder.ts](src/steps/ConfirmOrder.ts)

### Workflow & API
- [src/workflows/PaymentProcessingWorkflow.ts](src/workflows/PaymentProcessingWorkflow.ts)
- [src/api/payment.ts](src/api/payment.ts)
- [src/index.ts](src/index.ts) - Server entry point

## Key Concepts

### Workflow Execution Flow
```
Input → ValidateAndNormalizeInput → ReserveOrder → ChargePayment → ConfirmOrder → Output
                  ✅                      ✅             ❌ (ProviderA)      ⏭️
```

### State Storage
Every execution stores:
- `workflowId` - Unique identifier
- `status` - RUNNING/COMPLETED/FAILED
- `steps[]` - Array of step executions with input/output/status
- `metadata` - Additional context

### Intentional Failures
- **ProviderA** (default): Always fails with timeout
- **ProviderB**: Would succeed (for Day 2+ recovery)
- **Validation**: Catches missing/invalid data

## Common Commands

```bash
# Install packages
npm install

# Build TypeScript
npm run build

# Run tests
npx ts-node src/test-workflow.ts

# Start dev server
npm run dev

# Start production server
npm start

# Format code (if you add prettier)
npm run format
```

## Troubleshooting

### PowerShell Execution Policy Error
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

### Port 3000 Already in Use
Change PORT in environment or modify [src/index.ts](src/index.ts#L7):
```typescript
const PORT = process.env.PORT || 3001;
```

### TypeScript Errors
```bash
npm run build
# Check output for specific errors
```

## What's Next?

Day 1 is complete! For Day 2+, consider adding:
- AI-powered error analysis
- Automatic retry with ProviderB
- Time-travel debugging
- Workflow replay from any step
- UI dashboard
- Database persistence

---

**Need help?** Check:
- [README.md](README.md) - Project overview
- [EXAMPLES.md](EXAMPLES.md) - Detailed API examples
- [DAY1_COMPLETE.md](DAY1_COMPLETE.md) - Full implementation summary
