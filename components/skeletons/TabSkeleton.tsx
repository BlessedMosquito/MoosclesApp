'use client';

import DashboardContent from '@/components/dashboard/DashboardContent';
import CalendarSkeleton from './CalendarSkeleton';
import LibrarySkeleton from './LibrarySkeleton';
import ProfileSkeleton from './ProfileSkeleton';

export default function TabSkeleton({ path }: { path: string }) {
  if (path.startsWith('/calendar')) return <CalendarSkeleton />;
  if (path.startsWith('/library')) return <LibrarySkeleton />;
  if (path.startsWith('/profile')) return <ProfileSkeleton />;
  return <DashboardContent isLoading />;
}
