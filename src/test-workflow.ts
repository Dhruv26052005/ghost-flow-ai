/**
 * Direct Test of Workflow (without HTTP server)
 * 
 * This tests the workflow engine directly to verify everything works
 */

import { motiaEngine } from './core/engine';
import { PaymentProcessingWorkflow } from './workflows/PaymentProcessingWorkflow';

console.log('╔════════════════════════════════════════════╗');
console.log('║    GhostFlow AI - Direct Test            ║');
console.log('╚════════════════════════════════════════════╝');
console.log('');

async function runTests() {
  console.log('TEST 1: Valid payment (will fail at ChargePayment)\n');
  
  try {
    const result = await motiaEngine.executeWorkflow(
      PaymentProcessingWorkflow,
      {
        orderId: 'ORDER-123',
        amount: 99.99,
        email: 'user@example.com'
      }
    );
    
    console.log('\n✅ Workflow completed:', result.status);
    console.log('Workflow ID:', result.workflowId);
    
  } catch (error: any) {
    console.log('\n❌ Workflow failed (as expected):', error.message);
    
    // Get the execution state
    const executions = motiaEngine.getAllExecutions();
    const lastExecution = executions[executions.length - 1];
    
    console.log('\n📊 Execution State:');
    console.log('Workflow ID:', lastExecution.workflowId);
    console.log('Status:', lastExecution.status);
    console.log('Steps executed:', lastExecution.steps.length);
    
    console.log('\n📝 Step Details:');
    lastExecution.steps.forEach((step, index) => {
      console.log(`\n  Step ${index + 1}: ${step.stepName}`);
      console.log(`  Status: ${step.status}`);
      console.log(`  Timestamp: ${step.timestamp}`);
      if (step.error) {
        console.log(`  Error: ${step.error}`);
      }
    });
  }

  console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log('TEST 2: Missing orderId (validation failure)\n');
  
  try {
    const result = await motiaEngine.executeWorkflow(
      PaymentProcessingWorkflow,
      {
        amount: 50.00,
        email: 'test@example.com'
      }
    );
    
    console.log('\n✅ Workflow completed:', result.status);
    
  } catch (error: any) {
    console.log('\n❌ Workflow failed (as expected):', error.message);
    
    const executions = motiaEngine.getAllExecutions();
    const lastExecution = executions[executions.length - 1];
    
    console.log('Failed at step:', lastExecution.steps[lastExecution.steps.length - 1].stepName);
  }

  console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log('TEST 3: Invalid amount (validation failure)\n');
  
  try {
    const result = await motiaEngine.executeWorkflow(
      PaymentProcessingWorkflow,
      {
        orderId: 'ORDER-456',
        amount: -10,
        email: 'invalid@example.com'
      }
    );
    
    console.log('\n✅ Workflow completed:', result.status);
    
  } catch (error: any) {
    console.log('\n❌ Workflow failed (as expected):', error.message);
    
    const executions = motiaEngine.getAllExecutions();
    const lastExecution = executions[executions.length - 1];
    
    console.log('Failed at step:', lastExecution.steps[lastExecution.steps.length - 1].stepName);
  }

  console.log('\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log('TEST 4: String amount normalization\n');
  
  try {
    const result = await motiaEngine.executeWorkflow(
      PaymentProcessingWorkflow,
      {
        orderId: 'ORDER-789',
        amount: '75.50',  // String amount should be normalized
        email: 'success@example.com'
      }
    );
    
    console.log('\n✅ Validation succeeded with normalized amount');
    console.log('Workflow ID:', result.workflowId);
    console.log('Note: Will still fail at ChargePayment with ProviderA (default)');
    
  } catch (error: any) {
    console.log('\n❌ Workflow failed at:', error.message);
    
    const executions = motiaEngine.getAllExecutions();
    const lastExecution = executions[executions.length - 1];
    
    // Show which step validated the amount successfully
    const validateStep = lastExecution.steps.find(s => s.stepName === 'ValidateAndNormalizeInput');
    if (validateStep && validateStep.status === 'SUCCESS') {
      console.log('✅ Amount normalization successful:', validateStep.output);
    }
  }

  console.log('\n\n╔════════════════════════════════════════════╗');
  console.log('║            Test Summary                   ║');
  console.log('╚════════════════════════════════════════════╝');
  
  const allExecutions = motiaEngine.getAllExecutions();
  console.log(`\nTotal executions: ${allExecutions.length}`);
  console.log('\nExecution Summary:');
  allExecutions.forEach((exec, index) => {
    console.log(`  ${index + 1}. ${exec.workflowId} - ${exec.status}`);
  });
  
  console.log('\n✅ All tests completed!');
  console.log('\nNOTE: The workflow correctly fails with ProviderA (default)');
  console.log('      This demonstrates proper error handling and state tracking.');
  console.log('\nNext steps (Day 2+):');
  console.log('  - Add AI-powered error recovery');
  console.log('  - Implement automatic retry with ProviderB');
  console.log('  - Add time-travel debugging UI');
}

// Run tests
runTests().catch(console.error);
