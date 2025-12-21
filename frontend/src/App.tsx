import { useState } from 'react';
import { Header } from './components/dashboard/Header';
import { WorkflowSteps } from './components/dashboard/WorkflowSteps';
import { EventTimeline } from './components/dashboard/EventTimeline';
import { StepInspector } from './components/dashboard/StepInspector';
import { AIDecisionLog } from './components/dashboard/AIDecisionLog';
import { HumanControlPanel } from './components/dashboard/HumanControlPanel';
import { ProviderStatus } from './components/dashboard/ProviderStatus';
import { WelcomeModal } from './components/WelcomeModal';
import { ExplanationBanner } from './components/ExplanationBanner';
import { DemoProgress } from './components/DemoProgress';
import { QuickGuide } from './components/QuickGuide';
import { TestControlPanel } from './components/TestControlPanel';
import { MonitoringDashboard } from './components/MonitoringDashboard';
import { useLiveProviderStatus, useLiveTimeline, useLiveAIDecisions } from './hooks/useLiveData';
import {
  mockWorkflowState,
  mockTimeline,
  mockAIDecisions,
  mockProviderStatus,
} from './data/mockData';
import type { WorkflowStep, TimelineEvent } from './types/workflow';

function App() {
  const [workflow, setWorkflow] = useState(mockWorkflowState);
  const [selectedStep, setSelectedStep] = useState<WorkflowStep | undefined>(undefined);
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | undefined>(undefined);
  const liveTimeline = useLiveTimeline(mockTimeline);
  const liveProviders = useLiveProviderStatus(mockProviderStatus);
  const { decisions: liveAIDecisions, isAnalyzing } = useLiveAIDecisions(mockAIDecisions);
  const [timeline, setTimeline] = useState(mockTimeline);
  const [showMonitoring, setShowMonitoring] = useState(false);

  // New state for guided experience
  const [showWelcome, setShowWelcome] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  const [demoStage, setDemoStage] = useState<
    'idle' | 'sending' | 'failing' | 'recovering' | 'success'
  >('idle');
  const [currentStepName, setCurrentStepName] = useState<string>('');
  const [bannerType, setBannerType] = useState<
    'validate' | 'reserve' | 'charge' | 'confirm' | null
  >(null);
  const [showBanner, setShowBanner] = useState(false);

  const handleSelectStep = (step: WorkflowStep) => {
    setSelectedStep(step);
    setSelectedEvent(undefined);
  };

  const handleSelectEvent = (event: TimelineEvent) => {
    setSelectedEvent(event);
    if (event.stepId) {
      const step = workflow.steps.find((s) => s.id === event.stepId);
      setSelectedStep(step);
    }
  };

  const handleApprove = () => {
    setWorkflow((prev) => ({ ...prev, status: 'running' }));
    setTimeline((prev) => [
      ...prev,
      {
        id: `evt_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'human_approval',
        message: 'Human approved recovery',
        details: { action: 'approve', operator: 'user' },
      },
    ]);
    console.log('✅ Recovery approved - workflow continuing');
  };

  const handleStop = () => {
    setWorkflow((prev) => ({ ...prev, status: 'failed' }));
    setTimeline((prev) => [
      ...prev,
      {
        id: `evt_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'human_approval',
        message: 'Human stopped workflow',
        details: { action: 'stop', operator: 'user' },
      },
    ]);
    console.log('⏹️ Workflow stopped');
  };

  const handleReplay = () => {
    console.log('🔄 Replaying failed step');
  };

  const simulateSuspension = () => {
    setWorkflow((prev) => ({ ...prev, status: 'suspended' }));
    setTimeline((prev) => [
      ...prev,
      {
        id: `evt_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'recovery_initiated',
        message: 'Workflow suspended - awaiting human approval',
        details: { reason: 'High-risk transaction detected' },
      },
    ]);
  };

  // Backend Error Test - Simulates backend crash/database failure
  const triggerBackendError = () => {
    setShowWelcome(false);
    setShowGuide(false);
    setDemoStage('sending');
    setCurrentStepName('ReserveOrder');
    setShowBanner(false);
    setWorkflow((prev) => ({ ...prev, status: 'running' }));

    // Step 1: Normal start
    setTimeline((prev) => [
      ...prev,
      {
        id: `evt_start_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'step_started',
        message: '🚀 Starting order reservation',
        details: { step: 'ReserveOrder' },
      },
    ]);

    // Step 2: Backend crashes
    setTimeout(() => {
      setDemoStage('failing');
      setWorkflow((prev) => ({ ...prev, status: 'failed' }));
      setTimeline((prev) => [
        ...prev,
        {
          id: `evt_backend_fail_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'step_failed',
          message: '🔥 BACKEND ERROR: Database connection lost',
          details: { error: 'DatabaseConnectionTimeout', service: 'PostgreSQL' },
        },
      ]);
    }, 2000);

    // Step 3: AI detects and diagnoses
    setTimeout(() => {
      setDemoStage('recovering');
      setTimeline((prev) => [
        ...prev,
        {
          id: `evt_ai_detect_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'ai_decision',
          message: '🤖 AI AGENT: Detected database failure - Analyzing root cause',
          details: { agent: 'WorkflowRecoveryAgent', action: 'diagnosing' },
        },
      ]);
    }, 3500);

    // Step 4: AI recovery strategy
    setTimeout(() => {
      setTimeline((prev) => [
        ...prev,
        {
          id: `evt_recovery_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'recovery_initiated',
          message:
            '🔧 AI RECOVERY: Reconnecting to backup database + replaying from last checkpoint',
          details: { strategy: 'failover_and_replay', checkpoint: 'step_1_complete' },
        },
      ]);
    }, 5000);

    // Step 5: Success
    setTimeout(() => {
      setDemoStage('success');
      setWorkflow((prev) => ({ ...prev, status: 'success' }));
      setTimeline((prev) => [
        ...prev,
        {
          id: `evt_backend_success_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'recovery_completed',
          message: '✅ Backend recovered - Order reservation completed on backup DB',
          details: { recoveryTime: '3.8s', newConnection: 'backup-db-02' },
        },
      ]);
    }, 7000);

    setTimeout(() => {
      setDemoStage('idle');
      setCurrentStepName('');
    }, 10000);
  };

  // Payment Failure Test - Simulates invalid payment data
  const triggerPaymentFailure = () => {
    setShowWelcome(false);
    setShowGuide(false);
    setDemoStage('sending');
    setCurrentStepName('ChargePayment');
    setBannerType('charge');
    setShowBanner(true);
    setWorkflow((prev) => ({ ...prev, status: 'running' }));

    // Step 1: Validation passes
    setTimeline((prev) => [
      ...prev,
      {
        id: `evt_validate_${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'step_completed',
        message: '✅ Input validation passed',
        details: { step: 'ValidateInput' },
      },
    ]);

    // Step 2: Payment fails with bad data
    setTimeout(() => {
      setDemoStage('failing');
      setWorkflow((prev) => ({ ...prev, status: 'failed' }));
      setTimeline((prev) => [
        ...prev,
        {
          id: `evt_payment_fail_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'step_failed',
          message: '❌ PAYMENT FAILED: Invalid card number (contains letters)',
          details: { error: 'CardNumberInvalid', cardNumber: '1234-ABCD-5678' },
        },
      ]);
    }, 2000);

    // Step 3: AI detects and sanitizes
    setTimeout(() => {
      setDemoStage('recovering');
      setTimeline((prev) => [
        ...prev,
        {
          id: `evt_ai_sanitize_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'ai_decision',
          message: '🤖 AI AGENT: Detected data corruption - Sanitizing card number',
          details: { agent: 'DataSanitizationAgent', action: 'remove_non_numeric' },
        },
      ]);
    }, 3500);

    // Step 4: Retry with sanitized data
    setTimeout(() => {
      setTimeline((prev) => [
        ...prev,
        {
          id: `evt_retry_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'recovery_initiated',
          message: '🔁 Retrying payment with sanitized data: 1234-****-5678',
          details: { sanitizedCard: '1234567890125678', retryAttempt: 1 },
        },
      ]);
    }, 5000);

    // Step 5: Success
    setTimeout(() => {
      setDemoStage('success');
      setBannerType('confirm');
      setWorkflow((prev) => ({ ...prev, status: 'success' }));
      setTimeline((prev) => [
        ...prev,
        {
          id: `evt_payment_success_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'recovery_completed',
          message: '✅ Payment successful - $299.99 charged',
          details: { recoveryTime: '4.2s', transactionId: 'txn_' + Date.now() },
        },
      ]);
      setShowBanner(false);
    }, 7000);

    setTimeout(() => {
      setDemoStage('idle');
      setCurrentStepName('');
    }, 10000);
  };

  // Reset dashboard
  const resetDashboard = () => {
    setWorkflow(mockWorkflowState);
    setTimeline(mockTimeline);
    setDemoStage('idle');
    setCurrentStepName('');
    setShowBanner(false);
    setSelectedStep(undefined);
    setSelectedEvent(undefined);
  };

  // Keep original demo for welcome modal
  const startDemo = () => {
    setShowWelcome(false);
    setShowGuide(false);
    triggerPaymentFailure(); // Default to payment failure demo
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Welcome Modal - First-time visitor experience */}
      {showWelcome && (
        <WelcomeModal
          onClose={() => {
            setShowWelcome(false);
            setShowGuide(true);
          }}
          onStartDemo={startDemo}
        />
      )}

      {/* Quick Guide - Shows after welcome */}
      {showGuide && <QuickGuide onClose={() => setShowGuide(false)} />}

      {/* Contextual explanation banner */}
      {showBanner && bannerType && <ExplanationBanner type={bannerType} visible={showBanner} />}

      {/* Header with help button (compact) */}
      <Header workflow={workflow} onShowWelcome={() => setShowWelcome(true)} />

      {/* Navigation Tabs */}
      <div className="px-6 pt-4 border-b border-gray-700">
        <div className="flex gap-4">
          <button
            onClick={() => setShowMonitoring(false)}
            className={`px-4 py-2 font-semibold border-b-2 transition-colors ${
              !showMonitoring
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            Workflow Dashboard
          </button>
          <button
            onClick={() => setShowMonitoring(true)}
            className={`px-4 py-2 font-semibold border-b-2 transition-colors ${
              showMonitoring
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-gray-400 hover:text-gray-300'
            }`}
          >
            🤖 Auto-Repair Monitor
          </button>
        </div>
      </div>

      {/* Conditional Rendering based on active tab */}
      {!showMonitoring ? (
        <>
          {/* Test AI Recovery Panel - Horizontal */}
          <div className="px-6 pt-6">
            <TestControlPanel
              onTriggerBackendError={triggerBackendError}
              onTriggerPaymentFailure={triggerPaymentFailure}
              onReset={resetDashboard}
              isRunning={demoStage !== 'idle'}
            />
          </div>

          <div className="grid grid-cols-12 gap-8 p-6 h-[calc(100vh-180px)] bg-[#0a0a0a]">
            {/* Left Panel - Workflow Steps */}
            <div className="col-span-3 h-full overflow-hidden">
              <WorkflowSteps
                steps={workflow.steps}
                selectedStepId={selectedStep?.id}
                onSelectStep={handleSelectStep}
              />
            </div>

            {/* Center Panel - Event Timeline */}
            <div className="col-span-6 h-full overflow-hidden">
              <EventTimeline events={liveTimeline} onSelectEvent={handleSelectEvent} />
            </div>

            {/* Right Panel - Step Inspector & Provider Status */}
            <div className="col-span-3 h-full overflow-y-auto space-y-6">
              <StepInspector step={selectedStep} event={selectedEvent} />
              <ProviderStatus providers={liveProviders} />
            </div>
          </div>

          {/* AI Decision Log */}
          <AIDecisionLog decisions={liveAIDecisions} isAnalyzing={isAnalyzing} />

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
                    className="px-3 py-1 text-xs font-mono bg-amber-500/20 border border-amber-400/50 text-amber-300 rounded hover:bg-amber-500/30 transition-all"
                  >
                    Test Again
                  </button>
                </div>
                <div className="bg-amber-500/10 border-2 border-amber-400/50 rounded-lg p-4 mb-4">
                  <p className="text-amber-200 font-mono text-sm">
                    This workflow requires manual approval to continue. Review the details above and
                    choose an action.
                  </p>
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

          {/* Demo Progress Indicator - Shows during demo */}
          {demoStage !== 'idle' && <DemoProgress stage={demoStage} currentStep={currentStepName} />}
        </>
      ) : (
        <div className="p-6 bg-[#0a0a0a] min-h-[calc(100vh-160px)]">
          <MonitoringDashboard />
        </div>
      )}
    </div>
  );
}

export default App;
