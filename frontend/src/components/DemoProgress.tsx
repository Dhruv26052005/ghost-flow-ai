import { CheckCircleIcon, XCircleIcon, Clock, Zap } from 'lucide-react';

interface DemoProgressProps {
  stage: 'idle' | 'sending' | 'failing' | 'recovering' | 'success';
  currentStep: string;
}

const stages = {
  idle: {
    icon: Clock,
    color: 'text-gray-400',
    bgColor: 'bg-black',
    borderColor: 'border-gray-600',
    message: 'Ready to start demo',
  },
  sending: {
    icon: Zap,
    color: 'text-amber-400',
    bgColor: 'bg-black',
    borderColor: 'border-cyan-500',
    message: 'Sending bad data to workflow...',
  },
  failing: {
    icon: XCircleIcon,
    color: 'text-orange-400',
    bgColor: 'bg-black',
    borderColor: 'border-orange-500',
    message: 'Validation failed! Bad data detected.',
  },
  recovering: {
    icon: Zap,
    color: 'text-purple-400',
    bgColor: 'bg-black',
    borderColor: 'border-amber-500',
    message: '🤖 AI Agent fixing data automatically...',
  },
  success: {
    icon: CheckCircleIcon,
    color: 'text-green-400',
    bgColor: 'bg-black',
    borderColor: 'border-green-500',
    message: '✅ Workflow completed successfully!',
  },
};

export function DemoProgress({ stage, currentStep }: DemoProgressProps) {
  const config = stages[stage];
  const Icon = config.icon;

  return (
    <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-40">
      <div
        className={`${config.bgColor} border-2 ${config.borderColor} ${config.color} px-8 py-4 rounded-2xl shadow-2xl backdrop-blur-sm`}
      >
        <div className="flex items-center gap-4">
          <Icon
            className={`w-6 h-6 ${config.color} ${stage === 'recovering' ? 'animate-spin' : ''}`}
          />
          <div>
            <div className="font-bold text-lg">{config.message}</div>
            {currentStep && <div className="text-sm opacity-80">Current: {currentStep}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
