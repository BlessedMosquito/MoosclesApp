import { IconChevronDown } from '@tabler/icons-react';
import Skeleton from './feedback/Skeleton';

export default function ExerciseListSkeleton({
  count = 3,
}: {
  count?: number;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true" className="accordion">
          <div className="accordion-toggle cursor-default">
            <Skeleton className="size-10 rounded-full" />
            <span className="accordion-title gap-1.5">
              <Skeleton width="50%" height={16} />
              <Skeleton width="32%" height={11} />
            </span>
            <span className="accordion-chevron">
              <IconChevronDown size={20} stroke={2} />
            </span>
          </div>
        </div>
      ))}
    </>
  );
}
