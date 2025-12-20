/**
 * Advanced Payment API with Production Features
 * 
 * Routes:
 * - POST /api/workflow/process - Execute payment workflow
 * - POST /api/recovery/approve - Approve suspended high-risk workflow
 * - POST /api/recovery/stop - Cancel suspended workflow
 * - POST /api/ai-command - Natural language operations interface
 * - GET /api/executions - View all workflow executions
 * - GET /api/executions/:id - View specific execution
 * - GET /api/circuit-breaker/status - View provider health
 */

import { Router, Request, Response } from 'express';
import { motiaEngine } from '../core/engine';
import { PaymentProcessingWorkflow } from '../workflows/PaymentProcessingWorkflow';
import { RiskPolicy, RecoveryDecision } from '../core/riskPolicy';
import { circuitBreaker } from '../core/providerCircuitBreaker';
import { AICommandCenter, CommandIntent } from '../core/aiCommandCenter';

const router = Router();

/**
 * POST /api/workflow/process
 * 
 * Execute payment workflow with smart risk handling
 * 
 * Request body:
 * {
 *   "orderId": "string",
 *   "userId": "string",
 *   "amount": number,
 *   "paymentMethod": "string"
 * }
 */
router.post('/workflow/process', async (req: Request, res: Response) => {
  try {
    console.log('\n========================================');
    console.log('[API] New payment workflow requested');
    console.log('[API] Input:', JSON.stringify(req.body, null, 2));
    console.log('========================================\n');

    // Execute workflow
    const context = await motiaEngine.executeWorkflow(
      PaymentProcessingWorkflow,
      req.body
    );

    // Success response
    res.status(200).json({
      success: true,
      workflowId: context.workflowId,
      status: context.status,
      message: 'Payment workflow completed successfully',
      context
    });

  } catch (error: any) {
    console.error('[API] Workflow execution failed:', error.message);

    // Get the failed workflow context
    const allExecutions = motiaEngine.getAllExecutions();
    const failedContext = allExecutions[allExecutions.length - 1];

    if (!failedContext) {
      return res.status(500).json({
        success: false,
        error: 'Workflow execution failed with no context',
        message: error.message
      });
    }

    // FEATURE 1: SMART RISK POLICY
    // Assess whether to auto-recover or suspend for human approval
    const riskAssessment = RiskPolicy.assessRisk(failedContext);

    if (riskAssessment.decision === RecoveryDecision.SUSPEND_FOR_APPROVAL) {
      // High-risk transaction - suspend and wait for human approval
      RiskPolicy.suspendForApproval(failedContext, riskAssessment);

      // Update stored context
      motiaEngine.updateExecutionState(failedContext.workflowId, failedContext);

      console.log(`\n🚨 HIGH RISK FAILURE 🚨`);
      console.log(`Workflow ${failedContext.workflowId} SUSPENDED`);
      console.log(`Amount: $${riskAssessment.amount}`);
      console.log(`Reason: ${riskAssessment.reason}`);
      console.log(`Action Required: Human approval needed\n`);

      return res.status(202).json({
        success: false,
        workflowId: failedContext.workflowId,
        status: 'SUSPENDED_HIGH_RISK',
        message: `High value transaction ($${riskAssessment.amount}) failed. Awaiting human approval.`,
        riskAssessment,
        context: failedContext,
        nextAction: {
          approve: `POST /api/recovery/approve { "workflowId": "${failedContext.workflowId}" }`,
          cancel: `POST /api/recovery/stop { "workflowId": "${failedContext.workflowId}" }`
        }
      });
    }

    // Low-risk transaction - auto-recovery will be attempted by recovery endpoint
    res.status(400).json({
      success: false,
      workflowId: failedContext.workflowId,
      status: failedContext.status,
      message: 'Payment workflow failed - auto-recovery available',
      riskAssessment,
      context: failedContext,
      recovery: {
        available: true,
        endpoint: `POST /api/recover/${failedContext.workflowId}`
      }
    });
  }
});

/**
 * POST /api/recovery/approve
 * 
 * Approve a suspended high-risk workflow and trigger recovery
 * 
 * Request body:
 * {
 *   "workflowId": "string"
 * }
 */
