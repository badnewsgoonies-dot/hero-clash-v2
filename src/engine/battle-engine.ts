import type {
  AbilityDef,
  AbilityResult,
  ActiveStatusEffect,
  AnimationEvent,
  BattleFighter,
  BattleLogEntry,
  BattleOutcome,
  HitType,
  PowerType,
  StatusEffectApplication,
  StatusEffectId,
  StatusTickResult,
  TargetResult,
  TurnOrderEntry,
  TypeAdvantage,
} from '../shared/types.js';
import {
  BASE_CRIT_MULTIPLIER,
  HERO_MAP,
  LEVEL_STAT_MULTIPLIER,
  MISS_CHANCE_BASE,
  STATUS_EFFECTS,
  TYPE_ADVANTAGE_MAP,
} from '../shared/constants.js';

function clamp01(value: number): number {
  if (value < 0) {
    return 0;
  }
  if (value > 1) {
    return 1;
  }
  return value;
}

function getStatusValue(effect: ActiveStatusEffect, key: 'tickDamage' | 'tickHealing' | 'damageReduction' | 'speedMultiplier' | 'attackMultiplier' | 'evasionBonus'): number {
  const definition = STATUS_EFFECTS.get(effect.effectId);
  if (!definition) {
    return key === 'speedMultiplier' || key === 'attackMultiplier' ? 1 : 0;
  }

  if (key === 'speedMultiplier') {
    if (definition.speedMultiplier !== 1 && effect.magnitude > 0) {
      return effect.magnitude;
    }
    return definition.speedMultiplier;
  }
  if (key === 'attackMultiplier') {
    if (definition.attackMultiplier !== 1 && effect.magnitude > 0) {
      return effect.magnitude;
    }
    return definition.attackMultiplier;
  }
  if (key === 'damageReduction') {
    if (definition.damageReduction !== 0 && effect.magnitude !== 0) {
      return effect.magnitude;
    }
    return definition.damageReduction;
  }
  if (key === 'evasionBonus') {
    if (definition.evasionBonus !== 0 && effect.magnitude > 0) {
      return effect.magnitude;
    }
    return definition.evasionBonus;
  }
  if (key === 'tickDamage') {
    if (definition.tickDamage !== 0 && effect.magnitude > 0) {
      return effect.magnitude;
    }
    return definition.tickDamage;
  }
  if (definition.tickHealing !== 0 && effect.magnitude > 0) {
    return effect.magnitude;
  }
  return definition.tickHealing;
}

function getEffectiveSpeed(fighter: BattleFighter): number {
  let speedMultiplier = 1;
  for (const effect of fighter.statusEffects) {
    speedMultiplier *= getStatusValue(effect, 'speedMultiplier');
  }
  return fighter.speed * speedMultiplier;
}

function getAttackMultiplier(fighter: BattleFighter): number {
  let attackMultiplier = 1;
  for (const effect of fighter.statusEffects) {
    attackMultiplier *= getStatusValue(effect, 'attackMultiplier');
  }
  return attackMultiplier;
}

function getIncomingDamageMultiplier(fighter: BattleFighter): number {
  let incomingMultiplier = 1;
  for (const effect of fighter.statusEffects) {
    const reduction = getStatusValue(effect, 'damageReduction');
    incomingMultiplier *= 1 - reduction;
  }
  return incomingMultiplier;
}

function getEvasionBonus(fighter: BattleFighter): number {
  let evasion = 0;
  for (const effect of fighter.statusEffects) {
    evasion += getStatusValue(effect, 'evasionBonus');
  }
  return evasion;
}

function sameFighter(left: BattleFighter, right: BattleFighter): boolean {
  return left.heroId === right.heroId
    && left.isPlayer === right.isPlayer
    && left.position === right.position;
}

function createLogEntry(turnNumber: number, message: string, severity: BattleLogEntry['severity']): BattleLogEntry {
  return {
    turn: turnNumber,
    message,
    severity,
    timestamp: turnNumber,
  };
}

function createAnimationEvent(
  type: AnimationEvent['type'],
  target: BattleFighter,
  value: number,
  text: string,
  duration: number
): AnimationEvent {
  return {
    type,
    targetIsPlayer: target.isPlayer,
    targetPosition: target.position,
    value,
    text,
    duration,
  };
}

