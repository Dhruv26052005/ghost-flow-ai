import { useState } from 'react';
import type { AIDecision } from '../../types/workflow';

interface AIDecisionLogProps {
  decisions: AIDecision[];
  isAnalyzing?: boolean;
}

export const AIDecisionLog = ({ decisions, isAnalyzing = false }: AIDecisionLogProps) => {
  const [expanded, setExpanded] = useState(true);
  const [selectedDecision, setSelectedDecision] = useState(0);

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'LOW':
        return 'text-emerald-400 bg-emerald-500/20';
      case 'MEDIUM':
        return 'text-amber-400 bg-amber-500/20';
      case 'HIGH':
        return 'text-red-400 bg-red-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  if (!expanded) {
    return (
      <div className="bg-[#0a0a0f] border-t border-purple-900/30 p-4">
        <button
          onClick={() => setExpanded(true)}
          className="w-full flex items-center justify-between text-white hover:text-cyan-400 transition"
        >
          <span className="font-bold flex items-center gap-2">
            <span className={isAnalyzing ? 'animate-pulse' : ''}>🧠</span> AI Decision Log (
            {decisions.length})
            {isAnalyzing && (
              <span className="text-xs text-cyan-400 animate-pulse">● Analyzing...</span>
            )}
          </span>
          <span>▼</span>
        </button>
      </div>
    );
  }

  const decision = decisions[selectedDecision];

  return (
    <div className="bg-[#0a0a0f] border-t border-amber-900/30 p-6">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => setExpanded(false)}
          className="w-full flex items-center justify-between text-white hover:text-amber-400 transition mb-2"
        >
          <div className="text-left">
            <div className="text-xl font-bold flex items-center gap-2 mb-1">
              <span className={isAnalyzing ? 'animate-pulse' : ''}>🧠</span> Guardian AI Analysis
              {isAnalyzing && (
                <span className="text-sm text-amber-400 font-normal animate-pulse flex items-center gap-1">
                  <div className="w-2 h-2 bg-amber-400 rounded-full animate-ping"></div>
                  Analyzing systems & monitoring threats...
                </span>
              )}
            </div>
            <p className="text-sm text-gray-400 font-normal">
              Real-time guardian intelligence: See how The Healer protects your systems
            </p>
          </div>
          <span>▲</span>
        </button>

        {decisions.length > 1 && (
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {decisions.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedDecision(idx)}
                className={`px-3 py-1 rounded text-sm whitespace-nowrap transition-all ${
                  selectedDecision === idx
                    ? 'bg-amber-500 text-black scale-105 shadow-lg shadow-amber-500/30'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                } ${idx === 0 ? 'animate-slideIn' : ''}`}
              >
                Analysis {idx + 1}
              </button>
            ))}
          </div>
        )}

        <div className="bg-gray-900/50 backdrop-blur-sm border border-amber-500/30 rounded-xl p-6 shadow-lg shadow-amber-500/10 animate-fadeIn">
          {/* Trigger Info */}
          <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
            <h3 className="text-sm font-semibold text-amber-400 mb-1 flex items-center gap-2">
              <span>⚡</span> Trigger Event
            </h3>
            <p className="text-white text-sm">{decision.trigger}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
                <span>🧠</span> AI Analysis
              </h3>
              <p className="text-white bg-gray-800/50 p-3 rounded-lg text-sm leading-relaxed">
                {decision.analysis}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
                <span>⚖️</span> Risk Assessment
              </h3>
              <div
                className={`inline-block px-4 py-2 rounded-lg font-bold text-sm ${getRiskColor(
                  decision.riskLevel
                )}`}
              >
                {decision.riskLevel} RISK
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
                <span>🎯</span> Guardian Decision
              </h3>
              <p className="text-amber-400 font-mono font-bold bg-gray-800/50 p-3 rounded-lg text-sm">
                {decision.decision}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
                <span>🔧</span> Action Taken
              </h3>
              <p className="text-emerald-400 font-semibold bg-gray-800/50 p-3 rounded-lg text-sm">
                {decision.actionTaken}
              </p>
            </div>

            <div className="md:col-span-2">
              <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
                <span>📝</span> Reasoning
              </h3>
              <p className="text-gray-300 bg-gray-800/50 p-4 rounded-lg leading-relaxed text-sm">
                {decision.explanation}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-800 flex items-center justify-between text-xs text-gray-500">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse shadow-lg shadow-amber-500/50"></span>
              {decision.timestamp}
            </span>
            <span className="font-mono">{decision.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
