/**
 * Risk-Based Recovery Policy
 * 
 * Implements intelligent failure handling based on transaction value:
 * - Low-risk transactions: Auto-recover immediately
 * - High-risk transactions: Suspend and wait for human approval
 * 
 * This prevents automated systems from making costly mistakes while
 * maintaining agility for routine operations.
 */

import { WorkflowContext, WorkflowStatus } from './types';

// Policy constants
export const MAX_AUTO_RECOVER_AMOUNT = 50; // USD

export enum RecoveryDecision {
  AUTO_RECOVER = 'AUTO_RECOVER',           // Automatically retry
  SUSPEND_FOR_APPROVAL = 'SUSPEND_FOR_APPROVAL', // Pause and wait for human
  CANCEL = 'CANCEL'                        // Abort immediately
}

export interface RiskAssessment {
  decision: RecoveryDecision;
  reason: string;
  amount: number;
  riskLevel: 'LOW' | 'HIGH';
  requiresHumanApproval: boolean;
}

export class RiskPolicy {
  
  /**
   * Assess risk and determine recovery strategy
   * @param context - Workflow context containing failure and transaction data
   * @returns Risk assessment with recovery decision
   */
  static assessRisk(context: WorkflowContext): RiskAssessment {
    // Extract transaction amount from initial input or metadata
    const amount = this.extractAmount(context);

    console.log(`[RiskPolicy] Assessing transaction amount: $${amount}`);

    // Low-value transactions: auto-recover
    if (amount < MAX_AUTO_RECOVER_AMOUNT) {
      console.log(`[RiskPolicy] LOW RISK (<$${MAX_AUTO_RECOVER_AMOUNT}) - AUTO RECOVERY approved`);
      
      return {
        decision: RecoveryDecision.AUTO_RECOVER,
        reason: `Transaction amount ($${amount}) below auto-recovery threshold ($${MAX_AUTO_RECOVER_AMOUNT})`,
        amount,
        riskLevel: 'LOW',
        requiresHumanApproval: false
      };
    }

    // High-value transactions: suspend for approval
    console.log(`[RiskPolicy] HIGH RISK (>=$${MAX_AUTO_RECOVER_AMOUNT}) - SUSPENDING for human approval`);
    
    return {
      decision: RecoveryDecision.SUSPEND_FOR_APPROVAL,
      reason: `Transaction amount ($${amount}) requires human approval (threshold: $${MAX_AUTO_RECOVER_AMOUNT})`,
      amount,
      riskLevel: 'HIGH',
      requiresHumanApproval: true
    };
  }

  /**
   * Extract transaction amount from workflow context
   * Handles various input formats
   */
  private static extractAmount(context: WorkflowContext): number {
    // Try to get from initial input
    const initialInput = context.metadata?.initialInput;
    
    if (initialInput?.amount) {
      const amount = parseFloat(initialInput.amount.toString());
      if (!isNaN(amount)) {
        return amount;
      }
    }

    // Try to get from first step input
    if (context.steps.length > 0) {
      const firstStep = context.steps[0];
      if (firstStep.input?.amount) {
        const amount = parseFloat(firstStep.input.amount.toString());
        if (!isNaN(amount)) {
          return amount;
        }
      }
    }

    // Default to 0 if not found
    console.warn('[RiskPolicy] Could not extract amount, defaulting to 0');
    return 0;
  }

  /**
   * Mark workflow as suspended (high-risk failure)
   * Updates workflow context to indicate it's waiting for human approval
   */
  static suspendForApproval(context: WorkflowContext, riskAssessment: RiskAssessment): void {
    // Update status to indicate suspension
    context.status = WorkflowStatus.FAILED; // Keep as FAILED but add suspension flag
    context.metadata.suspended = true;
    context.metadata.suspensionReason = riskAssessment.reason;
    context.metadata.suspensionTime = new Date().toISOString();
    context.metadata.requiresApproval = true;
    context.metadata.riskLevel = riskAssessment.riskLevel;

    console.log(`[RiskPolicy] Workflow ${context.workflowId} SUSPENDED for approval`);
    console.log(`[RiskPolicy] Reason: ${riskAssessment.reason}`);
  }

  /**
   * Check if workflow is suspended and awaiting approval
   */
  static isSuspended(context: WorkflowContext): boolean {
    return context.metadata.suspended === true;
  }

  /**
   * Approve a suspended workflow (human intervention)
   * Clears suspension flags to allow recovery
   */
  static approve(context: WorkflowContext): void {
    if (!this.isSuspended(context)) {
      throw new Error(`Workflow ${context.workflowId} is not suspended`);
    }

    console.log(`[RiskPolicy] Workflow ${context.workflowId} APPROVED by human operator`);
    
    context.metadata.suspended = false;
    context.metadata.approvedBy = 'human-operator';
    context.metadata.approvedAt = new Date().toISOString();
    context.metadata.requiresApproval = false;
  }

  /**
   * Cancel a suspended workflow (human intervention)
   * Permanently marks workflow as cancelled
   */
  static cancel(context: WorkflowContext): void {
    if (!this.isSuspended(context)) {
      throw new Error(`Workflow ${context.workflowId} is not suspended`);
    }

    console.log(`[RiskPolicy] Workflow ${context.workflowId} CANCELLED by human operator`);
    
    context.metadata.suspended = false;
    context.metadata.cancelled = true;
    context.metadata.cancelledBy = 'human-operator';
    context.metadata.cancelledAt = new Date().toISOString();
    context.status = WorkflowStatus.FAILED; // Keep as failed
    context.metadata.finalReason = 'CANCELLED_BY_HUMAN';
  }
}
