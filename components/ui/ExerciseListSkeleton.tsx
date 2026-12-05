import { IconChevronRight } from '@tabler/icons-react';
import Skeleton from './feedback/Skeleton';

type ExerciseListSkeletonProps = {
  count?: number;
  withDetail?: boolean;
  showChevron?: boolean;
};

const TITLE_WIDTHS = ['55%', '40%', '48%'];

export default function ExerciseListSkeleton({
  count = 3,
  withDetail = false,
  showChevron = true,
}: ExerciseListSkeletonProps) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true" className="list-row">
          {withDetail ? (
            <span className="list-row-stack gap-1.5">
              <Skeleton
                width={TITLE_WIDTHS[index % TITLE_WIDTHS.length]}
                height={14}
              />
              <Skeleton width="70%" height={12} />
            </span>
          ) : (
            <>
              <span className="list-row-title">
                <Skeleton
                  width={TITLE_WIDTHS[index % TITLE_WIDTHS.length]}
                  height={14}
                />
              </span>
              {showChevron && (
                <span className="list-row-chevron">
                  <IconChevronRight size={18} stroke={2} />
                </span>
              )}
            </>
          )}
        </div>
      ))}
    </>
  );
}
