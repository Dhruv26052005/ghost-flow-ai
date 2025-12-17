/**
 * GhostFlow AI - Premium Dashboard
 * Day 3: Frontend observability interface
 * 
 * Design Philosophy:
 * - Minimal, premium dark theme (inspired by Motia)
 * - Real-time workflow visualization
 * - AI reasoning transparency
 * - Zero clutter, maximum insight
 */

import { useState, useEffect } from 'react';
import WorkflowStatusPanel from './components/WorkflowStatusPanel';
import AIReasoningPanel from './components/AIReasoningPanel';
import ExecutionTimeline from './components/ExecutionTimeline';
import ReplayControl from './components/ReplayControl';
import type { WorkflowState } from './types';
import { generateMockWorkflowData, mockAIReasoning, mockChainedAIReasoning } from './mockData';

function App() {
  const [workflowState, setWorkflowState] = useState<WorkflowState | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate real-time updates (in production, this would be WebSocket)
  useEffect(() => {
    // Initial load
    const initialData = generateMockWorkflowData();
    setWorkflowState(initialData);
    setIsLoading(false);

    // Simulate periodic updates (every 2 seconds)
    const interval = setInterval(() => {
      const updatedData = generateMockWorkflowData();
      setWorkflowState(updatedData);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleReset = () => {
    setIsLoading(true);
    setTimeout(() => {
      const newData = generateMockWorkflowData();
      setWorkflowState(newData);
      setIsLoading(false);
    }, 500);
  };

  if (isLoading || !workflowState) {
    return (
      <div className="min-h-screen bg-background-main flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-accent-primary mx-auto mb-4"></div>
          <p className="text-text-secondary text-lg font-display">Loading GhostFlow AI...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-main text-text-primary font-sans">
      {/* HEADER */}
      <header className="border-b border-border-subtle bg-background-panel/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-hero-gradient flex items-center justify-center glow-primary">
                <span className="text-3xl">👻</span>
              </div>
              <div>
                <h1 className="text-4xl font-bold font-display tracking-tight text-gradient">
                  GhostFlow AI
                </h1>
                <p className="text-sm text-text-secondary mt-1">
                  Self-Healing Backends with Time-Travel Observability
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 rounded-lg border border-border-subtle bg-background-panel text-xs text-text-secondary">
                Execution: <span className="text-text-primary font-mono">{workflowState.executionId.slice(0, 8)}...</span>
              </div>
              <div className="px-4 py-2 rounded-lg border border-accent-primary/30 bg-accent-primary/10 text-xs text-accent-primary animate-pulse">
                ● LIVE
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="container mx-auto px-6 py-8">
        {/* Top Row: Status + AI Reasoning */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <WorkflowStatusPanel workflow={workflowState} />
          <AIReasoningPanel reasoning={workflowState.recoveryAttempts && workflowState.recoveryAttempts.length > 1 ? mockChainedAIReasoning : mockAIReasoning} />
        </div>

        {/* Bottom Row: Timeline + Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ExecutionTimeline workflow={workflowState} />
          </div>
          <div>
            <ReplayControl 
              workflowId={workflowState.workflowId}
              onReplay={async () => handleReset()}
            />
          </div>
        </div>

        {/* Footer Info */}
        <footer className="mt-16 pt-8 border-t border-border-subtle">
          <div className="flex items-center justify-between text-sm text-text-secondary">
            <div className="flex items-center gap-6">
              <span>Powered by <span className="text-accent-primary font-semibold">Motia Runtime</span></span>
              <span className="opacity-50">|</span>
              <span>2 AI Agents Active</span>
              <span className="opacity-50">|</span>
              <span>Autonomous Recovery Enabled</span>
            </div>
            <div className="text-xs opacity-70">
              Hackathon Project - Self-Healing Workflows
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
