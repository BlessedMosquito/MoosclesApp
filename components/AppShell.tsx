'use client';
import { useResponsive } from '@/lib/useResponsive';
import { MotionConfig } from 'motion/react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import CalendarIcon from './icons/CalendarIcon';
import HomeIcon from './icons/HomeIcon';
import LayersIcon from './icons/LayersIcon';
import SettingsIcon from './icons/SettingsIcon';
import BottomBar from './ui/bottomBar/BottomBar';
import BottomBarItem from './ui/bottomBar/BottomBarItem';
import TabSkeleton from './skeletons/TabSkeleton';
import { cn } from '@/lib/utils';

const AUTHENTICATED_PATHS = ['/dashboard', '/calendar', '/library', '/profile'];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isMobile, isTablet } = useResponsive();

  const iconSize = isMobile ? 16 : isTablet ? 18 : 20;

  const [pendingNav, setPendingNav] = useState<{
    from: string;
    to: string;
  } | null>(null);

  const hideSidebar = !AUTHENTICATED_PATHS.some((p) => pathname.startsWith(p));
  const isNavigating = pendingNav !== null && pendingNav.from === pathname;
  const currentPath = isNavigating ? pendingNav.to : pathname;

  useEffect(() => {
    const resetPageScroll = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') resetPageScroll();
    };

    resetPageScroll();
    window.addEventListener('pageshow', resetPageScroll);
    window.addEventListener('resize', resetPageScroll);
    window.addEventListener('scroll', resetPageScroll);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pageshow', resetPageScroll);
      window.removeEventListener('resize', resetPageScroll);
      window.removeEventListener('scroll', resetPageScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (hideSidebar) return;
    AUTHENTICATED_PATHS.forEach((path) => router.prefetch(path));
  }, [hideSidebar, router]);

  function navigate(path: string) {
    setPendingNav(pathname === path ? null : { from: pathname, to: path });
    router.push(path);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
        <main className={cn('app-main', !hideSidebar && 'app-main-with-bar')}>
          {isNavigating ? <TabSkeleton path={currentPath} /> : children}
        </main>

        {!hideSidebar && (
          <BottomBar>
            <BottomBarItem
              activePath="/dashboard"
              currentPath={currentPath}
              onClick={() => navigate('/dashboard')}
              icon={<HomeIcon size={iconSize} />}
              label="Dashboard"
            />

            <BottomBarItem
              activePath="/calendar"
              currentPath={currentPath}
              onClick={() => navigate('/calendar')}
              icon={<CalendarIcon size={iconSize} />}
              label="Calendar"
            />

            <BottomBarItem
              activePath="/library"
              currentPath={currentPath}
              onClick={() => navigate('/library')}
              icon={<LayersIcon size={iconSize} />}
              label="Library"
            />

            <BottomBarItem
              activePath="/profile"
              currentPath={currentPath}
              onClick={() => navigate('/profile')}
              icon={<SettingsIcon size={iconSize} />}
              label="Profile"
            />
          </BottomBar>
        )}
      </div>
    </MotionConfig>
  );
}
