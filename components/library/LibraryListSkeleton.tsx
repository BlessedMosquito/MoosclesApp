import Skeleton from '@/components/ui/feedback/Skeleton';

export default function LibraryListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <ul className="library-list" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <li
          key={index}
          className="library-card cursor-default hover:border-white/10"
        >
          <Skeleton className="size-11 rounded-xl" />
          <span className="library-card-text gap-1.5">
            <Skeleton width="55%" height={14} />
            <Skeleton width="35%" height={11} />
          </span>
        </li>
      ))}
    </ul>
  );
}
