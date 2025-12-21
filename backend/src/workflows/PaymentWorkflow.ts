/**
 * Payment Processing Workflow
 * 
 * 🎯 MOTIA CONCEPT: Workflow Orchestration
 * ==========================================
 * This demonstrates Motia's core workflow primitive: composable Steps
 * that execute sequentially with built-in state management and durability.
 * 
 * In Motia, this would be:
 *   - Each step is a Motia Step with its own handler
 *   - Workflow state is managed by Motia's atomic state
 *   - Recovery happens automatically via durable execution
 *   - Observability is built-in (no manual instrumentation)
 * 
 * Workflow Steps:
 * 1. ValidateInput - Validate and normalize payment data
 * 2. ReserveOrder - Reserve order with time-limited lock
 * 3. ChargePayment - Process payment with circuit breaker
 * 4. ConfirmOrder - Confirm and notify customer
 * 
 * Key Features (Motia-inspired):
 * - ✅ Sequential step execution with state preservation
 * - ✅ Durable execution (resume from failure point)
 * - ✅ Atomic operations (all-or-nothing consistency)
 * - ✅ Built-in observability (execution traces)
 * - ✅ Circuit breaker pattern for resilience
 */

import { ValidateInput, PaymentInput } from '../steps/ValidateInput';
import { ReserveOrder } from '../steps/ReserveOrder';
import { ChargePayment } from '../steps/ChargePayment';
import { ConfirmOrder } from '../steps/ConfirmOrder';
import { WorkflowExecution, StepExecution } from '../state/workflowStore';

export class PaymentWorkflow {
  name = 'PaymentWorkflow';

  private steps = [
    new ValidateInput(),
    new ReserveOrder(),
    new ChargePayment(),
    new ConfirmOrder()
  ];

  /**
   * Execute workflow with automatic recovery
   * @param input - Initial payment data
   * @param execution - Workflow execution state (for recovery)
   * @returns Final workflow result
   */
  async execute(
    input: PaymentInput,
    execution: WorkflowExecution
  ): Promise<any> {
    console.log(`\n🚀 Starting ${this.name}`);
    console.log(`   Execution ID: ${execution.id}`);
    console.log(`   Order ID: ${input.orderId}`);
    console.log(`   Amount: $${input.amount}\n`);

    let stepInput = input as any;
    let startIndex = 0;

    // RECOVERY: Resume from last successful step
    if (execution.status === 'RECOVERING') {
      const lastSuccessfulStep = this.findLastSuccessfulStep(execution);
      if (lastSuccessfulStep) {
        startIndex = lastSuccessfulStep.index + 1;
        stepInput = lastSuccessfulStep.output;
        console.log(`♻️  RECOVERING from step ${startIndex}: ${this.steps[startIndex].name}\n`);
      }
    }

    // Execute workflow steps sequentially
    for (let i = startIndex; i < this.steps.length; i++) {
      const step = this.steps[i];
      const stepExecution: StepExecution = {
        index: i,
        name: step.name,
        status: 'RUNNING',
        input: stepInput,
        output: null,
        error: null,
        startedAt: new Date().toISOString(),
        completedAt: null
      };

      // Update execution state
      execution.steps.push(stepExecution);
      execution.currentStep = step.name;

      try {
        // Execute step
        const result = await step.execute(stepInput);

        // Update step state
        stepExecution.status = 'SUCCESS';
        stepExecution.output = result;
        stepExecution.completedAt = new Date().toISOString();

        console.log(`✓ Step ${i + 1}/${this.steps.length} completed: ${step.name}\n`);

        // Pass output as input to next step
        stepInput = result;

      } catch (error: any) {
        // Record failure
        stepExecution.status = 'FAILED';
        stepExecution.error = error.message;
        stepExecution.completedAt = new Date().toISOString();

        console.error(`✗ Step ${i + 1}/${this.steps.length} FAILED: ${step.name}`);
        console.error(`   Error: ${error.message}\n`);

        // Update workflow status
        execution.status = 'FAILED';
        execution.failedAt = new Date().toISOString();
        execution.error = error.message;

        throw error; // Propagate to engine for recovery handling
      }
    }

    // All steps succeeded
    execution.status = 'COMPLETED';
    execution.completedAt = new Date().toISOString();

    console.log(`✅ ${this.name} COMPLETED successfully`);
    console.log(`   Execution ID: ${execution.id}`);
    console.log(`   Duration: ${this.calculateDuration(execution)}\n`);

    return stepInput; // Final result
  }

  /**
   * Find the last successful step for recovery
   */
  private findLastSuccessfulStep(execution: WorkflowExecution): StepExecution | null {
    for (let i = execution.steps.length - 1; i >= 0; i--) {
      if (execution.steps[i].status === 'SUCCESS') {
        return execution.steps[i];
      }
    }
    return null;
  }

  /**
   * Calculate workflow duration
   */
  private calculateDuration(execution: WorkflowExecution): string {
    const start = new Date(execution.startedAt).getTime();
    const end = execution.completedAt 
      ? new Date(execution.completedAt).getTime()
      : Date.now();
    const durationMs = end - start;
    return `${(durationMs / 1000).toFixed(2)}s`;
  }
}
