'use client';

import { getSafeInternalPath } from '@/lib/utils';
import { formatWeight } from '@/lib/format';
import Button from '@/components/ui/buttons/Button';
import { IconChevronRight, IconPlus } from '@tabler/icons-react';
import ErrorPopUp from '@/components/ui/feedback/ErrorPopUp';
import ExerciseDetail, { SetDraft } from '@/components/ui/ExerciseDetail';
import ExerciseListSkeleton from '@/components/ui/ExerciseListSkeleton';
import SwipeRow from '@/components/ui/SwipeRow';
import {
  deleteExercise,
  getExercisesByWorkout,
  ReturnGetExercisesData,
} from '@/services/exercises';
import {
  addSets,
  deleteSet,
  getSetsByExercises,
  groupSetsByExercise,
  ReturnGetSetsData,
} from '@/services/sets';
import { deleteWorkout, getWorkoutById } from '@/services/workouts';
import { Mode } from '@/types/common';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { spring } from '@/lib/motion';
import QuestionPopUp from '@/components/ui/popups/QuestionPopUp';
import { useToast } from '@/lib/toast-context';
import LoadingCircle from '@/components/ui/feedback/LoadingCircle';
import TopBar from '@/components/ui/topBar/TopBar';
import BackButton from '@/components/ui/buttons/BackButton';
import CompletedSection from '@/components/ui/CompletedSection';
import {
  EXERCISE_RETURN_PATH_KEY,
  PENDING_EXERCISE_TEMPLATE_ID_KEY,
  PENDING_EXERCISE_WORKOUT_ID_KEY,
} from '@/app/constants/storageConstants';

const decimalWeightPattern = /^\d+(?:[.,]\d{1,2})?$/;

const UNDO_WINDOW_MS = 5000;

const viewVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '100%' : '-30%',
    opacity: direction > 0 ? 1 : 0,
  }),
  center: { x: '0%', opacity: 1 },
  exit: (direction: number) => ({
    x: direction > 0 ? '-30%' : '100%',
    opacity: direction > 0 ? 0 : 1,
  }),
};

