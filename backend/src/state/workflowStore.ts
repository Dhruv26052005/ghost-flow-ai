/**
 * Workflow State Store
 * 
 * In-memory store for workflow executions.
 * Tracks complete execution history including:
 * - Step-by-step state progression
 * - Input/output for each step
 * - Failure points and recovery attempts
 * - Timing information
 * 
 * This enables:
 * - Time-travel debugging
 * - Automatic recovery from last successful state
 * - Human-in-the-loop approvals
 * - Complete observability
 */

export type WorkflowStatus = 
  | 'RUNNING' 
  | 'COMPLETED' 
  | 'FAILED' 
  | 'RECOVERING'
  | 'SUSPENDED_HIGH_RISK'
  | 'STOPPED';

export type StepStatus = 
  | 'RUNNING' 
  | 'SUCCESS' 
  | 'FAILED';

export interface StepExecution {
  index: number;
  name: string;
  status: StepStatus;
  input: any;
  output: any | null;
  error: string | null;
  startedAt: string;
  completedAt: string | null;
}

export interface WorkflowExecution {
  id: string;
  workflowName: string;
  status: WorkflowStatus;
  currentStep: string | null;
  steps: StepExecution[];
  input: any;
  output: any | null;
  error: string | null;
  startedAt: string;
  completedAt: string | null;
  failedAt: string | null;
  recoveredAt: string | null;
  
  // Risk policy fields
  riskLevel?: 'LOW' | 'HIGH';
  requiresApproval?: boolean;
  approvedBy?: string;
  approvedAt?: string;
  
  // Recovery metadata
  recoveryAttempts?: number;
  recoveryReason?: string;
}

/**
 * In-memory workflow store
 * In production, this would be a database with persistence
 */
class WorkflowStore {
  private executions: Map<string, WorkflowExecution> = new Map();

  /**
   * Create new workflow execution
   */
  createExecution(workflowName: string, input: any): WorkflowExecution {
    const execution: WorkflowExecution = {
      id: this.generateExecutionId(),
      workflowName,
      status: 'RUNNING',
      currentStep: null,
      steps: [],
      input,
      output: null,
      error: null,
      startedAt: new Date().toISOString(),
      completedAt: null,
      failedAt: null,
      recoveredAt: null,
      recoveryAttempts: 0
    };

    this.executions.set(execution.id, execution);
    console.log(`[WorkflowStore] Created execution: ${execution.id}`);
    
    return execution;
  }

  /**
   * Get execution by ID
   */
  getExecution(id: string): WorkflowExecution | null {
    return this.executions.get(id) || null;
  }

  /**
   * Update execution state
   */
  updateExecution(id: string, updates: Partial<WorkflowExecution>): void {
    const execution = this.executions.get(id);
    if (!execution) {
      throw new Error(`Execution not found: ${id}`);
    }

    Object.assign(execution, updates);
    console.log(`[WorkflowStore] Updated execution ${id}: status=${execution.status}`);
  }

  /**
   * Get all executions (for observability)
   */
  getAllExecutions(): WorkflowExecution[] {
    return Array.from(this.executions.values());
  }

  /**
   * Get executions by status
   */
  getExecutionsByStatus(status: WorkflowStatus): WorkflowExecution[] {
    return Array.from(this.executions.values())
      .filter(exec => exec.status === status);
  }

  /**
   * Mark execution as requiring approval
   */
  suspendForApproval(id: string, riskLevel: 'HIGH', reason: string): void {
    const execution = this.executions.get(id);
    if (!execution) {
      throw new Error(`Execution not found: ${id}`);
    }

    execution.status = 'SUSPENDED_HIGH_RISK';
    execution.riskLevel = riskLevel;
    execution.requiresApproval = true;
    execution.recoveryReason = reason;

    console.log(`[WorkflowStore] Suspended execution ${id} for approval`);
    console.log(`   Risk: ${riskLevel}`);
    console.log(`   Reason: ${reason}`);
  }

  /**
   * Approve suspended execution
   */
  approveRecovery(id: string, approver: string): void {
    const execution = this.executions.get(id);
    if (!execution) {
      throw new Error(`Execution not found: ${id}`);
    }

    if (execution.status !== 'SUSPENDED_HIGH_RISK') {
      throw new Error(`Execution ${id} is not suspended`);
    }

    execution.status = 'RECOVERING';
    execution.approvedBy = approver;
    execution.approvedAt = new Date().toISOString();
    execution.requiresApproval = false;

    console.log(`[WorkflowStore] Approved recovery for ${id}`);
    console.log(`   Approved by: ${approver}`);
  }

  /**
   * Stop execution permanently
   */
  stopExecution(id: string, reason: string): void {
    const execution = this.executions.get(id);
    if (!execution) {
      throw new Error(`Execution not found: ${id}`);
    }

    execution.status = 'STOPPED';
    execution.error = reason;
    execution.completedAt = new Date().toISOString();

    console.log(`[WorkflowStore] Stopped execution ${id}: ${reason}`);
  }

  /**
   * Generate unique execution ID
   */
  private generateExecutionId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `exec_${timestamp}_${random}`;
  }

  /**
   * Clear all executions (for testing)
   */
  clear(): void {
    this.executions.clear();
    console.log(`[WorkflowStore] Cleared all executions`);
  }
}

// Singleton instance
export const workflowStore = new WorkflowStore();
