import type { HeroInstance, LevelUpResult } from '../shared/types.js';
import { XP_TABLE, MAX_LEVEL, LEVEL_STAT_MULTIPLIER } from '../shared/constants.js';

function clampLevel(level: number): number {
  if (level < 1) {
    return 1;
  }
  if (level > MAX_LEVEL) {
    return MAX_LEVEL;
  }
  return level;
}

/** Get cumulative XP required to reach a given level (from XP_TABLE) */
export function getXPForLevel(level: number): number {
  const clampedLevel = clampLevel(level);
  const xp = XP_TABLE[clampedLevel - 1];
  return xp ?? XP_TABLE[XP_TABLE.length - 1] ?? 0;
}

/** Calculate XP needed from current XP to next level */
export function getXPToNextLevel(level: number, currentXP: number): number {
  if (level >= MAX_LEVEL) {
    return 0;
  }

  const clampedLevel = clampLevel(level);
  const currentLevelXP = getXPForLevel(clampedLevel);
  const nextLevelXP = getXPForLevel(clampedLevel + 1);
  const xpNeededForLevel = nextLevelXP - currentLevelXP;
  const normalizedCurrentXP = Math.max(0, currentXP);
  return Math.max(0, xpNeededForLevel - normalizedCurrentXP);
}

/** Get stat multiplier for a given level: 1 + (level - 1) * LEVEL_STAT_MULTIPLIER */
export function getStatMultiplier(level: number): number {
  const clampedLevel = clampLevel(level);
  return 1 + (clampedLevel - 1) * LEVEL_STAT_MULTIPLIER;
}

/** Add XP to a hero instance. May cause multiple level-ups.
 *  Returns how many levels gained, new level, new xp, new xpToNextLevel.
 *  XP rolls over: if hero has 90/100 XP and gains 30, they level up and have 20 XP toward next level.
 *  Stop at MAX_LEVEL. */
export function addXP(hero: HeroInstance, amount: number): LevelUpResult {
  const startingLevel = clampLevel(hero.level);
  const xpToAdd = Math.max(0, amount);

  if (startingLevel >= MAX_LEVEL) {
    return { levelsGained: 0, newLevel: MAX_LEVEL, newXp: 0, newXpToNextLevel: 0 };
  }

  const startingCumulativeXP = getXPForLevel(startingLevel) + Math.max(0, hero.xp);
  const finalCumulativeXP = startingCumulativeXP + xpToAdd;

  let newLevel = startingLevel;
  while (newLevel < MAX_LEVEL && finalCumulativeXP >= getXPForLevel(newLevel + 1)) {
    newLevel += 1;
  }

  if (newLevel >= MAX_LEVEL) {
    return {
      levelsGained: newLevel - startingLevel,
      newLevel: MAX_LEVEL,
      newXp: 0,
      newXpToNextLevel: 0,
    };
  }

  const newXp = finalCumulativeXP - getXPForLevel(newLevel);
  return {
    levelsGained: newLevel - startingLevel,
    newLevel,
    newXp,
    newXpToNextLevel: getXPToNextLevel(newLevel, newXp),
  };
}

/** Create a fresh HeroInstance at level 1 */
export function createHeroInstance(heroId: string): HeroInstance {
  return {
    heroId,
    level: 1,
    xp: 0,
    xpToNextLevel: getXPToNextLevel(1, 0),
  };
}