function addOrRefreshStatusEffect(target: BattleFighter, application: StatusEffectApplication, sourceHeroId: string): boolean {
  const definition = STATUS_EFFECTS.get(application.effectId);
  if (!definition) {
    return false;
  }

  const nextEffect: ActiveStatusEffect = {
    effectId: application.effectId,
    remainingTurns: application.duration,
    magnitude: application.magnitude,
    sourceHeroId,
  };

  if (definition.stackable) {
    target.statusEffects.push(nextEffect);
    return true;
  }

  const existingIndex = target.statusEffects.findIndex((effect) => effect.effectId === application.effectId);
  if (existingIndex === -1) {
    target.statusEffects.push(nextEffect);
    return true;
  }

  const existing = target.statusEffects[existingIndex];
  target.statusEffects[existingIndex] = {
    effectId: existing.effectId,
    remainingTurns: Math.max(existing.remainingTurns, nextEffect.remainingTurns),
    magnitude: nextEffect.magnitude > 0 ? nextEffect.magnitude : existing.magnitude,
    sourceHeroId: nextEffect.sourceHeroId,
  };
  return true;
}

function resolveAbilityTargets(
  ability: AbilityDef,
  user: BattleFighter,
  requestedTargets: BattleFighter[],
  allFighters: BattleFighter[]
): BattleFighter[] {
  const allies = allFighters.filter((fighter) => fighter.isPlayer === user.isPlayer);
  const enemies = allFighters.filter((fighter) => fighter.isPlayer !== user.isPlayer);
  const validTargets = getValidTargets(ability, user, allies, enemies);

  if (ability.targetType === 'single_enemy' || ability.targetType === 'single_ally') {
    const selected = requestedTargets.find((target) => validTargets.some((valid) => sameFighter(valid, target)));
    if (selected) {
      const matched = validTargets.find((valid) => sameFighter(valid, selected));
      return matched ? [matched] : [];
    }
    return validTargets.length > 0 ? [validTargets[0]] : [];
  }

  return validTargets;
}

/** Get type advantage between attacker and defender power types */
export function getTypeAdvantage(attackerType: PowerType, defenderType: PowerType): TypeAdvantage {
  const key = `${attackerType}:${defenderType}`;
  const advantage = TYPE_ADVANTAGE_MAP.get(key);
  if (advantage) {
    return advantage;
  }
  return { multiplier: 1, label: 'normal' };
}

/** Compute turn order: sort all alive fighters by effective speed (descending).
 *  Effective speed = base speed * speedMultiplier from status effects.
 *  Returns TurnOrderEntry[] with fighterIndex (position in their team), isPlayer, and speed */
export function computeTurnOrder(playerTeam: BattleFighter[], enemyTeam: BattleFighter[]): TurnOrderEntry[] {
  const order: TurnOrderEntry[] = [];

  for (let index = 0; index < playerTeam.length; index += 1) {
    const fighter = playerTeam[index];
    if (!fighter.isAlive) {
      continue;
    }
    order.push({
      fighterIndex: index,
      isPlayer: true,
      speed: getEffectiveSpeed(fighter),
    });
  }

  for (let index = 0; index < enemyTeam.length; index += 1) {
    const fighter = enemyTeam[index];
    if (!fighter.isAlive) {
      continue;
    }
    order.push({
      fighterIndex: index,
      isPlayer: false,
      speed: getEffectiveSpeed(fighter),
    });
  }

  order.sort((left, right) => {
    if (right.speed !== left.speed) {
      return right.speed - left.speed;
    }
    if (left.isPlayer !== right.isPlayer) {
      return left.isPlayer ? -1 : 1;
    }
    return left.fighterIndex - right.fighterIndex;
  });

  return order;
}

/** Calculate raw damage: baseDamage * (attacker.attack / defender.defense) * levelMultiplier * typeMultiplier * critMultiplier
 *  levelMultiplier = 1 + (level - 1) * LEVEL_STAT_MULTIPLIER
 *  Apply shield damageReduction from defender status effects
 *  Apply enrage attackMultiplier from attacker status effects
 *  Roll for miss (MISS_CHANCE_BASE + defender's evasionBonus from invisible)
 *  Roll for crit (attacker.critRate, multiplied by attacker.critDamage)
 *  Minimum damage is 1 (never 0 unless miss)
 *  Return { damage, hitType, isCrit }
 */
