import { HelpCircleIcon } from 'lucide-react';

interface ExplanationBannerProps {
  type: 'validate' | 'reserve' | 'charge' | 'confirm';
  visible: boolean;
}

const explanations = {
  validate: {
    emoji: '✅',
    title: 'Step 1: Validate Input',
    description: 'Checking if payment data is valid (no $, proper email format, positive amount)',
    whatToWatch: 'If data is bad, AI Agent will fix it automatically!',
  },
  reserve: {
    emoji: '🔒',
    title: 'Step 2: Reserve Order',
    description: 'Creating a temporary hold on inventory to ensure items are available',
    whatToWatch: 'If provider times out, circuit breaker switches to backup',
  },
  charge: {
    emoji: '💳',
    title: 'Step 3: Charge Payment',
    description: 'Processing payment through payment provider (ProviderA or ProviderB)',
    whatToWatch: 'Watch provider status on the right - see failover in action!',
  },
  confirm: {
    emoji: '✉️',
    title: 'Step 4: Confirm Order',
    description: 'Sending confirmation email and finalizing the order',
    whatToWatch: 'Final step - workflow completes successfully!',
  },
};

export function ExplanationBanner({ type, visible }: ExplanationBannerProps) {
  if (!visible) return null;

  const info = explanations[type];

  return (
    <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-40 animate-slide-down">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-4 rounded-xl shadow-2xl border-2 border-white/20 max-w-2xl">
        <div className="flex items-start gap-4">
          <span className="text-3xl">{info.emoji}</span>
          <div className="flex-1">
            <h3 className="font-bold text-lg mb-1">{info.title}</h3>
            <p className="text-indigo-100 text-sm mb-2">{info.description}</p>
            <div className="flex items-center gap-2 text-yellow-300 text-sm font-semibold">
              <HelpCircleIcon className="w-4 h-4" />
              {info.whatToWatch}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
