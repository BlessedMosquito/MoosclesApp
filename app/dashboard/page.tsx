'use client';

import WeeklyWorkoutTile from '@/components/ui/tiles/WeeklyWorkoutTile';
import DashboardContent from '@/components/dashboard/DashboardContent';
import ErrorPopUp from '@/components/ui/feedback/ErrorPopUp';
import { createClient } from '@/lib/supabase/client';
import {
  emptyUserData,
  getMissingProfileItems,
  getUserData,
  ReturnGetUserData,
} from '@/services/userData';
import {
  getCompletedWorkouts,
  getWorkoutDaysForWeek,
  type ReturnCompletedWorkoutData,
} from '@/services/workouts';
import { getMonthlyDataSummary } from '@/services/workoutMetrics';
import { useEffect, useState } from 'react';
import ProfileSetupPrompt from '@/components/ui/popups/ProfileSetupPrompt';
import { PROFILE_PROMPT_DISMISSED_KEY } from '@/app/constants/storageConstants';

export default function DashboardPage() {
  const supabase = createClient();
  const [userData, setUserData] = useState<ReturnGetUserData>(emptyUserData);
  const [workoutDays, setWorkoutDays] = useState<Record<string, boolean>>({});
  const [monthWorkouts, setMonthWorkouts] = useState<
    ReturnCompletedWorkoutData[]
  >([]);
  const [workoutCount, setWorkoutCount] = useState(0);
  const [monthlyDistanceKm, setMonthlyDistanceKm] = useState(0);
  const [monthlyDurationHours, setMonthlyDurationHours] = useState(0);
  const [activeWeeks, setActiveWeeks] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingUserData, setIsLoadingUserData] = useState(true);
  const [missingProfileItems, setMissingProfileItems] = useState<string[]>([]);
  const [showProfilePrompt, setShowProfilePrompt] = useState(false);
  const [firstName, setFirstName] = useState<string | null>(null);

  async function loadUserData() {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError('User not authenticated.');
        return;
      }

      setFirstName(user.user_metadata?.first_name ?? null);

      const now = new Date();
      const pad = (value: number) => String(value).padStart(2, '0');
      const monthStart = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`;
      const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      const monthEnd = `${nextMonth.getFullYear()}-${pad(nextMonth.getMonth() + 1)}-01`;

      const [data, weekData, monthWorkouts, monthlySummary] = await Promise.all(
        [
          getUserData(user.id),
          getWorkoutDaysForWeek(user.id),
          getCompletedWorkouts(user.id, monthStart, monthEnd),
          getMonthlyDataSummary({ userId: user.id }),
        ]
      );
      setUserData(data);

      const missing = getMissingProfileItems(data);
      setMissingProfileItems(missing);
      if (
        missing.length > 0 &&
        !window.sessionStorage.getItem(PROFILE_PROMPT_DISMISSED_KEY)
      ) {
        setShowProfilePrompt(true);
      }
      setMonthlyDistanceKm(monthlySummary.distance_meters / 1000);
      setMonthlyDurationHours(monthlySummary.duration_minutes / 60);

      const mapped: Record<string, boolean> = {};
      for (const d of weekData.workout_days) mapped[d.date] = true;
      setWorkoutDays(mapped);
      setWorkoutCount(weekData.workout_count);
      setActiveWeeks(weekData.active_weeks);

      setMonthWorkouts(monthWorkouts);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load data.');
    } finally {
      setIsLoadingUserData(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <DashboardContent
      isLoading={isLoadingUserData}
      firstName={firstName}
      userData={userData}
      monthWorkouts={monthWorkouts}
      workoutCount={workoutCount}
      monthlyDistanceKm={monthlyDistanceKm}
      monthlyDurationHours={monthlyDurationHours}
      onError={setError}
    >
      {error && <ErrorPopUp onClose={() => setError(null)}>{error}</ErrorPopUp>}

      <ProfileSetupPrompt
        open={showProfilePrompt}
        missingItems={missingProfileItems}
        onClose={() => {
          window.sessionStorage.setItem(PROFILE_PROMPT_DISMISSED_KEY, '1');
          setShowProfilePrompt(false);
        }}
      />
    </DashboardContent>
  );
}
