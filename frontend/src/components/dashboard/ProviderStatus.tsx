import type { ProviderStatus as ProviderStatusType } from '../../types/workflow';

interface ProviderStatusProps {
  providers: ProviderStatusType[];
}

export const ProviderStatus = ({ providers }: ProviderStatusProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-400 bg-green-500/20 border border-green-500';
      case 'degraded':
        return 'text-orange-400 bg-orange-500/20 border border-orange-500 animate-pulse';
      case 'down':
        return 'text-red-400 bg-red-500/20 border border-red-500 animate-pulse';
      default:
        return 'text-gray-400 bg-gray-800 border border-gray-600';
    }
  };

  const getCircuitColor = (state: string) => {
    switch (state) {
      case 'closed':
        return 'text-green-400';
      case 'open':
        return 'text-red-400 animate-pulse';
      case 'half-open':
        return 'text-orange-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusIndicator = (status: string) => {
    switch (status) {
      case 'healthy':
        return '●';
      case 'degraded':
        return '◐';
      case 'down':
        return '○';
      default:
        return '◌';
    }
  };

  return (
    <div className="bg-[#111] rounded-xl border border-gray-900 p-6">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2">
          <span>🔌</span> Provider Status
        </h2>
        <p className="text-sm text-gray-400">
          Circuit breaker monitors external service health and auto-switches on failures
        </p>
      </div>

      <div className="space-y-4">
        {providers.map((provider) => (
          <div
            key={provider.name}
            className="bg-gray-900/50 rounded-lg p-4 border border-gray-800 transition-all duration-300 hover:border-gray-700 hover:bg-gray-900/70"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`text-2xl ${provider.status === 'healthy' ? 'animate-pulse' : ''}`}
                >
                  {getStatusIndicator(provider.status)}
                </span>
                <h3 className="text-white font-bold text-lg">{provider.name}</h3>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition-all duration-300 ${getStatusColor(
                  provider.status
                )}`}
              >
                {provider.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-400">Circuit State:</span>
                <span
                  className={`ml-2 font-semibold transition-colors duration-300 ${getCircuitColor(
                    provider.circuitState
                  )}`}
                >
                  {provider.circuitState.toUpperCase()}
                </span>
              </div>
              <div>
                <span className="text-gray-400">Failures:</span>
                <span
                  className={`ml-2 font-semibold transition-colors duration-300 ${
                    provider.failures > 0 ? 'text-orange-400' : 'text-green-400'
                  }`}
                >
                  {provider.failures}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-gray-400">Last Check:</span>
                <span className="ml-2 text-white font-mono text-xs">{provider.lastCheck}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
