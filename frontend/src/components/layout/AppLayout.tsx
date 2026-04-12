import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { useUIStore } from '@/stores/ui.store';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/utils/cn';

export function AppLayout(): React.ReactElement {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const setMobile = useUIStore((s) => s.setMobile);
  const isMobile = useMediaQuery('(max-width: 767px)');


  useEffect(() => {
    setMobile(isMobile);
  }, [isMobile, setMobile]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar — hidden on mobile */}
      {!isMobile && <Sidebar />}

      {/* Main area */}
      <div
        className={cn(
          'transition-all duration-200',
          !isMobile && (collapsed ? 'ml-16' : 'ml-64'),
        )}
      >
        <Header />
        <main className={cn('pb-4', isMobile && 'pb-20')}>
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      {isMobile && <MobileNav />}
    </div>
  );
}
