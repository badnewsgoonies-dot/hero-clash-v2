import { describe, expect, it } from 'vitest';
import { HERO_MAP } from '../src/shared/constants.js';
import type { BattleFighter } from '../src/shared/types.js';
import {
  findLowestHPTarget,
  getAvailableAbilities,
  selectEnemyAction,
} from '../src/engine/enemy-ai.js';

function createFighter(heroId: string, overrides: Partial<BattleFighter> = {}): BattleFighter {
  const heroDef = HERO_MAP.get(heroId);
  if (!heroDef) {
    throw new Error(`Missing hero: ${heroId}`);
  }

  return {
    heroId,
    isPlayer: true,
    currentHp: heroDef.baseStats.maxHp,
    maxHp: heroDef.baseStats.maxHp,
    attack: heroDef.baseStats.attack,
    defense: heroDef.baseStats.defense,
    speed: heroDef.baseStats.speed,
    critRate: heroDef.baseStats.critRate,
    critDamage: heroDef.baseStats.critDamage,
    level: 1,
    statusEffects: [],
    cooldowns: {},
    isAlive: true,
    position: 0,
    ...overrides,
  };
}

describe('enemy-ai', () => {
  it('selectEnemyAction uses ultimate when available and enough targets exist', () => {
    const enemy = createFighter('iron_man', { isPlayer: false, position: 0 });
    const playerTeam = [
      createFighter('superman', { currentHp: 120 }),
      createFighter('batman', { currentHp: 60 }),
    ];

    const action = selectEnemyAction(enemy, playerTeam, [enemy]);
    expect(action.abilityIndex).toBe(3);
    expect(action.targetIndices).toEqual([1]);
  });

  it('selectEnemyAction uses defense when low HP', () => {
    const enemy = createFighter('iron_man', {
      isPlayer: false,
      currentHp: 50,
      maxHp: 180,
      position: 0,
    });
    const playerTeam = [createFighter('superman')];

    const action = selectEnemyAction(enemy, playerTeam, [enemy]);
    expect(action.abilityIndex).toBe(1);
    expect(action.targetIndices).toEqual([0]);
  });

  it('selectEnemyAction defaults to basic attack on lowest HP enemy', () => {
    const enemy = createFighter('iron_man', {
      isPlayer: false,
      cooldowns: { im_unibeam: 2 },
      position: 0,
    });
    const playerTeam = [
      createFighter('superman', { currentHp: 150 }),
      createFighter('batman', { currentHp: 40 }),
    ];

    const action = selectEnemyAction(enemy, playerTeam, [enemy]);
    expect(action.abilityIndex).toBe(0);
    expect(action.targetIndices).toEqual([1]);
  });

  it('selectEnemyAction uses AoE when multiple enemies are alive', () => {
    const enemy = createFighter('thor', {
      isPlayer: false,
      cooldowns: { thor_bifrost: 2 },
      position: 0,
    });
    const playerTeam = [
      createFighter('iron_man'),
      createFighter('spider_man'),
      createFighter('superman'),
    ];

    const action = selectEnemyAction(enemy, playerTeam, [enemy]);
    expect(action.abilityIndex).toBe(2);
    expect(action.targetIndices).toEqual([0, 1, 2]);
  });

  it('getAvailableAbilities excludes abilities on cooldown', () => {
    const enemy = createFighter('iron_man', {
      cooldowns: { im_shield: 1, im_unibeam: 3 },
    });

    const available = getAvailableAbilities(enemy);
    expect(available.map((entry) => entry.index)).toEqual([0, 2]);
  });

  it('findLowestHPTarget returns the lowest alive target and skips dead fighters', () => {
    const team = [
      createFighter('iron_man', { currentHp: 100, isAlive: true }),
      createFighter('thor', { currentHp: 10, isAlive: false }),
      createFighter('superman', { currentHp: 40, isAlive: true }),
      createFighter('batman', { currentHp: 20, isAlive: true }),
    ];

    expect(findLowestHPTarget(team)).toBe(3);
  });
});
