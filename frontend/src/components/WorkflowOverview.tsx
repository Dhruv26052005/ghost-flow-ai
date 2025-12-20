/**
 * Workflow Overview Component
 * Displays workflow name, execution ID, status, and step list
 */

export interface Step {
  id: number;
  name: string;
  status: 'SUCCESS' | 'FAILED' | 'RECOVERED';
  timestamp: string;
}

export interface WorkflowOverviewProps {
  workflowName: string;
  executionId: string;
  status: 'RUNNING' | 'COMPLETED' | 'FAILED' | 'RECOVERED' | 'SUSPENDED_HIGH_RISK';
  steps: Step[];
}

export function WorkflowOverview({ workflowName, executionId, status, steps }: WorkflowOverviewProps) {
  const statusColors: Record<string, string> = {
    SUCCESS: "bg-status-success text-white",
    FAILED: "bg-status-error text-white",
    RECOVERED: "bg-status-recovered text-white"
  };

  const workflowStatusColor: Record<string, string> = {
    RUNNING: "bg-accent-primary text-white",
    COMPLETED: "bg-status-success text-white",
    FAILED: "bg-status-error text-white",
    RECOVERED: "bg-status-recovered text-white",
    SUSPENDED_HIGH_RISK: "bg-yellow-500 text-white"
  };

  return (
    <div className="bg-background-panel border-2 border-border-subtle rounded-2xl p-8 mb-8 shadow-2xl">
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">⚡</span>
            <h2 className="text-3xl font-bold text-text-primary">{workflowName}</h2>
          </div>
          <p className="text-sm text-text-secondary">
            Execution ID: <span className="font-mono text-accent-primary font-semibold">{executionId}</span>
          </p>
        </div>
        <div className={`px-6 py-3 rounded-xl text-base font-bold shadow-lg ${workflowStatusColor[status] || 'bg-gray-500'}`}>
          {status}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xl font-bold text-text-primary mb-5 flex items-center gap-2">
          <span className="text-2xl">📋</span>
          <span>Workflow Steps</span>
        </h3>
        {steps.map((step, idx) => (
          <div 
            key={idx} 
            className="flex items-center gap-5 p-5 rounded-xl bg-background-main border-2 border-border-subtle hover:border-accent-primary/50 transition-all duration-200 shadow-md hover:shadow-xl"
          >
            <div className="w-12 h-12 rounded-xl bg-hero-gradient flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-lg">
              {step.id}
            </div>
            <div className="flex-1">
              <p className="font-mono text-base text-text-primary font-semibold">{step.name}</p>
              <p className="text-xs text-text-secondary mt-1 font-medium">{step.timestamp}</p>
            </div>
            <div className={`px-4 py-2 rounded-lg text-xs font-bold tracking-wide shadow-md ${statusColors[step.status]}`}>
              {step.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
