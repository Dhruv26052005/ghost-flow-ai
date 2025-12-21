import { X } from 'lucide-react';

interface QuickGuideProps {
  onClose: () => void;
}

export const QuickGuide = ({ onClose }: QuickGuideProps) => {
  return (
    <div className="fixed top-20 right-6 w-96 bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-xl border-2 border-amber-400/50 rounded-xl shadow-2xl shadow-amber-500/20 z-40 animate-slideIn">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💡</span>
            <h3 className="text-lg font-bold text-white">Dashboard Guide</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Tips */}
        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 font-bold">
              1
            </div>
            <div>
              <div className="font-semibold text-white mb-1">Workflow Steps (Left)</div>
              <p className="text-sm text-gray-300">
                Click any step to see its input/output data and execution details
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 font-bold">
              2
            </div>
            <div>
              <div className="font-semibold text-white mb-1">Event Timeline (Center)</div>
              <p className="text-sm text-gray-300">
                Watch real-time events stream in. Filter by failures, recoveries, or AI decisions
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center text-green-400 font-bold">
              3
            </div>
            <div>
              <div className="font-semibold text-white mb-1">Step Inspector (Right)</div>
              <p className="text-sm text-gray-300">
                Deep dive into execution metadata, error traces, and recovery actions
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 font-bold">
              4
            </div>
            <div>
              <div className="font-semibold text-white mb-1">AI Decision Log (Bottom)</div>
              <p className="text-sm text-gray-300">
                See AI reasoning: how agents identify problems and select recovery strategies
              </p>
            </div>
          </div>
        </div>

        {/* Key Features Box */}
        <div className="mt-4 p-4 bg-black/40 rounded-lg border border-cyan-500/30">
          <div className="text-sm font-semibold text-amber-400 mb-2">
            🎯 What Makes This Special:
          </div>
          <ul className="text-xs text-gray-300 space-y-1">
            <li>
              • <span className="text-green-400 font-semibold">Auto-Recovery:</span> AI fixes
              failures in &lt;5 seconds
            </li>
            <li>
              • <span className="text-purple-400 font-semibold">Time-Travel:</span> Workflow rewinds
              to last good state
            </li>
            <li>
              • <span className="text-blue-400 font-semibold">Circuit Breaker:</span> Auto-switches
              failing providers
            </li>
            <li>
              • <span className="text-amber-400 font-semibold">Human-in-Loop:</span> Critical
              decisions require approval
            </li>
          </ul>
        </div>

        {/* Try Demo Button */}
        <button
          onClick={onClose}
          className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-lg transition-all shadow-lg"
        >
          Got It! Let's Explore 🚀
        </button>
      </div>
    </div>
  );
};
