# 📁 Complete Project Structure

## Overview
```
ghost ai/
├── src/                          # Source code (TypeScript)
│   ├── core/                     # Motia runtime core
│   │   ├── types.ts             # Type definitions (Step, Workflow, Context)
│   │   └── engine.ts            # Workflow execution engine
│   │
│   ├── steps/                    # Individual workflow steps
│   │   ├── ValidateAndNormalizeInput.ts   # Step 1: Input validation
│   │   ├── ReserveOrder.ts                # Step 2: Order reservation
│   │   ├── ChargePayment.ts               # Step 3: Payment processing
│   │   └── ConfirmOrder.ts                # Step 4: Order confirmation
│   │
│   ├── workflows/                # Workflow definitions
│   │   └── PaymentProcessingWorkflow.ts   # Main payment workflow
│   │
│   ├── api/                      # REST API endpoints
│   │   └── payment.ts           # Payment API routes
│   │
│   ├── index.ts                 # Server entry point
│   └── test-workflow.ts         # Direct workflow test script
│
├── test/                         # Test files
│   └── test.js                  # HTTP API test examples
│
├── dist/                         # Compiled JavaScript (after build)
│   ├── core/
│   ├── steps/
│   ├── workflows/
│   ├── api/
│   └── index.js
│
├── node_modules/                 # Dependencies
│
├── package.json                  # Project configuration
├── package-lock.json             # Dependency lock file
├── tsconfig.json                 # TypeScript configuration
├── .gitignore                    # Git ignore rules
│
└── Documentation/
    ├── README.md                 # Project overview
    ├── QUICKSTART.md            # Quick start guide
    ├── EXAMPLES.md              # API usage examples
    ├── ARCHITECTURE.md          # System architecture
    ├── DAY1_COMPLETE.md         # Day 1 completion summary
    └── PROJECT_STRUCTURE.md     # This file
```

## File Descriptions

### Core Files

#### `src/core/types.ts`
- **Purpose**: Type definitions for the Motia runtime
- **Contains**:
  - `Step` abstract class
  - `WorkflowDefinition` interface
  - `WorkflowContext` interface
  - `StepExecutionRecord` interface
  - Status enums (StepStatus, WorkflowStatus)
- **Lines**: ~60

#### `src/core/engine.ts`
- **Purpose**: Workflow execution engine
- **Contains**:
  - `MotiaEngine` class
  - `executeWorkflow()` method
  - State storage (Map)
  - Execution history management
- **Lines**: ~128

### Step Files

#### `src/steps/ValidateAndNormalizeInput.ts`
- **Purpose**: Input validation and normalization
- **Features**:
  - Required field validation
  - Type checking
  - String to number conversion
  - Email format validation
- **Lines**: ~74

#### `src/steps/ReserveOrder.ts`
- **Purpose**: Mock order reservation
- **Features**:
  - Generates unique reservation ID
  - Sets expiration time
  - Always succeeds
- **Lines**: ~50

#### `src/steps/ChargePayment.ts`
- **Purpose**: Payment processing with provider selection
- **Features**:
  - ProviderA (fails intentionally)
  - ProviderB (succeeds)
  - Provider selection logic
  - Error handling
- **Lines**: ~94

#### `src/steps/ConfirmOrder.ts`
- **Purpose**: Final order confirmation
- **Features**:
  - Marks workflow complete
  - Generates confirmation message
- **Lines**: ~40

### Workflow Files

#### `src/workflows/PaymentProcessingWorkflow.ts`
- **Purpose**: Main payment workflow definition
- **Contains**:
  - Workflow configuration
  - Step sequence definition
  - All 4 steps in order
- **Lines**: ~23

### API Files

#### `src/api/payment.ts`
- **Purpose**: REST API endpoints
- **Endpoints**:
  - `POST /pay` - Execute payment workflow
  - `GET /executions` - Get all executions
  - `GET /executions/:id` - Get specific execution
- **Lines**: ~102

#### `src/index.ts`
- **Purpose**: Express server entry point
- **Features**:
  - Server setup
  - Middleware configuration
  - Route registration
  - Error handling
- **Lines**: ~71

### Test Files

