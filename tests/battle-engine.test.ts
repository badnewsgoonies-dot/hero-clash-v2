import { describe, it, expect } from 'vitest';
import type { AbilityDef, ActiveStatusEffect, BattleFighter } from '../src/shared/types.js';
import { BASE_CRIT_MULTIPLIER, HERO_MAP, LEVEL_STAT_MULTIPLIER } from '../src/shared/constants.js';
import {
  applyStatusEffectTicks,
  calculateDamage,
  checkBattleEnd,
  cleanExpiredEffects,
  computeTurnOrder,
  createBattleFighter,
  decrementCooldowns,
  executeAbility,
  getTypeAdvantage,
  getValidTargets,
} from '../src/engine/battle-engine.js';

function heroAbility(heroId: string, abilityId: string): AbilityDef {
  const hero = HERO_MAP.get(heroId);
  if (!hero) {
    throw new Error(`Missing hero: ${heroId}`);
  }

  const ability = hero.abilities.find((item) => item.id === abilityId);
  if (!ability) {
    throw new Error(`Missing ability: ${abilityId}`);
  }
  return ability;
}

function statusEffect(
  effectId: ActiveStatusEffect['effectId'],
  remainingTurns: number,
  magnitude: number,
  sourceHeroId: string
): ActiveStatusEffect {
  return { effectId, remainingTurns, magnitude, sourceHeroId };
}

function cloneFighter(fighter: BattleFighter): BattleFighter {
  return {
    ...fighter,
    cooldowns: { ...fighter.cooldowns },
    statusEffects: fighter.statusEffects.map((effect) => ({ ...effect })),
  };
}

describe('getTypeAdvantage', () => {
  it('returns super effective for cosmic vs magic', () => {
    const result = getTypeAdvantage('cosmic', 'magic');
    expect(result.multiplier).toBe(1.5);
    expect(result.label).toBe('super_effective');
  });

  it('returns resisted for magic vs cosmic', () => {
    const result = getTypeAdvantage('magic', 'cosmic');
    expect(result.multiplier).toBe(0.75);
    expect(result.label).toBe('resisted');
  });

  it('returns neutral for matching types', () => {
    const result = getTypeAdvantage('tech', 'tech');
    expect(result.multiplier).toBe(1);
    expect(result.label).toBe('normal');
  });
});

describe('calculateDamage', () => {
  it('calculates a normal hit with deterministic RNG', () => {
    const attacker = createBattleFighter('iron_man', 1, true, 0);
    const defender = createBattleFighter('ultron', 1, false, 0);
    const ability = heroAbility('iron_man', 'im_repulsor');

    const result = calculateDamage(attacker, defender, ability, () => 0.5);
    const expected = Math.max(1, Math.round(ability.baseDamage * (attacker.attack / defender.defense)));

    expect(result.hitType).toBe('normal');
    expect(result.damage).toBe(expected);
  });

  it('calculates a critical hit with deterministic RNG', () => {
    const attacker = createBattleFighter('iron_man', 1, true, 0);
    const defender = createBattleFighter('ultron', 1, false, 0);
    const ability = heroAbility('iron_man', 'im_repulsor');

    const result = calculateDamage(attacker, defender, ability, () => 0.01);
    const expected = Math.max(
      1,
      Math.round(
        ability.baseDamage
          * (attacker.attack / defender.defense)
          * BASE_CRIT_MULTIPLIER
          * attacker.critDamage
      )
    );

    expect(result.hitType).toBe('critical');
    expect(result.damage).toBe(expected);
  });

  it('returns miss with deterministic RNG', () => {
    const attacker = createBattleFighter('iron_man', 1, true, 0);
    const defender = createBattleFighter('ultron', 1, false, 0);
    const ability = heroAbility('iron_man', 'im_repulsor');

    const result = calculateDamage(attacker, defender, ability, () => 0.99);
    expect(result.hitType).toBe('miss');
    expect(result.damage).toBe(0);
  });

  it('applies type advantage bonus', () => {
    const attacker = createBattleFighter('thor', 1, true, 0);
    const defender = createBattleFighter('scarlet_witch', 1, false, 0);
    const ability = heroAbility('thor', 'thor_strike');

    const result = calculateDamage(attacker, defender, ability, () => 0.5);
    const expected = Math.max(
      1,
      Math.round(ability.baseDamage * (attacker.attack / defender.defense) * 1.5)
    );

    expect(result.hitType).toBe('super_effective');
    expect(result.damage).toBe(expected);
  });

  it('applies shield damage reduction', () => {
    const attacker = createBattleFighter('iron_man', 1, true, 0);
    const unshieldedDefender = createBattleFighter('ultron', 1, false, 0);
    const shieldedDefender = cloneFighter(unshieldedDefender);
    shieldedDefender.statusEffects.push(statusEffect('shield', 2, 0.3, shieldedDefender.heroId));
    const ability = heroAbility('iron_man', 'im_repulsor');

    const baseResult = calculateDamage(attacker, unshieldedDefender, ability, () => 0.5);
    const shieldedResult = calculateDamage(attacker, shieldedDefender, ability, () => 0.5);

    expect(shieldedResult.hitType).toBe('normal');
    expect(shieldedResult.damage).toBeLessThan(baseResult.damage);
  });
});

