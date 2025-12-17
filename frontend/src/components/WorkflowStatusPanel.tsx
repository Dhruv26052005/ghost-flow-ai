import type { WorkflowState, StepStatus } from '../types';

interface Props {
  workflow: WorkflowState;
}

// Get unique steps (in case of retries, show latest status)
const getUniqueSteps = (workflow: WorkflowState) => {
  const stepMap = new Map();
  
  // Process steps in order, later entries override earlier ones
  workflow.steps.forEach(step => {
    stepMap.set(step.stepName, step);
  });
  
  return Array.from(stepMap.values());
};

const StatusBadge = ({ status }: { status: StepStatus }) => {
  const styles = {
    SUCCESS: 'bg-status-success/10 border-status-success/30 text-status-success',
    FAILED: 'bg-status-error/10 border-status-error/30 text-status-error',
    RECOVERED: 'bg-status-recovered/10 border-status-recovered/30 text-status-recovered',
    PENDING: 'bg-text-secondary/10 border-text-secondary/30 text-text-secondary'
  };

  const icons = {
    SUCCESS: '✓',
    FAILED: '✕',
    RECOVERED: '↻',
    PENDING: '⋯'
  };

  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm font-medium ${styles[status]}`}>
      <span className="text-lg">{icons[status]}</span>
      {status}
    </span>
  );
};

const WorkflowStatusBadge = ({ status }: { status: string }) => {
  const styles = {
    COMPLETED: 'bg-status-success/10 border-status-success/30 text-status-success',
    FAILED: 'bg-status-error/10 border-status-error/30 text-status-error',
    RECOVERED: 'bg-status-recovered/10 border-status-recovered/30 text-status-recovered glow-secondary',
    RUNNING: 'bg-accent-primary/10 border-accent-primary/30 text-accent-primary',
    PENDING: 'bg-text-secondary/10 border-text-secondary/30 text-text-secondary'
  };

  return (
    <span className={`inline-flex items-center px-4 py-2 rounded-lg border text-sm font-bold uppercase tracking-wide ${styles[status as keyof typeof styles] || styles.PENDING}`}>
      {status}
    </span>
  );
};

export default function WorkflowStatusPanel({ workflow }: Props) {
  const uniqueSteps = getUniqueSteps(workflow);

  return (
    <div className="bg-background-panel border border-border-subtle rounded-xl p-6 glow-primary">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-semibold text-text-primary mb-1">
            Workflow Execution
          </h2>
          <p className="text-text-secondary text-sm font-mono">
            {workflow.workflowId}
          </p>
        </div>
        <WorkflowStatusBadge status={workflow.status} />
      </div>

      {/* Workflow Steps */}
      <div className="space-y-4">
        {uniqueSteps.map((step, index) => (
          <div 
            key={`${step.stepName}-${index}`}
            className="flex items-center justify-between p-4 bg-background-main/50 rounded-lg border border-border-subtle hover:border-accent-primary/30 transition-colors"
          >
            <div className="flex items-center gap-4 flex-1">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-accent-primary/10 border border-accent-primary/30 text-accent-primary font-bold text-sm">
                {index + 1}
              </div>
              <div>
                <h3 className="text-text-primary font-medium mb-1">
                  {step.stepName}
                </h3>
                {step.error && (
                  <p className="text-status-error text-sm font-mono">
                    {step.error}
                  </p>
                )}
              </div>
            </div>
            <StatusBadge status={step.status} />
          </div>
        ))}
      </div>

      {/* Recovery Info */}
      {workflow.recoveryAttempts && workflow.recoveryAttempts.length > 0 && (
        <div className="mt-6 p-4 bg-status-recovered/5 border border-status-recovered/30 rounded-lg">
          <h3 className="text-status-recovered font-semibold mb-2 flex items-center gap-2">
            <span className="text-xl">🤖</span>
            Recovery Agents Activated
          </h3>
          <div className="space-y-2">
            {workflow.recoveryAttempts.map((attempt) => (
              <div key={attempt.attemptNumber} className="text-text-secondary text-sm font-mono">
                <span className="text-accent-secondary">#{attempt.attemptNumber}</span> {attempt.agentName} → {attempt.actionTaken}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
