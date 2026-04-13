import { NavLink } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { Tooltip } from '@/components/ui/Tooltip';
import type { ElementType } from 'react';

interface SidebarItemProps {
  to: string;
  icon: ElementType;
  label: string;
  collapsed: boolean;
}

export function SidebarItem({ to, icon: Icon, label, collapsed }: SidebarItemProps): React.ReactElement {
  const link = (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-xl transition-all duration-200',
          collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5',
          isActive
            ? 'bg-gradient-to-r from-accent-violet/15 to-accent-blue/10 text-accent-violet font-medium border border-accent-violet/20 shadow-glow-sm'
            : 'text-gray-400 hover:text-gray-200 hover:bg-white/[0.04]',
        )
      }
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      {!collapsed && <span className="text-sm">{label}</span>}
    </NavLink>
  );

  if (collapsed) {
    return <Tooltip content={label} position="top">{link}</Tooltip>;
  }

  return link;
}
