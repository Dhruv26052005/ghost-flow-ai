// Type definitions for GhostFlow AI workflow data

export type StepStatus = 'SUCCESS' | 'FAILED' | 'RECOVERED' | 'PENDING';

export interface WorkflowStep {
  stepName: string;
  status: StepStatus;
  startTime: string;
  endTime?: string;
  error?: string;
}

export interface RecoveryAttempt {
  attemptNumber: number;
  agentName: string;
  triggerStep: string;
  actionTaken: string;
  correctedData?: any;
  result: 'SUCCESS' | 'FAILED';
  timestamp: string;
}

export interface WorkflowState {
  executionId: string;
  workflowId: string;
  workflowName: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'RECOVERED';
  steps: WorkflowStep[];
  recoveryAttempts?: RecoveryAttempt[];
  startTime: string;
  endTime?: string;
}

export interface AIReasoning {
  failureDetected: string;
  agentDecision: string;
  actionTaken: string;
  resumedFrom: string;
  outcome: string;
}
