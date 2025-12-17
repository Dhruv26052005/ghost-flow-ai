import type { AIReasoning } from '../types';

interface Props {
  reasoning: AIReasoning;
}

export default function AIReasoningPanel({ reasoning }: Props) {
  return (
    <div className="bg-background-panel border border-border-subtle rounded-xl p-6 glow-primary">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-display font-semibold text-text-primary mb-1 flex items-center gap-3">
          <span className="text-3xl">🧠</span>
          AI Recovery Reasoning
        </h2>
        <p className="text-text-secondary text-sm">
          Autonomous decision-making process
        </p>
      </div>

      {/* Reasoning sections */}
      <div className="space-y-5">
        {/* Failure Detection */}
        <div>
          <h3 className="text-accent-primary font-semibold mb-2 text-sm uppercase tracking-wide">
            Failure Detected
          </h3>
          <p className="text-text-primary leading-relaxed">
            {reasoning.failureDetected}
          </p>
        </div>

        <div className="h-px bg-border-subtle" />

        {/* AI Decision */}
        <div>
          <h3 className="text-accent-secondary font-semibold mb-2 text-sm uppercase tracking-wide">
            AI Decision
          </h3>
          <p className="text-text-primary leading-relaxed">
            {reasoning.agentDecision}
          </p>
        </div>

        <div className="h-px bg-border-subtle" />

        {/* Action Taken */}
        <div>
          <h3 className="text-accent-primary font-semibold mb-2 text-sm uppercase tracking-wide">
            Action Taken
          </h3>
          <div className="text-text-primary leading-relaxed whitespace-pre-line">
            {reasoning.actionTaken}
          </div>
        </div>

        <div className="h-px bg-border-subtle" />

        {/* Resumed From */}
        <div>
          <h3 className="text-accent-secondary font-semibold mb-2 text-sm uppercase tracking-wide">
            Resumed From
          </h3>
          <p className="text-text-primary font-mono text-sm">
            {reasoning.resumedFrom}
          </p>
        </div>

        <div className="h-px bg-border-subtle" />

        {/* Outcome */}
        <div>
          <h3 className="text-status-success font-semibold mb-2 text-sm uppercase tracking-wide">
            Outcome
          </h3>
          <p className="text-text-primary leading-relaxed font-medium">
            {reasoning.outcome}
          </p>
        </div>
      </div>

      {/* Footer note */}
      <div className="mt-6 p-4 bg-accent-primary/5 border border-accent-primary/20 rounded-lg">
        <p className="text-text-secondary text-sm italic">
          💡 This reasoning was generated autonomously by the AI recovery system without human intervention.
        </p>
      </div>
    </div>
  );
}
