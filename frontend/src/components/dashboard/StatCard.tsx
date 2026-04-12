import type { ElementType } from 'react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ElementType;
  iconColor: string;
  subtext: string;
}

export function StatCard({ label, value, icon: Icon, iconColor, subtext }: StatCardProps): React.ReactElement {
  return (
    <Card hover>
      <div className="flex items-start justify-between mb-2">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
        <div className={cn('p-1.5 rounded-lg', iconColor.replace('text-', 'bg-').replace('500', '50').replace('600', '50'))}>
          <Icon className={cn('w-4 h-4', iconColor)} />
        </div>
      </div>
      <p className="text-2xl font-semibold text-gray-900 tabular-nums">{value}</p>
      <p className="text-xs text-gray-400 mt-1">{subtext}</p>
    </Card>
  );
}
