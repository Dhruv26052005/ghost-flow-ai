/**
 * AI Reasoning Component
 * Displays AI decision-making process and recovery logic
 */

export interface AiReasoningData {
  failureReason: string;
  riskLevel: 'LOW' | 'HIGH';
  decision: string;
  action: string;
  resumedFrom: string;
}

export interface AiReasoningProps {
  reasoning: AiReasoningData;
}

export function AiReasoning({ reasoning }: AiReasoningProps) {
  return (
    <div className="bg-background-panel border-2 border-border-subtle rounded-2xl p-8 shadow-2xl">
      <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
        <span className="text-3xl">🧠</span>
        <span>AI Recovery Reasoning</span>
      </h2>
      <div className="space-y-6">
        <div className="bg-background-main border-2 border-border-subtle rounded-xl p-5">
          <p className="text-xs text-text-secondary uppercase tracking-wider mb-2 font-bold">
            Failure Reason
          </p>
          <p className="text-base text-text-primary font-medium leading-relaxed">{reasoning.failureReason}</p>
        </div>
        
        <div className="bg-background-main border-2 border-border-subtle rounded-xl p-5">
          <p className="text-xs text-text-secondary uppercase tracking-wider mb-3 font-bold">
            Risk Level
          </p>
          <div className={`inline-block px-5 py-2 rounded-xl text-sm font-bold shadow-lg ${
            reasoning.riskLevel === 'LOW' 
              ? 'bg-status-success/20 text-status-success border-2 border-status-success/40'
              : 'bg-status-error/20 text-status-error border-2 border-status-error/40'
          }`}>
            {reasoning.riskLevel}
          </div>
        </div>
        
        <div className="bg-background-main border-2 border-border-subtle rounded-xl p-5">
          <p className="text-xs text-text-secondary uppercase tracking-wider mb-2 font-bold">
            Decision Taken
          </p>
          <p className="text-base text-accent-primary font-bold">{reasoning.decision}</p>
        </div>
        
        <div className="bg-background-main border-2 border-border-subtle rounded-xl p-5">
          <p className="text-xs text-text-secondary uppercase tracking-wider mb-2 font-bold">
            Action Performed
          </p>
          <p className="text-base text-text-primary font-medium">{reasoning.action}</p>
        </div>
        
        <div className="bg-background-main border-2 border-border-subtle rounded-xl p-5">
          <p className="text-xs text-text-secondary uppercase tracking-wider mb-2 font-bold">
            Resumed From
          </p>
          <p className="text-base font-mono text-accent-secondary font-semibold">{reasoning.resumedFrom}</p>
        </div>
      </div>
    </div>
  );
}
