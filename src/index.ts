/**
 * GhostFlow AI - Main Entry Point
 * 
 * Production-grade self-healing workflow backend
 * 
 * Features:
 * - Smart Risk Policy (auto-recover vs human approval)
 * - Adaptive Routing (circuit breaker for providers)
 * - AI Command Center (natural language operations)
 * - Comprehensive observability
 */

import express, { Express, Request, Response } from 'express';
import advancedPaymentRouter from './api/advancedPayment';
import { motiaEngine } from './core/engine';
import { DataSanitizationAgent } from './agents/DataSanitizationAgent';
import { WorkflowRecoveryAgent } from './agents/WorkflowRecoveryAgent';
import { MAX_AUTO_RECOVER_AMOUNT } from './core/riskPolicy';

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Register recovery agents
motiaEngine.registerAgent(new DataSanitizationAgent());
motiaEngine.registerAgent(new WorkflowRecoveryAgent());

// Middleware
app.use(express.json());

// Request logging
app.use((req: Request, res: Response, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api', advancedPaymentRouter);

// Health check with feature description
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'GhostFlow AI',
    version: '3.0.0 (Production)',
    status: 'running',
    features: {
      smartRiskPolicy: {
        enabled: true,
        autoRecoverThreshold: `$${MAX_AUTO_RECOVER_AMOUNT}`,
        description: 'Auto-recover low-risk, suspend high-risk for human approval'
      },
      adaptiveRouting: {
        enabled: true,
        description: 'Circuit breaker prevents cascading failures'
      },
      aiCommandCenter: {
        enabled: true,
        description: 'Natural language operations interface'
      }
    },
    endpoints: {
      workflow: {
        process: 'POST /api/workflow/process',
        executions: 'GET /api/executions',
        execution: 'GET /api/executions/:id'
      },
      recovery: {
        approve: 'POST /api/recovery/approve',
        stop: 'POST /api/recovery/stop'
      },
      ai: {
        command: 'POST /api/ai-command'
      },
      circuitBreaker: {
        status: 'GET /api/circuit-breaker/status',
        reset: 'POST /api/circuit-breaker/reset'
      }
    },
    agents: [
      'DataSanitizationAgent',
      'WorkflowRecoveryAgent'
    ]
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('[Server Error]', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║           GhostFlow AI - Production v3.0                  ║');
  console.log('║       Self-Healing Workflows with AI Intelligence         ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log('');
  console.log('📋 Core Endpoints:');
  console.log(`  POST   http://localhost:${PORT}/api/workflow/process`);
  console.log(`  GET    http://localhost:${PORT}/api/executions`);
  console.log('');
  console.log('🔧 Recovery & Control:');
  console.log(`  POST   http://localhost:${PORT}/api/recovery/approve`);
  console.log(`  POST   http://localhost:${PORT}/api/recovery/stop`);
  console.log('');
  console.log('🤖 AI Operations:');
  console.log(`  POST   http://localhost:${PORT}/api/ai-command`);
  console.log('');
  console.log('📊 Observability:');
  console.log(`  GET    http://localhost:${PORT}/api/circuit-breaker/status`);
  console.log('');
  console.log('✨ Production Features:');
  console.log(`  ✓ Smart Risk Policy (threshold: $${MAX_AUTO_RECOVER_AMOUNT})`);
  console.log('  ✓ Adaptive Routing (circuit breaker)');
  console.log('  ✓ AI Command Center (natural language ops)');
  console.log('  ✓ Human-in-the-loop safety');
  console.log('  ✓ Comprehensive observability');
  console.log('');
});

export default app;
