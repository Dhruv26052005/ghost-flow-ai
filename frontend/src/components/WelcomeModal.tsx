import React from 'react';
import { InfoIcon, PlayIcon, XIcon } from 'lucide-react';

interface WelcomeModalProps {
  onClose: () => void;
  onStartDemo: () => void;
}

export function WelcomeModal({ onClose, onStartDemo }: WelcomeModalProps) {
  // Prevent scrolling on body when modal is open
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black z-[100] flex items-center justify-center overflow-hidden">
      {/* Ambient glow effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 via-transparent to-transparent"></div>
      
      <div className="max-w-5xl w-full px-8 py-8 relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-500 hover:text-amber-400 transition-colors z-10"
        >
          <XIcon className="w-6 h-6" />
        </button>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs mb-6 shadow-lg shadow-amber-500/20">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shadow-lg shadow-amber-500/50"></span>
            Guardian System Active
          </div>
          <div className="mb-6">
            <span className="text-6xl mb-4 block">🛡️</span>
          </div>
          <h1 className="text-6xl font-bold text-white mb-6 tracking-tight">
            THE HEALER
          </h1>
          <p className="text-xl text-gray-300 mb-4 max-w-2xl mx-auto leading-relaxed">
            Your backend's guardian
          </p>
          <p className="text-base text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
            The Healer watches over your systems 24/7, detecting failures before they escalate, diagnosing issues instantly, and restoring services automatically. Your developers sleep peacefully while the guardian protects.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={onStartDemo}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-semibold py-3 px-8 rounded-lg transition-all flex items-center gap-2 shadow-lg shadow-amber-500/30"
            >
              <PlayIcon className="w-5 h-5" />
              Watch The Healer in action
            </button>
            <button
              onClick={onClose}
              className="border border-amber-500/30 hover:border-amber-500/60 bg-amber-500/5 hover:bg-amber-500/10 text-amber-400 font-semibold py-3 px-8 rounded-lg transition-all"
            >
              Explore guardian dashboard
            </button>
          </div>
        </div>

        {/* Features Grid - Guardian Powers */}
        <div className="grid grid-cols-4 gap-6 max-w-4xl mx-auto mb-8">
          <div className="text-center p-4 rounded-lg border border-amber-500/10 bg-amber-500/5 hover:border-amber-500/30 transition-all">
            <div className="text-3xl mb-2">🛡️</div>
            <h3 className="text-amber-400 font-semibold mb-1 text-sm">Always Vigilant</h3>
            <p className="text-xs text-gray-400">24/7 monitoring & protection</p>
          </div>
          <div className="text-center p-4 rounded-lg border border-amber-500/10 bg-amber-500/5 hover:border-amber-500/30 transition-all">
            <div className="text-3xl mb-2">⚡</div>
            <h3 className="text-amber-400 font-semibold mb-1 text-sm">Instant Healing</h3>
            <p className="text-xs text-gray-400">Sub-5-second recovery</p>
          </div>
          <div className="text-center p-4 rounded-lg border border-amber-500/10 bg-amber-500/5 hover:border-amber-500/30 transition-all">
            <div className="text-3xl mb-2">🧠</div>
            <h3 className="text-amber-400 font-semibold mb-1 text-sm">Smart Diagnosis</h3>
            <p className="text-xs text-gray-400">AI-powered root cause analysis</p>
          </div>
          <div className="text-center p-4 rounded-lg border border-amber-500/10 bg-amber-500/5 hover:border-amber-500/30 transition-all">
            <div className="text-3xl mb-2">✨</div>
            <h3 className="text-amber-400 font-semibold mb-1 text-sm">Zero Downtime</h3>
            <p className="text-xs text-gray-400">Seamless failover</p>
          </div>
        </div>

        <div className="text-center text-xs text-gray-400">
          <span className="inline-flex items-center gap-2">
            <InfoIcon className="w-4 h-4 text-amber-500" />
            Built with Motia's unified backend primitives for MotiaHack 2025
          </span>
        </div>
      </div>
    </div>
  );
}
