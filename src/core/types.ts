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
  FAILED = 'FAILED'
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

// Workflow execution context (state)
export interface WorkflowContext {
  workflowId: string;
  workflowName: string;
  status: WorkflowStatus;
  startTime: string;
  endTime?: string;
  steps: StepExecutionRecord[];
  metadata: Record<string, any>;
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
