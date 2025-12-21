/**
 * GhostFlow AI - API Layer
 * 
 * Comprehensive REST API for workflow execution and observability:
 * 
 * Workflow Execution:
 * - POST /api/workflow/execute - Execute new workflow
 * - GET /api/workflow/:id - Get workflow status
 * - GET /api/workflows - List all workflows
 * 
 * Recovery Management:
 * - POST /api/recovery/approve - Approve suspended workflow
 * - POST /api/recovery/stop - Stop workflow permanently
 * - POST /api/recovery/retry - Retry failed workflow
 * 
 * AI Operations:
 * - POST /api/ai-command - Natural language ops
 * 
 * Observability:
 * - GET /api/circuit-breaker/status - Provider health
 */

import { Request, Response, Router } from 'express';
import { PaymentWorkflow } from './workflows/PaymentWorkflow';
import { PaymentInput } from './steps/ValidateInput';
import { workflowStore, WorkflowExecution } from './state/workflowStore';
import { circuitBreaker } from './steps/ChargePayment';
import monitoringRouter from './api/monitoring';

const router = Router();

// Mount monitoring routes
router.use(monitoringRouter);

// Risk policy constant
const MAX_AUTO_RECOVER = 50; // USD

/**
 * Execute new payment workflow
 */
router.post('/workflow/execute', async (req: Request, res: Response) => {
  try {
    const input: PaymentInput = req.body;

    // Validate required fields
    if (!input.orderId || !input.amount || !input.email) {
      return res.status(400).json({
        error: 'Missing required fields: orderId, amount, email'
      });
    }

    // Create execution record
    const execution = workflowStore.createExecution('PaymentWorkflow', input);
    
    // Execute workflow asynchronously
    const workflow = new PaymentWorkflow();
    
    workflow.execute(input, execution)
      .then(() => {
        console.log(`✅ Workflow ${execution.id} completed successfully`);
      })
      .catch(async (error: Error) => {
        console.error(`❌ Workflow ${execution.id} failed:`, error.message);
        
        // Apply risk policy
        const amount = typeof input.amount === 'string' 
          ? parseFloat(input.amount) 
          : input.amount;

        if (amount < MAX_AUTO_RECOVER) {
          // LOW RISK: Auto-recover
          console.log(`💡 LOW RISK transaction ($${amount}) - AUTO RECOVERY`);
          execution.status = 'RECOVERING';
          execution.riskLevel = 'LOW';
          execution.recoveryAttempts = (execution.recoveryAttempts || 0) + 1;
          execution.recoveryReason = 'Auto-recovery due to low transaction value';
          execution.recoveredAt = new Date().toISOString();

          // Retry with backup provider
          setTimeout(async () => {
            try {
              await workflow.execute(input, execution);
              console.log(`✅ Workflow ${execution.id} RECOVERED successfully`);
            } catch (retryError: any) {
              console.error(`❌ Recovery failed for ${execution.id}:`, retryError.message);
            }
          }, 1000);

        } else {
          // HIGH RISK: Suspend for approval
          console.log(`⚠️  HIGH RISK transaction ($${amount}) - REQUIRES APPROVAL`);
          workflowStore.suspendForApproval(
            execution.id,
            'HIGH',
            `Transaction amount ($${amount}) exceeds auto-recovery threshold ($${MAX_AUTO_RECOVER})`
          );
        }
      });

    // Return execution ID immediately
    res.status(202).json({
      executionId: execution.id,
      status: 'RUNNING',
      message: 'Workflow execution started'
    });

  } catch (error: any) {
    console.error('[API] Workflow execution error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * Get workflow execution status
 */
router.get('/workflow/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const execution = workflowStore.getExecution(id);

    if (!execution) {
      return res.status(404).json({
        error: 'Workflow execution not found',
        executionId: id
      });
    }

    res.json(execution);

  } catch (error: any) {
    console.error('[API] Get workflow error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * List all workflow executions
 */
router.get('/workflows', (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    
    let executions: WorkflowExecution[];
    if (status) {
      executions = workflowStore.getExecutionsByStatus(status as any);
    } else {
      executions = workflowStore.getAllExecutions();
    }

    res.json({
      count: executions.length,
      executions
    });

  } catch (error: any) {
    console.error('[API] List workflows error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * Approve suspended workflow for recovery
 */
router.post('/recovery/approve', async (req: Request, res: Response) => {
  try {
    const { executionId, approver = 'human-operator' } = req.body;

    if (!executionId) {
      return res.status(400).json({
        error: 'Missing required field: executionId'
      });
    }

    const execution = workflowStore.getExecution(executionId);
    if (!execution) {
      return res.status(404).json({
        error: 'Workflow execution not found'
      });
    }

    if (execution.status !== 'SUSPENDED_HIGH_RISK') {
      return res.status(400).json({
        error: 'Workflow is not suspended',
        currentStatus: execution.status
      });
    }

    // Approve recovery
    workflowStore.approveRecovery(executionId, approver);

    // Retry workflow
    const workflow = new PaymentWorkflow();
    const input = execution.input;
    execution.recoveryAttempts = (execution.recoveryAttempts || 0) + 1;

    workflow.execute(input, execution)
      .then(() => {
        console.log(`✅ Approved workflow ${executionId} completed`);
      })
      .catch((error: Error) => {
        console.error(`❌ Approved workflow ${executionId} failed again:`, error.message);
      });

    res.json({
      message: 'Recovery approved and workflow restarted',
      executionId,
      approver,
      status: 'RECOVERING'
    });

  } catch (error: any) {
    console.error('[API] Approve recovery error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * Stop workflow permanently
 */
router.post('/recovery/stop', (req: Request, res: Response) => {
  try {
    const { executionId, reason = 'Stopped by operator' } = req.body;

    if (!executionId) {
      return res.status(400).json({
        error: 'Missing required field: executionId'
      });
    }

    const execution = workflowStore.getExecution(executionId);
    if (!execution) {
      return res.status(404).json({
        error: 'Workflow execution not found'
      });
    }

    workflowStore.stopExecution(executionId, reason);

    res.json({
      message: 'Workflow stopped successfully',
      executionId,
      reason
    });

  } catch (error: any) {
    console.error('[API] Stop workflow error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * Retry failed workflow
 */
router.post('/recovery/retry', async (req: Request, res: Response) => {
  try {
    const { executionId } = req.body;

    if (!executionId) {
      return res.status(400).json({
        error: 'Missing required field: executionId'
      });
    }

    const execution = workflowStore.getExecution(executionId);
    if (!execution) {
      return res.status(404).json({
        error: 'Workflow execution not found'
      });
    }

    if (execution.status !== 'FAILED') {
      return res.status(400).json({
        error: 'Can only retry failed workflows',
        currentStatus: execution.status
      });
    }

    // Mark as recovering
    execution.status = 'RECOVERING';
    execution.recoveryAttempts = (execution.recoveryAttempts || 0) + 1;
    execution.recoveredAt = new Date().toISOString();

    // Retry workflow
    const workflow = new PaymentWorkflow();
    const input = execution.input;

    workflow.execute(input, execution)
      .then(() => {
        console.log(`✅ Retried workflow ${executionId} completed`);
      })
      .catch((error: Error) => {
        console.error(`❌ Retry failed for ${executionId}:`, error.message);
      });

    res.json({
      message: 'Workflow retry started',
      executionId,
      attempt: execution.recoveryAttempts
    });

  } catch (error: any) {
    console.error('[API] Retry workflow error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * Natural Language AI Command Processing
 */
router.post('/ai-command', async (req: Request, res: Response) => {
  try {
    const { command } = req.body;

    if (!command || typeof command !== 'string') {
      return res.status(400).json({
        error: 'Missing required field: command (string)'
      });
    }

    console.log(`[AI Command] Processing: "${command}"`);

    // Simple pattern matching (in production, use LLM)
    const lowerCommand = command.toLowerCase();

    // Pattern: "retry workflow <id>"
    if (lowerCommand.includes('retry') && lowerCommand.includes('workflow')) {
      const execIdMatch = command.match(/exec_\w+/);
      if (execIdMatch) {
        const execId = execIdMatch[0];
        const execution = workflowStore.getExecution(execId);
        
        if (!execution) {
          return res.json({
            understood: true,
            intent: 'retry_workflow',
            error: 'Workflow not found',
            executionId: execId
          });
        }

        // Trigger retry
        execution.status = 'RECOVERING';
        execution.recoveryAttempts = (execution.recoveryAttempts || 0) + 1;

        const workflow = new PaymentWorkflow();
        workflow.execute(execution.input, execution);

        return res.json({
          understood: true,
          intent: 'retry_workflow',
          action: 'Workflow retry initiated',
          executionId: execId
        });
      }
    }

    // Pattern: "approve <id>"
    if (lowerCommand.includes('approve')) {
      const execIdMatch = command.match(/exec_\w+/);
      if (execIdMatch) {
        const execId = execIdMatch[0];
        const execution = workflowStore.getExecution(execId);
        
        if (execution && execution.status === 'SUSPENDED_HIGH_RISK') {
          workflowStore.approveRecovery(execId, 'ai-command');
          
          const workflow = new PaymentWorkflow();
          workflow.execute(execution.input, execution);

          return res.json({
            understood: true,
            intent: 'approve_recovery',
            action: 'Recovery approved and restarted',
            executionId: execId
          });
        }
      }
    }

    // Pattern: "stop <id>"
    if (lowerCommand.includes('stop')) {
      const execIdMatch = command.match(/exec_\w+/);
      if (execIdMatch) {
        const execId = execIdMatch[0];
        workflowStore.stopExecution(execId, 'Stopped via AI command');

        return res.json({
          understood: true,
          intent: 'stop_workflow',
          action: 'Workflow stopped',
          executionId: execId
        });
      }
    }

    // Pattern: "list failed workflows"
    if (lowerCommand.includes('list') && lowerCommand.includes('failed')) {
      const failed = workflowStore.getExecutionsByStatus('FAILED');
      return res.json({
        understood: true,
        intent: 'list_workflows',
        filter: 'FAILED',
        count: failed.length,
        executions: failed.map(e => ({ id: e.id, status: e.status, error: e.error }))
      });
    }

    // Unknown command
    res.json({
      understood: false,
      message: 'Could not parse command. Try: "retry workflow <id>", "approve <id>", "stop <id>", or "list failed workflows"'
    });

  } catch (error: any) {
    console.error('[API] AI command error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * Get circuit breaker status
 */
router.get('/circuit-breaker/status', (req: Request, res: Response) => {
  try {
    const stripeOpen = circuitBreaker.isCircuitOpen('Stripe');
    const paypalOpen = circuitBreaker.isCircuitOpen('PayPal');

    res.json({
      providers: {
        Stripe: {
          status: stripeOpen ? 'OPEN' : 'CLOSED',
          healthy: !stripeOpen,
          message: stripeOpen ? 'Too many failures, routing to backup' : 'Operating normally'
        },
        PayPal: {
          status: paypalOpen ? 'OPEN' : 'CLOSED',
          healthy: !paypalOpen,
          message: paypalOpen ? 'Too many failures' : 'Operating normally'
        }
      },
      recommendedProvider: circuitBreaker.getRecommendedProvider('Stripe', 'PayPal')
    });

  } catch (error: any) {
    console.error('[API] Circuit breaker status error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

export default router;
