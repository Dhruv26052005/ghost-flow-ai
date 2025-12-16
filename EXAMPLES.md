# GhostFlow AI - API Examples

## 1. Valid Payment Request (will fail at ChargePayment with ProviderA)

```bash
curl -X POST http://localhost:3000/api/pay \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORDER-123",
    "amount": 99.99,
    "email": "user@example.com"
  }'
```

**Expected Result:**
- ✅ Step 1: ValidateAndNormalizeInput - SUCCESS
- ✅ Step 2: ReserveOrder - SUCCESS  
- ❌ Step 3: ChargePayment - FAILED (ProviderA timeout)
- ⏭️  Step 4: ConfirmOrder - Not executed

---

## 2. Payment with String Amount (should normalize)

```bash
curl -X POST http://localhost:3000/api/pay \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORDER-456",
    "amount": "75.50",
    "email": "test@example.com"
  }'
```

---

## 3. Missing orderId (validation failure)

```bash
curl -X POST http://localhost:3000/api/pay \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 50.00,
    "email": "test@example.com"
  }'
```

**Expected Result:**
- ❌ Step 1: ValidateAndNormalizeInput - FAILED
- Error: "Validation failed: orderId is required"

---

## 4. Invalid Amount (validation failure)

```bash
curl -X POST http://localhost:3000/api/pay \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORDER-789",
    "amount": -10,
    "email": "invalid@example.com"
  }'
```

**Expected Result:**
- ❌ Step 1: ValidateAndNormalizeInput - FAILED
- Error: "Validation failed: amount must be a positive number"

---

## 5. Missing Email (validation failure)

```bash
curl -X POST http://localhost:3000/api/pay \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORDER-999",
    "amount": 120.00
  }'
```

---

## 6. Invalid Email Format (validation failure)

```bash
curl -X POST http://localhost:3000/api/pay \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "ORDER-111",
    "amount": 25.00,
    "email": "notanemail"
  }'
```

---

## 7. Get All Workflow Executions

```bash
curl http://localhost:3000/api/executions
```

Returns all workflow execution history with complete state.

---

## 8. Get Specific Workflow Execution

```bash
curl http://localhost:3000/api/executions/{workflowId}
```

Replace `{workflowId}` with actual ID from previous response.

---

## 9. Health Check

```bash
curl http://localhost:3000/
```

---

## Testing with ProviderB (Success Scenario)

To test successful payment with ProviderB, you would need to modify the workflow context metadata. This will be added in Day 2+ with AI recovery logic.

For now, the workflow is designed to:
1. Always use ProviderA (which fails)
2. Store complete execution state
3. Enable future AI-based recovery to retry with ProviderB

---

## State Structure Example

Each execution stores:

```json
{
  "workflowId": "wf_1234567890_abc123",
  "workflowName": "PaymentProcessingWorkflow",
  "status": "FAILED",
  "startTime": "2025-12-16T10:30:00.000Z",
  "endTime": "2025-12-16T10:30:02.500Z",
  "steps": [
    {
      "stepName": "ValidateAndNormalizeInput",
      "input": { "orderId": "ORDER-123", ... },
      "output": { "orderId": "ORDER-123", "amount": 99.99, ... },
      "status": "SUCCESS",
      "timestamp": "2025-12-16T10:30:00.100Z"
    },
    {
      "stepName": "ReserveOrder",
      "input": { ... },
      "output": { "reservationId": "RES-...", ... },
      "status": "SUCCESS",
      "timestamp": "2025-12-16T10:30:00.300Z"
    },
    {
      "stepName": "ChargePayment",
      "input": { ... },
      "status": "FAILED",
      "error": "ProviderA timeout: Payment gateway did not respond within 1500ms",
      "timestamp": "2025-12-16T10:30:02.500Z"
    }
  ],
  "metadata": { "initialInput": { ... } }
}
```

This state will be used in Day 2+ for:
- Time-travel debugging
- AI-powered error analysis
- Automatic retry with ProviderB
- Workflow replay from any step
