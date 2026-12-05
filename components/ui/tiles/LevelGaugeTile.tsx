'use client';

import { IconTrophyFilled } from '@tabler/icons-react';
import { Gauge } from '@/components/charts/gauge';
import { getLevelProgress } from '@/lib/helpers';
import { colors } from '@/theme/colors';
import Skeleton from '../feedback/Skeleton';
import Tile from './Tile';

const TILE_PADDING = 14;
const HEADER_HEIGHT = 20;
const FOOTER_HEIGHT = 36;
const CONTENT_GAP = 8;

const xpFormat = new Intl.NumberFormat('en');

type Props = {
  experience: number;
  tileWidth: number;
  tileHeight: number;
  isLoading?: boolean;
};

export default function LevelGaugeTile({
  experience,
  tileWidth,
  tileHeight,
  isLoading = false,
}: Props) {
  const levelData = getLevelProgress(experience);
  const percent = Math.round(levelData.progress * 100);
  const levelExp = levelData.currentExp - levelData.currentLevelExp;
  const levelExpTotal = levelData.nextLevelExp - levelData.currentLevelExp;
  const expToNext = Math.max(0, levelData.nextLevelExp - levelData.currentExp);

  const gaugeWidth = Math.max(0, tileWidth - TILE_PADDING * 2);
  const gaugeHeight = Math.max(
    0,
    tileHeight -
      TILE_PADDING * 2 -
      HEADER_HEIGHT -
      FOOTER_HEIGHT -
      CONTENT_GAP * 2
  );
  const gaugeSkeletonSize = Math.min(gaugeWidth, gaugeHeight);

  return (
    <Tile width={tileWidth} height={tileHeight}>
      <div className="level-tile">
        <div className="level-tile-header">
          <span className="level-tile-caption">
            <IconTrophyFilled size={14} />
            Level
          </span>
          {isLoading ? (
            <Skeleton width={56} height={12} />
          ) : (
            <span className="level-tile-total">
              {xpFormat.format(levelData.currentExp)} XP
            </span>
          )}
        </div>

        <div className="level-tile-gauge">
          {isLoading ? (
            <Skeleton
              width={gaugeSkeletonSize}
              height={gaugeSkeletonSize}
              className="skeleton-ring rounded-full"
            />
          ) : (
            <Gauge
              activeFill={colors.accent}
              centerValue={levelData.level}
              defaultLabel={`${percent}%`}
              height={gaugeHeight}
              inactiveFill={colors.textMuted}
              value={percent}
              width={gaugeWidth}
            />
          )}
        </div>

        <div className="level-tile-footer">
          {isLoading ? (
            <>
              <Skeleton width={72} height={14} />
              <Skeleton width={96} height={10} />
            </>
          ) : (
            <>
              <span className="level-tile-progress">
                {xpFormat.format(levelExp)}
                <span className="level-tile-progress-max">
                  {' '}
                  / {xpFormat.format(levelExpTotal)} XP
                </span>
              </span>
              <span className="level-tile-next">
                {xpFormat.format(expToNext)} XP to lvl {levelData.level + 1}
              </span>
            </>
          )}
        </div>
      </div>
    </Tile>
  );
}
