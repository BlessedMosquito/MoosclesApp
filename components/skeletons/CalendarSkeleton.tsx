'use client';

import CalendarGrid from '@/components/ui/CalendarGrid';

function noop() {}

export default function CalendarSkeleton() {
  return (
    <main className="page">
      <div className="page-content page-content-wide">
        <CalendarGrid
          workoutsByDay={{}}
          isLoading
          onSelectWorkout={noop}
          onClosePreview={noop}
        />
      </div>
    </main>
  );
}
