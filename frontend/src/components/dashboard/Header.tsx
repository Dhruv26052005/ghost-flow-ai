import type { WorkflowState } from '../../types/workflow';
import { HelpCircle } from 'lucide-react';

interface HeaderProps {
  workflow: WorkflowState;
  onShowWelcome?: () => void;
}

export const Header = ({ workflow, onShowWelcome }: HeaderProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-blue-500';
      case 'recovered':
        return 'bg-green-500';
      case 'suspended':
        return 'bg-yellow-500';
      case 'failed':
        return 'bg-red-500';
      case 'success':
        return 'bg-green-500';
      case 'completed':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <header className="bg-black border-b border-gray-800 py-3 px-6 sticky top-0 z-50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          {/* Left: Logo & Info */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-amber-400">🛡️ THE HEALER</h1>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse shadow-lg shadow-amber-500/50"></div>
                <span className="text-xs text-amber-400 font-semibold">GUARDIAN ACTIVE</span>
              </div>
            </div>
            <span className="text-xs text-amber-400 px-2 py-1 bg-black border border-amber-500 rounded font-semibold shadow-lg shadow-amber-500/20">
              Self-Healing Backend
            </span>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-400">Workflow:</span>
              <span className="text-white font-mono">{workflow.workflowName}</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-400">ID:</span>
              <button
                onClick={() => copyToClipboard(workflow.executionId)}
                className="text-amber-400 font-mono hover:text-amber-300"
                title="Click to copy"
              >
                {workflow.executionId.substring(0, 8)}...
              </button>
            </div>
          </div>

          {/* Right: Actions & Status */}
          <div className="flex items-center gap-3">
            {onShowWelcome && (
              <button
                onClick={onShowWelcome}
                className="px-3 py-1.5 border border-gray-700 hover:border-gray-600 text-gray-400 hover:text-white rounded-md transition-all flex items-center gap-2 text-xs font-semibold"
                title="Learn how it works"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Help
              </button>
            )}

            <div
              className={`px-3 py-1.5 rounded-lg ${getStatusColor(
                workflow.status
              )} text-black font-bold uppercase text-xs ${
                workflow.status === 'running' ? 'animate-pulse' : ''
              }`}
            >
              {workflow.status}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
