# GhostFlow AI - Day 1

A hackathon project demonstrating workflow orchestration with intentional failures and persistent state management.

## Project Structure
```
/src
  /steps          - Individual workflow steps
  /workflows      - Workflow orchestration
  /api            - HTTP API endpoints
  /core           - Motia runtime and types
```

## Features (Day 1)
- ✅ Workflow orchestration
- ✅ Step-based execution
- ✅ Intentional payment failures
- ✅ State persistence
- ❌ AI recovery (Day 2+)
- ❌ UI (Day 2+)

## Installation
```bash
npm install
```

## Development
```bash
npm run dev
```

## Build
```bash
npm run build
npm start
```

## API
### POST /pay
```json
{
  "orderId": "ORDER-123",
  "amount": 99.99,
  "email": "user@example.com"
}
```

## Workflow: PaymentProcessingWorkflow
1. **ValidateAndNormalizeInput** - Validates input data
2. **ReserveOrder** - Reserves order (mock)
3. **ChargePayment** - Attempts payment (ProviderA fails, ProviderB succeeds)
4. **ConfirmOrder** - Confirms successful order

## Intentional Failures
- **ProviderA** (default) - Always fails with timeout
- Input validation errors on missing/invalid data
