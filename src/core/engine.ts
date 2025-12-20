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
  StepExecutionRecord,
  RecoveryAttempt  // Day 2: Added
} from './types';
import { Agent } from '../agents/types';  // Day 2: Added

export class MotiaEngine {
  // In-memory state storage (in production, use DB or Motia-native storage)
  private executionHistory: Map<string, WorkflowContext> = new Map();
  
  // Day 2: Registered recovery agents
  private agents: Agent[] = [];

  /**
   * Day 2: Register a recovery agent
   */
  registerAgent(agent: Agent): void {
    this.agents.push(agent);
    console.log(`[Motia] Registered agent: ${agent.name}`);
  }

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
   * Update execution state (for external modifications)
   * Used by risk policy and other advanced features
   */
  updateExecutionState(workflowId: string, context: WorkflowContext): void {
    this.executionHistory.set(workflowId, context);
  }

  /**
   * Generate unique workflow ID
   */
  private generateId(): string {
    return `wf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Day 2: Attempt to recover a failed workflow
   * @param workflowId - ID of the failed workflow
   * @param workflow - Workflow definition
   * @returns Recovery result
   */
  async recoverWorkflow(
    workflowId: string,
    workflow: WorkflowDefinition
  ): Promise<WorkflowContext> {
    console.log(`\n[Motia Recovery] Attempting to recover workflow: ${workflowId}`);

    // Get the failed workflow context
    const context = this.executionHistory.get(workflowId);
    
    if (!context) {
      throw new Error(`Workflow ${workflowId} not found`);
    }

    if (context.status !== WorkflowStatus.FAILED) {
      throw new Error(`Workflow ${workflowId} is not in FAILED state`);
    }

    // Initialize recovery tracking
    if (!context.recoveryAttempts) {
      context.recoveryAttempts = [];
    }
    if (!context.retryCount) {
      context.retryCount = {};
    }

    // Find the failed step
    const failedStep = context.steps[context.steps.length - 1];
    if (!failedStep || failedStep.status !== StepStatus.FAILED) {
      throw new Error('No failed step found in workflow');
    }

    // Check retry limit (prevent infinite loops)
    const retryCount = context.retryCount[failedStep.stepName] || 0;
    if (retryCount >= 1) {
      console.log(`[Motia Recovery] Retry limit reached for step: ${failedStep.stepName}`);
      throw new Error(`Maximum retry attempts (1) reached for step: ${failedStep.stepName}`);
    }

    // Find an agent that can handle this failure
    const capableAgent = this.agents.find(agent => agent.canHandle(context));
    
    if (!capableAgent) {
      console.log('[Motia Recovery] No capable agent found for this failure');
      throw new Error('No recovery agent available for this failure type');
    }

    console.log(`[Motia Recovery] Using agent: ${capableAgent.name}`);

    // Execute recovery
    const recoveryAction = await capableAgent.recover(context);
    
    if (!recoveryAction.success) {
      console.log(`[Motia Recovery] Agent failed to recover: ${recoveryAction.reason}`);
      
      // Record failed recovery attempt
      const attempt: RecoveryAttempt = {
        attemptNumber: context.recoveryAttempts.length + 1,
        agentName: capableAgent.name,
        triggerStep: failedStep.stepName,
        actionTaken: recoveryAction.actionTaken,
        correctedData: recoveryAction.correctedData,
        result: 'FAILED',
        timestamp: recoveryAction.timestamp
      };
      context.recoveryAttempts.push(attempt);
      this.executionHistory.set(workflowId, context);
      
      throw new Error(`Recovery failed: ${recoveryAction.reason}`);
    }

    // Record successful recovery attempt
    const attempt: RecoveryAttempt = {
      attemptNumber: context.recoveryAttempts.length + 1,
      agentName: capableAgent.name,
      triggerStep: failedStep.stepName,
      actionTaken: recoveryAction.actionTaken,
      correctedData: recoveryAction.correctedData,
      result: 'SUCCESS',
      timestamp: recoveryAction.timestamp
    };
    context.recoveryAttempts.push(attempt);

    // Update metadata with corrected data
    if (recoveryAction.correctedData) {
      context.metadata = { ...context.metadata, ...recoveryAction.correctedData };
    }

    // Update retry count
    context.retryCount[failedStep.stepName] = retryCount + 1;

    // Resume workflow from the failed step
    console.log(`[Motia Recovery] Resuming workflow from step: ${failedStep.stepName}`);
    
    const resumedContext = await this.resumeWorkflow(context, workflow, failedStep.stepName);
    
    return resumedContext;
  }

  /**
   * Day 2: Resume workflow execution from a specific step
   * @param context - Workflow context with recovery applied
   * @param workflow - Workflow definition
   * @param fromStepName - Step name to resume from
   * @returns Updated workflow context
   */
  private async resumeWorkflow(
    context: WorkflowContext,
    workflow: WorkflowDefinition,
    fromStepName: string
  ): Promise<WorkflowContext> {
    console.log(`[Motia] Resuming workflow from step: ${fromStepName}`);

    // Update context status
    context.status = WorkflowStatus.RUNNING;
    delete context.endTime;

    // Find the step index to resume from
    const stepIndex = workflow.steps.findIndex(s => s.name === fromStepName);
    if (stepIndex === -1) {
      throw new Error(`Step ${fromStepName} not found in workflow`);
    }

    // Get input for the step (from previous step's output or corrected initial input)
    let currentInput: any;
    
    if (fromStepName === 'ValidateAndNormalizeInput') {
      // For validation step, use corrected initial input from agent
      const latestRecovery = context.recoveryAttempts?.[context.recoveryAttempts.length - 1];
      currentInput = latestRecovery?.correctedData || context.metadata.initialInput;
      console.log(`[Motia] Using corrected input for validation:`, currentInput);
    } else {
      // For other steps, get output from the last successful step before the failed one
      const lastSuccessfulStep = context.steps
        .slice()
        .reverse()
        .find(s => s.status === StepStatus.SUCCESS);
      
      currentInput = lastSuccessfulStep?.output || context.metadata.initialInput;
    }

    // Execute remaining steps starting from the failed step
    for (let i = stepIndex; i < workflow.steps.length; i++) {
      const step = workflow.steps[i];
      
      const stepRecord: StepExecutionRecord = {
        stepName: step.name,
        input: currentInput,
        status: StepStatus.PENDING,
        timestamp: new Date().toISOString()
      };

      try {
        console.log(`[Motia] Re-executing step: ${step.name}`);
        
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
        
        console.error(`[Motia] Step ${step.name} failed again:`, error.message);
        
        // Add failed step to history
        context.steps.push(stepRecord);
        
        // Mark workflow as failed
        context.status = WorkflowStatus.FAILED;
        context.endTime = new Date().toISOString();
        
        // Store execution state
        this.executionHistory.set(context.workflowId, context);
        
        // Throw error
        throw error;
      }

      // Add successful step to history
      context.steps.push(stepRecord);
    }

    // All steps completed successfully after recovery
    context.status = WorkflowStatus.RECOVERED;  // Special status for recovered workflows
    context.endTime = new Date().toISOString();
    
    console.log(`[Motia] Workflow ${context.workflowName} recovered and completed successfully!`);
    
    // Store final state
    this.executionHistory.set(context.workflowId, context);
    
    return context;
  }
}

// Singleton instance
export const motiaEngine = new MotiaEngine();
