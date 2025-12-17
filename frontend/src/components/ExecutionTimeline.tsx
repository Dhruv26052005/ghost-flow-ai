import type { WorkflowState, StepStatus } from '../types';

interface Props {
  workflow: WorkflowState;
}

const formatTime = (timestamp: string) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    second: '2-digit',
    hour12: false 
  });
};

const StatusDot = ({ status }: { status: StepStatus }) => {
  const colors = {
    SUCCESS: 'bg-status-success',
    FAILED: 'bg-status-error',
    RECOVERED: 'bg-status-recovered',
    PENDING: 'bg-text-secondary'
  };

  return (
    <div className={`w-3 h-3 rounded-full ${colors[status]} ring-4 ring-background-panel`} />
  );
};

export default function ExecutionTimeline({ workflow }: Props) {
  return (
    <div className="bg-background-panel border border-border-subtle rounded-xl p-6 glow-secondary">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-display font-semibold text-text-primary mb-1">
          Execution Timeline
        </h2>
        <p className="text-text-secondary text-sm">
          Step-by-step execution history
        </p>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[11px] top-4 bottom-4 w-0.5 bg-border-subtle" />

        {/* Timeline entries */}
        <div className="space-y-4">
          {workflow.steps.map((step, index) => (
            <div key={index} className="relative flex gap-4 items-start">
              {/* Status dot */}
              <div className="relative z-10 mt-1">
                <StatusDot status={step.status} />
              </div>

              {/* Content */}
              <div className="flex-1 pb-4">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div>
                    <h3 className="text-text-primary font-medium">
                      {step.stepName}
                    </h3>
                    <p className="text-text-secondary text-sm font-mono">
                      {formatTime(step.startTime)}
                    </p>
                  </div>
                  <span className={`text-xs font-bold uppercase tracking-wide px-2 py-1 rounded ${
                    step.status === 'SUCCESS' ? 'text-status-success bg-status-success/10' :
                    step.status === 'FAILED' ? 'text-status-error bg-status-error/10' :
                    step.status === 'RECOVERED' ? 'text-status-recovered bg-status-recovered/10' :
                    'text-text-secondary bg-text-secondary/10'
                  }`}>
                    {step.status}
                  </span>
                </div>

                {/* Error message */}
                {step.error && (
                  <div className="mt-2 p-3 bg-status-error/5 border border-status-error/20 rounded text-status-error text-sm font-mono">
                    {step.error}
                  </div>
                )}

                {/* Duration */}
                {step.endTime && (
                  <div className="mt-2 text-text-secondary text-xs">
                    Duration: {((new Date(step.endTime).getTime() - new Date(step.startTime).getTime()) / 1000).toFixed(2)}s
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Total duration */}
      {workflow.endTime && (
        <div className="mt-6 pt-4 border-t border-border-subtle">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-secondary">Total Duration:</span>
            <span className="text-text-primary font-bold font-mono">
              {((new Date(workflow.endTime).getTime() - new Date(workflow.startTime).getTime()) / 1000).toFixed(2)}s
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
