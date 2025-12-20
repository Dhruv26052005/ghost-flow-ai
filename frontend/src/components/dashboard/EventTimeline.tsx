import { useState } from 'react';
import type { TimelineEvent } from '../../types/workflow';

interface EventTimelineProps {
  events: TimelineEvent[];
  onSelectEvent: (event: TimelineEvent) => void;
}

export const EventTimeline = ({ events, onSelectEvent }: EventTimelineProps) => {
  const [filter, setFilter] = useState<string>('all');

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'step_started': return { icon: '🟢', color: 'text-cyan-400' };
      case 'step_completed': return { icon: '✅', color: 'text-emerald-400' };
      case 'step_failed': return { icon: '🔴', color: 'text-red-400' };
      case 'recovery_initiated': return { icon: '🟡', color: 'text-amber-400' };
      case 'ai_decision': return { icon: '🟣', color: 'text-purple-400' };
      case 'human_approval': return { icon: '👤', color: 'text-amber-400' };
      case 'provider_switched': return { icon: '🔄', color: 'text-blue-400' };
      case 'recovery_completed': return { icon: '✅', color: 'text-emerald-400' };
      default: return { icon: '⚪', color: 'text-gray-400' };
    }
  };

  const filteredEvents = events.filter(event => {
    if (filter === 'all') return true;
    if (filter === 'failures') return event.type === 'step_failed';
    if (filter === 'recoveries') return event.type === 'recovery_initiated' || event.type === 'recovery_completed';
    if (filter === 'ai') return event.type === 'ai_decision';
    return true;
  });

  return (
    <div className="bg-[#0a0a0f] p-6 overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <span>📊</span> Event Timeline
        </h2>
        <div className="flex gap-2">
          {['all', 'failures', 'recoveries', 'ai'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                filter === f
                  ? 'bg-cyan-500 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 relative">
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-purple-900/50"></div>
        
        {filteredEvents.map((event, idx) => {
          const { icon, color } = getEventIcon(event.type);
          return (
            <div
              key={event.id}
              className="relative pl-14 animate-fadeIn"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className={`absolute left-4 top-2 w-4 h-4 ${color} z-10`}>
                {icon}
              </div>
              <button
                onClick={() => onSelectEvent(event)}
                className="w-full text-left p-4 rounded-xl bg-gray-900/50 border border-gray-800 hover:border-cyan-500/50 hover:bg-gray-800/50 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-gray-500">{event.timestamp}</span>
                      {event.stepName && (
                        <span className="text-xs font-mono text-purple-400">{event.stepName}</span>
                      )}
                      {event.provider && (
                        <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded">
                          {event.provider}
                        </span>
                      )}
                    </div>
                    <p className={`text-sm ${color} font-medium`}>{event.message}</p>
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
