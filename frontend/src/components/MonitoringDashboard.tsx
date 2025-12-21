/**
 * Monitoring Dashboard Component
 * Displays real-time monitoring status and auto-repair activity
 */

import React, { useState, useEffect } from 'react';

interface MonitoringConfig {
  githubOwner: string;
  githubRepo: string;
  githubToken: string;
  githubBranch: string;
  checkInterval: number;
  autoRepairEnabled: boolean;
  requireApproval: boolean;
}

interface MonitoringStatus {
  isActive: boolean;
  githubConnected: boolean;
  healthMonitoring: boolean;
  autoRepairEnabled: boolean;
  lastCheck: string;
  diagnosticReports: any[];
  repairHistory: any[];
}

export const MonitoringDashboard: React.FC = () => {
  const [status, setStatus] = useState<MonitoringStatus | null>(null);
  const [config, setConfig] = useState<MonitoringConfig>({
    githubOwner: '',
    githubRepo: '',
    githubToken: '',
    githubBranch: 'main',
    checkInterval: 30000,
    autoRepairEnabled: true,
    requireApproval: true,
  });
  const [showConfig, setShowConfig] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [activityLog, setActivityLog] = useState<string[]>([]);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchStatus = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/monitoring/status');
      const data = await response.json();
      setStatus(data);

      // Add to activity log if active
      if (data.isActive) {
        const timestamp = new Date().toLocaleTimeString();
        setActivityLog((prev) => [
          `[${timestamp}] Health check completed - Status: Healthy`,
          ...prev.slice(0, 9),
        ]);
      }
    } catch (err: any) {
      console.error('Failed to fetch status:', err);
    }
  };

  const handleConfigure = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:3000/api/monitoring/configure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      const data = await response.json();

      if (data.success) {
        setShowConfig(false);
        fetchStatus();
      } else {
        setError(data.error || 'Configuration failed');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/monitoring/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();

      if (data.success) {
        const timestamp = new Date().toLocaleTimeString();
        setActivityLog((prev) => [
          `[${timestamp}] Monitoring stopped by user`,
          ...prev.slice(0, 9),
        ]);
        await fetchStatus();
      }
    } catch (err: any) {
      console.error('Failed to stop monitoring:', err);
      setError('Failed to stop monitoring');
    } finally {
      setLoading(false);
    }
  };

  const handleManualCheck = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().toLocaleTimeString();
      setActivityLog((prev) => [
        `[${timestamp}] Manual health check triggered...`,
        ...prev.slice(0, 9),
      ]);

      const response = await fetch('http://localhost:3000/api/monitoring/check-now', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();

      const resultTime = new Date().toLocaleTimeString();
      if (data.status === 'healthy') {
        setActivityLog((prev) => [
          `[${resultTime}] Manual check completed - Backend is healthy ✓`,
          ...prev.slice(0, 9),
        ]);
      } else {
        setActivityLog((prev) => [
          `[${resultTime}] Manual check completed - Issues detected!`,
          ...prev.slice(0, 9),
        ]);
      }

      setTimeout(() => fetchStatus(), 1000);
    } catch (err: any) {
      console.error('Failed to trigger check:', err);
      const errorTime = new Date().toLocaleTimeString();
      setActivityLog((prev) => [
        `[${errorTime}] Manual check failed: ${err.message}`,
        ...prev.slice(0, 9),
      ]);
      setError('Failed to trigger health check');
    } finally {
      setLoading(false);
    }
  };

  const handleRepair = async (actionId: string) => {
    try {
      const response = await fetch(`http://localhost:3000/api/monitoring/repair/${actionId}`, {
        method: 'POST',
      });
      const result = await response.json();
      console.log('Repair result:', result);
      fetchStatus();
    } catch (err: any) {
      console.error('Failed to execute repair:', err);
    }
  };

  if (showConfig) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <h2 className="text-2xl font-bold mb-4 text-gray-900">
            🛡️ Configure The Healer
          </h2>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">GitHub Owner</label>
              <input
                type="text"
                value={config.githubOwner}
                onChange={(e) => setConfig({ ...config, githubOwner: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
                placeholder="your-username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">
                GitHub Repository
              </label>
              <input
                type="text"
                value={config.githubRepo}
                onChange={(e) => setConfig({ ...config, githubRepo: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
                placeholder="repo-name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">GitHub Token</label>
              <input
                type="password"
                value={config.githubToken}
                onChange={(e) => setConfig({ ...config, githubToken: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
                placeholder="ghp_xxxxxxxxxxxx"
              />
              <p className="text-xs text-gray-600 mt-1">
                Create a token at: github.com/settings/tokens
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">Branch</label>
              <input
                type="text"
                value={config.githubBranch}
                onChange={(e) => setConfig({ ...config, githubBranch: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
                placeholder="main"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700">
                Check Interval (ms)
              </label>
              <input
                type="number"
                value={config.checkInterval}
                onChange={(e) => setConfig({ ...config, checkInterval: parseInt(e.target.value) })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900"
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={config.autoRepairEnabled}
                onChange={(e) => setConfig({ ...config, autoRepairEnabled: e.target.checked })}
                className="rounded"
              />
              <label className="text-sm font-medium text-gray-700">Enable Auto-Repair</label>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={config.requireApproval}
                onChange={(e) => setConfig({ ...config, requireApproval: e.target.checked })}
                className="rounded"
              />
              <label className="text-sm font-medium text-gray-700">Require Manual Approval</label>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handleConfigure}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Checking...' : 'Check Now'}
              </button>
              <button
                onClick={handleStop}
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          🛡️ The Healer Guardian System
          {status?.isActive && (
            <span className="text-sm px-3 py-1 bg-amber-100 text-amber-800 rounded-full shadow-lg shadow-amber-500/20">
              Guardian Active
            </span>
          )}
        </h2>

        <div className="flex gap-2">
          {status?.isActive ? (
            <>
              <button
                onClick={handleManualCheck}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Check Now
              </button>
              <button
                onClick={handleStop}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Stop
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowConfig(true)}
              className="px-4 py-2 bg-amber-600 text-white rounded hover:bg-amber-700 shadow-lg shadow-amber-500/30"
            >
              Activate Guardian
            </button>
          )}
        </div>
      </div>

      {!status?.isActive ? (
        <div className="text-center py-12 text-gray-500">
          <div className="text-6xl mb-4">🔧</div>
          <p className="text-lg">Monitoring not configured</p>
          <p className="text-sm mt-2">
            Click "Configure" to set up GitHub integration and auto-repair
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Status Overview */}
          <div className="grid grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <div className="text-sm text-gray-600">GitHub</div>
              <div className="text-2xl font-bold">{status.githubConnected ? '✓' : '✗'}</div>
              <div className="text-xs text-gray-500">
                {status.githubConnected ? 'Connected' : 'Disconnected'}
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="text-sm text-gray-600">Health Monitoring</div>
              <div className="text-2xl font-bold">{status.healthMonitoring ? '✓' : '✗'}</div>
              <div className="text-xs text-gray-500">
                {status.healthMonitoring ? 'Active' : 'Inactive'}
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="text-sm text-gray-600">Auto-Repair</div>
              <div className="text-2xl font-bold">{status.autoRepairEnabled ? '✓' : '✗'}</div>
              <div className="text-xs text-gray-500">
                {status.autoRepairEnabled ? 'Enabled' : 'Disabled'}
              </div>
            </div>
          </div>

          {/* Real-time Activity Log */}
          <div>
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Real-time Activity</h3>
            <div className="border rounded-lg bg-gray-50 p-4 max-h-48 overflow-y-auto">
              {activityLog.length === 0 ? (
                <div className="text-sm text-gray-500 text-center py-4">
                  Waiting for monitoring activity...
                </div>
              ) : (
                <div className="space-y-1">
                  {activityLog.map((log, index) => (
                    <div key={index} className="text-xs font-mono text-gray-700">
                      {log}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* v>

          {/* Diagnostic Reports */}
          {status.diagnosticReports && status.diagnosticReports.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Recent Diagnoses</h3>
              <div className="space-y-3">
                {status.diagnosticReports.slice(0, 3).map((report, index) => (
                  <div key={index} className="border rounded-lg p-4 bg-yellow-50">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-semibold">⚠️ {report.rootCause}</div>
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          report.severity === 'critical'
                            ? 'bg-red-100 text-red-800'
                            : report.severity === 'high'
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {report.severity}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 mb-3">{report.aiAnalysis}</div>

                    {report.suggestedActions && report.suggestedActions.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Suggested Actions:</div>
                        {report.suggestedActions.map((action: any) => (
                          <div
                            key={action.id}
                            className="flex items-center justify-between bg-white p-2 rounded"
                          >
                            <div className="flex-1">
                              <div className="text-sm font-medium">{action.description}</div>
                              <div className="text-xs text-gray-500">
                                Confidence: {action.confidence}% | {action.estimatedTime}
                              </div>
                            </div>
                            <button
                              onClick={() => handleRepair(action.id)}
                              className="ml-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                            >
                              Execute
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Repair History */}
          {status.repairHistory && status.repairHistory.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Repair History</h3>
              <div className="space-y-2">
                {status.repairHistory.slice(0, 5).map((repair: any, index) => (
                  <div
                    key={index}
                    className={`border rounded p-3 ${repair.success ? 'bg-green-50' : 'bg-red-50'}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium">
                          {repair.success ? '✓' : '✗'} {repair.actionId}
                        </div>
                        <div className="text-sm text-gray-600">
                          {new Date(repair.timestamp).toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Duration: {repair.duration}ms
                        </div>
                      </div>
                    </div>
                    {repair.output && (
                      <pre className="text-xs mt-2 bg-white p-2 rounded overflow-x-auto">
                        {repair.output}
                      </pre>
                    )}
                    {repair.error && (
                      <div className="text-xs text-red-600 mt-2">Error: {repair.error}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
