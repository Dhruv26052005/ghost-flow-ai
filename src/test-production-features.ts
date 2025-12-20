/**
 * Production Features Test Script
 * 
 * Demonstrates all three advanced features:
 * 1. Smart Risk Policy (auto-recover vs human approval)
 * 2. Adaptive Routing (circuit breaker)
 * 3. AI Command Center (natural language ops)
 * 
 * Run: npx ts-node src/test-production-features.ts
 */

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║     GhostFlow AI - Production Features Test Suite         ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

const BASE_URL = 'http://localhost:3000/api';

/**
 * Test 1: Smart Risk Policy - Low Value (Auto-Recover)
 */
async function testLowRiskAutoRecover() {
  console.log('\n========== TEST 1: Low-Risk Auto-Recovery ==========');
  console.log('Testing transaction < $50 (should auto-recover)...\n');

  try {
    const response = await fetch(`${BASE_URL}/workflow/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'ORD-LOW-001',
        userId: 'user-123',
        amount: 25.99, // Low risk
        paymentMethod: 'credit_card'
      })
    });

    const data: any = await response.json();
    console.log('Response:', JSON.stringify(data, null, 2));

    if (data.riskAssessment) {
      console.log('\n✅ Risk Assessment:');
      console.log(`   Decision: ${data.riskAssessment.decision}`);
      console.log(`   Risk Level: ${data.riskAssessment.riskLevel}`);
      console.log(`   Reason: ${data.riskAssessment.reason}`);
    }
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

/**
 * Test 2: Smart Risk Policy - High Value (Suspend for Approval)
 */
async function testHighRiskSuspension() {
  console.log('\n========== TEST 2: High-Risk Suspension ==========');
  console.log('Testing transaction >= $50 (should suspend)...\n');

  try {
    const response = await fetch(`${BASE_URL}/workflow/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: 'ORD-HIGH-001',
        userId: 'user-456',
        amount: 499.99, // High risk
        paymentMethod: 'credit_card'
      })
    });

    const data: any = await response.json();
    console.log('Response:', JSON.stringify(data, null, 2));

    if (data.status === 'SUSPENDED_HIGH_RISK') {
      console.log('\n✅ Workflow Suspended for Human Approval');
      console.log(`   Workflow ID: ${data.workflowId}`);
      console.log(`   Amount: $${data.riskAssessment.amount}`);
      console.log(`   Next Actions:`);
      console.log(`   - Approve: ${data.nextAction.approve}`);
      console.log(`   - Cancel: ${data.nextAction.stop}`);

      return data.workflowId; // Return for next test
    }
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

/**
 * Test 3: Human Approval
 */
async function testHumanApproval(workflowId: string) {
  if (!workflowId) {
    console.log('\n⚠️ Skipping approval test (no suspended workflow)');
    return;
  }

  console.log('\n========== TEST 3: Human Approval ==========');
  console.log(`Approving workflow: ${workflowId}...\n`);

  try {
    const response = await fetch(`${BASE_URL}/recovery/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workflowId })
    });

    const data: any = await response.json();
    console.log('Response:', JSON.stringify(data, null, 2));

    if (data.success) {
      console.log('\n✅ Workflow Approved and Recovered');
      console.log(`   Final Status: ${data.status}`);
    }
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

/**
 * Test 4: Circuit Breaker Status
 */
async function testCircuitBreakerStatus() {
  console.log('\n========== TEST 4: Circuit Breaker Status ==========');
  console.log('Checking provider health...\n');

  try {
    const response = await fetch(`${BASE_URL}/circuit-breaker/status`);
    const data: any = await response.json();
    
    console.log('Circuit Breaker Status:');
    console.log(JSON.stringify(data, null, 2));

    if (data.providers) {
      console.log('\n📊 Provider Health:');
      for (const [provider, status] of Object.entries(data.providers as any)) {
        console.log(`   ${provider}:`);
        console.log(`     Failures: ${(status as any).failures}`);
        console.log(`     Circuit: ${(status as any).circuitOpen ? '🔴 OPEN' : '🟢 CLOSED'}`);
      }
    }
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

/**
 * Test 5: Adaptive Routing (Trigger Multiple Failures)
 */
async function testAdaptiveRouting() {
  console.log('\n========== TEST 5: Adaptive Routing ==========');
  console.log('Triggering multiple failures to open circuit...\n');

  for (let i = 1; i <= 5; i++) {
    console.log(`Attempt ${i}...`);
    try {
      await fetch(`${BASE_URL}/workflow/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: `ORD-CIRCUIT-00${i}`,
          userId: 'user-789',
          amount: 19.99,
          paymentMethod: 'credit_card'
        })
      });
    } catch (error) {
      // Ignore individual failures
    }
  }

  console.log('\n✅ Multiple workflows attempted');
  console.log('Circuit breaker should have opened if Stripe failed 3+ times');
}

/**
 * Test 6: AI Command Center - Natural Language
 */
async function testAICommand(command: string) {
  console.log('\n========== TEST 6: AI Command Center ==========');
  console.log(`Command: "${command}"\n`);

  try {
    const response = await fetch(`${BASE_URL}/ai-command`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command })
    });

    const data: any = await response.json();
    console.log('AI Response:');
    console.log(JSON.stringify(data, null, 2));

    if (data.parsed) {
      console.log('\n🤖 Parsed Intent:');
      console.log(`   Intent: ${data.parsed.intent}`);
      console.log(`   Filter: ${data.parsed.filter}`);
      console.log(`   Confidence: ${(data.parsed.confidence * 100).toFixed(0)}%`);
    }

    if (data.message) {
      console.log(`\n💬 ${data.message}`);
    }
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('Starting test suite...\n');
  console.log('⚠️ Make sure backend is running: npm run start\n');

  // Wait for user
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 1: Low-risk auto-recover
  await testLowRiskAutoRecover();
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 2: High-risk suspension
  const suspendedWorkflowId = await testHighRiskSuspension();
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 3: Human approval
  if (suspendedWorkflowId) {
    await testHumanApproval(suspendedWorkflowId);
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  // Test 4: Circuit breaker status
  await testCircuitBreakerStatus();
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 5: Adaptive routing
  await testAdaptiveRouting();
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Test 6: AI commands
  await testAICommand('Retry all failed workflows from today');
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await testAICommand('Show status of suspended workflows');
  await new Promise(resolve => setTimeout(resolve, 1000));

  await testAICommand('Approve all high value failures');

  console.log('\n\n╔════════════════════════════════════════════════════════════╗');
  console.log('║              Test Suite Complete!                         ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
}

// Run tests
runAllTests().catch(console.error);
