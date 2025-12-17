/**
 * GhostFlow AI - Main Entry Point
 * 
 * Express server with Motia workflow runtime
 * Day 2: Added self-healing agents
 */

import express, { Express, Request, Response } from 'express';
import paymentRouter from './api/payment';
import { motiaEngine } from './core/engine';
import { DataSanitizationAgent } from './agents/DataSanitizationAgent';
import { WorkflowRecoveryAgent } from './agents/WorkflowRecoveryAgent';

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Day 2: Register recovery agents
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
app.use('/api', paymentRouter);

// Health check
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'GhostFlow AI',
    version: '2.0.0 (Day 2 - Self-Healing)',
    status: 'running',
    endpoints: {
      payment: 'POST /api/pay',
      recover: 'POST /api/recover/:id',  // Day 2: New
      executions: 'GET /api/executions',
      execution: 'GET /api/executions/:id'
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
  console.log('╔════════════════════════════════════════════╗');
  console.log('║         GhostFlow AI - Day 2              ║');
  console.log('║    Self-Healing Workflow Runtime          ║');
  console.log('╚════════════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log('');
  console.log('📋 Available endpoints:');
  console.log(`  POST   http://localhost:${PORT}/api/pay`);
  console.log(`  POST   http://localhost:${PORT}/api/recover/:id  [NEW]`);
  console.log(`  GET    http://localhost:${PORT}/api/executions`);
  console.log(`  GET    http://localhost:${PORT}/api/executions/:id`);
  console.log('');
  console.log('🤖 Registered agents:');
  console.log('  • DataSanitizationAgent - Fixes bad input data');
  console.log('  • WorkflowRecoveryAgent - Switches payment providers');
  console.log('');
  console.log('💡 Day 2 Features:');
  console.log('  ✓ Automatic data sanitization');
  console.log('  ✓ Payment provider failover');
  console.log('  ✓ Workflow replay from failure point');
  console.log('');
});

export default app;
