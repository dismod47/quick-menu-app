'use client';

interface ConnectionStatusProps {
  connected: boolean;
}

export default function ConnectionStatus({ connected }: ConnectionStatusProps) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-2 h-2 rounded-full ${
          connected ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'
        }`}
      />
      <span
        className={`text-sm font-medium ${
          connected ? 'text-green-600' : 'text-yellow-600'
        }`}
      >
        {connected ? 'Connected' : 'Reconnecting...'}
      </span>
    </div>
  );
}
