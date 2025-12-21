import { AlertTriangle, Zap, PlayCircle, RotateCcw } from 'lucide-react';

interface TestControlPanelProps {
  onTriggerBackendError: () => void;
  onTriggerPaymentFailure: () => void;
  onReset: () => void;
  isRunning: boolean;
}

export const TestControlPanel = ({
  onTriggerBackendError,
  onTriggerPaymentFailure,
  onReset,
  isRunning,
}: TestControlPanelProps) => {
  return (
    <div className="bg-[#111] rounded-xl border border-gray-900 p-6">
      {/* Horizontal Layout */}
      <div className="flex items-center gap-8">
        {/* Header */}
        <div className="flex-shrink-0">
          <div className="flex items-center gap-3 mb-1">
            <Zap className="w-6 h-6 text-white" />
            <h3 className="text-xl font-bold text-white">Test AI Recovery</h3>
          </div>
          <p className="text-gray-500 text-sm">Run demos to see AI in action</p>
        </div>

        {/* Test Sections - Horizontal */}
        <div className="flex-1 flex gap-4">
          {/* Backend Error Test */}
          <div className="flex-1 bg-gray-900/50 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="w-5 h-5 text-orange-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold text-white text-sm mb-1">Backend Error</h4>
                <p className="text-xs text-gray-500">Simulate crash & watch AI recover</p>
              </div>
            </div>
            <button
              onClick={onTriggerBackendError}
              disabled={isRunning}
              className="w-full px-4 py-2.5 bg-orange-500 hover:bg-orange-400 disabled:bg-gray-700 disabled:cursor-not-allowed text-black font-semibold rounded-lg transition-all flex items-center justify-center gap-2 text-sm"
            >
              <PlayCircle className="w-4 h-4" />
              {isRunning ? 'Running...' : 'Trigger Test'}
            </button>
          </div>

          {/* Payment Failure Test */}
          <div className="flex-1 bg-gray-900/50 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="w-5 h-5 text-green-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold text-white text-sm mb-1">Payment Failure</h4>
                <p className="text-xs text-gray-500">Send bad data & watch AI sanitize</p>
              </div>
            </div>
            <button
              onClick={onTriggerPaymentFailure}
              disabled={isRunning}
              className="w-full px-4 py-2.5 bg-green-500 hover:bg-green-400 disabled:bg-gray-700 disabled:cursor-not-allowed text-black font-semibold rounded-lg transition-all flex items-center justify-center gap-2 text-sm"
            >
              <PlayCircle className="w-4 h-4" />
              {isRunning ? 'Running...' : 'Trigger Test'}
            </button>
          </div>
        </div>

        {/* Reset Button */}
        <div className="flex-shrink-0">
          <button
            onClick={onReset}
            className="px-6 py-3 bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-400 hover:text-white font-medium rounded-lg transition-all flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};
