import { Clock } from 'lucide-react';

interface OperatingHoursProps {
  isOpen: boolean;
  hours?: string;
  nextOpen?: string;
}

export function OperatingHours({ isOpen, hours, nextOpen }: OperatingHoursProps) {
  return (
    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${
      isOpen ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-700'
    }`}>
      <Clock className="w-4 h-4" />
      {isOpen ? (
        <span className="text-sm font-medium">Open today: {hours}</span>
      ) : (
        <span className="text-sm font-medium">Closed - Opens {nextOpen}</span>
      )}
    </div>
  );
}
