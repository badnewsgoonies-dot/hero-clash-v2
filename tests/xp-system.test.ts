import { describe, expect, it } from 'vitest';
import { MAX_LEVEL, XP_TABLE } from '../src/shared/constants.js';
import {
  addXP,
  createHeroInstance,
  getStatMultiplier,
  getXPForLevel,
} from '../src/engine/xp-system.js';

describe('xp-system', () => {
  it('addXP handles gain without level up', () => {
    const result = addXP({ heroId: 'iron_man', level: 1, xp: 10, xpToNextLevel: 40 }, 20);

    expect(result.levelsGained).toBe(0);
    expect(result.newLevel).toBe(1);
    expect(result.newXp).toBe(30);
    expect(result.newXpToNextLevel).toBe(20);
  });

  it('addXP handles single level up with rollover', () => {
    const result = addXP({ heroId: 'iron_man', level: 1, xp: 40, xpToNextLevel: 10 }, 20);

    expect(result.levelsGained).toBe(1);
    expect(result.newLevel).toBe(2);
    expect(result.newXp).toBe(10);
    expect(result.newXpToNextLevel).toBe((XP_TABLE[2] - XP_TABLE[1]) - 10);
  });

  it('addXP handles multiple level ups', () => {
    const result = addXP({ heroId: 'iron_man', level: 1, xp: 0, xpToNextLevel: 50 }, 200);

    expect(result.levelsGained).toBe(2);
    expect(result.newLevel).toBe(3);
    expect(result.newXp).toBe(26);
    expect(result.newXpToNextLevel).toBe((XP_TABLE[3] - XP_TABLE[2]) - 26);
  });

  it('addXP caps at MAX_LEVEL', () => {
    const result = addXP({ heroId: 'iron_man', level: MAX_LEVEL - 1, xp: 1300, xpToNextLevel: 13 }, 100);

    expect(result.levelsGained).toBe(1);
    expect(result.newLevel).toBe(MAX_LEVEL);
    expect(result.newXp).toBe(0);
    expect(result.newXpToNextLevel).toBe(0);
  });

  it('getXPForLevel returns expected values', () => {
    expect(getXPForLevel(1)).toBe(0);
    expect(getXPForLevel(2)).toBe(XP_TABLE[1]);
    expect(getXPForLevel(MAX_LEVEL)).toBe(XP_TABLE[MAX_LEVEL - 1]);
  });

  it('getStatMultiplier returns expected scaling', () => {
    expect(getStatMultiplier(1)).toBeCloseTo(1.0, 6);
    expect(getStatMultiplier(10)).toBeCloseTo(1.36, 6);
  });

  it('createHeroInstance starts at level 1 with 0 xp', () => {
    const hero = createHeroInstance('thor');

    expect(hero.heroId).toBe('thor');
    expect(hero.level).toBe(1);
    expect(hero.xp).toBe(0);
    expect(hero.xpToNextLevel).toBe(XP_TABLE[1] - XP_TABLE[0]);
  });
});