#### `src/test-workflow.ts`
- **Purpose**: Direct workflow testing
- **Tests**:
  - Valid payment (fails at ChargePayment)
  - Missing orderId (validation failure)
  - Invalid amount (validation failure)
  - String amount normalization
- **Lines**: ~155

#### `test/test.js`
- **Purpose**: HTTP API test examples
- **Contains**: Sample fetch/curl commands
- **Lines**: ~52

### Configuration Files

#### `package.json`
- **Purpose**: Project configuration
- **Contains**:
  - Dependencies (Express, TypeScript)
  - Scripts (build, start, dev)
  - Project metadata

#### `tsconfig.json`
- **Purpose**: TypeScript compiler configuration
- **Contains**:
  - Compilation options
  - Output directory (dist)
  - Module resolution

#### `.gitignore`
- **Purpose**: Git ignore rules
- **Excludes**: node_modules, dist, logs, .env

## Documentation Files

### `README.md`
- Project overview
- Features list
- Installation instructions
- API documentation

### `QUICKSTART.md`
- Quick installation guide
- Running tests
- Common commands
- Troubleshooting

### `EXAMPLES.md`
- Detailed API examples
- curl commands
- Expected responses
- State structure examples

### `ARCHITECTURE.md`
- System architecture diagrams
- Data flow visualization
- Component relationships
- Design patterns

### `DAY1_COMPLETE.md`
- Day 1 completion summary
- Test results
- Success criteria
- Next steps

## Code Statistics

| Category | Files | Lines of Code |
|----------|-------|---------------|
| Core | 2 | ~188 |
| Steps | 4 | ~258 |
| Workflows | 1 | ~23 |
| API | 2 | ~173 |
| Tests | 2 | ~207 |
| **Total** | **11** | **~849** |

## Dependencies

### Production
- `express` - Web framework
- (All others are dev dependencies)

### Development
- `typescript` - Type safety
- `ts-node` - TypeScript execution
- `@types/node` - Node.js types
- `@types/express` - Express types

## Build Output

After running `npm run build`, the `dist/` folder contains:

```
dist/
├── core/
│   ├── types.js
│   ├── types.d.ts
│   ├── engine.js
│   └── engine.d.ts
├── steps/
│   ├── ValidateAndNormalizeInput.js
│   ├── ValidateAndNormalizeInput.d.ts
│   ├── ReserveOrder.js
│   ├── ReserveOrder.d.ts
│   ├── ChargePayment.js
│   ├── ChargePayment.d.ts
│   ├── ConfirmOrder.js
│   └── ConfirmOrder.d.ts
├── workflows/
│   ├── PaymentProcessingWorkflow.js
│   └── PaymentProcessingWorkflow.d.ts
├── api/
│   ├── payment.js
│   └── payment.d.ts
├── index.js
├── index.d.ts
├── test-workflow.js
└── test-workflow.d.ts
```

## Key Features by File

### State Management
- **File**: `src/core/engine.ts`
- **Feature**: In-memory Map stores all workflow executions

### Input Validation
- **File**: `src/steps/ValidateAndNormalizeInput.ts`
- **Feature**: Validates and normalizes all input data

### Intentional Failure
- **File**: `src/steps/ChargePayment.ts`
- **Feature**: ProviderA always fails to demonstrate error handling

### Error Handling
- **Files**: All step files + `src/core/engine.ts`
- **Feature**: Structured error propagation and state tracking

### API Layer
- **File**: `src/api/payment.ts`
- **Feature**: REST endpoints for workflow execution and history

## Environment

- **Language**: TypeScript 5.x
- **Runtime**: Node.js (any recent LTS version)
- **Framework**: Express.js 4.x
- **Module System**: CommonJS
- **Target**: ES2020

## Next Steps for Expansion

To add new features:

1. **New Step**: Add file to `src/steps/`
2. **New Workflow**: Add file to `src/workflows/`
3. **New API**: Extend `src/api/` or create new router
4. **New Test**: Add to `src/test-workflow.ts` or create new test file

---

**Status**: Day 1 Complete ✅  
**Total Files**: 26 (11 code + 15 config/docs)  
**Total Code**: ~849 lines of TypeScript