export function calculateDamage(
  attacker: BattleFighter,
  defender: BattleFighter,
  ability: AbilityDef,
  rng?: () => number
): { damage: number; hitType: HitType } {
  if (ability.baseDamage <= 0) {
    return { damage: 0, hitType: 'normal' };
  }

  const random = rng ?? Math.random;
  const missChance = clamp01(MISS_CHANCE_BASE + getEvasionBonus(defender));
  if (random() > 1 - missChance) {
    return { damage: 0, hitType: 'miss' };
  }

  const defenderHero = HERO_MAP.get(defender.heroId);
  const defenderType = defenderHero ? defenderHero.powerType : ability.powerType;
  const typeAdvantage = getTypeAdvantage(ability.powerType, defenderType);

  const critChance = clamp01(attacker.critRate);
  const isCrit = random() < critChance;
  const critMultiplier = isCrit ? BASE_CRIT_MULTIPLIER * attacker.critDamage : 1;

  const levelMultiplier = 1 + (attacker.level - 1) * LEVEL_STAT_MULTIPLIER;
  const attackValue = attacker.attack * getAttackMultiplier(attacker);
  const defenseValue = Math.max(1, defender.defense);
  const shieldMultiplier = getIncomingDamageMultiplier(defender);

  const rawDamage = ability.baseDamage
    * (attackValue / defenseValue)
    * levelMultiplier
    * typeAdvantage.multiplier
    * critMultiplier
    * shieldMultiplier;

  const damage = Math.max(1, Math.round(rawDamage));
  if (isCrit) {
    return { damage, hitType: 'critical' };
  }
  if (typeAdvantage.label === 'super_effective' || typeAdvantage.label === 'resisted') {
    return { damage, hitType: typeAdvantage.label };
  }
  return { damage, hitType: 'normal' };
}

/** Execute an ability:
 *  - Determine targets based on ability.targetType
 *  - For each target: calculate damage, apply healing, roll status effects
 *  - Apply self status effects to user
 *  - Set cooldown on the ability
 *  - Generate log entries and animation events
 *  - Return AbilityResult
 */
export function executeAbility(
  user: BattleFighter,
  ability: AbilityDef,
  targets: BattleFighter[],
  allFighters: BattleFighter[],
  turnNumber: number,
  rng?: () => number
): AbilityResult {
  const random = rng ?? Math.random;
  const resolvedTargets = resolveAbilityTargets(ability, user, targets, allFighters);

  const targetResults: TargetResult[] = [];
  const logEntries: BattleLogEntry[] = [];
  const animationEvents: AnimationEvent[] = [
    createAnimationEvent('ability_flash', user, 0, ability.emoji, 450),
  ];

  for (const target of resolvedTargets) {
    const previousHp = target.currentHp;
    let damage = 0;
    let healing = 0;
    let hitType: HitType = 'normal';
    const appliedEffects: StatusEffectId[] = [];

    if (ability.baseDamage > 0 && target.isAlive) {
      const damageResult = calculateDamage(user, target, ability, random);
      damage = damageResult.damage;
      hitType = damageResult.hitType;

      if (damageResult.hitType === 'miss') {
        logEntries.push(createLogEntry(turnNumber, `${user.heroId} used ${ability.name}, but missed ${target.heroId}.`, 'miss'));
      } else {
        target.currentHp = Math.max(0, target.currentHp - damageResult.damage);
        target.isAlive = target.currentHp > 0;

        const damageSeverity = damageResult.hitType === 'critical' ? 'critical' : 'damage';
        logEntries.push(createLogEntry(turnNumber, `${user.heroId} hit ${target.heroId} with ${ability.name} for ${damageResult.damage} damage.`, damageSeverity));
        animationEvents.push(createAnimationEvent('damage_number', target, damageResult.damage, `-${damageResult.damage}`, 850));
        if (damageResult.hitType === 'critical') {
          animationEvents.push(createAnimationEvent('screen_shake', target, damageResult.damage, 'CRIT!', 240));
        }
      }
    }

    if (ability.baseHealing > 0 && target.isAlive) {
      const levelMultiplier = 1 + (user.level - 1) * LEVEL_STAT_MULTIPLIER;
      const maxHealing = Math.max(1, Math.round(ability.baseHealing * levelMultiplier));
      const availableHeal = Math.max(0, target.maxHp - target.currentHp);
      healing = Math.min(maxHealing, availableHeal);

      if (healing > 0) {
        target.currentHp += healing;
        logEntries.push(createLogEntry(turnNumber, `${target.heroId} recovered ${healing} HP from ${ability.name}.`, 'heal'));
        animationEvents.push(createAnimationEvent('heal_number', target, healing, `+${healing}`, 850));
      }
    }

    const canApplyStatus = target.isAlive && (ability.baseDamage <= 0 || hitType !== 'miss');
    if (canApplyStatus) {
      for (const statusEffect of ability.statusEffects) {
        if (random() > statusEffect.chance) {
          continue;
        }
        if (addOrRefreshStatusEffect(target, statusEffect, user.heroId)) {
          appliedEffects.push(statusEffect.effectId);
          const statusDefinition = STATUS_EFFECTS.get(statusEffect.effectId);
          const severity = statusDefinition?.isDebuff ? 'debuff' : 'buff';
          logEntries.push(createLogEntry(turnNumber, `${target.heroId} gained ${statusEffect.effectId}.`, severity));
          animationEvents.push(createAnimationEvent('status_apply', target, 0, statusEffect.effectId, 700));
        }
      }
    }

    const killedTarget = previousHp > 0 && target.currentHp <= 0;
    if (killedTarget) {
      logEntries.push(createLogEntry(turnNumber, `${target.heroId} was defeated.`, 'system'));
      animationEvents.push(createAnimationEvent('death', target, 0, 'KO', 1000));
    }

    targetResults.push({
      targetId: target.heroId,
      targetIsPlayer: target.isPlayer,
      targetPosition: target.position,
      damage,
      healing,
      hitType,
      appliedEffects,
      killedTarget,
      previousHp,
      newHp: target.currentHp,
    });
  }

  if (user.isAlive) {
    for (const selfEffect of ability.selfStatusEffects) {
      if (random() > selfEffect.chance) {
        continue;
      }
      if (addOrRefreshStatusEffect(user, selfEffect, user.heroId)) {
        const statusDefinition = STATUS_EFFECTS.get(selfEffect.effectId);
        const severity = statusDefinition?.isDebuff ? 'debuff' : 'buff';
        logEntries.push(createLogEntry(turnNumber, `${user.heroId} gained ${selfEffect.effectId}.`, severity));
        animationEvents.push(createAnimationEvent('status_apply', user, 0, selfEffect.effectId, 700));
      }
    }
  }

  user.cooldowns[ability.id] = Math.max(0, ability.cooldown);

  return {
    abilityId: ability.id,
    userId: user.heroId,
    userIsPlayer: user.isPlayer,
    targets: targetResults,
    logEntries,
    animationEvents,
  };
}

