'use client';

import { useEffect, useRef, useState } from 'react';
import { IconPlus } from '@tabler/icons-react';
import Button from '@/components/ui/buttons/Button';
import LoadingCircle from '@/components/ui/feedback/LoadingCircle';
import Skeleton from '@/components/ui/feedback/Skeleton';
import NumericInput from '@/components/ui/inputs/NumericInput';
import SwipeRow from '@/components/ui/SwipeRow';
import { formatWeight } from '@/lib/format';
import { haptic } from '@/lib/haptics';
import { getFormatedDate, parseDateKey } from '@/lib/helpers';
import {
  ExerciseSession,
  getLastExerciseSession,
} from '@/services/exerciseStats';
import { ReturnGetExercisesData } from '@/services/exercises';
import { ReturnGetSetsData } from '@/services/sets';

export type SetDraft = {
  reps: string;
  weight: string;
};

type ExerciseDetailProps = {
  exercise: ReturnGetExercisesData;
  sets: ReturnGetSetsData[];
  workoutId: string;
  workoutDate: string | null;
  isReadOnly: boolean;
  onAddSet: (
    exercise: ReturnGetExercisesData,
    draft: SetDraft
  ) => Promise<boolean>;
  onDeleteSet: (setId: string, exerciseId: string) => void;
};

function toWeightDraft(weight: number | null | undefined) {
  if (weight === null || weight === undefined) return '';
  return String(weight).replace('.', ',');
}

export default function ExerciseDetail({
  exercise,
  sets,
  workoutId,
  workoutDate,
  isReadOnly,
  onAddSet,
  onDeleteSet,
}: ExerciseDetailProps) {
  const exerciseId = String(exercise.id);
  const [lastSession, setLastSession] = useState<ExerciseSession | null>(null);
  const [isLoadingLast, setIsLoadingLast] = useState(true);
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState(() =>
    toWeightDraft(sets[sets.length - 1]?.weight)
  );
  const [isAdding, setIsAdding] = useState(false);
  const [openSetId, setOpenSetId] = useState<string | null>(null);
  const weightTouched = useRef(sets.length > 0);

  const hasReps = reps.trim() !== '' && Number(reps) > 0;

  useEffect(() => {
    let cancelled = false;

    getLastExerciseSession({
      name: exercise.name,
      exerciseListId: exercise.exercise_list_id,
      excludeWorkoutId: workoutId,
      beforeDate: workoutDate,
    })
      .then((session) => {
        if (cancelled) return;
        setLastSession(session);
        const lastWeight = session?.sets[session.sets.length - 1]?.weight;
        if (!weightTouched.current && lastWeight !== undefined) {
          setWeight(toWeightDraft(lastWeight));
        }
      })
      .catch(() => {
        if (!cancelled) setLastSession(null);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingLast(false);
      });

    return () => {
      cancelled = true;
    };
  }, [exercise.name, exercise.exercise_list_id, workoutId, workoutDate]);

  async function handleAdd() {
    if (isAdding || !hasReps) return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setIsAdding(true);
    try {
      const added = await onAddSet(exercise, { reps, weight });
      if (added) {
        haptic();
        setReps('');
      }
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div className="exercise-detail">
      <section className="list-section">
        <div className="list-section-header">
          <span>Last time</span>
          {isLoadingLast ? (
            <Skeleton width={48} height={10} />
          ) : (
            lastSession && (
              <span className="normal-case">
                {getFormatedDate({
                  date: parseDateKey(lastSession.date),
                  showYear: false,
                  nameMonth: true,
                })}
              </span>
            )
          )}
        </div>
        <div className="list-group">
          {isLoadingLast ? (
            <div className="list-row">
              <Skeleton width="70%" height={14} />
            </div>
          ) : lastSession ? (
            <div className="list-row exercise-last-sets">
              {lastSession.sets.map((setItem, index) => (
                <span key={index}>
                  {index > 0 && <span className="exercise-last-dot">· </span>}
                  {setItem.reps} × {formatWeight(setItem.weight)}
                </span>
              ))}
            </div>
          ) : (
            <div className="list-row list-row-muted">
              First time doing this exercise.
            </div>
          )}
        </div>
      </section>

      {!isReadOnly && (
        <section className="exercise-add">
          <div className="exercise-add-inputs">
            <NumericInput
              label="Reps"
              value={reps}
              min={0}
              max={999}
              placeholder="0"
              onChange={(value) => setReps(String(value))}
            />
            <NumericInput
              label="Weight (kg)"
              value={weight}
              min={0}
              max={999}
              decimal
              step={2.5}
              placeholder="0"
              onChange={(value) => {
                weightTouched.current = true;
                setWeight(String(value));
              }}
            />
          </div>

          <Button
            onClick={handleAdd}
            width="full"
            disabled={isAdding || !hasReps}
            keepFocus
          >
            {isAdding ? (
              <LoadingCircle size={18} />
            ) : (
              <>
                <IconPlus size={18} stroke={2.25} />
                Add set
              </>
            )}
          </Button>
        </section>
      )}

      <section className="list-section">
        <div className="list-section-header">
          <span>This workout</span>
          {sets.length > 0 && (
            <span className="normal-case">
              {sets.length} {sets.length === 1 ? 'set' : 'sets'}
            </span>
          )}
        </div>
        <div className="list-group">
          {sets.length === 0 ? (
            <div className="list-row list-row-muted">No sets yet.</div>
          ) : (
            sets.map((setItem, setIndex) => (
              <SwipeRow
                key={setItem.id}
                isOpen={openSetId === String(setItem.id)}
                onOpenChange={(open) =>
                  setOpenSetId(open ? String(setItem.id) : null)
                }
                onDelete={() => {
                  setOpenSetId(null);
                  onDeleteSet(String(setItem.id), exerciseId);
                }}
                deleteLabel={`Delete set ${setIndex + 1}`}
                disabled={isReadOnly}
              >
                <span className="list-row-label">Set {setIndex + 1}</span>
                <span className="list-row-value">
                  {setItem.reps} × {formatWeight(Number(setItem.weight ?? 0))}
                </span>
              </SwipeRow>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
