import type { ProviderStatus as ProviderStatusType } from '../../types/workflow';

interface ProviderStatusProps {
  providers: ProviderStatusType[];
}

export const ProviderStatus = ({ providers }: ProviderStatusProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-emerald-400 bg-emerald-500/20';
      case 'degraded': return 'text-amber-400 bg-amber-500/20';
      case 'down': return 'text-red-400 bg-red-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getCircuitColor = (state: string) => {
    switch (state) {
      case 'closed': return 'text-emerald-400';
      case 'open': return 'text-red-400';
      case 'half-open': return 'text-amber-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border-2 border-purple-500/30 rounded-xl p-6 shadow-lg shadow-purple-500/20">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <span>🔌</span> Provider Status
      </h2>
      
      <div className="space-y-4">
        {providers.map(provider => (
          <div key={provider.name} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-bold text-lg">{provider.name}</h3>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(provider.status)}`}>
                {provider.status}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-400">Circuit State:</span>
                <span className={`ml-2 font-semibold ${getCircuitColor(provider.circuitState)}`}>
                  {provider.circuitState.toUpperCase()}
                </span>
              </div>
              <div>
                <span className="text-gray-400">Failures:</span>
                <span className={`ml-2 font-semibold ${provider.failures > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {provider.failures}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-gray-400">Last Check:</span>
                <span className="ml-2 text-white font-mono">{provider.lastCheck}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
