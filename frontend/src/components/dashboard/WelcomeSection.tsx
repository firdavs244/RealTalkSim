import { Flame } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { getTimeOfDayGreeting } from '@/utils/formatters';

export function WelcomeSection(): React.ReactElement {
  const user = useAuthStore((s) => s.user);
  const firstName = user?.full_name.split(' ')[0] ?? 'there';
  const streak = user?.streak_days ?? 0;

  return (
    <div className="mb-8">
      <h2 className="text-3xl font-bold text-gray-100 tracking-tight">
        {getTimeOfDayGreeting()}, <span className="text-gradient">{firstName}</span>!
      </h2>
      {streak > 0 ? (
        <div className="flex items-center gap-1.5 mt-2">
          <Flame className="w-4 h-4 text-amber-400" />
          <span className="text-sm text-gray-400">
            {streak} day streak — keep it going!
          </span>
        </div>
      ) : (
        <p className="text-sm text-gray-500 mt-2">Start your streak today — practice now!</p>
      )}
    </div>
  );
}
