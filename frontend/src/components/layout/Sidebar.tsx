import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageCircle,
  BookOpen,
  AlertCircle,
  Trophy,
  Swords,
  BarChart3,
  LogOut,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { Avatar } from '@/components/ui/Avatar';
import { Tooltip } from '@/components/ui/Tooltip';
import { useAuthStore } from '@/stores/auth.store';
import { useUIStore } from '@/stores/ui.store';
import { ROUTES } from '@/constants/routes';
import { SidebarItem } from './SidebarItem';

const navItems = [
  { to: ROUTES.DASHBOARD, icon: LayoutDashboard, label: 'Dashboard' },
  { to: ROUTES.gamePath('quick'), icon: MessageCircle, label: 'Practice' },
  { to: ROUTES.PVP, icon: Swords, label: 'PvP Battle' },
  { to: ROUTES.VOCABULARY, icon: BookOpen, label: 'Vocabulary' },
  { to: ROUTES.MISTAKES, icon: AlertCircle, label: 'Mistakes' },
  { to: ROUTES.LEADERBOARD, icon: Trophy, label: 'Leaderboard' },
  { to: ROUTES.WEEKLY_REPORT, icon: BarChart3, label: 'Weekly Report' },
];

export function Sidebar(): React.ReactElement {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const collapsed = useUIStore((s) => s.sidebarCollapsed);

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full z-30',
        'flex flex-col transition-all duration-300 ease-out',
        'bg-surface-100/80 backdrop-blur-2xl border-r border-white/[0.06]',
        collapsed ? 'w-[72px]' : 'w-[260px]',
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center border-b border-white/[0.06] px-4">
        <NavLink to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-violet to-accent-blue flex items-center justify-center flex-shrink-0 shadow-glow-sm">
            <span className="text-sm font-bold text-white">RT</span>
          </div>
          {!collapsed && (
            <span className="text-lg font-semibold text-gradient">RealTalk</span>
          )}
        </NavLink>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <SidebarItem
            key={item.to}
            to={item.to}
            icon={item.icon}
            label={item.label}
            collapsed={collapsed}
          />
        ))}
      </nav>

      {/* Bottom user section */}
      <div className="border-t border-white/[0.06] p-3">
        {user && !collapsed && (
          <div className="flex items-center gap-3 mb-3 px-1">
            <Avatar name={user.full_name} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-200 truncate">{user.full_name}</p>
              <p className="text-xs text-gray-500">Level {user.level}</p>
            </div>
          </div>
        )}
        {collapsed ? (
          <Tooltip content="Log out" position="top">
            <button
              onClick={logout}
              className="w-full flex items-center justify-center p-2.5 rounded-xl text-gray-500 hover:text-rose-400 hover:bg-white/[0.04] transition-all duration-200"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </Tooltip>
        ) : (
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-gray-500 rounded-xl hover:text-rose-400 hover:bg-white/[0.04] transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        )}
      </div>
    </aside>
  );
}
