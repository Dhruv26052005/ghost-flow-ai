/**
 * Payment API
 * 
 * POST /pay - Triggers PaymentProcessingWorkflow
 * POST /recover/:id - Attempts to recover a failed workflow (Day 2)
 */

import { Router, Request, Response } from 'express';
import { motiaEngine } from '../core/engine';
import { PaymentProcessingWorkflow } from '../workflows/PaymentProcessingWorkflow';

const router = Router();

/**
 * POST /pay
 * 
 * Request body:
 * {
 *   "orderId": "string",
 *   "amount": number | string,
 *   "email": "string"
 * }
 */
router.post('/pay', async (req: Request, res: Response) => {
  try {
    console.log('[API] Received payment request:', req.body);

    // Execute workflow
    const context = await motiaEngine.executeWorkflow(
      PaymentProcessingWorkflow,
      req.body
    );

    // Return success response
    res.status(200).json({
      success: true,
      workflowId: context.workflowId,
      status: context.status,
      message: 'Payment processed successfully',
      context
    });

  } catch (error: any) {
    console.error('[API] Payment workflow failed:', error.message);

    // Get the failed workflow context if available
    // (The engine stores it even on failure)
    const allExecutions = motiaEngine.getAllExecutions();
    const failedContext = allExecutions[allExecutions.length - 1];

    // Return structured error response
    res.status(400).json({
      success: false,
      error: error.message,
      workflowId: failedContext?.workflowId,
      status: failedContext?.status,
      message: 'Payment workflow failed',
      context: failedContext
    });
  }
});

/**
 * GET /executions
 * 
 * Get all workflow execution history (for debugging)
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
 * GET /executions/:id
 * 
 * Get specific workflow execution by ID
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
 * POST /recover/:id
 * 
 * Day 2: Attempt to recover a failed workflow
 */
router.post('/recover/:id', async (req: Request, res: Response) => {
  try {
    const workflowId = req.params.id;
    
    console.log(`[API] Recovery requested for workflow: ${workflowId}`);

    // Attempt recovery
    const recoveredContext = await motiaEngine.recoverWorkflow(
      workflowId,
      PaymentProcessingWorkflow
    );

    // Return success response
    res.status(200).json({
      success: true,
      workflowId: recoveredContext.workflowId,
      status: recoveredContext.status,
      message: 'Workflow recovered successfully',
      recoveryAttempts: recoveredContext.recoveryAttempts,
      context: recoveredContext
    });

  } catch (error: any) {
    console.error('[API] Recovery failed:', error.message);

    res.status(400).json({
      success: false,
      error: error.message,
      message: 'Workflow recovery failed'
    });
  }
});

export default router;
