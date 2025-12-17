/**
 * Agent Types for Day 2 Self-Healing
 * 
 * Agents are autonomous components that can analyze and fix workflow failures
 */

import { WorkflowContext } from '../core/types';

// Recovery action result
export interface RecoveryAction {
  agentName: string;
  actionTaken: string;
  correctedData?: any;
  success: boolean;
  timestamp: string;
  reason?: string;
}

// Recovery attempt record
export interface RecoveryAttempt {
  attemptNumber: number;
  agentName: string;
  triggerStep: string;
  action: RecoveryAction;
  result: 'SUCCESS' | 'FAILED';
}

// Abstract Agent class
export abstract class Agent {
  abstract name: string;
  
  /**
   * Analyze workflow failure and determine if agent can help
   * @param context - Workflow context with failure information
   * @returns true if agent can handle this failure
   */
  abstract canHandle(context: WorkflowContext): boolean;
  
  /**
   * Execute recovery action
   * @param context - Workflow context
   * @returns Recovery action result
   */
  abstract recover(context: WorkflowContext): Promise<RecoveryAction>;
}