router.post('/recovery/approve', async (req: Request, res: Response) => {
  try {
    const { workflowId } = req.body;

    if (!workflowId) {
      return res.status(400).json({
        success: false,
        error: 'workflowId is required'
      });
    }

    console.log(`\n[API] Human approval requested for workflow: ${workflowId}`);

    // Get workflow context
    const context = motiaEngine.getExecutionState(workflowId);

    if (!context) {
      return res.status(404).json({
        success: false,
        error: 'Workflow not found'
      });
    }

    // Check if workflow is suspended
    if (!RiskPolicy.isSuspended(context)) {
      return res.status(400).json({
        success: false,
        error: 'Workflow is not suspended',
        currentStatus: context.status
      });
    }

    // Approve the workflow
    RiskPolicy.approve(context);

    console.log(`[API] ✅ Workflow ${workflowId} APPROVED by human operator`);

    // Now attempt recovery
    const recoveredContext = await motiaEngine.recoverWorkflow(
      workflowId,
      PaymentProcessingWorkflow
    );

    res.status(200).json({
      success: true,
      workflowId: recoveredContext.workflowId,
      status: recoveredContext.status,
      message: 'Workflow approved and recovered successfully',
      context: recoveredContext
    });

  } catch (error: any) {
    console.error('[API] Approval/recovery failed:', error.message);

    res.status(400).json({
      success: false,
      error: error.message,
      message: 'Failed to approve and recover workflow'
    });
  }
});

/**
 * POST /api/recovery/stop
 * 
 * Cancel a suspended workflow (human decision to abort)
 * 
 * Request body:
 * {
 *   "workflowId": "string"
 * }
 */
router.post('/recovery/stop', async (req: Request, res: Response) => {
  try {
    const { workflowId } = req.body;

    if (!workflowId) {
      return res.status(400).json({
        success: false,
        error: 'workflowId is required'
      });
    }

    console.log(`\n[API] Human cancellation requested for workflow: ${workflowId}`);

    // Get workflow context
    const context = motiaEngine.getExecutionState(workflowId);

    if (!context) {
      return res.status(404).json({
        success: false,
        error: 'Workflow not found'
      });
    }

    // Check if workflow is suspended
    if (!RiskPolicy.isSuspended(context)) {
      return res.status(400).json({
        success: false,
        error: 'Workflow is not suspended',
        currentStatus: context.status
      });
    }

    // Cancel the workflow
    RiskPolicy.cancel(context);

    // Update stored context
    motiaEngine.updateExecutionState(workflowId, context);

    console.log(`[API] ❌ Workflow ${workflowId} CANCELLED by human operator`);

    res.status(200).json({
      success: true,
      workflowId: context.workflowId,
      status: 'CANCELLED_BY_HUMAN',
      message: 'Workflow cancelled successfully',
      context
    });

  } catch (error: any) {
    console.error('[API] Cancellation failed:', error.message);

    res.status(400).json({
      success: false,
      error: error.message,
      message: 'Failed to cancel workflow'
    });
  }
});

/**
 * POST /api/ai-command
 * 
 * FEATURE 3: Natural Language Operations
 * 
 * Execute operations using natural language commands
 * 
 * Request body:
 * {
 *   "command": "Retry all failed orders from today"
 * }
 * 
 * Example commands:
 * - "Retry all failed workflows"
 * - "Approve all suspended workflows"
 * - "Cancel high value failures"
 * - "Show status of today's workflows"
 */
