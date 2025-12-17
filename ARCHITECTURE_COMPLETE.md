# 🏗️ GhostFlow AI - Complete Architecture Guide

## 📖 System Overview

GhostFlow AI is a **self-healing workflow system** built on Motia's unified runtime concept. The architecture is designed for:
- **Autonomous recovery** - AI agents fix failures without human intervention
- **Time-travel observability** - Complete execution history with replay capability  
- **Extensibility** - Easy to add new agents and workflow steps

---

## 🎯 Core Architecture Principles

### 1. Execution-as-State
Every workflow execution is captured as a single stateful object containing:
- Complete step history
- Recovery attempts
- Mutable metadata (flows between steps)
- Status tracking (PENDING → RUNNING → COMPLETED/FAILED/RECOVERED)

### 2. Step-Based Composition
Workflows are sequences of discrete steps that:
- Execute independently
- Read/write shared context
- Can fail gracefully
- Are replayable

### 3. Agent-Based Recovery
Autonomous agents that:
- Examine failure context
- Decide if they can help
- Apply fixes
- Allow workflow resumption

### 4. Observability-First
Every action is logged:
- Step executions (success/failure)
- Agent decisions
- State transitions
- Timestamps

---

## 🏢 System Components

```
┌──────────────────────────────────────────────────────┐
│              Frontend Dashboard                       │
│           (React + TypeScript + Tailwind)            │
│  ┌────────────────────────────────────────────────┐  │
│  │ WorkflowStatusPanel │ ExecutionTimeline        │  │
│  │ AIReasoningPanel    │ ReplayControl            │  │
│  └────────────────────────────────────────────────┘  │
└────────────────────┬─────────────────────────────────┘
                     │ HTTP/REST API
                     │
┌────────────────────┴─────────────────────────────────┐
│              Express API Server                       │
│           (TypeScript + Express.js)                  │
│  ┌────────────────────────────────────────────────┐  │
│  │ POST /api/pay                                  │  │
│  │ POST /api/recover/:id                          │  │
│  │ GET  /api/executions                           │  │
│  │ GET  /api/executions/:id                       │  │
│  └────────────────────────────────────────────────┘  │
└────────────────────┬─────────────────────────────────┘
                     │
┌────────────────────┴─────────────────────────────────┐
│           Motia Workflow Engine                       │
│              (Custom Implementation)                  │
│  ┌────────────────────────────────────────────────┐  │
│  │ executeWorkflow()   - Run workflow from start │  │
│  │ recoverWorkflow()   - Apply AI recovery       │  │
│  │ resumeWorkflow()    - Replay from failure     │  │
│  │ getExecutionState() - Query state             │  │
│  └────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────┐  │
│  │ State Store: Map<workflowId, WorkflowContext> │  │
│  └────────────────────────────────────────────────┘  │
└──────────┬─────────────────────┬─────────────────────┘
           │                     │
    ┌──────┴──────┐       ┌──────┴───────────────┐
    │ AI Agents   │       │ Workflow Steps       │
    │             │       │                      │
    │ • DataSan   │       │ • ValidateAndNormalize
    │ • Recovery  │       │ • ReserveOrder       │
    │             │       │ • ChargePayment      │
    │             │       │ • ConfirmOrder       │
    └─────────────┘       └──────────────────────┘
```

---

## 🔄 Complete Execution Flow

### Scenario: Bad Input → Recovery → Provider Failure → Recovery → Success

#### Phase 1: Initial Request with Bad Data
```
1. Client POST /api/pay
   {
     "orderId": "  ORDER-123  ",
     "amount": "$99.99",
     "email": "usergmail.com"
   }

2. Express receives request → payment.ts handler

3. Create workflow context
   const context = {
     workflowId: "wf_1234567890_abc",
     workflowName: "PaymentProcessingWorkflow",
     status: "PENDING",
     steps: [],
     metadata: {
       initialInput: { orderId: "  ORDER-123  ", amount: "$99.99", ... },
       paymentProvider: "ProviderA"  // Default
     },
     startTime: "2025-12-17T10:00:00.000Z"
   }

4. Start workflow execution
   engine.executeWorkflow(PaymentProcessingWorkflow, input)

5. Execute Step 1: ValidateAndNormalizeInput
   - Attempt to parse amount: "$99.99"
   - parseFloat("$99.99") → NaN
   - Validation fails: "amount must be a positive number"
   - Throw Error

6. Catch error in engine
   context.status = "FAILED"
   context.steps.push({
     stepName: "ValidateAndNormalizeInput",
     status: "FAILED",
     error: "Validation failed: amount must be a positive number",
     startTime: "...",
     endTime: "..."
   })

7. Store failed context
   executionHistory.set(workflowId, context)

8. Return error response
   {
     workflowId: "wf_1234567890_abc",
     status: "FAILED",
     error: "Validation failed",
     message: "Use POST /api/recover/:id"
   }
```

