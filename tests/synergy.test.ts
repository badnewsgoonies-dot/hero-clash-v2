import { describe, expect, it } from 'vitest';
import { HERO_MAP, SYNERGIES } from '../src/shared/constants.js';
import type { ActiveSynergy, BattleFighter, SynergyDef } from '../src/shared/types.js';
import {
  applySynergyBonuses,
  checkSynergyCondition,
  computeSynergies,
} from '../src/engine/synergy.js';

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

function getSynergy(type: SynergyDef['type']): SynergyDef {
  const synergy = SYNERGIES.find((entry) => entry.type === type);
  if (!synergy) {
    throw new Error(`Missing synergy: ${type}`);
  }
  return synergy;
}

describe('synergy', () => {
  it('computeSynergies activates Marvel Alliance with 3 Marvel fighters', () => {
    const team = [
      createFighter('iron_man'),
      createFighter('spider_man'),
      createFighter('thor'),
      createFighter('superman'),
    ];
    const names = computeSynergies(team).map((synergy) => synergy.name);

    expect(names).toContain('Marvel Alliance');
  });

  it('computeSynergies activates Heroic Unity with 4 heroes', () => {
    const team = [
      createFighter('iron_man'),
      createFighter('spider_man'),
      createFighter('superman'),
      createFighter('batman'),
    ];
    const names = computeSynergies(team).map((synergy) => synergy.name);

    expect(names).toContain('Heroic Unity');
  });

  it('computeSynergies activates Anti-Hero on mixed alignment teams', () => {
    const team = [
      createFighter('iron_man'),
      createFighter('superman'),
      createFighter('thanos'),
      createFighter('joker'),
    ];
    const names = computeSynergies(team).map((synergy) => synergy.name);

    expect(names).toContain('Anti-Hero');
  });

  it('computeSynergies returns no bonuses when conditions are not met', () => {
    const team = [createFighter('iron_man'), createFighter('superman')];
    const active = computeSynergies(team);

    expect(active).toHaveLength(0);
  });

  it('applySynergyBonuses increases stats by percentage', () => {
    const fighter = createFighter('iron_man', { currentHp: 90 });
    const synergies: ActiveSynergy[] = [{
      type: 'universe_marvel',
      name: 'Test',
      bonuses: { attackBonus: 0.2, defenseBonus: 0.05, speedBonus: 0.15, hpBonus: 0.1 },
    }];

    const updated = applySynergyBonuses(fighter, synergies);

    expect(updated.maxHp).toBeCloseTo(198, 6);
    expect(updated.currentHp).toBeCloseTo(99, 6);
    expect(updated.attack).toBeCloseTo(90, 6);
    expect(updated.defense).toBeCloseTo(68.25, 6);
    expect(updated.speed).toBeCloseTo(69, 6);
  });

  it('applySynergyBonuses stacks across multiple synergies', () => {
    const fighter = createFighter('iron_man', { currentHp: 100 });
    const synergies: ActiveSynergy[] = [
      { type: 'universe_marvel', name: 'A', bonuses: { attackBonus: 0.1, defenseBonus: 0, speedBonus: 0, hpBonus: 0.1 } },
      { type: 'power_type_match', name: 'B', bonuses: { attackBonus: 0.2, defenseBonus: 0, speedBonus: 0, hpBonus: 0.1 } },
    ];

    const updated = applySynergyBonuses(fighter, synergies);

    expect(updated.maxHp).toBeCloseTo(217.8, 6);
    expect(updated.currentHp).toBeCloseTo(121, 6);
    expect(updated.attack).toBeCloseTo(99, 6);
  });

  it('checkSynergyCondition evaluates each synergy type', () => {
    expect(checkSynergyCondition(getSynergy('universe_marvel'), [
      createFighter('iron_man'),
      createFighter('spider_man'),
      createFighter('thor'),
    ])).toBe(true);

    expect(checkSynergyCondition(getSynergy('universe_dc'), [
      createFighter('superman'),
      createFighter('batman'),
      createFighter('flash'),
    ])).toBe(true);

    expect(checkSynergyCondition(getSynergy('all_heroes'), [
      createFighter('iron_man'),
      createFighter('spider_man'),
      createFighter('superman'),
      createFighter('batman'),
    ])).toBe(true);

    expect(checkSynergyCondition(getSynergy('all_villains'), [
      createFighter('thanos'),
      createFighter('joker'),
      createFighter('loki'),
      createFighter('darkseid'),
    ])).toBe(true);

    expect(checkSynergyCondition(getSynergy('anti_hero'), [
      createFighter('iron_man'),
      createFighter('thanos'),
    ])).toBe(true);

    expect(checkSynergyCondition(getSynergy('power_type_match'), [
      createFighter('iron_man'),
      createFighter('batman'),
      createFighter('black_panther'),
      createFighter('thor'),
    ])).toBe(true);
  });
});
