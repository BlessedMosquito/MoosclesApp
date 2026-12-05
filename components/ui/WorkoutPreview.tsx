'use client';

import { createElement, ReactNode, useEffect, useState } from 'react';
import { IconCircleCheck, IconPencil, IconX } from '@tabler/icons-react';
import LoadingCircle from '@/components/ui/feedback/LoadingCircle';
import { cn } from '@/lib/utils';
import {
  getSetsByExercises,
  groupSetsByExercise,
  ReturnGetSetsData,
} from '@/services/sets';
import { WorkoutTypeGroup } from '@/services/workoutTypes';
import { ReturnGetExercisesData } from '@/services/exercises';
import { ReturnGetMetricsData } from '@/services/workoutMetrics';
import { ReturnGetWorkoutsData } from '@/services/workouts';
import Button from './buttons/Button';
import {
  formatDistance,
  formatDuration,
  formatPace,
  formatWeight,
} from '@/lib/format';
import { getFormatedDate, iconBasedOnRange, parseDateKey } from '@/lib/helpers';
import { getWorkoutTypeIcon } from '@/lib/workoutTypeIcon';
import ExerciseListSkeleton from './ExerciseListSkeleton';
import Skeleton from './feedback/Skeleton';

type MetricRow = {
  label: string;
  value: string;
};

type WorkoutPreviewProps = {
  workout: ReturnGetWorkoutsData;
  workoutGroup: WorkoutTypeGroup | null;
  exercises: ReturnGetExercisesData[];
  metrics: ReturnGetMetricsData | null;
  isLoading: boolean;
  onEdit: () => void;
  onConfirm: () => void;
  onClose: () => void;
};

