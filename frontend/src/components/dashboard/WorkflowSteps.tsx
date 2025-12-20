import type { WorkflowStep } from '../../types/workflow';

interface WorkflowStepsProps {
  steps: WorkflowStep[];
  onSelectStep: (step: WorkflowStep) => void;
  selectedStepId?: number;
}

export const WorkflowSteps = ({ steps, onSelectStep, selectedStepId }: WorkflowStepsProps) => {
  const getStepIcon = (status: string) => {
    switch (status) {
      case 'success': return '✓';
      case 'failed': return '✗';
      case 'recovered': return '↻';
      case 'running': return '●';
      default: return '○';
    }
  };

  const getStepColor = (status: string) => {
    switch (status) {
      case 'success': return 'border-emerald-500 bg-emerald-500/10';
      case 'failed': return 'border-red-500 bg-red-500/10 shadow-red-500/50';
      case 'recovered': return 'border-emerald-500 bg-emerald-500/10 animate-pulse';
      case 'running': return 'border-cyan-500 bg-cyan-500/10 animate-pulse';
      default: return 'border-gray-700 bg-gray-900/50';
    }
  };

  return (
    <div className="bg-[#0a0a0f] border-r border-purple-900/30 p-6 overflow-y-auto">
      <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <span>🔄</span> Workflow Steps
      </h2>
      
      <div className="space-y-4 relative">
        {steps.map((step, idx) => (
          <div key={step.id} className="relative">
            {idx < steps.length - 1 && (
              <div className="absolute left-6 top-16 w-0.5 h-8 bg-purple-700/50"></div>
            )}
            <button
              onClick={() => onSelectStep(step)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all hover:scale-105 ${getStepColor(step.status)} ${
                selectedStepId === step.id ? 'ring-2 ring-cyan-400' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-gray-800 border-2 border-current flex items-center justify-center text-2xl flex-shrink-0">
                  {getStepIcon(step.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-gray-500">Step {step.id}</span>
                    {step.attempts && step.attempts > 1 && (
                      <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded">
                        Retry {step.attempts - 1}
                      </span>
                    )}
                  </div>
                  <h3 className="text-white font-semibold mb-1 font-mono">{step.name}</h3>
                  {step.duration && (
                    <p className="text-xs text-gray-400">
                      {(step.duration / 1000).toFixed(2)}s
                    </p>
                  )}
                  {step.provider && (
                    <p className="text-xs text-purple-400 mt-1">
                      via {step.provider}
                    </p>
                  )}
                </div>
              </div>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
