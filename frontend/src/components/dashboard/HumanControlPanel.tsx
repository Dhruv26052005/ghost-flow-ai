import { useState } from 'react';

interface HumanControlPanelProps {
  visible: boolean;
  onApprove: () => void;
  onStop: () => void;
  onReplay: () => void;
}

export const HumanControlPanel = ({ visible, onApprove, onStop, onReplay }: HumanControlPanelProps) => {
  const [showConfirm, setShowConfirm] = useState<'approve' | 'stop' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  if (!visible) return null;

  const handleAction = (action: 'approve' | 'stop' | 'replay') => {
    if (action === 'approve') {
      onApprove();
      setToast('✓ Recovery approved! Workflow continuing...');
    } else if (action === 'stop') {
      onStop();
      setToast('■ Workflow stopped successfully');
    } else {
      onReplay();
      setToast('↻ Replaying step...');
    }
    setShowConfirm(null);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-[#0a0a0f] border-t-4 border-amber-500 p-6 shadow-2xl shadow-amber-500/50 z-50 animate-slideUp">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-amber-400 mb-1 flex items-center gap-2">
                <span className="animate-pulse">⚠️</span> Human Approval Required
              </h3>
              <p className="text-gray-400 text-sm">Workflow suspended - awaiting manual intervention</p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setShowConfirm('approve')}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-all hover:scale-105 shadow-lg shadow-emerald-500/50"
              >
                ✅ Approve Recovery
              </button>
              <button
                onClick={() => setShowConfirm('stop')}
                className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg transition-all hover:scale-105"
              >
                ⏹️ Stop Workflow
              </button>
              <button
                onClick={() => handleAction('replay')}
                className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg transition-all hover:scale-105"
              >
                🔄 Replay Step
              </button>
            </div>
          </div>
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-gray-900 border-2 border-cyan-500 rounded-xl p-6 max-w-md animate-scaleIn">
            <h3 className="text-xl font-bold text-white mb-4">
              {showConfirm === 'approve' ? 'Approve Recovery?' : 'Stop Workflow?'}
            </h3>
            <p className="text-gray-300 mb-6">
              {showConfirm === 'approve' 
                ? 'This will continue the workflow with the backup provider.'
                : 'This will permanently stop the workflow. This action cannot be undone.'}
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => handleAction(showConfirm)}
                className={`flex-1 px-4 py-2 ${
                  showConfirm === 'approve' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600'
                } text-white font-bold rounded-lg transition`}
              >
                Confirm
              </button>
              <button
                onClick={() => setShowConfirm(null)}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed top-20 right-6 bg-gray-900 border-2 border-cyan-500 rounded-xl p-4 shadow-2xl shadow-cyan-500/50 z-50 animate-slideDown">
          <p className="text-white font-semibold">{toast}</p>
        </div>
      )}
    </>
  );
};
