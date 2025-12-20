import type { WorkflowState } from '../../types/workflow';

interface HeaderProps {
  workflow: WorkflowState;
}

export const Header = ({ workflow }: HeaderProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-cyan-500';
      case 'recovered': return 'bg-emerald-500';
      case 'suspended': return 'bg-amber-500';
      case 'failed': return 'bg-red-500';
      case 'success': return 'bg-emerald-500';
      default: return 'bg-gray-500';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <header className="bg-[#0a0a0f] border-b border-purple-900/30 p-6 sticky top-0 z-50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-cyan-400 animate-pulse">
              👻 GhostFlow AI
            </h1>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-400">Connected</span>
            </div>
          </div>
          <div className={`px-4 py-2 rounded-lg ${getStatusColor(workflow.status)} text-white font-bold uppercase text-sm ${workflow.status === 'running' ? 'animate-pulse' : ''}`}>
            {workflow.status}
          </div>
        </div>
        
        <div className="flex items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-gray-400">Workflow:</span>
            <span className="text-white font-mono font-semibold">{workflow.workflowName}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400">Execution ID:</span>
            <button 
              onClick={() => copyToClipboard(workflow.executionId)}
              className="text-cyan-400 font-mono font-semibold hover:text-cyan-300 transition"
              title="Click to copy"
            >
              {workflow.executionId} 📋
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400">Started:</span>
            <span className="text-white font-mono">{new Date(workflow.startTime).toLocaleTimeString()}</span>
          </div>
          {workflow.endTime && (
            <>
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Ended:</span>
                <span className="text-white font-mono">{new Date(workflow.endTime).toLocaleTimeString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Duration:</span>
                <span className="text-emerald-400 font-mono font-semibold">{(workflow.duration! / 1000).toFixed(2)}s</span>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