/** Process status effect ticks for a fighter at start of their turn:
 *  - Apply burn/poison tickDamage
 *  - Apply regen tickHealing
 *  - Check if stunned (freeze/stun stunEffect)
 *  - Decrement remaining turns on all effects
 *  - Remove expired effects
 *  - Cap HP at maxHp
 *  - Mark isAlive = false if HP <= 0
 */
export function applyStatusEffectTicks(fighter: BattleFighter, turnNumber: number): StatusTickResult {
  const logEntries: BattleLogEntry[] = [];
  const animationEvents: AnimationEvent[] = [];

  if (!fighter.isAlive) {
    return {
      damage: 0,
      healing: 0,
      expiredEffects: [],
      isStunned: false,
      logEntries,
      animationEvents,
    };
  }

  let damage = 0;
  let healing = 0;
  let isStunned = false;

  for (const effect of fighter.statusEffects) {
    const definition = STATUS_EFFECTS.get(effect.effectId);
    if (!definition) {
      effect.remainingTurns -= 1;
      continue;
    }

    if (definition.stunEffect) {
      isStunned = true;
    }

    const tickDamage = Math.max(0, Math.round(getStatusValue(effect, 'tickDamage')));
    if (tickDamage > 0) {
      damage += tickDamage;
      logEntries.push(createLogEntry(turnNumber, `${fighter.heroId} takes ${tickDamage} damage from ${effect.effectId}.`, 'damage'));
      animationEvents.push(createAnimationEvent('damage_number', fighter, tickDamage, `-${tickDamage}`, 800));
    }

    const tickHealing = Math.max(0, Math.round(getStatusValue(effect, 'tickHealing')));
    if (tickHealing > 0) {
      healing += tickHealing;
      logEntries.push(createLogEntry(turnNumber, `${fighter.heroId} heals ${tickHealing} from ${effect.effectId}.`, 'heal'));
      animationEvents.push(createAnimationEvent('heal_number', fighter, tickHealing, `+${tickHealing}`, 800));
    }

    effect.remainingTurns -= 1;
  }

  fighter.currentHp = Math.min(fighter.maxHp, Math.max(0, fighter.currentHp - damage + healing));
  fighter.isAlive = fighter.currentHp > 0;

  const expiredEffects = cleanExpiredEffects(fighter);
  for (const expiredEffect of expiredEffects) {
    logEntries.push(createLogEntry(turnNumber, `${fighter.heroId}'s ${expiredEffect} expired.`, 'info'));
    animationEvents.push(createAnimationEvent('status_expire', fighter, 0, expiredEffect, 500));
  }

  if (!fighter.isAlive) {
    logEntries.push(createLogEntry(turnNumber, `${fighter.heroId} was defeated by status effects.`, 'system'));
    animationEvents.push(createAnimationEvent('death', fighter, 0, 'KO', 1000));
  }

  return {
    damage,
    healing,
    expiredEffects,
    isStunned,
    logEntries,
    animationEvents,
  };
}