#### Phase 2: First Recovery (DataSanitization)
```
9. Client POST /api/recover/wf_1234567890_abc

10. Load context from executionHistory

11. Find failed step
    failedStep = context.steps[context.steps.length - 1]
    // { stepName: "ValidateAndNormalizeInput", status: "FAILED", ... }

12. Check retry limit
    retryCount = context.retryCount?.["ValidateAndNormalizeInput"] || 0
    if (retryCount >= 1) throw Error("Max retries")

13. Find capable agent
    for (agent of registeredAgents) {
      if (agent.canHandle(context)) → DataSanitizationAgent matches!
    }

14. DataSanitizationAgent.recover()
    - Input: { orderId: "  ORDER-123  ", amount: "$99.99", email: "usergmail.com" }
    - Fix orderId: trim() → "ORDER-123"
    - Fix amount: remove "$", parse → 99.99
    - Fix email: add @ → "user@gmail.com"
    - Return: { success: true, correctedData: {...} }

15. Update context
    context.recoveryAttempts = [{
      attemptNumber: 1,
      agentName: "DataSanitizationAgent",
      actionTaken: "Sanitized input data",
      result: "SUCCESS"
    }]
    context.retryCount = { "ValidateAndNormalizeInput": 1 }

16. Resume workflow from failed step
    resumeWorkflow(context, workflow, "ValidateAndNormalizeInput")

17. Re-execute Step 1 with corrected data
    ValidateAndNormalizeInput({ orderId: "ORDER-123", amount: 99.99, email: "user@gmail.com" })
    → SUCCESS! ✓

18. Add success record
    context.steps.push({
      stepName: "ValidateAndNormalizeInput",
      status: "SUCCESS",
      ...
    })

19. Continue to Step 2: ReserveOrder
    → SUCCESS! ✓

20. Continue to Step 3: ChargePayment
    - Uses metadata.paymentProvider = "ProviderA"
    - ProviderA always times out (demo)
    - Throw Error("ProviderA timeout")
    - Workflow FAILS again!

21. Update context
    context.status = "FAILED"
    context.steps.push({
      stepName: "ChargePayment",
      status: "FAILED",
      error: "ProviderA timeout"
    })

22. Return error (workflow still failed)
    { status: "FAILED", error: "ProviderA timeout" }
```

#### Phase 3: Second Recovery (Provider Switch)
```
23. Client POST /api/recover/wf_1234567890_abc (again)

24. Load context (now has 1 recovery attempt already)

25. Find failed step
    failedStep = context.steps[context.steps.length - 1]
    // { stepName: "ChargePayment", status: "FAILED", error: "ProviderA timeout" }

26. Check retry limit for ChargePayment
    retryCount = context.retryCount?.["ChargePayment"] || 0  // 0
    → OK to retry

27. Find capable agent
    WorkflowRecoveryAgent.canHandle(context) → YES!

28. WorkflowRecoveryAgent.recover()
    - Detect: metadata.paymentProvider = "ProviderA"
    - Detect: error contains "ProviderA timeout"
    - Action: Switch to ProviderB
    - Update: context.metadata.paymentProvider = "ProviderB"
    - Return: { success: true, actionTaken: "Switched provider" }

29. Update context
    context.recoveryAttempts.push({
      attemptNumber: 2,
      agentName: "WorkflowRecoveryAgent",
      actionTaken: "Switched from ProviderA to ProviderB",
      result: "SUCCESS"
    })
    context.retryCount = {
      "ValidateAndNormalizeInput": 1,
      "ChargePayment": 1
    }

30. Resume workflow from ChargePayment
    resumeWorkflow(context, workflow, "ChargePayment")

31. Re-execute Step 3 with ProviderB
    ChargePayment()
    - Uses metadata.paymentProvider = "ProviderB"
    - ProviderB always succeeds
    → SUCCESS! ✓

32. Add success record
    context.steps.push({
      stepName: "ChargePayment",
      status: "SUCCESS",
      ...
    })

33. Continue to Step 4: ConfirmOrder
    → SUCCESS! ✓

34. Update final context
    context.status = "RECOVERED"  // Not COMPLETED!
    context.endTime = "2025-12-17T10:00:20.000Z"

35. Final state
    {
      workflowId: "wf_1234567890_abc",
      status: "RECOVERED",
      steps: [
        { ValidateAndNormalizeInput: FAILED },   ← Initial failure
        { ValidateAndNormalizeInput: SUCCESS },  ← After agent 1
        { ReserveOrder: SUCCESS },
        { ChargePayment: FAILED },               ← Second failure
        { ChargePayment: SUCCESS },              ← After agent 2
        { ConfirmOrder: SUCCESS }
      ],
      recoveryAttempts: [
        { DataSanitizationAgent: "Sanitized input" },
        { WorkflowRecoveryAgent: "Switched provider" }
      ],
      startTime: "10:00:00",
      endTime: "10:00:20"
    }

36. Return success response
    {
      workflowId: "wf_1234567890_abc",
      status: "RECOVERED",
      message: "Workflow recovered after 2 AI interventions"
    }
```

