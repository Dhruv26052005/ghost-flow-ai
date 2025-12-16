# 🏗️ GhostFlow AI Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        GhostFlow AI                             │
│                   Motia Workflow Backend                        │
└─────────────────────────────────────────────────────────────────┘

                              ▼

┌─────────────────────────────────────────────────────────────────┐
│                         REST API Layer                          │
│                      (Express.js Server)                        │
├─────────────────────────────────────────────────────────────────┤
│  POST   /api/pay              - Execute payment workflow        │
│  GET    /api/executions       - Get all executions              │
│  GET    /api/executions/:id   - Get specific execution          │
└─────────────────────────────────────────────────────────────────┘

                              ▼

┌─────────────────────────────────────────────────────────────────┐
│                      Workflow Engine                            │
│                   (Motia Runtime - engine.ts)                   │
├─────────────────────────────────────────────────────────────────┤
│  • Orchestrates step execution                                  │
│  • Manages workflow context/state                               │
│  • Handles errors and state persistence                         │
│  • Provides execution history                                   │
└─────────────────────────────────────────────────────────────────┘

                              ▼

┌─────────────────────────────────────────────────────────────────┐
│                  PaymentProcessingWorkflow                      │
├─────────────────────────────────────────────────────────────────┤
│  Step 1: ValidateAndNormalizeInput                              │
│  Step 2: ReserveOrder                                           │
│  Step 3: ChargePayment                                          │
│  Step 4: ConfirmOrder                                           │
└─────────────────────────────────────────────────────────────────┘

                              ▼

┌─────────────────────────────────────────────────────────────────┐
│                       State Storage                             │
│                    (In-Memory - Map)                            │
├─────────────────────────────────────────────────────────────────┤
│  workflowId → WorkflowContext                                   │
│    ├─ workflowName                                              │
│    ├─ status (RUNNING/COMPLETED/FAILED)                         │
│    ├─ steps[] (all step executions)                             │
│    └─ metadata                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Workflow Execution Flow

```
┌──────────┐
│  Client  │
│ Request  │
└────┬─────┘
     │
     │ POST /api/pay
     │ { orderId, amount, email }
     ▼
┌────────────────────────────────────┐
│       API Handler                  │
│    (payment.ts)                    │
└────┬───────────────────────────────┘
     │
     │ Execute Workflow
     ▼
┌────────────────────────────────────┐
│    Motia Engine                    │
│  Create WorkflowContext            │
│  workflowId: wf_xxx_yyy            │
└────┬───────────────────────────────┘
     │
     │ For each step...
     ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 1: ValidateAndNormalizeInput                          │
├─────────────────────────────────────────────────────────────┤
│  Input:  { orderId, amount, email }                         │
│  Action: Validate required fields, normalize types          │
│  Output: { orderId, amount, email, validatedAt }            │
│  Status: ✅ SUCCESS                                          │
└────┬────────────────────────────────────────────────────────┘
     │
     │ Pass output to next step
     ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 2: ReserveOrder                                       │
├─────────────────────────────────────────────────────────────┤
│  Input:  { orderId, amount, email, validatedAt }            │
│  Action: Mock order reservation                             │
│  Output: { reservationId, status, expiresAt, ... }          │
│  Status: ✅ SUCCESS                                          │
└────┬────────────────────────────────────────────────────────┘
     │
     │ Pass output to next step
     ▼
┌─────────────────────────────────────────────────────────────┐
│  STEP 3: ChargePayment                                      │
├─────────────────────────────────────────────────────────────┤
│  Input:  { orderId, reservationId, amount, email }          │
│  Action: Attempt charge with ProviderA (default)            │
│  Output: N/A                                                │
│  Status: ❌ FAILED                                           │
│  Error:  "ProviderA timeout: Payment gateway did not        │
│           respond within 1500ms"                            │
└────┬────────────────────────────────────────────────────────┘
     │
     │ ❌ Error thrown - stop execution
     ▼
┌─────────────────────────────────────────────────────────────┐
│  Workflow Engine - Error Handler                            │
├─────────────────────────────────────────────────────────────┤
│  • Record failed step in context                            │
│  • Set workflow status to FAILED                            │
│  • Store execution state                                    │
│  • Return/throw error                                       │
└────┬────────────────────────────────────────────────────────┘
     │
     │ Return error response
     ▼
┌─────────────────────────────────────────────────────────────┐
│  API Response (400 Bad Request)                             │
├─────────────────────────────────────────────────────────────┤
│  {                                                           │
│    "success": false,                                        │
│    "error": "ProviderA timeout...",                         │
│    "workflowId": "wf_xxx_yyy",                              │
│    "status": "FAILED",                                      │
│    "context": { /* full execution state */ }               │
│  }                                                           │
└─────────────────────────────────────────────────────────────┘
```

## Step Architecture