/** Decrement all cooldowns by 1, minimum 0 */
export function decrementCooldowns(fighter: BattleFighter): void {
  for (const abilityId of Object.keys(fighter.cooldowns)) {
    fighter.cooldowns[abilityId] = Math.max(0, fighter.cooldowns[abilityId] - 1);
  }
}

/** Remove expired status effects (remainingTurns <= 0), return list of expired IDs */
export function cleanExpiredEffects(fighter: BattleFighter): StatusEffectId[] {
  const activeEffects: ActiveStatusEffect[] = [];
  const expiredIds: StatusEffectId[] = [];

  for (const effect of fighter.statusEffects) {
    if (effect.remainingTurns <= 0) {
      expiredIds.push(effect.effectId);
    } else {
      activeEffects.push(effect);
    }
  }

  fighter.statusEffects = activeEffects;
  return expiredIds;
}

/** Check if battle is over: all player team dead = defeat, all enemy team dead = victory, else null */
export function checkBattleEnd(playerTeam: BattleFighter[], enemyTeam: BattleFighter[]): BattleOutcome | null {
  const playersDefeated = playerTeam.every((fighter) => !fighter.isAlive);
  if (playersDefeated) {
    return 'defeat';
  }

  const enemiesDefeated = enemyTeam.every((fighter) => !fighter.isAlive);
  if (enemiesDefeated) {
    return 'victory';
  }

  return null;
}

/** Get valid targets for an ability based on targetType */
export function getValidTargets(
  ability: AbilityDef,
  user: BattleFighter,
  allies: BattleFighter[],
  enemies: BattleFighter[]
): BattleFighter[] {
  const aliveAllies = allies.filter((fighter) => fighter.isAlive);
  const aliveEnemies = enemies.filter((fighter) => fighter.isAlive);

  if (ability.targetType === 'single_enemy' || ability.targetType === 'all_enemies') {
    return aliveEnemies;
  }

  if (ability.targetType === 'self') {
    return user.isAlive ? [user] : [];
  }

  if (ability.targetType === 'single_ally') {
    return aliveAllies.filter((ally) => !sameFighter(ally, user));
  }

  if (ability.targetType === 'all_allies') {
    return aliveAllies;
  }

  return [];
}

/** Create a BattleFighter from a hero definition and level */
export function createBattleFighter(
  heroId: string,
  level: number,
  isPlayer: boolean,
  position: number
): BattleFighter {
  const hero = HERO_MAP.get(heroId);
  if (!hero) {
    throw new Error(`Unknown heroId: ${heroId}`);
  }

  const scaledLevel = Math.max(1, Math.floor(level));
  const levelMultiplier = 1 + (scaledLevel - 1) * LEVEL_STAT_MULTIPLIER;

  const maxHp = Math.max(1, Math.round(hero.baseStats.maxHp * levelMultiplier));
  const attack = Math.max(1, Math.round(hero.baseStats.attack * levelMultiplier));
  const defense = Math.max(1, Math.round(hero.baseStats.defense * levelMultiplier));
  const speed = Math.max(1, Math.round(hero.baseStats.speed * levelMultiplier));

  const cooldowns: Record<string, number> = {};
  for (const ability of hero.abilities) {
    cooldowns[ability.id] = 0;
  }

  return {
    heroId,
    isPlayer,
    currentHp: maxHp,
    maxHp,
    attack,
    defense,
    speed,
    critRate: hero.baseStats.critRate,
    critDamage: hero.baseStats.critDamage,
    level: scaledLevel,
    statusEffects: [],
    cooldowns,
    isAlive: true,
    position,
  };
}
