import { useState } from 'react';
import type { WorkflowStep, TimelineEvent } from '../../types/workflow';

interface StepInspectorProps {
  step?: WorkflowStep;
  event?: TimelineEvent;
}

export const StepInspector = ({ step, event }: StepInspectorProps) => {
  const [activeTab, setActiveTab] = useState<'input' | 'output' | 'error' | 'metadata'>('input');

  if (!step && !event) {
    return (
      <div className="bg-[#111] rounded-xl border border-gray-900 p-8 flex items-center justify-center h-full">
        <div className="text-center text-gray-500">
          <p className="text-4xl mb-4">🔍</p>
          <p className="text-lg font-semibold mb-2">Step Inspector</p>
          <p className="text-sm">
            Select a step or event from the panels
            <br />
            to see detailed execution data
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black border-l border-gray-800 p-6 overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2">
          <span>🔍</span> Step Inspector
        </h2>
        <p className="text-sm text-gray-400">
          Deep dive into step execution: inputs, outputs, errors, and metadata
        </p>
      </div>

      {step && (
        <>
          <div className="mb-6 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
            <h3 className="text-white font-bold mb-2 font-mono">{step.name}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Status:</span>
                <span
                  className={`font-semibold ${
                    step.status === 'success'
                      ? 'text-green-400'
                      : step.status === 'failed'
                      ? 'text-orange-400'
                      : step.status === 'recovered'
                      ? 'text-green-400'
                      : 'text-amber-400'
                  }`}
                >
                  {step.status.toUpperCase()}
                </span>
              </div>
              {step.duration && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Duration:</span>
                  <span className="text-white font-mono">{(step.duration / 1000).toFixed(3)}s</span>
                </div>
              )}
              {step.attempts && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Attempts:</span>
                  <span className="text-orange-400 font-mono">{step.attempts}</span>
                </div>
              )}
              {step.provider && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Provider:</span>
                  <span className="text-purple-400 font-mono">{step.provider}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            {(['input', 'output', 'error', 'metadata'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  activeTab === tab
                    ? 'bg-cyan-500 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {tab.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 overflow-x-auto">
            <pre className="text-sm text-gray-300 font-mono">
              {activeTab === 'input' && JSON.stringify(step.input, null, 2)}
              {activeTab === 'output' && JSON.stringify(step.output, null, 2)}
              {activeTab === 'error' &&
                (step.error ? JSON.stringify(step.error, null, 2) : 'No errors')}
              {activeTab === 'metadata' &&
                JSON.stringify(
                  {
                    id: step.id,
                    name: step.name,
                    status: step.status,
                    duration: step.duration,
                    attempts: step.attempts,
                    provider: step.provider,
                  },
                  null,
                  2
                )}
            </pre>
          </div>
        </>
      )}

      {event && !step && (
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <pre className="text-sm text-gray-300 font-mono">{JSON.stringify(event, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};