function formatTime(minutes: number | null) {
  const { h, m } = formatDuration(minutes);
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

function formatKm(meters: number | null) {
  const { km } = formatDistance(meters);
  return `${Number.isInteger(km) ? km : km.toFixed(2).replace(/0$/, '')} km`;
}

function formatSpeed(minutes: number | null, meters: number | null) {
  return `${formatPace(minutes, meters)} km/h`;
}

function formatDay(value: string, withYear = true) {
  return getFormatedDate({
    date: parseDateKey(value.slice(0, 10)),
    showYear: withYear,
    nameMonth: true,
  });
}

export default function WorkoutPreview({
  workout,
  workoutGroup,
  exercises,
  metrics,
  isLoading,
  onEdit,
  onConfirm,
  onClose,
}: WorkoutPreviewProps) {
  const [setsByExercise, setSetsByExercise] = useState<Record<
    string,
    ReturnGetSetsData[]
  > | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isCompleted = Boolean(workout.completed_at);

  useEffect(() => {
    if (exercises.length === 0) return;

    let cancelled = false;
    const exerciseIds = exercises.map((exercise) => String(exercise.id));

    getSetsByExercises(exerciseIds)
      .then((setData) => {
        if (!cancelled) {
          setSetsByExercise(groupSetsByExercise(exerciseIds, setData));
        }
      })
      .catch((loadError: unknown) => {
        if (cancelled) return;
        setSetsByExercise({});
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load sets.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [exercises]);

  function renderSection(title: string, detail: ReactNode, rows: ReactNode) {
    return (
      <section className="list-section">
        <div className="list-section-header">
          <span>{title}</span>
          {detail}
        </div>
        <div className="list-group">{rows}</div>
      </section>
    );
  }

  function renderMetrics(rows: MetricRow[]) {
    if (!isLoading && !metrics) {
      return renderSection(
        'Results',
        null,
        <div className="list-row list-row-muted">
          No results yet. Use Edit to add them.
        </div>
      );
    }

    const wellBeing = metrics?.well_being ?? null;

    return renderSection(
      'Results',
      null,
      <>
        {rows.map((row) => (
          <div key={row.label} className="list-row">
            <span className="list-row-title">{row.label}</span>
            {isLoading ? (
              <Skeleton width={64} height={14} />
            ) : (
              <span className="list-row-detail">{row.value}</span>
            )}
          </div>
        ))}
        {(isLoading || wellBeing !== null) && (
          <div className="list-row">
            <span className="list-row-title">Well-being</span>
            {isLoading || wellBeing === null ? (
              <Skeleton width={48} height={14} />
            ) : (
              <span className="list-row-detail flex items-center gap-1.5">
                <span className="wellbeing-face">
                  {iconBasedOnRange({ value: wellBeing, min: 1, max: 10 })}
                </span>
                {wellBeing}/10
              </span>
            )}
          </div>
        )}
      </>
    );
  }

  function renderExercises() {
    if (isLoading) {
      return renderSection(
        'Exercises',
        <Skeleton width={16} height={10} />,
        <ExerciseListSkeleton withDetail />
      );
    }

    if (exercises.length === 0) {
      return renderSection(
        'Exercises',
        null,
        <div className="list-row list-row-muted">
          No exercises yet. Use Edit to add them.
        </div>
      );
    }

    return renderSection(
      'Exercises',
      <span>{exercises.length}</span>,
      exercises.map((exercise) => {
        const sets = setsByExercise?.[String(exercise.id)];
        return (
          <div key={exercise.id} className="list-row">
            <span className="list-row-stack">
              <span className="list-row-title">{exercise.name}</span>
              {!sets ? (
                <Skeleton width="60%" height={12} className="mt-1" />
              ) : (
                <span className="list-row-subtitle">
                  {sets.length === 0
                    ? 'No sets'
                    : sets
                        .map(
                          (setItem) =>
                            `${setItem.reps} × ${formatWeight(Number(setItem.weight ?? 0))}`
                        )
                        .join(' · ')}
                </span>
              )}
            </span>
          </div>
        );
      })
    );
  }

  function renderContent() {
    const group = isLoading
      ? workout.workout_types.workout_group
      : workoutGroup;

    if (group === 'RepetitionBased') return renderExercises();

    const minutes = metrics?.duration_minutes ?? null;
    const meters = metrics?.distance_meters ?? null;

    if (group === 'DurationOnly') {
      return renderMetrics([{ label: 'Time', value: formatTime(minutes) }]);
    }

    if (group === 'DistanceDuration') {
      return renderMetrics([
        { label: 'Time', value: formatTime(minutes) },
        { label: 'Distance', value: formatKm(meters) },
        { label: 'Avg speed', value: formatSpeed(minutes, meters) },
      ]);
    }

    if (isLoading) {
      return (
        <div className="flex justify-center p-4">
          <LoadingCircle />
        </div>
      );
    }

    return null;
  }

  return (
    <section className="workout-preview">
      <div className="workout-preview-header">
        <span className="workout-preview-icon">
          {createElement(
            getWorkoutTypeIcon(
              workout.workout_types.name,
              workout.workout_types.workout_group
            ),
            { size: 22, stroke: 1.75 }
          )}
        </span>
        <div className="workout-preview-heading">
          <h2 className="workout-preview-title">{workout.name}</h2>
          <p className="workout-preview-meta">
            {workout.workout_types.name} · {formatDay(workout.workout_date)} ·{' '}
            <span className={cn(isCompleted && 'text-accent')}>
              {isCompleted ? 'Completed' : 'In progress'}
            </span>
          </p>
        </div>
        <button
          type="button"
          aria-label="Close preview"
          onClick={onClose}
          className="workout-preview-close"
        >
          <IconX size={18} stroke={2.25} />
        </button>
      </div>

      {error && (
        <div role="alert" className="workout-preview-error">
          {error}
        </div>
      )}

      <div className="workout-preview-content">{renderContent()}</div>

      <div className="workout-preview-actions">
        {isCompleted ? (
          <p className="workout-preview-done">
            <IconCircleCheck size={18} stroke={2} />
            Completed
            {workout.completed_at &&
              ` on ${formatDay(workout.completed_at, false)}`}
          </p>
        ) : (
          <>
            <Button onClick={onEdit} variant="secondary" width="full">
              <IconPencil size={18} stroke={2} />
              Edit
            </Button>
            <Button onClick={onConfirm} width="full">
              <IconCircleCheck size={18} stroke={2} />
              Complete
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
