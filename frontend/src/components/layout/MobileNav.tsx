import { NavLink } from 'react-router-dom';
import { LayoutDashboard, MessageCircle, BookOpen, MoreHorizontal } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useState } from 'react';
import { Trophy, AlertCircle, LogOut } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { ROUTES } from '@/constants/routes';

const tabs = [
  { to: ROUTES.DASHBOARD, icon: LayoutDashboard, label: 'Home' },
  { to: ROUTES.gamePath('quick'), icon: MessageCircle, label: 'Practice' },
  { to: ROUTES.VOCABULARY, icon: BookOpen, label: 'Vocabulary' },
];

const moreItems = [
  { to: ROUTES.LEADERBOARD, icon: Trophy, label: 'Leaderboard' },
  { to: ROUTES.MISTAKES, icon: AlertCircle, label: 'Mistakes' },
];

export function MobileNav(): React.ReactElement {
  const [showMore, setShowMore] = useState(false);
  const logout = useAuthStore((s) => s.logout);

  return (
    <>
      {showMore && (
        <div className="fixed inset-0 z-40" onClick={() => setShowMore(false)}>
          <div className="absolute bottom-16 left-0 right-0 bg-surface-100/95 backdrop-blur-2xl border-t border-white/[0.06] shadow-xl p-4 space-y-1 animate-slide-up">
            {moreItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setShowMore(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                    isActive ? 'bg-accent-violet/15 text-accent-violet font-medium' : 'text-gray-400',
                  )
                }
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </NavLink>
            ))}
            <button
              onClick={() => { setShowMore(false); logout(); }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-rose-400 hover:bg-white/[0.04] w-full transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Log out
            </button>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-surface-100/90 backdrop-blur-2xl border-t border-white/[0.06] flex items-center justify-around z-50 md:hidden">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 px-3 py-1',
                isActive ? 'text-accent-violet' : 'text-gray-500',
              )
            }
          >
            <tab.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{tab.label}</span>
          </NavLink>
        ))}
        <button
          onClick={() => setShowMore(!showMore)}
          className={cn(
            'flex flex-col items-center gap-1 px-3 py-1',
            showMore ? 'text-accent-violet' : 'text-gray-500',
          )}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[10px] font-medium">More</span>
        </button>
      </nav>
    </>
  );
}
