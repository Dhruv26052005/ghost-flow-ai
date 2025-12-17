/**
 * Core types for Motia Workflow Runtime
 */

// Step execution status
export enum StepStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  PENDING = 'PENDING'
}

// Workflow execution status
export enum WorkflowStatus {
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  RECOVERED = 'RECOVERED'  // Day 2: Added for self-healing workflows
}

// Step execution result stored in state
export interface StepExecutionRecord {
  stepName: string;
  input: any;
  output?: any;
  status: StepStatus;
  timestamp: string;
  error?: string;
}

// Recovery attempt record (Day 2)
export interface RecoveryAttempt {
  attemptNumber: number;
  agentName: string;
  triggerStep: string;
  actionTaken: string;
  correctedData?: any;
  result: 'SUCCESS' | 'FAILED';
  timestamp: string;
}

// Workflow execution context (state)
export interface WorkflowContext {
  workflowId: string;
  workflowName: string;
  status: WorkflowStatus;
  startTime: string;
  endTime?: string;
  steps: StepExecutionRecord[];
  metadata: Record<string, any>;
  // Day 2: Recovery tracking
  recoveryAttempts?: RecoveryAttempt[];
  retryCount?: Record<string, number>;  // Track retries per step
}

// Abstract Step class
export abstract class Step {
  abstract name: string;
  
  /**
   * Execute the step with given input and context
   * @param input - Step input data
   * @param context - Workflow context for state access
   * @returns Step output data
   */
  abstract execute(input: any, context: WorkflowContext): Promise<any>;
}

// Workflow definition
export interface WorkflowDefinition {
  name: string;
  steps: Step[];
}