router.post('/ai-command', async (req: Request, res: Response) => {
  try {
    const { command } = req.body;

    if (!command || typeof command !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'command (string) is required'
      });
    }

    console.log(`\n========================================`);
    console.log(`[AI Command] Received: "${command}"`);
    console.log(`========================================\n`);

    // Parse command using AI-style parser
    const parsed = AICommandCenter.parseCommand(command);

    // Get all workflows
    const allWorkflows = motiaEngine.getAllExecutions();

    // Filter workflows based on command
    const targetWorkflows = AICommandCenter.filterWorkflows(allWorkflows, parsed.filter);

    console.log(`[AI Command] Found ${targetWorkflows.length} workflows matching filter: ${parsed.filter}`);

    // Execute command based on intent
    const affectedWorkflows: string[] = [];
    let operationDetails: any = {};

    switch (parsed.intent) {
      case CommandIntent.RETRY:
        // Retry all failed/suspended workflows
        for (const workflow of targetWorkflows) {
          try {
            if (workflow.status === 'FAILED' || RiskPolicy.isSuspended(workflow)) {
              // Auto-approve if suspended
              if (RiskPolicy.isSuspended(workflow)) {
                RiskPolicy.approve(workflow);
              }

              // Attempt recovery
              await motiaEngine.recoverWorkflow(workflow.workflowId, PaymentProcessingWorkflow);
              affectedWorkflows.push(workflow.workflowId);
            }
          } catch (error) {
            console.log(`[AI Command] Failed to retry ${workflow.workflowId}:`, (error as Error).message);
          }
        }
        break;

      case CommandIntent.APPROVE_ALL:
        // Approve all suspended workflows
        for (const workflow of targetWorkflows) {
          if (RiskPolicy.isSuspended(workflow)) {
            RiskPolicy.approve(workflow);
            motiaEngine.updateExecutionState(workflow.workflowId, workflow);
            affectedWorkflows.push(workflow.workflowId);
          }
        }
        break;

      case CommandIntent.CANCEL:
        // Cancel all matched workflows
        for (const workflow of targetWorkflows) {
          if (RiskPolicy.isSuspended(workflow)) {
            RiskPolicy.cancel(workflow);
            motiaEngine.updateExecutionState(workflow.workflowId, workflow);
            affectedWorkflows.push(workflow.workflowId);
          }
        }
        break;

      case CommandIntent.STATUS:
        // Just return stats
        operationDetails = {
          total: allWorkflows.length,
          failed: allWorkflows.filter(w => w.status === 'FAILED').length,
          suspended: allWorkflows.filter(w => RiskPolicy.isSuspended(w)).length,
          completed: allWorkflows.filter(w => w.status === 'COMPLETED').length,
          recovered: allWorkflows.filter(w => w.status === 'RECOVERED').length
        };
        affectedWorkflows.push(...AICommandCenter.extractWorkflowIds(targetWorkflows));
        break;
    }

    // Generate AI-style response
    const message = AICommandCenter.generateResponseMessage(
      parsed.intent,
      parsed.filter,
      affectedWorkflows.length
    );

    console.log(`\n[AI Command] ✅ ${message}\n`);

    res.status(200).json({
      success: true,
      message,
      parsed,
      affectedWorkflows,
      count: affectedWorkflows.length,
      details: operationDetails
    });

  } catch (error: any) {
    console.error('[AI Command] Execution failed:', error.message);

    res.status(400).json({
      success: false,
      error: error.message,
      message: 'AI command execution failed'
    });
  }
});

/**
 * GET /api/executions
 * View all workflow executions
 */
router.get('/executions', (req: Request, res: Response) => {
  const executions = motiaEngine.getAllExecutions();
  
  res.status(200).json({
    success: true,
    count: executions.length,
    executions
  });
});

/**
 * GET /api/executions/:id
 * View specific workflow execution
 */
router.get('/executions/:id', (req: Request, res: Response) => {
  const execution = motiaEngine.getExecutionState(req.params.id);
  
  if (!execution) {
    return res.status(404).json({
      success: false,
      error: 'Workflow execution not found'
    });
  }

  res.status(200).json({
    success: true,
    execution
  });
});

/**
 * GET /api/circuit-breaker/status
 * 
 * FEATURE 2: View provider health and circuit breaker status
 */
router.get('/circuit-breaker/status', (req: Request, res: Response) => {
  const healthStatus = circuitBreaker.getHealthStatus();

  res.status(200).json({
    success: true,
    message: 'Provider circuit breaker status',
    providers: healthStatus,
    config: {
      maxFailures: 3,
      timeWindowMinutes: 10
    }
  });
});

/**
 * POST /api/circuit-breaker/reset
 * 
 * Manually reset circuit for a provider (admin operation)
 */
router.post('/circuit-breaker/reset', (req: Request, res: Response) => {
  const { provider } = req.body;

  if (!provider) {
    return res.status(400).json({
      success: false,
      error: 'provider name is required'
    });
  }

  circuitBreaker.resetCircuit(provider);

  res.status(200).json({
    success: true,
    message: `Circuit reset for provider: ${provider}`
  });
});

export default router;
