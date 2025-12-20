/**
 * Control Panel Component
 * Action buttons for manual workflow control (approve, stop, replay)
 */

export interface ControlPanelProps {
  onApprove: () => void;
  onStop: () => void;
  onReplay: () => void;
  actionMessage?: string;
  messageType?: 'success' | 'error' | 'info';
}

export function ControlPanel({ 
  onApprove, 
  onStop, 
  onReplay, 
  actionMessage = '', 
  messageType = 'info' 
}: ControlPanelProps) {
  return (
    <div className="bg-background-panel border-2 border-border-subtle rounded-2xl p-8 shadow-2xl">
      <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
        <span className="text-3xl">🎮</span>
        <span>Control Panel</span>
      </h2>
      
      {actionMessage && (
        <div className={`mb-8 p-5 rounded-xl border-2 shadow-lg ${
          messageType === "success" ? "bg-status-success/15 border-status-success/50 text-status-success" :
          messageType === "error" ? "bg-status-error/15 border-status-error/50 text-status-error" :
          "bg-accent-primary/15 border-accent-primary/50 text-accent-primary"
        }`}>
          <p className="text-base font-bold">{actionMessage}</p>
        </div>
      )}
      
      <div className="flex flex-wrap gap-4 mb-8">
        <button 
          onClick={onApprove}
          className="px-8 py-4 bg-status-success hover:bg-status-success/90 text-white rounded-xl font-bold text-base transition-all hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl"
        >
          ✓ Approve Recovery
        </button>
        <button 
          onClick={onStop}
          className="px-8 py-4 bg-status-error hover:bg-status-error/90 text-white rounded-xl font-bold text-base transition-all hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl"
        >
          ■ Stop Workflow
        </button>
        <button 
          onClick={onReplay}
          className="px-8 py-4 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-xl font-bold text-base transition-all hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl"
        >
          ↻ Replay from Failure
        </button>
      </div>
      
      <div className="p-6 bg-accent-primary/10 rounded-xl border-2 border-accent-primary/30 shadow-lg">
        <p className="text-sm text-text-primary leading-relaxed">
          <span className="text-2xl mr-2">💡</span>
          <span className="text-text-primary font-bold">What makes this special:</span> This backend automatically detected the Stripe outage, assessed the transaction risk as LOW, decided to AUTO_RECOVER, switched to PayPal as backup provider, and completed the order—all without human intervention.
        </p>
      </div>
    </div>
  );
}
