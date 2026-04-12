import { useLocation } from 'react-router-dom';
import { Menu, Flame, Star } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { formatXP } from '@/utils/formatters';
import { ROUTES } from '@/constants/routes';

const pageTitles: Record<string, string> = {
  [ROUTES.DASHBOARD]: 'Dashboard',
  [ROUTES.VOCABULARY]: 'Vocabulary',
  [ROUTES.MISTAKES]: 'Mistakes',
  [ROUTES.LEADERBOARD]: 'Leaderboard',
  [ROUTES.PVP]: 'PvP Battle',
  [ROUTES.PVP_HISTORY]: 'PvP History',
};

export function Header(): React.ReactElement {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const isMobile = useUIStore((s) => s.isMobile);
  const logout = useAuthStore((s) => s.logout);

  const pageTitle = pageTitles[location.pathname] ?? 'RealTalk';

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-3">
        {isMobile ? null : (
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors lg:hidden md:flex hidden"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <h1 className="text-lg font-semibold text-gray-900 tracking-tight">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-4">
        {user && user.streak_days > 0 && (
          <div className="flex items-center gap-1.5 text-amber-500">
            <Flame className="w-4 h-4" />
            <span className="text-sm font-medium tabular-nums">{user.streak_days}</span>
          </div>
        )}

        {user && (
          <div className="flex items-center gap-1.5 text-amber-500">
            <Star className="w-4 h-4" />
            <span className="text-sm font-medium tabular-nums">{formatXP(user.xp)}</span>
          </div>
        )}

        {user && (
          <div className="relative group">
            <button className="flex items-center">
              <Avatar name={user.full_name} size="sm" />
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 max-w-[calc(100vw-2rem)] bg-white border border-gray-200 rounded-xl shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">{user.full_name}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
              <button
                onClick={logout}
                className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Log out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
