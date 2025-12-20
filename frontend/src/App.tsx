import { useState } from 'react';
import { Header } from './components/dashboard/Header';
import { WorkflowSteps } from './components/dashboard/WorkflowSteps';
import { EventTimeline } from './components/dashboard/EventTimeline';
import { StepInspector } from './components/dashboard/StepInspector';
import { AIDecisionLog } from './components/dashboard/AIDecisionLog';
import { HumanControlPanel } from './components/dashboard/HumanControlPanel';
import { ProviderStatus } from './components/dashboard/ProviderStatus';
import { mockWorkflowState, mockTimeline, mockAIDecisions, mockProviderStatus } from './data/mockData';
import type { WorkflowStep, TimelineEvent } from './types/workflow';

function App() {
  const [workflow, setWorkflow] = useState(mockWorkflowState);
  const [selectedStep, setSelectedStep] = useState<WorkflowStep | undefined>(undefined);
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | undefined>(undefined);
  const [timeline, setTimeline] = useState(mockTimeline);

  const handleSelectStep = (step: WorkflowStep) => {
    setSelectedStep(step);
    setSelectedEvent(undefined);
  };

  const handleSelectEvent = (event: TimelineEvent) => {
    setSelectedEvent(event);
    if (event.stepId) {
      const step = workflow.steps.find(s => s.id === event.stepId);
      setSelectedStep(step);
    }
  };

  const handleApprove = () => {
    setWorkflow(prev => ({ ...prev, status: 'running' }));
    setTimeline(prev => [...prev, {
      id: `evt_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'human_approval',
      message: 'Human approved recovery',
      details: { action: 'approve', operator: 'user' }
    }]);
    console.log('✅ Recovery approved - workflow continuing');
  };

  const handleStop = () => {
    setWorkflow(prev => ({ ...prev, status: 'failed' }));
    setTimeline(prev => [...prev, {
      id: `evt_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'human_approval',
      message: 'Human stopped workflow',
      details: { action: 'stop', operator: 'user' }
    }]);
    console.log('⏹️ Workflow stopped');
  };

  const handleReplay = () => {
    console.log('🔄 Replaying failed step');
  };

  const simulateSuspension = () => {
    setWorkflow(prev => ({ ...prev, status: 'suspended' }));
    setTimeline(prev => [...prev, {
      id: `evt_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'recovery_initiated',
      message: 'Workflow suspended - awaiting human approval',
      details: { reason: 'High-risk transaction detected' }
    }]);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Header workflow={workflow} />
      
      <div className="grid grid-cols-12 gap-4 p-6 h-[calc(100vh-140px)]">
        {/* Left Panel - Workflow Steps */}
        <div className="col-span-3 h-full overflow-hidden">
          <WorkflowSteps
            steps={workflow.steps}
            selectedStepId={selectedStep?.id}
            onSelectStep={handleSelectStep}
          />
        </div>

        {/* Center Panel - Event Timeline */}
        <div className="col-span-5 h-full overflow-hidden">
          <EventTimeline
            events={timeline}
            onSelectEvent={handleSelectEvent}
          />
        </div>

        {/* Right Panel - Step Inspector & Provider Status */}
        <div className="col-span-4 h-full overflow-y-auto space-y-6 p-6">
          <StepInspector step={selectedStep} event={selectedEvent} />
          <ProviderStatus providers={mockProviderStatus} />
        </div>
      </div>

      {/* AI Decision Log */}
      <AIDecisionLog decisions={mockAIDecisions} />

      {/* Human-in-the-Loop Control - Only shows when suspended */}
      {workflow.status === 'suspended' && (
        <div className="border-t border-amber-500/30 bg-gradient-to-br from-[#1a1a2e]/95 to-[#16213e]/95 backdrop-blur-xl animate-slideUp">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-amber-400 rounded-full animate-pulse shadow-lg shadow-amber-500/50"></div>
                <h2 className="text-xl font-bold text-amber-400">⚠️ Human Approval Required</h2>
              </div>
              <button
                onClick={simulateSuspension}
                className="px-3 py-1 text-xs font-mono bg-purple-500/20 border border-purple-400/50 text-purple-300 rounded hover:bg-purple-500/30 transition-all"
              >
                Test Again
              </button>
            </div>
            <div className="bg-amber-500/10 border-2 border-amber-400/50 rounded-lg p-4 mb-4">
              <p className="text-amber-200 font-mono text-sm">This workflow requires manual approval to continue. Review the details above and choose an action.</p>
            </div>
            <HumanControlPanel
              visible={true}
              onApprove={handleApprove}
              onStop={handleStop}
              onReplay={handleReplay}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
