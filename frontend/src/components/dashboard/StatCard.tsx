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
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</span>
        <div className={cn('p-2 rounded-xl', iconColor.replace('text-', 'bg-').replace('500', '500/15').replace('400', '500/10'))}>
          <Icon className={cn('w-4 h-4', iconColor)} />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-100 tabular-nums">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{subtext}</p>
    </Card>
  );
}
