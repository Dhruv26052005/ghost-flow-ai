/**
 * Timeline Component
 * Displays visual execution timeline with status dots and connectors
 */

export interface TimelineStep {
  id: number;
  name: string;
  status: 'SUCCESS' | 'FAILED' | 'RECOVERED';
  timestamp: string;
}

export interface TimelineProps {
  steps: TimelineStep[];
}

export function Timeline({ steps }: TimelineProps) {
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'SUCCESS': return 'bg-status-success';
      case 'FAILED': return 'bg-status-error';
      case 'RECOVERED': return 'bg-status-recovered';
      default: return 'bg-gray-500';
    }
  };

  const getTextColor = (status: string): string => {
    switch (status) {
      case 'SUCCESS': return 'text-status-success';
      case 'FAILED': return 'text-status-error';
      case 'RECOVERED': return 'text-status-recovered';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="bg-background-panel border-2 border-border-subtle rounded-2xl p-8 shadow-2xl">
      <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
        <span className="text-3xl">⏱️</span>
        <span>Execution Timeline</span>
      </h2>
      <div className="space-y-1">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-start gap-5">
            <div className="flex flex-col items-center pt-1">
              <div className={`w-4 h-4 rounded-full shadow-lg ${getStatusColor(step.status)}`}></div>
              {idx < steps.length - 1 && (
                <div className="w-1 h-16 bg-border-subtle mt-1"></div>
              )}
            </div>
            <div className="flex-1 pb-10">
              <p className="font-mono text-base text-text-primary font-semibold mb-1">{step.name}</p>
              <p className="text-sm text-text-secondary mb-2 font-medium">{step.timestamp}</p>
              <div className={`inline-block px-3 py-1 rounded-lg text-xs font-bold ${getTextColor(step.status)} border-2 ${
                step.status === 'SUCCESS' ? 'border-status-success/30 bg-status-success/10' :
                step.status === 'FAILED' ? 'border-status-error/30 bg-status-error/10' :
                'border-status-recovered/30 bg-status-recovered/10'
              }`}>
                {step.status}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