export default function AddWorkoutDataRepetitionBased() {
  const router = useRouter();
  const pathname = usePathname();

  const searchParams = useSearchParams();

  const workoutId = searchParams.get('workoutId');
  const mode = searchParams.get('mode') as Mode;
  const isPreview = mode === 'PREVIEW';
  const isEditing = isPreview && searchParams.get('edit') === '1';
  const returnTo = getSafeInternalPath(searchParams.get('returnTo'));
  const activeExerciseId = searchParams.get('exercise');

  const [workoutName, setWorkoutName] = useState('Workout');
  const [workoutType, setWorkoutType] = useState('');
  const [workoutDate, setWorkoutDate] = useState<string | null>(null);
  const [exercises, setExercises] = useState<ReturnGetExercisesData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [setsByExercise, setSetsByExercise] = useState<
    Record<string, ReturnGetSetsData[]>
  >({});
  const [isLoading, setIsLoading] = useState(false);
  const [openSwipeId, setOpenSwipeId] = useState<string | null>(null);
  const [setToDelete, setSetToDelete] = useState<{
    setId: string;
    exerciseId: string;
  } | null>(null);
  const [exerciseToDelete, setExerciseToDelete] =
    useState<ReturnGetExercisesData | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showDeleteWorkoutPopUp, setShowDeleteWorkoutPopUp] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { showToast, dismissToast } = useToast();
  const pendingDeletes = useRef(
    new Map<string, { timer: ReturnType<typeof setTimeout>; run: () => void }>()
  );
  const hiddenKeys = useRef(new Set<string>());
  const hiddenSetOrders = useRef(new Map<string, number>());
  const viewedExerciseId = useRef(activeExerciseId);
  const openedFromList = useRef(false);
  const listScrollTop = useRef(0);

  const activeExercise =
    exercises.find((exercise) => String(exercise.id) === activeExerciseId) ??
    null;
  const viewDirection = activeExercise ? 1 : -1;

  useEffect(() => {
    const pending = pendingDeletes.current;
    const flush = () => {
      pending.forEach(({ timer, run }) => {
        clearTimeout(timer);
        run();
      });
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', handleVisibility);
      flush();
    };
  }, []);

  const isReadOnly = (isPreview && !isEditing) || isCompleted;

  useEffect(() => {
    async function getWorkoutData() {
      if (!workoutId) return;

      const workout = await getWorkoutById(workoutId);
      if (workout) {
        setWorkoutName(workout.name);
        setWorkoutType(workout.workout_types.name?.toLowerCase() ?? '');
        setWorkoutDate(workout.workout_date);
        setIsCompleted(workout.completed_at !== null);
      }
    }
    getWorkoutData();
  }, [workoutId]);

  useEffect(() => {
    async function loadExercises() {
      if (!workoutId) return;
      setError(null);
      setIsLoading(true);
      try {
        const exerciseData = (await getExercisesByWorkout(workoutId)).filter(
          (exercise) => !hiddenKeys.current.has(`exercise-${exercise.id}`)
        );
        const exerciseIds = exerciseData.map((exercise) => String(exercise.id));
        const setData = await getSetsByExercises(exerciseIds);

        setExercises(exerciseData);
        setSetsByExercise(
          groupSetsByExercise(
            exerciseIds,
            setData.filter(
              (setItem) => !hiddenKeys.current.has(`set-${setItem.id}`)
            )
          )
        );
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Could not load exercises.'
        );
      } finally {
        setIsLoading(false);
      }
    }
    loadExercises();
  }, [workoutId, refreshKey]);

  useEffect(() => {
    viewedExerciseId.current = activeExerciseId;
  }, [activeExerciseId]);

  useLayoutEffect(() => {
    const scroller = document.querySelector('.app-main');
    if (!scroller) return;
    scroller.scrollTop = activeExerciseId ? 0 : listScrollTop.current;
  }, [activeExerciseId]);

  useEffect(() => {
    function handleReturn() {
      const isExerciseView = new URLSearchParams(window.location.search).has(
        'exercise'
      );
      if (viewedExerciseId.current || isExerciseView) return;
      setRefreshKey((current) => current + 1);
    }
    window.addEventListener('popstate', handleReturn);
    return () => window.removeEventListener('popstate', handleReturn);
  }, []);

  async function handleOpenExercisePicker() {
    if (isReadOnly) return;

    if (!workoutId) {
      setError('Missing workout id.');
      return;
    }

    setError(null);
    window.sessionStorage.removeItem(PENDING_EXERCISE_TEMPLATE_ID_KEY);
    window.sessionStorage.setItem(PENDING_EXERCISE_WORKOUT_ID_KEY, workoutId);
    window.sessionStorage.setItem(
      EXERCISE_RETURN_PATH_KEY,
      `${pathname}?${searchParams.toString()}`
    );
    router.push('/add-workout-data/repetition-based/add-exercise');
  }

  function scheduleDelete({
    key,
    message,
    remove,
    restore,
  }: {
    key: string;
    message: string;
    remove: () => Promise<void>;
    restore: () => void;
  }) {
    hiddenKeys.current.add(key);
    const undo = () => {
      hiddenKeys.current.delete(key);
      restore();
    };
    const run = () => {
      pendingDeletes.current.delete(key);
      dismissToast(toastId);
      remove().catch((deleteError: unknown) => {
        undo();
        setError(
          deleteError instanceof Error
            ? deleteError.message
            : 'Could not delete.'
        );
      });
    };

    const toastId = showToast(message, {
      duration: UNDO_WINDOW_MS,
      action: {
        label: 'Undo',
        onClick: () => {
          const pending = pendingDeletes.current.get(key);
          if (!pending) return;
          clearTimeout(pending.timer);
          pendingDeletes.current.delete(key);
          undo();
        },
      },
    });
    const timer = setTimeout(run, UNDO_WINDOW_MS);
    pendingDeletes.current.set(key, { timer, run });
  }

  async function handleDeleteExercise() {
    const exercise = exerciseToDelete;
    setExerciseToDelete(null);
    setOpenSwipeId(null);
    if (!exercise || isReadOnly) return;

    setExercises((current) =>
      current.filter((item) => item.id !== exercise.id)
    );

    try {
      await deleteExercise({ exerciseId: exercise.id });
    } catch (deleteError) {
      setExercises((current) =>
        [...current, exercise].sort(
          (a, b) => a.exercise_order - b.exercise_order
        )
      );
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Could not delete exercise.'
      );
    }
  }

  function describeSet(setId: string, exerciseId: string) {
    const sets = setsByExercise[exerciseId] ?? [];
    const index = sets.findIndex((setItem) => String(setItem.id) === setId);
    if (index === -1) return 'This set will be removed.';
    const setItem = sets[index];
    return `Set ${index + 1} (${setItem.reps} × ${formatWeight(Number(setItem.weight ?? 0))}) will be removed.`;
  }

  function handleDeleteSet(setId: string, exerciseId: string) {
    if (isReadOnly) return;

    const removed = (setsByExercise[exerciseId] ?? []).find(
      (setItem) => String(setItem.id) === setId
    );
    if (!removed) return;

    setSetsByExercise((c) => ({
      ...c,
      [exerciseId]: (c[exerciseId] ?? []).filter(
        (setItem) => String(setItem.id) !== setId
      ),
    }));

    hiddenSetOrders.current.set(
      exerciseId,
      Math.max(hiddenSetOrders.current.get(exerciseId) ?? 0, removed.set_order)
    );

    scheduleDelete({
      key: `set-${setId}`,
      message: 'Set removed',
      remove: () => deleteSet(setId),
      restore: () =>
        setSetsByExercise((c) => ({
          ...c,
          [exerciseId]: [...(c[exerciseId] ?? []), removed].sort(
            (a, b) => a.set_order - b.set_order
          ),
        })),
    });
  }

  function openExercise(exercise: ReturnGetExercisesData) {
    setOpenSwipeId(null);
    const scroller = document.querySelector('.app-main');
    listScrollTop.current = scroller?.scrollTop ?? 0;
    openedFromList.current = true;
    const params = new URLSearchParams(searchParams.toString());
    params.set('exercise', String(exercise.id));
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function closeExercise() {
    if (openedFromList.current) {
      openedFromList.current = false;
      router.back();
      return;
    }
    const params = new URLSearchParams(searchParams.toString());
    params.delete('exercise');
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  async function handleAddSet(
    exercise: ReturnGetExercisesData,
    draft: SetDraft
  ) {
    if (isReadOnly) return false;

    const exerciseId = String(exercise.id);
    const reps = Number(draft.reps);
    const normalizedWeight = draft.weight.replace(',', '.');
    const weight = draft.weight.trim() === '' ? 0 : Number(normalizedWeight);

    if (!Number.isFinite(reps) || reps <= 0) {
      setError('Reps must be greater than 0.');
      return false;
    }
    if (
      draft.weight.trim() !== '' &&
      (!decimalWeightPattern.test(draft.weight) || !Number.isFinite(weight))
    ) {
      setError('Weight must have up to 2 decimal places.');
      return false;
    }
    if (weight < 0) {
      setError('Weight cannot be negative.');
      return false;
    }

    setError(null);

    try {
      const existingSets = setsByExercise[exerciseId] ?? [];
      const newSet = await addSets({
        exerciseId: exercise.id,
        reps,
        weight: Math.round(weight * 100) / 100,
        order:
          existingSets.reduce(
            (max, setItem) => Math.max(max, setItem.set_order),
            hiddenSetOrders.current.get(exerciseId) ?? 0
          ) + 1,
      });
      setSetsByExercise((c) => ({
        ...c,
        [exerciseId]: [...existingSets, newSet as ReturnGetSetsData],
      }));
      return true;
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Could not add set.'
      );
      return false;
    }
  }

  function leave(fallback: string) {
    if (returnTo) router.replace(returnTo);
    else if (mode === 'NEW') router.replace('/library?tab=workouts');
    else if (window.history.length > 1) router.back();
    else router.replace(fallback);
  }

  function setEditing(editing: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (editing) {
      params.set('edit', '1');
    } else {
      params.delete('edit');
    }
    router.replace(`${pathname}?${params.toString()}`);
  }

  async function handleDeleteWorkout() {
    if (!workoutId || isCompleted) return;

    setShowDeleteWorkoutPopUp(false);
    setIsDeleting(true);
    setError(null);

    try {
      await deleteWorkout(workoutId);
      if (window.history.length > 1) {
        router.back();
      } else {
        router.replace('/library');
      }
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Could not delete workout.'
      );
      setIsDeleting(false);
    }
  }

  return (
    <main className="page-section">
      <div className="page-content page-content-narrow">
        <TopBar
          left={
            <BackButton
              onClick={() =>
                activeExercise ? closeExercise() : leave('/library')
              }
            />
          }
          center={activeExercise ? activeExercise.name : workoutName}
        />

        {error && (
          <ErrorPopUp onClose={() => setError(null)}>{error}</ErrorPopUp>
        )}

        <div className="exercise-views">
          <AnimatePresence
            initial={false}
            mode="popLayout"
            custom={viewDirection}
          >
            {activeExercise ? (
              <motion.div
                key={`exercise-${activeExercise.id}`}
                custom={viewDirection}
                variants={viewVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={spring}
              >
                <ExerciseDetail
                  exercise={activeExercise}
                  sets={setsByExercise[String(activeExercise.id)] ?? []}
                  workoutId={workoutId ?? ''}
                  workoutDate={workoutDate}
                  isReadOnly={isReadOnly}
                  onAddSet={handleAddSet}
                  onDeleteSet={(setId, exerciseId) =>
                    setSetToDelete({ setId, exerciseId })
                  }
                />
              </motion.div>
            ) : (
              <motion.div
                key="exercise-list"
                custom={viewDirection}
                variants={viewVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={spring}
              >
                <header className="workout-data-header">
                  <h2 className="workout-data-heading">Exercises</h2>
                  {!isLoading && (
                    <p className="workout-data-subheading">
                      {[
                        workoutType,
                        `${exercises.length} ${exercises.length === 1 ? 'exercise' : 'exercises'}`,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                </header>

                {!isLoading && exercises.length === 0 ? (
                  <p className="exercise-rows-empty">No exercises yet.</p>
                ) : (
                  <section className="list-group mt-4">
                    {isLoading ? (
                      <ExerciseListSkeleton />
                    ) : (
                      exercises.map((exercise) => {
                        const setCount = (
                          setsByExercise[String(exercise.id)] ?? []
                        ).length;
                        const exerciseId = String(exercise.id);
                        return (
                          <SwipeRow
                            key={exercise.id}
                            isOpen={openSwipeId === exerciseId}
                            onOpenChange={(open) =>
                              setOpenSwipeId(open ? exerciseId : null)
                            }
                            onPress={() => {
                              if (openSwipeId) setOpenSwipeId(null);
                              else openExercise(exercise);
                            }}
                            onDelete={() => setExerciseToDelete(exercise)}
                            deleteLabel={`Delete ${exercise.name}`}
                            disabled={isReadOnly}
                          >
                            <span className="list-row-title">
                              {exercise.name}
                            </span>
                            {setCount > 0 && (
                              <span className="list-row-detail">
                                {setCount} {setCount === 1 ? 'set' : 'sets'}
                              </span>
                            )}
                            <span className="list-row-chevron">
                              <IconChevronRight size={18} stroke={2} />
                            </span>
                          </SwipeRow>
                        );
                      })
                    )}
                  </section>
                )}

                {!isLoading && isCompleted && (
                  <div className="mt-4 flex">
                    <CompletedSection />
                  </div>
                )}

                {!isLoading && !isReadOnly && (
                  <div className="mt-4">
                    <Button
                      onClick={handleOpenExercisePicker}
                      width="full"
                      variant="secondary"
                    >
                      <IconPlus size={18} stroke={2.25} />
                      Add exercise
                    </Button>
                  </div>
                )}

                {!isLoading && isPreview && !isCompleted && !isEditing && (
                  <div className="workout-data-buttons mt-4">
                    <Button
                      onClick={() => setEditing(true)}
                      disabled={isDeleting}
                      width="full"
                    >
                      Edit
                    </Button>
                    <Button
                      onClick={() => setShowDeleteWorkoutPopUp(true)}
                      disabled={isDeleting}
                      width="full"
                      variant="danger"
                    >
                      {isDeleting ? <LoadingCircle size={18} /> : 'Delete'}
                    </Button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {setToDelete && (
        <QuestionPopUp
          title="Delete set?"
          text={describeSet(setToDelete.setId, setToDelete.exerciseId)}
          noLabel="Cancel"
          yesLabel="Delete"
          tone="danger"
          onYes={() => {
            setSetToDelete(null);
            handleDeleteSet(setToDelete.setId, setToDelete.exerciseId);
          }}
          onNo={() => setSetToDelete(null)}
        />
      )}

      {exerciseToDelete && (
        <QuestionPopUp
          title="Delete exercise?"
          text={`${exerciseToDelete.name} and its sets will be removed. This can't be undone.`}
          noLabel="Cancel"
          yesLabel="Delete"
          tone="danger"
          onYes={handleDeleteExercise}
          onNo={() => {
            setExerciseToDelete(null);
            setOpenSwipeId(null);
          }}
        />
      )}

      {showDeleteWorkoutPopUp && (
        <QuestionPopUp
          title="Delete workout?"
          text="This can't be undone."
          noLabel="Cancel"
          yesLabel="Delete"
          tone="danger"
          onYes={handleDeleteWorkout}
          onNo={() => setShowDeleteWorkoutPopUp(false)}
        />
      )}
    </main>
  );
}
