/**
 * Motia Workflow Engine
 * 
 * Simple in-memory workflow executor with state persistence
 */

import { 
  WorkflowDefinition, 
  WorkflowContext, 
  WorkflowStatus, 
  StepStatus,
  StepExecutionRecord 
} from './types';

export class MotiaEngine {
  // In-memory state storage (in production, use DB or Motia-native storage)
  private executionHistory: Map<string, WorkflowContext> = new Map();

  /**
   * Execute a workflow with given input
   * @param workflow - Workflow definition with steps
   * @param input - Initial input data
   * @returns Workflow execution context
   */
  async executeWorkflow(
    workflow: WorkflowDefinition, 
    input: any
  ): Promise<WorkflowContext> {
    // Initialize workflow context
    const context: WorkflowContext = {
      workflowId: this.generateId(),
      workflowName: workflow.name,
      status: WorkflowStatus.RUNNING,
      startTime: new Date().toISOString(),
      steps: [],
      metadata: { initialInput: input }
    };

    console.log(`[Motia] Starting workflow: ${workflow.name} (ID: ${context.workflowId})`);

    let currentInput = input;

    // Execute steps sequentially
    for (const step of workflow.steps) {
      const stepRecord: StepExecutionRecord = {
        stepName: step.name,
        input: currentInput,
        status: StepStatus.PENDING,
        timestamp: new Date().toISOString()
      };

      try {
        console.log(`[Motia] Executing step: ${step.name}`);
        
        // Execute step
        const output = await step.execute(currentInput, context);
        
        // Record success
        stepRecord.output = output;
        stepRecord.status = StepStatus.SUCCESS;
        
        console.log(`[Motia] Step ${step.name} completed successfully`);
        
        // Pass output to next step
        currentInput = output;
        
      } catch (error: any) {
        // Record failure
        stepRecord.status = StepStatus.FAILED;
        stepRecord.error = error.message || 'Unknown error';
        
        console.error(`[Motia] Step ${step.name} failed:`, error.message);
        
        // Add failed step to history
        context.steps.push(stepRecord);
        
        // Mark workflow as failed
        context.status = WorkflowStatus.FAILED;
        context.endTime = new Date().toISOString();
        
        // Store execution state
        this.executionHistory.set(context.workflowId, context);
        
        // Throw error to stop execution
        throw error;
      }

      // Add successful step to history
      context.steps.push(stepRecord);
    }

    // All steps completed successfully
    context.status = WorkflowStatus.COMPLETED;
    context.endTime = new Date().toISOString();
    
    console.log(`[Motia] Workflow ${workflow.name} completed successfully`);
    
    // Store final state
    this.executionHistory.set(context.workflowId, context);
    
    return context;
  }

  /**
   * Get workflow execution state by ID
   */
  getExecutionState(workflowId: string): WorkflowContext | undefined {
    return this.executionHistory.get(workflowId);
  }

  /**
   * Get all execution history
   */
  getAllExecutions(): WorkflowContext[] {
    return Array.from(this.executionHistory.values());
  }

  /**
   * Generate unique workflow ID
   */
  private generateId(): string {
    return `wf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Singleton instance
export const motiaEngine = new MotiaEngine();