describe('executeAbility', () => {
  it('executes single target damage', () => {
    const user = createBattleFighter('iron_man', 1, true, 0);
    const enemy = createBattleFighter('ultron', 1, false, 0);
    const ability = heroAbility('iron_man', 'im_repulsor');

    const result = executeAbility(user, ability, [enemy], [user, enemy], 1, () => 0.5);

    expect(result.targets).toHaveLength(1);
    expect(result.targets[0].targetId).toBe(enemy.heroId);
    expect(result.targets[0].damage).toBeGreaterThan(0);
    expect(enemy.currentHp).toBe(enemy.maxHp - result.targets[0].damage);
    expect(user.cooldowns[ability.id]).toBe(ability.cooldown);
  });

  it('executes AoE damage on all alive enemies', () => {
    const user = createBattleFighter('thor', 1, true, 0);
    const enemyA = createBattleFighter('ultron', 1, false, 0);
    const enemyB = createBattleFighter('loki', 1, false, 1);
    const ability = heroAbility('thor', 'thor_lightning');

    const result = executeAbility(user, ability, [enemyA], [user, enemyA, enemyB], 2, () => 0.5);

    expect(result.targets).toHaveLength(2);
    expect(result.targets.every((entry) => entry.damage > 0)).toBe(true);
    expect(enemyA.currentHp).toBeLessThan(enemyA.maxHp);
    expect(enemyB.currentHp).toBeLessThan(enemyB.maxHp);
  });

  it('executes a healing ability and caps HP at max', () => {
    const user = createBattleFighter('black_panther', 1, true, 0);
    const ally = createBattleFighter('iron_man', 1, true, 1);
    const enemy = createBattleFighter('ultron', 1, false, 0);
    const ability = heroAbility('black_panther', 'bp_ancestral');

    user.currentHp -= 20;
    ally.currentHp -= 30;

    const result = executeAbility(user, ability, [], [user, ally, enemy], 3, () => 0.5);
    const healedUser = result.targets.find((entry) => entry.targetPosition === user.position && entry.targetIsPlayer);
    const healedAlly = result.targets.find((entry) => entry.targetPosition === ally.position && entry.targetIsPlayer);

    expect(result.targets).toHaveLength(2);
    expect(healedUser?.healing).toBeGreaterThan(0);
    expect(healedAlly?.healing).toBeGreaterThan(0);
    expect(user.currentHp).toBeLessThanOrEqual(user.maxHp);
    expect(ally.currentHp).toBeLessThanOrEqual(ally.maxHp);
  });

  it('applies status effects from abilities', () => {
    const user = createBattleFighter('iron_man', 1, true, 0);
    const enemy = createBattleFighter('ultron', 1, false, 0);
    const ability = heroAbility('iron_man', 'im_unibeam');

    const result = executeAbility(user, ability, [enemy], [user, enemy], 4, () => 0.5);
    expect(result.targets[0].appliedEffects).toContain('burn');
    expect(enemy.statusEffects.some((effect) => effect.effectId === 'burn')).toBe(true);
  });
});