---

## 🧠 Agent Architecture

### Agent Interface

```typescript
abstract class Agent {
  abstract name: string;
  
  // Can this agent handle this specific failure?
  abstract canHandle(context: WorkflowContext): boolean;
  
  // Apply recovery logic and return action taken
  abstract recover(context: WorkflowContext): Promise<RecoveryAction>;
}

interface RecoveryAction {
  success: boolean;
  actionTaken: string;
  correctedData?: any;
  reason?: string;
  timestamp: string;
}
```

### DataSanitizationAgent Implementation

```typescript
export class DataSanitizationAgent extends Agent {
  name = 'DataSanitizationAgent';
  
  canHandle(context: WorkflowContext): boolean {
    const failedStep = context.steps[context.steps.length - 1];
    
    // Only handle validation failures
    return failedStep.stepName === 'ValidateAndNormalizeInput'
      && failedStep.error?.includes('Validation failed');
  }
  
  async recover(context: WorkflowContext): Promise<RecoveryAction> {
    const originalInput = context.metadata.initialInput;
    
    // Sanitize each field
    const sanitized = {
      orderId: this.sanitizeString(originalInput.orderId),
      amount: this.sanitizeAmount(originalInput.amount),
      email: this.sanitizeEmail(originalInput.email)
    };
    
    return {
      success: true,
      actionTaken: 'Sanitized input data (removed currency symbols, fixed email, trimmed whitespace)',
      correctedData: sanitized,
      timestamp: new Date().toISOString()
    };
  }
  
  private sanitizeAmount(value: any): number {
    if (typeof value === 'number') return value;
    const str = String(value).replace(/[$€£,]/g, '');
    return parseFloat(str);
  }
  
  private sanitizeEmail(email: string): string {
    if (!email.includes('@') && email.includes('gmail')) {
      // Fix common typo: "usergmail.com" → "user@gmail.com"
      return email.replace('gmail', '@gmail');
    }
    return email;
  }
}
```

### WorkflowRecoveryAgent Implementation

```typescript
export class WorkflowRecoveryAgent extends Agent {
  name = 'WorkflowRecoveryAgent';
  
  canHandle(context: WorkflowContext): boolean {
    const failedStep = context.steps[context.steps.length - 1];
    
    // Only handle ChargePayment failures
    return failedStep.stepName === 'ChargePayment'
      && failedStep.error?.includes('ProviderA timeout');
  }
  
  async recover(context: WorkflowContext): Promise<RecoveryAction> {
    const currentProvider = context.metadata.paymentProvider || 'ProviderA';
    
    if (currentProvider === 'ProviderA') {
      // Switch to backup provider
      context.metadata.paymentProvider = 'ProviderB';
      
      return {
        success: true,
        actionTaken: 'Switched payment provider from ProviderA to ProviderB',
        timestamp: new Date().toISOString()
      };
    }
    
    // No more providers to try
    return {
      success: false,
      reason: 'No backup payment provider available',
      actionTaken: 'None',
      timestamp: new Date().toISOString()
    };
  }
}
```

---

## 🎨 Frontend Architecture

### Component Structure

