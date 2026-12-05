'use client';

import { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { IconBarbell, IconTemplate } from '@tabler/icons-react';
import LogoV2 from '@/components/brand/LogoV2';
import AddIcon from '@/components/icons/AddIcon';
import ExpandableButton, {
  ExpandableButtonOption,
} from '@/components/ui/buttons/ExpandableButton';
import DailyWaterIntakeTile from '@/components/ui/tiles/DailyWaterIntakeTile';
import LevelGaugeTile from '@/components/ui/tiles/LevelGaugeTile';
import MetricsTile from '@/components/ui/tiles/MetricsTile';
import WorkoutActivityTile from '@/components/ui/tiles/WorkoutActivityTile';
import Greeting from '@/components/ui/topBar/Greeting';
import TopBar from '@/components/ui/topBar/TopBar';
import { useResponsive } from '@/lib/useResponsive';
import { emptyUserData, ReturnGetUserData } from '@/services/userData';
import { type ReturnCompletedWorkoutData } from '@/services/workouts';

type DashboardContentProps = {
  isLoading: boolean;
  firstName?: string | null;
  userData?: ReturnGetUserData;
  monthWorkouts?: ReturnCompletedWorkoutData[];
  workoutCount?: number;
  monthlyDistanceKm?: number;
  monthlyDurationHours?: number;
  onError?: (message: string) => void;
  children?: ReactNode;
};

export default function DashboardContent({
  isLoading,
  firstName = null,
  userData = emptyUserData(),
  monthWorkouts = [],
  workoutCount = 0,
  monthlyDistanceKm = 0,
  monthlyDurationHours = 0,
  onError,
  children,
}: DashboardContentProps) {
  const router = useRouter();
  const { isMobile, width } = useResponsive();

  const gridGap = isMobile ? 12 : 24;
  const paddingX = isMobile ? 18 : 24;
  const availableWidth = Math.max(0, width - paddingX * 2);
  const tileWidth = isMobile
    ? Math.round(availableWidth * 0.48)
    : Math.min(290, Math.floor((availableWidth - gridGap * 2) / 3));
  const tileHeight = isMobile ? 180 : 250;
  const halfTileHeight = (tileHeight - gridGap) / 2;
  const contentMaxWidth =
    tileWidth * (isMobile ? 2 : 3) + gridGap * (isMobile ? 1 : 2);

  const createOptions: ExpandableButtonOption[] = [
    {
      label: 'Workout',
      icon: <IconBarbell size={22} stroke={1.75} />,
      onClick: () => router.push('/workout/create'),
    },
    {
      label: 'Template',
      icon: <IconTemplate size={22} stroke={1.75} />,
      onClick: () => router.push('/templates/new'),
    },
  ];

  const today = new Date();
  const weeksInMonth =
    new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() / 7;

  const metricsProps = {
    isLoading,
    tileHeight,
    chartSize: isMobile ? Math.round(tileWidth * 0.78) : tileWidth,
    distance: monthlyDistanceKm,
    distanceMax: (userData.weekly_distance_goal_meters / 1000) * weeksInMonth,
    duration: monthlyDurationHours,
    durationMax: (userData.weekly_duration_goal_minutes / 60) * weeksInMonth,
  };

  return (
    <main className="dashboard">
      <TopBar
        variant="brand"
        width={contentMaxWidth}
        left={
          <h1 className="dashboard-title">
            <LogoV2 height={isMobile ? 34 : 44} />
          </h1>
        }
        right={<Greeting name={firstName} isLoading={isLoading} />}
      />

      {children}

      {isMobile ? (
        <div
          className="dashboard-grid-mobile"
          style={{ maxWidth: contentMaxWidth }}
        >
          <LevelGaugeTile
            experience={userData.experience}
            isLoading={isLoading}
            tileWidth={tileWidth}
            tileHeight={tileHeight}
          />
          <div className="dashboard-column" style={{ width: tileWidth }}>
            <ExpandableButton
              label="Create"
              icon={<AddIcon />}
              height={halfTileHeight}
              options={createOptions}
            />
            <DailyWaterIntakeTile
              tileWidth={tileWidth}
              tileHeight={halfTileHeight}
              goalMl={userData.daily_water_goal_ml}
              isLoading={isLoading}
              onError={onError}
            />
          </div>
          <MetricsTile tileWidth={contentMaxWidth} {...metricsProps} />
          <div className="w-full">
            <WorkoutActivityTile
              tileWidth={contentMaxWidth}
              tileHeight={tileHeight}
              workouts={monthWorkouts}
              weeklyWorkouts={workoutCount}
              isLoading={isLoading}
            />
          </div>
        </div>
      ) : (
        <div className="dashboard-grid" style={{ maxWidth: contentMaxWidth }}>
          <LevelGaugeTile
            experience={userData.experience}
            isLoading={isLoading}
            tileWidth={tileWidth}
            tileHeight={tileHeight}
          />
          <div className="col-span-2">
            <MetricsTile
              tileWidth={tileWidth * 2 + gridGap}
              {...metricsProps}
            />
          </div>
          <div className="dashboard-column">
            <ExpandableButton
              label="Create"
              icon={<AddIcon />}
              height={halfTileHeight}
              options={createOptions}
            />
            <DailyWaterIntakeTile
              tileWidth={tileWidth}
              tileHeight={halfTileHeight}
              goalMl={userData.daily_water_goal_ml}
              isLoading={isLoading}
              onError={onError}
            />
          </div>
          <div className="col-span-2">
            <WorkoutActivityTile
              tileWidth={tileWidth * 2 + gridGap}
              tileHeight={tileHeight}
              workouts={monthWorkouts}
              weeklyWorkouts={workoutCount}
              isLoading={isLoading}
            />
          </div>
        </div>
      )}
    </main>
  );
}
