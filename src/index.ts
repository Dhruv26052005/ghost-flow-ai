/**
 * GhostFlow AI - Main Entry Point
 * 
 * Express server with Motia workflow runtime
 */

import express, { Express, Request, Response } from 'express';
import paymentRouter from './api/payment';

const app: Express = express();
const PORT = process.env.PORT || 3000;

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
    version: '1.0.0 (Day 1)',
    status: 'running',
    endpoints: {
      payment: 'POST /api/pay',
      executions: 'GET /api/executions',
      execution: 'GET /api/executions/:id'
    }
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
  console.log('║         GhostFlow AI - Day 1              ║');
  console.log('║    Motia Workflow Runtime - DEMO          ║');
  console.log('╚════════════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  POST   http://localhost:${PORT}/api/pay`);
  console.log(`  GET    http://localhost:${PORT}/api/executions`);
  console.log(`  GET    http://localhost:${PORT}/api/executions/:id`);
  console.log('');
  console.log('💡 Note: Payment will fail with ProviderA (intentional)');
  console.log('');
});

export default app;
