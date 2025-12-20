export interface WorkflowStep {
  id: number;
  name: string;
  status: 'pending' | 'running' | 'success' | 'failed' | 'recovered';
  duration?: number;
  attempts?: number;
  provider?: string;
  input?: any;
  output?: any;
  error?: {
    message: string;
    stack?: string;
    code?: string;
  };
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  type: 'step_started' | 'step_completed' | 'step_failed' | 'recovery_initiated' | 'ai_decision' | 'human_approval' | 'provider_switched' | 'recovery_completed';
  stepId?: number;
  stepName?: string;
  message: string;
  details?: any;
  provider?: string;
}

export interface AIDecision {
  id: string;
  timestamp: string;
  trigger: string;
  analysis: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  decision: string;
  actionTaken: string;
  explanation: string;
}

export interface ProviderStatus {
  name: string;
  status: 'healthy' | 'degraded' | 'down';
  failures: number;
  circuitState: 'closed' | 'open' | 'half-open';
  lastCheck: string;
}

export interface WorkflowState {
  workflowName: string;
  executionId: string;
  status: 'running' | 'recovered' | 'suspended' | 'failed' | 'success';
  startTime: string;
  endTime?: string;
  duration?: number;
  steps: WorkflowStep[];
  currentStep?: number;
}
