/**
 * Workflow Recovery Agent (Day 2)
 * 
 * Automatically recovers from payment failures by switching providers.
 * 
 * Recovery Strategy:
 * - Detects ChargePayment step failure
 * - Identifies provider timeout/failure
 * - Switches from ProviderA → ProviderB
 * - Allows workflow to resume from ChargePayment step
 */

import { Agent, RecoveryAction } from './types';
import { WorkflowContext, StepStatus } from '../core/types';

export class WorkflowRecoveryAgent extends Agent {
  name = 'WorkflowRecoveryAgent';

  /**
   * Check if this agent can handle the failure
   * Only handles ChargePayment failures
   */
  canHandle(context: WorkflowContext): boolean {
    // Find the last failed step
    const lastStep = context.steps[context.steps.length - 1];
    
    if (!lastStep) return false;
    
    // Only handle payment failures
    return (
      lastStep.stepName === 'ChargePayment' &&
      lastStep.status === StepStatus.FAILED
    );
  }

  /**
   * Execute recovery by switching payment provider
   */
  async recover(context: WorkflowContext): Promise<RecoveryAction> {
    console.log(`[${this.name}] Attempting payment recovery...`);

    // Get the failed step
    const failedStep = context.steps[context.steps.length - 1];
    
    if (!failedStep || failedStep.stepName !== 'ChargePayment') {
      return {
        agentName: this.name,
        actionTaken: 'Not a payment failure',
        success: false,
        timestamp: new Date().toISOString(),
        reason: 'Last failed step is not ChargePayment'
      };
    }

    // Check current provider
    const currentProvider = context.metadata?.paymentProvider || 'ProviderA';
    
    console.log(`[${this.name}] Current provider: ${currentProvider}`);
    console.log(`[${this.name}] Failure reason: ${failedStep.error}`);

    // Check if we've already tried recovery
    if (currentProvider === 'ProviderB') {
      return {
        agentName: this.name,
        actionTaken: 'Already attempted recovery with ProviderB',
        success: false,
        timestamp: new Date().toISOString(),
        reason: 'ProviderB also failed - no more providers available'
      };
    }

    // Switch to ProviderB
    const recoveryAction: RecoveryAction = {
      agentName: this.name,
      actionTaken: 'Switched payment provider from ProviderA to ProviderB',
      correctedData: {
        paymentProvider: 'ProviderB',
        previousProvider: currentProvider,
        failureReason: failedStep.error
      },
      success: true,
      timestamp: new Date().toISOString()
    };

    console.log(`[${this.name}] Switching to ProviderB for retry`);

    return recoveryAction;
  }
}