describe('applyStatusEffectTicks', () => {
  it('applies burn damage and decrements duration', () => {
    const fighter = createBattleFighter('ultron', 1, false, 0);
    fighter.currentHp = 100;
    fighter.statusEffects = [statusEffect('burn', 2, 8, 'iron_man')];

    const result = applyStatusEffectTicks(fighter, 5);

    expect(result.damage).toBe(8);
    expect(result.healing).toBe(0);
    expect(fighter.currentHp).toBe(92);
    expect(fighter.statusEffects[0].remainingTurns).toBe(1);
  });

  it('applies poison damage and removes expired effect', () => {
    const fighter = createBattleFighter('ultron', 1, false, 0);
    fighter.currentHp = 50;
    fighter.statusEffects = [statusEffect('poison', 1, 6, 'loki')];

    const result = applyStatusEffectTicks(fighter, 6);

    expect(result.damage).toBe(6);
    expect(result.expiredEffects).toContain('poison');
    expect(fighter.statusEffects).toHaveLength(0);
  });

  it('applies regen healing and caps HP at max', () => {
    const fighter = createBattleFighter('wolverine', 1, true, 0);
    fighter.currentHp = fighter.maxHp - 5;
    fighter.statusEffects = [statusEffect('regen', 2, 10, 'wolverine')];

    const result = applyStatusEffectTicks(fighter, 7);

    expect(result.healing).toBe(10);
    expect(fighter.currentHp).toBe(fighter.maxHp);
  });

  it('marks stun effects as preventing action', () => {
    const fighter = createBattleFighter('iron_man', 1, true, 0);
    fighter.statusEffects = [statusEffect('stun', 1, 0, 'loki')];

    const result = applyStatusEffectTicks(fighter, 8);
    expect(result.isStunned).toBe(true);
    expect(result.expiredEffects).toContain('stun');
  });

  it('marks fighter dead when status damage drops HP to zero', () => {
    const fighter = createBattleFighter('iron_man', 1, true, 0);
    fighter.currentHp = 5;
    fighter.statusEffects = [statusEffect('burn', 1, 8, 'dormammu')];

    const result = applyStatusEffectTicks(fighter, 9);

    expect(result.damage).toBe(8);
    expect(fighter.currentHp).toBe(0);
    expect(fighter.isAlive).toBe(false);
  });
});

describe('computeTurnOrder', () => {
  it('orders fighters by effective speed descending', () => {
    const playerA = createBattleFighter('iron_man', 1, true, 0);
    const playerB = createBattleFighter('hulk', 1, true, 1);
    const enemyA = createBattleFighter('flash', 1, false, 0);

    playerA.speed = 70;
    playerB.speed = 40;
    enemyA.speed = 90;

    const order = computeTurnOrder([playerA, playerB], [enemyA]);

    expect(order).toHaveLength(3);
    expect(order[0]).toMatchObject({ isPlayer: false, fighterIndex: 0, speed: 90 });
    expect(order[1]).toMatchObject({ isPlayer: true, fighterIndex: 0, speed: 70 });
    expect(order[2]).toMatchObject({ isPlayer: true, fighterIndex: 1, speed: 40 });
  });

  it('applies haste speed multiplier in turn order', () => {
    const player = createBattleFighter('iron_man', 1, true, 0);
    const enemy = createBattleFighter('flash', 1, false, 0);

    player.speed = 60;
    enemy.speed = 80;
    player.statusEffects = [statusEffect('haste', 2, 1.5, player.heroId)];

    const order = computeTurnOrder([player], [enemy]);
    expect(order[0]).toMatchObject({ isPlayer: true, fighterIndex: 0, speed: 90 });
  });
});

describe('checkBattleEnd', () => {
  it('returns victory when all enemies are dead', () => {
    const player = createBattleFighter('iron_man', 1, true, 0);
    const enemy = createBattleFighter('ultron', 1, false, 0);
    enemy.isAlive = false;

    expect(checkBattleEnd([player], [enemy])).toBe('victory');
  });

  it('returns defeat when all players are dead', () => {
    const player = createBattleFighter('iron_man', 1, true, 0);
    const enemy = createBattleFighter('ultron', 1, false, 0);
    player.isAlive = false;

    expect(checkBattleEnd([player], [enemy])).toBe('defeat');
  });

  it('returns null when both teams still have living fighters', () => {
    const player = createBattleFighter('iron_man', 1, true, 0);
    const enemy = createBattleFighter('ultron', 1, false, 0);

    expect(checkBattleEnd([player], [enemy])).toBeNull();
  });
});

