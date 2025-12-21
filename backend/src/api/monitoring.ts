/**
 * Monitoring API Routes
 */

import { Router, Request, Response } from 'express';
import { AutoRepairOrchestrator, OrchestratorConfig } from '../monitoring/AutoRepairOrchestrator';

const router = Router();

// Store orchestrator instance (in production, use proper DI)
let orchestrator: AutoRepairOrchestrator | null = null;

/**
 * Configure and start monitoring
 */
router.post('/monitoring/configure', async (req: Request, res: Response) => {
  try {
    const config: OrchestratorConfig = {
      github: {
        owner: req.body.githubOwner,
        repo: req.body.githubRepo,
        token: req.body.githubToken,
        branch: req.body.githubBranch || 'main',
      },
      monitoring: {
        checkInterval: req.body.checkInterval || 30000, // 30 seconds
        timeout: req.body.timeout || 5000, // 5 seconds
        healthEndpoint: req.body.healthEndpoint || 'http://localhost:3000/health',
        failureThreshold: req.body.failureThreshold || 3,
      },
      autoRepairEnabled: req.body.autoRepairEnabled !== false,
      requireApproval: req.body.requireApproval !== false,
    };

    // Stop existing orchestrator if any
    if (orchestrator) {
      orchestrator.stop();
    }

    // Create and start new orchestrator
    orchestrator = new AutoRepairOrchestrator(config);
    await orchestrator.start();

    res.json({
      success: true,
      message: 'Auto-repair monitoring configured and started',
      config: {
        githubRepo: `${config.github.owner}/${config.github.repo}`,
        checkInterval: config.monitoring.checkInterval,
        autoRepairEnabled: config.autoRepairEnabled,
        requireApproval: config.requireApproval,
      },
    });

  } catch (error: any) {
    console.error('[Monitoring API] Configuration error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * Get monitoring status
 */
router.get('/monitoring/status', (req: Request, res: Response) => {
  if (!orchestrator) {
    return res.json({
      isActive: false,
      message: 'Monitoring not configured. Use POST /monitoring/configure to start.',
    });
  }

  const status = orchestrator.getStatus();
  res.json(status);
});

/**
 * Stop monitoring
 */
router.post('/monitoring/stop', (req: Request, res: Response) => {
  if (!orchestrator) {
    return res.json({
      success: false,
      message: 'No active monitoring to stop',
    });
  }

  orchestrator.stop();
  orchestrator = null;

  res.json({
    success: true,
    message: 'Monitoring stopped',
  });
});

/**
 * Get latest diagnosis
 */
router.get('/monitoring/diagnosis', (req: Request, res: Response) => {
  if (!orchestrator) {
    return res.status(400).json({
      error: 'Monitoring not configured',
    });
  }

  const diagnosis = orchestrator.getLatestDiagnosis();
  
  if (!diagnosis) {
    return res.json({
      message: 'No diagnostic reports available yet',
    });
  }

  res.json(diagnosis);
});

/**
 * Trigger manual repair
 */
router.post('/monitoring/repair/:actionId', async (req: Request, res: Response) => {
  if (!orchestrator) {
    return res.status(400).json({
      error: 'Monitoring not configured',
    });
  }

  try {
    const result = await orchestrator.triggerRepair(req.params.actionId);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({
      error: error.message,
    });
  }
});

/**
 * Force health check
 */
router.post('/monitoring/check-now', async (req: Request, res: Response) => {
  if (!orchestrator) {
    return res.status(400).json({
      error: 'Monitoring not configured',
    });
  }

  try {
    const result = await orchestrator.forceHealthCheck();
    res.json(result);
  } catch (error: any) {
    res.status(500).json({
      error: error.message,
    });
  }
});

export default router;
