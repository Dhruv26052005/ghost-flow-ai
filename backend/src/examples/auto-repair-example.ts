/**
 * Example: Using the Auto-Repair System
 * 
 * This example shows how to programmatically configure and use
 * the auto-repair monitoring system.
 */

import { AutoRepairOrchestrator, OrchestratorConfig } from '../monitoring/AutoRepairOrchestrator';

// Example configuration
const config: OrchestratorConfig = {
  github: {
    owner: 'your-username',          // Replace with your GitHub username
    repo: 'ghost-flow-ai',           // Replace with your repo name
    token: 'ghp_your_token_here',    // Replace with your GitHub token
    branch: 'main',
  },
  monitoring: {
    checkInterval: 30000,             // Check every 30 seconds
    timeout: 5000,                    // 5 second timeout
    healthEndpoint: 'http://localhost:3000/health',
    failureThreshold: 3,              // Alert after 3 consecutive failures
  },
  autoRepairEnabled: true,            // Enable automatic repairs
  requireApproval: true,              // Require manual approval
};

// Create orchestrator
const orchestrator = new AutoRepairOrchestrator(config);

// Start monitoring
async function startMonitoring() {
  console.log('🚀 Starting Auto-Repair System...\n');
  
  try {
    await orchestrator.start();
    console.log('✅ Monitoring started successfully!\n');
    
    // Monitor for 5 minutes then stop
    setTimeout(() => {
      console.log('\n⏹️  Stopping monitoring...');
      orchestrator.stop();
      process.exit(0);
    }, 5 * 60 * 1000);
    
  } catch (error: any) {
    console.error('❌ Failed to start monitoring:', error.message);
    process.exit(1);
  }
}

// Example: Check status periodically
setInterval(() => {
  const status = orchestrator.getStatus();
  
  if (status.diagnosticReports.length > 0) {
    const latest = status.diagnosticReports[0];
    console.log('\n🔍 Latest Diagnosis:');
    console.log(`   Root Cause: ${latest.rootCause}`);
    console.log(`   Severity: ${latest.severity}`);
    console.log(`   Suggested Actions: ${latest.suggestedActions.length}`);
  }
}, 60000); // Every minute

// Start the system
startMonitoring();

/**
 * Advanced Usage Examples:
 */

// Force a health check
async function forceCheck() {
  const result = await orchestrator.forceHealthCheck();
  console.log('Health check result:', result);
}

// Manually trigger a repair action
async function manualRepair() {
  const diagnosis = orchestrator.getLatestDiagnosis();
  
  if (diagnosis && diagnosis.suggestedActions.length > 0) {
    const action = diagnosis.suggestedActions[0];
    console.log(`Executing repair: ${action.description}`);
    
    const result = await orchestrator.triggerRepair(action.id);
    
    if (result.success) {
      console.log('✅ Repair successful!');
    } else {
      console.log('❌ Repair failed:', result.error);
    }
  }
}

// Export for use in other files
export { orchestrator, forceCheck, manualRepair };