describe('getValidTargets', () => {
  it('returns alive enemies for single_enemy abilities', () => {
    const user = createBattleFighter('iron_man', 1, true, 0);
    const enemyAlive = createBattleFighter('ultron', 1, false, 0);
    const enemyDead = createBattleFighter('loki', 1, false, 1);
    enemyDead.isAlive = false;
    const ability = heroAbility('iron_man', 'im_repulsor');

    const targets = getValidTargets(ability, user, [user], [enemyAlive, enemyDead]);
    expect(targets).toEqual([enemyAlive]);
  });

  it('returns alive allies for all_allies abilities', () => {
    const user = createBattleFighter('black_panther', 1, true, 0);
    const allyAlive = createBattleFighter('iron_man', 1, true, 1);
    const allyDead = createBattleFighter('hulk', 1, true, 2);
    allyDead.isAlive = false;
    const ability = heroAbility('black_panther', 'bp_ancestral');

    const targets = getValidTargets(ability, user, [user, allyAlive, allyDead], []);
    expect(targets).toEqual([user, allyAlive]);
  });

  it('returns only the user for self abilities', () => {
    const user = createBattleFighter('iron_man', 1, true, 0);
    const ability = heroAbility('iron_man', 'im_shield');

    const targets = getValidTargets(ability, user, [user], []);
    expect(targets).toEqual([user]);
  });
});

describe('createBattleFighter', () => {
  it('creates a fighter with expected scaled stats', () => {
    const level = 5;
    const fighter = createBattleFighter('iron_man', level, true, 2);
    const hero = HERO_MAP.get('iron_man');
    if (!hero) {
      throw new Error('Missing iron_man definition');
    }

    const multiplier = 1 + (level - 1) * LEVEL_STAT_MULTIPLIER;
    expect(fighter.heroId).toBe('iron_man');
    expect(fighter.isPlayer).toBe(true);
    expect(fighter.position).toBe(2);
    expect(fighter.level).toBe(level);
    expect(fighter.maxHp).toBe(Math.round(hero.baseStats.maxHp * multiplier));
    expect(fighter.attack).toBe(Math.round(hero.baseStats.attack * multiplier));
    expect(fighter.defense).toBe(Math.round(hero.baseStats.defense * multiplier));
    expect(fighter.speed).toBe(Math.round(hero.baseStats.speed * multiplier));
    expect(fighter.currentHp).toBe(fighter.maxHp);
    expect(Object.keys(fighter.cooldowns)).toHaveLength(4);
    expect(Object.values(fighter.cooldowns).every((value) => value === 0)).toBe(true);
  });
});

describe('decrementCooldowns', () => {
  it('decrements cooldowns by one and does not go below zero', () => {
    const fighter = createBattleFighter('iron_man', 1, true, 0);
    fighter.cooldowns.im_repulsor = 2;
    fighter.cooldowns.im_shield = 1;
    fighter.cooldowns.im_scan = 0;

    decrementCooldowns(fighter);

    expect(fighter.cooldowns.im_repulsor).toBe(1);
    expect(fighter.cooldowns.im_shield).toBe(0);
    expect(fighter.cooldowns.im_scan).toBe(0);
  });
});

describe('cleanExpiredEffects', () => {
  it('removes expired effects and keeps active effects', () => {
    const fighter = createBattleFighter('iron_man', 1, true, 0);
    fighter.statusEffects = [
      statusEffect('burn', 0, 8, 'dormammu'),
      statusEffect('poison', -1, 6, 'loki'),
      statusEffect('regen', 2, 10, 'wolverine'),
    ];

    const expired = cleanExpiredEffects(fighter);

    expect(expired).toEqual(['burn', 'poison']);
    expect(fighter.statusEffects).toHaveLength(1);
    expect(fighter.statusEffects[0].effectId).toBe('regen');
  });
});
