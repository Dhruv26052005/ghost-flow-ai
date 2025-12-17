interface Props {
  workflowId: string;
  onReplay: () => Promise<void>;
}

export default function ReplayControl({ workflowId, onReplay }: Props) {
  const handleReplay = async () => {
    if (confirm('Are you sure you want to replay this workflow from the failure point?')) {
      await onReplay();
    }
  };

  return (
    <div className="bg-background-panel border border-border-subtle rounded-xl p-6 glow-primary">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-semibold text-text-primary mb-1">
            Replay Control
          </h2>
          <p className="text-text-secondary text-sm">
            Trigger recovery from failure point for workflow: <span className="font-mono text-accent-secondary">{workflowId}</span>
          </p>
        </div>
        <button
          onClick={handleReplay}
          className="px-6 py-3 bg-hero-gradient hover:opacity-90 text-white font-semibold rounded-lg transition-opacity glow-primary"
        >
          🔄 Replay from Failure
        </button>
      </div>
    </div>
  );
}
