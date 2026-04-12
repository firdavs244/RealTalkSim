import { Flame } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { getTimeOfDayGreeting } from '@/utils/formatters';

export function WelcomeSection(): React.ReactElement {
  const user = useAuthStore((s) => s.user);
  const firstName = user?.full_name.split(' ')[0] ?? 'there';
  const streak = user?.streak_days ?? 0;

  return (
    <div className="mb-6">
      <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">
        {getTimeOfDayGreeting()}, {firstName}!
      </h2>
      {streak > 0 ? (
        <div className="flex items-center gap-1.5 mt-1">
          <Flame className="w-4 h-4 text-amber-500" />
          <span className="text-sm text-gray-500">
            {streak} day streak — keep it going!
          </span>
        </div>
      ) : (
        <p className="text-sm text-gray-500 mt-1">Start your streak today — practice now!</p>
      )}
    </div>
  );
}