```
App.tsx (Root Component)
│
├─ State Management
│  ├─ workflowState: WorkflowState | null
│  ├─ aiReasoning: AIReasoning | null
│  ├─ loading: boolean
│  └─ usingMockData: boolean
│
├─ Data Fetching
│  └─ useEffect(() => {
│       fetch('/api/executions')
│         .then(data => setWorkflowState(data[data.length - 1]))
│         .catch(() => setUsingMockData(true))
│     })
│
└─ Render Components
   │
   ├─ WorkflowStatusPanel
   │  ├─ Purpose: Show all 4 steps with status badges
   │  ├─ Input: workflow: WorkflowState
   │  └─ Features:
   │     ├─ Step numbering (1, 2, 3, 4)
   │     ├─ Status badges (SUCCESS/FAILED/RECOVERED)
   │     ├─ Error messages for failures
   │     └─ Recovery agent summary card
   │
   ├─ ExecutionTimeline
   │  ├─ Purpose: Show chronological step history
   │  ├─ Input: workflow: WorkflowState
   │  └─ Features:
   │     ├─ Vertical timeline with colored dots
   │     ├─ Green dot = SUCCESS
   │     ├─ Red dot = FAILED
   │     ├─ Cyan dot = RECOVERED
   │     ├─ Timestamps (HH:MM:SS format)
   │     └─ Duration per step
   │
   ├─ AIReasoningPanel ⭐
   │  ├─ Purpose: Explain AI decisions in plain English
   │  ├─ Input: reasoning: AIReasoning
   │  └─ Features:
   │     ├─ Failure Detected section
   │     ├─ AI Decision section
   │     ├─ Action Taken section (multi-line)
   │     ├─ Resumed From section
   │     ├─ Outcome section
   │     └─ Glow effect (premium look)
   │
   └─ ReplayControl
      ├─ Purpose: Manual recovery trigger
      ├─ Shown when: workflow.status === 'FAILED'
      └─ Action: POST /api/recover/:id
```

### Data Flow

```
Backend State → Frontend State → UI Components
     ↓               ↓                ↓
WorkflowContext  WorkflowState  Visual Elements
{                {                {
  workflowId,      workflowId,      Step badges,
  status,          status,          Timeline dots,
  steps[],         steps[],         AI reasoning text,
  recoveryAttempts recoveryAttempts Status colors
}                }                }
```

### AI Reasoning Generation

```typescript
// Frontend converts recovery attempts into plain English

function generateAIReasoning(workflow: WorkflowState): AIReasoning {
  const failures = workflow.steps.filter(s => s.status === 'FAILED');
  const recoveries = workflow.recoveryAttempts || [];
  
  // Build failure description
  const failureText = failures
    .map(s => `${s.stepName}: ${s.error}`)
    .join(', ');
  
  // Build recovery chain
  const actionText = recoveries
    .map((r, i) => `${i + 1}️⃣ ${r.agentName}: ${r.actionTaken}`)
    .join('\n');
  
  return {
    failureDetected: failureText || 'No failures',
    agentDecision: recoveries.length > 1
      ? `Chained recovery with ${recoveries.length} agents`
      : recoveries[0]?.agentName + ' identified the failure pattern',
    actionTaken: actionText,
    resumedFrom: recoveries.map(r => r.triggerStep).join(', '),
    outcome: workflow.status === 'RECOVERED'
      ? `Workflow recovered successfully after ${recoveries.length} AI interventions`
      : 'Recovery in progress'
  };
}
```

---

## 🔐 Safety & Reliability

### Retry Limits

```typescript
// Prevent infinite loops
const MAX_RETRIES_PER_STEP = 1;

if (context.retryCount[stepName] >= MAX_RETRIES_PER_STEP) {
  throw new Error(`Maximum retry attempts (${MAX_RETRIES_PER_STEP}) reached for step: ${stepName}`);
}
```

### Agent Validation

```typescript
// Only use agents that declare they can handle the failure
const capableAgent = this.agents.find(agent => agent.canHandle(context));

if (!capableAgent) {
  throw new Error('No recovery agent available for this failure type');
}
```

### Workflow Status Validation

```typescript
// Only recover workflows in FAILED state
if (context.status !== WorkflowStatus.FAILED) {
  throw new Error(`Workflow ${workflowId} is not in FAILED state`);
}
```

---

## 📊 Performance Characteristics

### Time Complexity

