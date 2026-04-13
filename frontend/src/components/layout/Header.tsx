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
    <header className="h-16 bg-surface-100/60 backdrop-blur-xl border-b border-white/[0.06] flex items-center justify-between px-4 lg:px-6 sticky top-0 z-20">
      <div className="flex items-center gap-3">
        {isMobile ? null : (
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-200 hover:bg-white/[0.06] transition-all duration-200 lg:hidden md:flex hidden"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <h1 className="text-lg font-semibold text-gray-100 tracking-tight">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-4">
        {user && user.streak_days > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20">
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-semibold text-amber-400 tabular-nums">{user.streak_days}</span>
          </div>
        )}

        {user && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-violet/10 border border-accent-violet/20">
            <Star className="w-4 h-4 text-accent-violet" />
            <span className="text-sm font-semibold text-accent-violet tabular-nums">{formatXP(user.xp)}</span>
          </div>
        )}

        {user && (
          <div className="relative group">
            <button className="flex items-center">
              <Avatar name={user.full_name} size="sm" />
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 max-w-[calc(100vw-2rem)] glass border border-white/[0.08] shadow-xl py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="px-4 py-2.5 border-b border-white/[0.06]">
                <p className="text-sm font-medium text-gray-200">{user.full_name}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
              <button
                onClick={logout}
                className="w-full text-left px-4 py-2 text-sm text-gray-400 hover:text-rose-400 hover:bg-white/[0.04] transition-all duration-200"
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
