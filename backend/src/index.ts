/**
 * GhostFlow AI - Backend Server
 * 
 * Self-Healing Backend Platform with:
 * - Workflow orchestration (Motia-inspired)
 * - Smart risk policy (auto-recover vs human approval)
 * - Circuit breaker pattern (adaptive routing)
 * - AI command center (natural language ops)
 * - Complete observability (execution-as-state)
 */

import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import apiRouter from './api';

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Allow frontend to connect
app.use(express.json());

// Request logging
app.use((req: Request, res: Response, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'GhostFlow AI',
    version: '3.0.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use('/api', apiRouter);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.path
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('[Server Error]:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.clear();
  console.log('\n' + '='.repeat(60));
  console.log('🚀 GhostFlow AI - Production v3.0');
  console.log('='.repeat(60));
  console.log(`\n✓ Server running on http://localhost:${PORT}`);
  console.log('\n📡 Available Endpoints:');
  console.log('   GET  /health                     - Server health check');
  console.log('   POST /api/workflow/execute       - Execute new workflow');
  console.log('   GET  /api/workflow/:id           - Get workflow status');
  console.log('   GET  /api/workflows              - List all workflows');
  console.log('   POST /api/recovery/approve       - Approve suspended workflow');
  console.log('   POST /api/recovery/stop          - Stop workflow permanently');
  console.log('   POST /api/recovery/retry         - Retry failed workflow');
  console.log('   POST /api/ai-command             - Natural language ops');
  console.log('   GET  /api/circuit-breaker/status - Provider health status');
  console.log('\n🎯 Production Features:');
  console.log('   ✓ Smart Risk Policy (threshold: $50)');
  console.log('   ✓ Circuit Breaker (adaptive routing)');
  console.log('   ✓ AI Command Center (natural language)');
  console.log('   ✓ Human-in-the-loop approvals');
  console.log('   ✓ Complete observability');
  console.log('\n' + '='.repeat(60) + '\n');
});

export default app;
