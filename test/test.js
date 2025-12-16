/**
 * Test Script for GhostFlow AI
 * 
 * Demonstrates workflow execution with intentional failures
 */

// Test data
const testCases = [
  {
    name: 'Valid Payment (will fail at ChargePayment with ProviderA)',
    data: {
      orderId: 'ORDER-123',
      amount: 99.99,
      email: 'user@example.com'
    }
  },
  {
    name: 'Missing orderId (will fail at validation)',
    data: {
      amount: 50.00,
      email: 'test@example.com'
    }
  },
  {
    name: 'Invalid amount (will fail at validation)',
    data: {
      orderId: 'ORDER-456',
      amount: -10,
      email: 'invalid@example.com'
    }
  },
  {
    name: 'Missing email (will fail at validation)',
    data: {
      orderId: 'ORDER-789',
      amount: 75.50
    }
  }
];

console.log('╔════════════════════════════════════════════╗');
console.log('║    GhostFlow AI - Test Suite             ║');
console.log('╚════════════════════════════════════════════╝');
console.log('');
console.log('Testing workflow with various scenarios...');
console.log('');

// Test each case
testCases.forEach(async (testCase, index) => {
  console.log(`\n[Test ${index + 1}] ${testCase.name}`);
  console.log('Input:', JSON.stringify(testCase.data, null, 2));
  console.log('---');

  try {
    const response = await fetch('http://localhost:3000/api/pay', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testCase.data)
    });

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Success:', result.message);
      console.log('Workflow ID:', result.workflowId);
    } else {
      console.log('❌ Failed:', result.error);
      console.log('Workflow ID:', result.workflowId);
      console.log('Failed at step:', result.context?.steps[result.context.steps.length - 1]?.stepName);
    }
  } catch (error: any) {
    console.log('❌ Request error:', error.message);
  }
});

console.log('\n\n📊 To view all executions, visit:');
console.log('   GET http://localhost:3000/api/executions');
