'use client';

import LibraryListSkeleton from '@/components/library/LibraryListSkeleton';
import {
  LIBRARY_SUBTITLES,
  LIBRARY_TABS,
} from '@/components/library/libraryTabs';
import { FILTERS } from '@/components/library/WorkoutsTab';
import Skeleton from '@/components/ui/feedback/Skeleton';
import TextInput from '@/components/ui/inputs/TextInput';
import Tabs from '@/components/ui/tabs/Tabs';
import { cn } from '@/lib/utils';

function noop() {}

export default function LibrarySkeleton() {
  return (
    <main className="page page-padded">
      <div className="page-content page-content-narrow">
        <header className="library-header">
          <h1 className="page-title">Library</h1>
          <p className="library-subtitle">{LIBRARY_SUBTITLES.workouts}</p>
        </header>

        <Tabs tabs={LIBRARY_TABS} value="workouts" onChange={noop} />

        <div className="library-section mt-5">
          <Skeleton>
            <TextInput placeholder="Search workouts" value="" onChange={noop} />
          </Skeleton>

          <div className="library-filters">
            {FILTERS.map((item, index) => (
              <span
                key={item.value}
                className={cn('chip shrink-0', index === 0 && 'chip-active')}
              >
                {item.label}
              </span>
            ))}
          </div>

          <LibraryListSkeleton />
        </div>
      </div>
    </main>
  );
}