```
┌──────────────────────────────────────────────────────────┐
│                  Abstract Step Class                     │
├──────────────────────────────────────────────────────────┤
│  abstract name: string                                   │
│  abstract execute(input, context): Promise<any>          │
└──────────────────────────────────────────────────────────┘
                        │
                        │ extends
                        ▼
        ┌───────────────┴───────────────┬─────────────┐
        │               │               │             │
        ▼               ▼               ▼             ▼
┌───────────────┐ ┌──────────┐ ┌─────────────┐ ┌──────────┐
│   Validate    │ │  Reserve │ │   Charge    │ │ Confirm  │
│      And      │ │   Order  │ │   Payment   │ │  Order   │
│  Normalize    │ │          │ │             │ │          │
│    Input      │ │          │ │             │ │          │
└───────────────┘ └──────────┘ └─────────────┘ └──────────┘
```

## State Structure

```
WorkflowContext
├─ workflowId: "wf_1765903565285_bvehmokkk"
├─ workflowName: "PaymentProcessingWorkflow"
├─ status: "FAILED"
├─ startTime: "2025-12-16T16:46:05.285Z"
├─ endTime: "2025-12-16T16:46:06.905Z"
├─ metadata: { initialInput: {...} }
└─ steps: [
    ├─ {
    │   stepName: "ValidateAndNormalizeInput",
    │   input: { orderId: "ORDER-123", amount: 99.99, ... },
    │   output: { orderId: "ORDER-123", amount: 99.99, validatedAt: "..." },
    │   status: "SUCCESS",
    │   timestamp: "2025-12-16T16:46:05.287Z"
    │  },
    ├─ {
    │   stepName: "ReserveOrder",
    │   input: { orderId: "ORDER-123", amount: 99.99, ... },
    │   output: { reservationId: "RES-...", status: "RESERVED", ... },
    │   status: "SUCCESS",
    │   timestamp: "2025-12-16T16:46:05.288Z"
    │  },
    └─ {
        stepName: "ChargePayment",
        input: { orderId: "ORDER-123", reservationId: "RES-...", ... },
        output: undefined,
        status: "FAILED",
        error: "ProviderA timeout: Payment gateway did not respond...",
        timestamp: "2025-12-16T16:46:05.390Z"
       }
   ]
```

## Data Flow Diagram

```
Input Data                    Step Processing                Output Data
──────────                    ───────────────                ───────────

{ orderId,      ──────────▶   ValidateAndNormalizeInput   ──────────▶  { orderId,
  amount,                     • Check required fields                    amount (normalized),
  email }                     • Normalize types                          email (normalized),
                              • Basic validation                         validatedAt }
                                      │
                                      │
                                      ▼
                              ReserveOrder                   ──────────▶  { ...previous,
                              • Generate reservation ID                    reservationId,
                              • Mock reservation                           status: "RESERVED",
                              • Set expiration                             expiresAt }
                                      │
                                      │
                                      ▼
                              ChargePayment                  ──────────▶  ❌ ERROR
                              • Select provider (ProviderA)              "ProviderA timeout..."
                              • Attempt charge
                              • ❌ FAIL (timeout)
                                      │
                                      │
                                      ▼
                              ⏭️  ConfirmOrder (not executed)
                              • Would mark complete
                              • Would save final status
```

## Error Handling Flow

```
┌─────────────────────────────────────────────────────────────────┐
│  Step Execution                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  try {                                                          │
│    output = await step.execute(input, context)                 │
│    ✅ Success path:                                             │
│       • Record step with status=SUCCESS                         │
│       • Add output to step record                              │
│       • Pass output to next step                               │
│  }                                                              │
│  catch (error) {                                               │
│    ❌ Failure path:                                             │
│       • Record step with status=FAILED                          │
│       • Add error message to step record                       │
│       • Set workflow status to FAILED                          │
│       • Store execution state                                  │
│       • Throw error (stop execution)                           │
│  }                                                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Technology Stack

```
┌─────────────────────────────────────────┐
│         Frontend (Day 2+)               │
│         Not Implemented                 │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│          Backend Layer                  │
│  • Express.js (REST API)                │
│  • TypeScript (Type Safety)             │
│  • Node.js (Runtime)                    │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│        Workflow Layer                   │
│  • Custom Motia Engine                  │
│  • Step-based Architecture              │
│  • State Management                     │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│         Storage Layer                   │
│  • In-Memory Map (Day 1)                │
│  • Database (Day 2+)                    │
└─────────────────────────────────────────┘
```

## Key Design Patterns

### 1. Strategy Pattern (Payment Providers)
```
ChargePayment
├─ ProviderA Strategy → Always fails
└─ ProviderB Strategy → Always succeeds
```

### 2. Chain of Responsibility (Workflow Steps)
```
Step 1 → Step 2 → Step 3 → Step 4
  ✅       ✅       ❌       ⏭️
```

### 3. State Machine (Workflow Status)
```
RUNNING → COMPLETED
   │
   └────→ FAILED
```

### 4. Command Pattern (Step Execution)
```
Step.execute(input, context) → output
```

---

This architecture provides a solid foundation for:
- ✅ Workflow orchestration
- ✅ State persistence
- ✅ Error handling
- ✅ Future extensibility (AI, UI, etc.)