| Operation | Complexity | Notes |
|-----------|-----------|-------|
| Execute Workflow | O(n) | n = number of steps |
| Recover Workflow | O(a + m) | a = agent checks, m = remaining steps |
| Get Execution | O(1) | Map lookup by workflowId |
| List Executions | O(e) | e = total executions stored |

### Space Complexity

| Structure | Size per Item | Growth |
|-----------|--------------|--------|
| WorkflowContext | ~2-3 KB | Per execution |
| StepExecutionRecord | ~500 bytes | Per step (typically 4-6 per workflow) |
| RecoveryAttempt | ~300 bytes | Per recovery (typically 1-2) |

**Total Memory**: ~3-5 KB per workflow execution

---

## 🚀 Extensibility Guide

### Adding a New Agent

```typescript
// 1. Create agent file: src/agents/DatabaseRetryAgent.ts
import { Agent, RecoveryAction, WorkflowContext } from './types';

export class DatabaseRetryAgent extends Agent {
  name = 'DatabaseRetryAgent';
  
  canHandle(context: WorkflowContext): boolean {
    const failedStep = context.steps[context.steps.length - 1];
    return failedStep.error?.includes('database connection timeout');
  }
  
  async recover(context: WorkflowContext): Promise<RecoveryAction> {
    // Wait and retry
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    return {
      success: true,
      actionTaken: 'Waited 2s and will retry database connection',
      timestamp: new Date().toISOString()
    };
  }
}

// 2. Register in src/index.ts
import { DatabaseRetryAgent } from './agents/DatabaseRetryAgent';

const dbAgent = new DatabaseRetryAgent();
motiaEngine.registerAgent(dbAgent);

// 3. Done! Engine automatically uses it when needed
```

### Adding a New Workflow Step

```typescript
// 1. Create step file: src/steps/NotifyCustomer.ts
import { Step, WorkflowContext } from '../core/types';

export const NotifyCustomer: Step = {
  name: 'NotifyCustomer',
  
  async execute(context: WorkflowContext): Promise<void> {
    const email = context.metadata.email;
    const orderId = context.metadata.orderId;
    
    // Send notification (mock)
    console.log(`[NotifyCustomer] Sending notification to ${email} for order ${orderId}`);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Store result
    context.metadata.notificationSent = true;
    context.metadata.notificationTimestamp = new Date().toISOString();
  }
};

// 2. Add to workflow: src/workflows/PaymentProcessingWorkflow.ts
import { NotifyCustomer } from '../steps/NotifyCustomer';

export const PaymentProcessingWorkflow: WorkflowDefinition = {
  name: 'PaymentProcessingWorkflow',
  steps: [
    ValidateAndNormalizeInput,
    ReserveOrder,
    ChargePayment,
    ConfirmOrder,
    NotifyCustomer  // Add here
  ]
};

// 3. Frontend automatically shows new step in timeline!
```

---

## 🎯 Key Design Decisions

### Why In-Memory State?
- **Pro**: Fast, simple, no database setup
- **Pro**: Perfect for demos and hackathons
- **Con**: Lost on restart
- **Production**: Use PostgreSQL + Redis

### Why No Message Queue?
- **Pro**: Synchronous = predictable and easy to debug
- **Pro**: Complete timeline visible immediately
- **Con**: Can't handle long-running steps
- **Production**: Use RabbitMQ/Kafka for async steps

### Why Custom Runtime?
- **Pro**: Full control over recovery logic
- **Pro**: Tailored for observability
- **Pro**: Educational value
- **Con**: More code to maintain
- **Production**: Consider production-ready workflow engines

### Why React (Not Vue/Svelte)?
- **Pro**: Industry standard, judges familiar
- **Pro**: Great TypeScript support
- **Pro**: Easy to demo and explain
- **Con**: Slightly heavier than alternatives

---

## 📈 Production Considerations

### Current Architecture (Demo)
```
Single Node
├─ Express API
├─ In-Memory State
└─ Synchronous Execution
```

### Production Architecture (Future)
```
Load Balancer
├─ API Servers (3+)
│  └─ Stateless (read from DB)
├─ Worker Pool
│  └─ Process workflows asynchronously
├─ PostgreSQL
│  └─ Persistent workflow state
├─ Redis
│  └─ Active workflow cache
└─ Message Queue
   └─ Step execution tasks
```

---

**This architecture enables autonomous self-healing while maintaining complete observability - the core innovation of GhostFlow AI powered by Motia's unified runtime.**
