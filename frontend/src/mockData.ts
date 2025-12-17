import type { WorkflowState, AIReasoning } from './types';

// Mock data for when backend is not running
// This represents a workflow that failed at ChargePayment and was recovered by switching providers

export const mockWorkflowState: WorkflowState = {
  executionId: 'exec-' + Math.random().toString(36).substr(2, 9),
  workflowId: 'wf_demo_123456',
  workflowName: 'PaymentProcessingWorkflow',
  status: 'RECOVERED',
  startTime: '2025-12-17T10:30:00.000Z',
  endTime: '2025-12-17T10:30:15.000Z',
  steps: [
    {
      stepName: 'ValidateAndNormalizeInput',
      status: 'SUCCESS',
      startTime: '2025-12-17T10:30:00.000Z',
      endTime: '2025-12-17T10:30:01.000Z'
    },
    {
      stepName: 'ReserveOrder',
      status: 'SUCCESS',
      startTime: '2025-12-17T10:30:01.000Z',
      endTime: '2025-12-17T10:30:03.000Z'
    },
    {
      stepName: 'ChargePayment',
      status: 'FAILED',
      startTime: '2025-12-17T10:30:03.000Z',
      endTime: '2025-12-17T10:30:05.000Z',
      error: 'ProviderA timeout: Payment gateway did not respond within 1500ms'
    },
    {
      stepName: 'ChargePayment',
      status: 'SUCCESS',
      startTime: '2025-12-17T10:30:10.000Z',
      endTime: '2025-12-17T10:30:12.000Z'
    },
    {
      stepName: 'ConfirmOrder',
      status: 'SUCCESS',
      startTime: '2025-12-17T10:30:12.000Z',
      endTime: '2025-12-17T10:30:15.000Z'
    }
  ],
  recoveryAttempts: [
    {
      attemptNumber: 1,
      agentName: 'WorkflowRecoveryAgent',
      triggerStep: 'ChargePayment',
      actionTaken: 'Switched payment provider from ProviderA to ProviderB',
      result: 'SUCCESS',
      timestamp: '2025-12-17T10:30:08.000Z'
    }
  ]
};

export const mockAIReasoning: AIReasoning = {
  failureDetected: 'ChargePayment step failed with error: ProviderA timeout (1500ms)',
  agentDecision: 'WorkflowRecoveryAgent identified payment provider failure and decided to switch to backup provider',
  actionTaken: 'Automatically switched from ProviderA to ProviderB in workflow metadata',
  resumedFrom: 'ChargePayment (retry with ProviderB)',
  outcome: 'Workflow recovered successfully. Payment processed via ProviderB, order confirmed.'
};

// Mock data for chained recovery scenario (bad input → provider failover)
export const mockChainedRecoveryState: WorkflowState = {
  executionId: 'exec-' + Math.random().toString(36).substr(2, 9),
  workflowId: 'wf_demo_789012',
  workflowName: 'PaymentProcessingWorkflow',
  status: 'RECOVERED',
  startTime: '2025-12-17T11:00:00.000Z',
  endTime: '2025-12-17T11:00:25.000Z',
  steps: [
    {
      stepName: 'ValidateAndNormalizeInput',
      status: 'FAILED',
      startTime: '2025-12-17T11:00:00.000Z',
      endTime: '2025-12-17T11:00:01.000Z',
      error: 'Validation failed: amount must be a positive number'
    },
    {
      stepName: 'ValidateAndNormalizeInput',
      status: 'SUCCESS',
      startTime: '2025-12-17T11:00:05.000Z',
      endTime: '2025-12-17T11:00:06.000Z'
    },
    {
      stepName: 'ReserveOrder',
      status: 'SUCCESS',
      startTime: '2025-12-17T11:00:06.000Z',
      endTime: '2025-12-17T11:00:08.000Z'
    },
    {
      stepName: 'ChargePayment',
      status: 'FAILED',
      startTime: '2025-12-17T11:00:08.000Z',
      endTime: '2025-12-17T11:00:10.000Z',
      error: 'ProviderA timeout: Payment gateway did not respond within 1500ms'
    },
    {
      stepName: 'ChargePayment',
      status: 'SUCCESS',
      startTime: '2025-12-17T11:00:15.000Z',
      endTime: '2025-12-17T11:00:17.000Z'
    },
    {
      stepName: 'ConfirmOrder',
      status: 'SUCCESS',
      startTime: '2025-12-17T11:00:17.000Z',
      endTime: '2025-12-17T11:00:25.000Z'
    }
  ],
  recoveryAttempts: [
    {
      attemptNumber: 1,
      agentName: 'DataSanitizationAgent',
      triggerStep: 'ValidateAndNormalizeInput',
      actionTaken: 'Sanitized input data (removed currency symbols, fixed email format, trimmed whitespace)',
      result: 'SUCCESS',
      timestamp: '2025-12-17T11:00:03.000Z'
    },
    {
      attemptNumber: 2,
      agentName: 'WorkflowRecoveryAgent',
      triggerStep: 'ChargePayment',
      actionTaken: 'Switched payment provider from ProviderA to ProviderB',
      result: 'SUCCESS',
      timestamp: '2025-12-17T11:00:12.000Z'
    }
  ]
};

export const mockChainedAIReasoning: AIReasoning = {
  failureDetected: 'Two-stage failure: (1) Validation error on bad input, (2) Payment provider timeout',
  agentDecision: 'Chained recovery: DataSanitizationAgent fixed input data, then WorkflowRecoveryAgent switched payment provider',
  actionTaken: '1️⃣ Removed "$" symbol from amount, fixed email format\n2️⃣ Switched from ProviderA to ProviderB',
  resumedFrom: 'ValidateAndNormalizeInput (after sanitization), then ChargePayment (after provider switch)',
  outcome: 'Complete recovery: Both failures resolved automatically. Workflow completed successfully with 2 AI interventions.'
};

// Function to generate mock workflow data with random execution ID
export function generateMockWorkflowData(): WorkflowState {
  const useChained = Math.random() > 0.5;
  const baseState = useChained ? mockChainedRecoveryState : mockWorkflowState;
  
  return {
    ...baseState,
    executionId: 'exec-' + Math.random().toString(36).substr(2, 9),
    startTime: new Date(Date.now() - 15000).toISOString(),
    endTime: new Date().toISOString()
  };
}
