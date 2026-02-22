import type { BattleFighter, EnemyAction, HeroDef, AbilityDef } from '../shared/types.js';
import { HERO_MAP } from '../shared/constants.js';

function getHeroDef(fighter: BattleFighter): HeroDef | undefined {
  return HERO_MAP.get(fighter.heroId);
}

function getAliveIndices(team: BattleFighter[]): number[] {
  const indices: number[] = [];
  for (let i = 0; i < team.length; i += 1) {
    if (team[i].isAlive) {
      indices.push(i);
    }
  }
  return indices;
}

function findSelfIndex(enemy: BattleFighter, enemyTeam: BattleFighter[]): number {
  const byReference = enemyTeam.findIndex((fighter) => fighter === enemy);
  if (byReference >= 0) {
    return byReference;
  }
  return enemyTeam.findIndex((fighter) => fighter.position === enemy.position && fighter.heroId === enemy.heroId);
}

function getTargetsForAbility(
  ability: AbilityDef,
  enemy: BattleFighter,
  playerTeam: BattleFighter[],
  enemyTeam: BattleFighter[],
): number[] {
  switch (ability.targetType) {
    case 'single_enemy': {
      const targetIndex = findLowestHPTarget(playerTeam);
      return targetIndex >= 0 ? [targetIndex] : [];
    }
    case 'all_enemies':
      return getAliveIndices(playerTeam);
    case 'self': {
      const selfIndex = findSelfIndex(enemy, enemyTeam);
      return selfIndex >= 0 ? [selfIndex] : [];
    }
    case 'single_ally': {
      const selfIndex = findSelfIndex(enemy, enemyTeam);
      return selfIndex >= 0 ? [selfIndex] : [];
    }
    case 'all_allies':
      return getAliveIndices(enemyTeam);
    default:
      return [];
  }
}

/** Get available (off-cooldown) abilities for a fighter */
export function getAvailableAbilities(fighter: BattleFighter): { ability: AbilityDef; index: number }[] {
  const heroDef = getHeroDef(fighter);
  if (!heroDef) {
    return [];
  }

  const available: { ability: AbilityDef; index: number }[] = [];
  for (let i = 0; i < heroDef.abilities.length; i += 1) {
    const ability = heroDef.abilities[i];
    const cooldownRemaining = fighter.cooldowns[ability.id] ?? 0;
    if (cooldownRemaining <= 0) {
      available.push({ ability, index: i });
    }
  }
  return available;
}

/** Find the lowest HP alive fighter in a team */
export function findLowestHPTarget(team: BattleFighter[]): number {
  let lowestHpIndex = -1;
  for (let i = 0; i < team.length; i += 1) {
    const fighter = team[i];
    if (!fighter.isAlive) {
      continue;
    }
    if (lowestHpIndex < 0 || fighter.currentHp < team[lowestHpIndex].currentHp) {
      lowestHpIndex = i;
    }
  }
  return lowestHpIndex;
}

/** Select an action for an enemy fighter.
 *  AI Logic (priority order):
 *  1. If ultimate is off cooldown and at least 2 enemies alive: use ultimate
 *  2. If own HP < 40% and defense/support ability available off cooldown: use defensive ability
 *  3. If any enemy has HP < 30%: use strongest single-target attack to finish them off
 *  4. If 3+ enemies alive and AoE available off cooldown: use AoE
 *  5. Default: use basic attack (index 0) on the lowest-HP enemy
 *
 *  Target selection for single-target: choose lowest HP alive enemy
 *  Target selection for AoE: return all alive enemies
 *  Target selection for self/ally: return self or all allies
 */
export function selectEnemyAction(
  enemy: BattleFighter,
  playerTeam: BattleFighter[],
  enemyTeam: BattleFighter[],
): EnemyAction {
  const availableAbilities = getAvailableAbilities(enemy);
  const aliveEnemyIndices = getAliveIndices(playerTeam);

  if (aliveEnemyIndices.length >= 2) {
    const ultimate = availableAbilities.find(({ ability }) => ability.category === 'ultimate');
    if (ultimate) {
      return {
        abilityIndex: ultimate.index,
        targetIndices: getTargetsForAbility(ultimate.ability, enemy, playerTeam, enemyTeam),
      };
    }
  }

  if (enemy.maxHp > 0 && enemy.currentHp / enemy.maxHp < 0.4) {
    const defensive = availableAbilities.find(({ ability }) => ability.category === 'defense')
      ?? availableAbilities.find(({ ability }) => ability.category === 'support');

    if (defensive) {
      return {
        abilityIndex: defensive.index,
        targetIndices: getTargetsForAbility(defensive.ability, enemy, playerTeam, enemyTeam),
      };
    }
  }

  const hasLowHpEnemy = playerTeam.some(
    (fighter) => fighter.isAlive && fighter.maxHp > 0 && fighter.currentHp / fighter.maxHp < 0.3,
  );
  if (hasLowHpEnemy) {
    let strongestSingleTarget: { ability: AbilityDef; index: number } | undefined;
    for (const available of availableAbilities) {
      if (available.ability.targetType !== 'single_enemy' || available.ability.baseDamage <= 0) {
        continue;
      }
      if (!strongestSingleTarget || available.ability.baseDamage > strongestSingleTarget.ability.baseDamage) {
        strongestSingleTarget = available;
      }
    }
    if (strongestSingleTarget) {
      return {
        abilityIndex: strongestSingleTarget.index,
        targetIndices: getTargetsForAbility(strongestSingleTarget.ability, enemy, playerTeam, enemyTeam),
      };
    }
  }

  if (aliveEnemyIndices.length >= 3) {
    let bestAoe: { ability: AbilityDef; index: number } | undefined;
    for (const available of availableAbilities) {
      if (available.ability.targetType !== 'all_enemies') {
        continue;
      }
      if (!bestAoe || available.ability.baseDamage > bestAoe.ability.baseDamage) {
        bestAoe = available;
      }
    }
    if (bestAoe) {
      return {
        abilityIndex: bestAoe.index,
        targetIndices: getTargetsForAbility(bestAoe.ability, enemy, playerTeam, enemyTeam),
      };
    }
  }

  const fallbackTarget = findLowestHPTarget(playerTeam);
  return {
    abilityIndex: 0,
    targetIndices: fallbackTarget >= 0 ? [fallbackTarget] : [],
  };
}
