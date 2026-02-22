import type { BattleFighter, HeroDef, ActiveSynergy, SynergyBonuses, SynergyDef } from '../shared/types.js';
import { SYNERGIES, HERO_MAP } from '../shared/constants.js';

function getTeamDefs(team: BattleFighter[]): HeroDef[] {
  return team
    .map((fighter) => HERO_MAP.get(fighter.heroId))
    .filter((heroDef): heroDef is HeroDef => heroDef !== undefined);
}

/** Check if a specific synergy condition is met */
export function checkSynergyCondition(synergy: SynergyDef, team: BattleFighter[]): boolean {
  const teamDefs = getTeamDefs(team);
  if (teamDefs.length === 0) {
    return false;
  }

  switch (synergy.type) {
    case 'universe_marvel':
      return teamDefs.filter((heroDef) => heroDef.universe === 'marvel').length >= synergy.requiredCount;
    case 'universe_dc':
      return teamDefs.filter((heroDef) => heroDef.universe === 'dc').length >= synergy.requiredCount;
    case 'all_heroes':
      return team.length >= synergy.requiredCount
        && teamDefs.length === team.length
        && teamDefs.every((heroDef) => heroDef.alignment === 'hero');
    case 'all_villains':
      return team.length >= synergy.requiredCount
        && teamDefs.length === team.length
        && teamDefs.every((heroDef) => heroDef.alignment === 'villain');
    case 'anti_hero': {
      if (teamDefs.length < synergy.requiredCount) {
        return false;
      }
      const alignmentSet = new Set(teamDefs.map((heroDef) => heroDef.alignment));
      return alignmentSet.size >= synergy.requiredCount;
    }
    case 'power_type_match': {
      if (teamDefs.length < synergy.requiredCount) {
        return false;
      }
      const powerTypeCounts = new Map<string, number>();
      for (const heroDef of teamDefs) {
        const currentCount = powerTypeCounts.get(heroDef.powerType) ?? 0;
        powerTypeCounts.set(heroDef.powerType, currentCount + 1);
      }
      for (const count of powerTypeCounts.values()) {
        if (count >= synergy.requiredCount) {
          return true;
        }
      }
      return false;
    }
    default:
      return false;
  }
}

/** Compute which synergies are active for a team.
 *  Check conditions:
 *  - universe_marvel: 3+ fighters have universe=marvel
 *  - universe_dc: 3+ fighters have universe=dc
 *  - all_heroes: all 4 fighters have alignment=hero
 *  - all_villains: all 4 fighters have alignment=villain
 *  - anti_hero: team has at least 1 hero AND at least 1 villain (requiredCount=2 means 2 distinct alignments)
 *  - power_type_match: 3+ fighters share the same powerType
 *  Use HERO_MAP to look up heroDef from fighter.heroId
 */
export function computeSynergies(team: BattleFighter[]): ActiveSynergy[] {
  const activeSynergies: ActiveSynergy[] = [];
  for (const synergyDef of SYNERGIES) {
    if (checkSynergyCondition(synergyDef, team)) {
      const bonuses: SynergyBonuses = {
        attackBonus: synergyDef.attackBonus,
        defenseBonus: synergyDef.defenseBonus,
        speedBonus: synergyDef.speedBonus,
        hpBonus: synergyDef.hpBonus,
      };
      activeSynergies.push({
        type: synergyDef.type,
        name: synergyDef.name,
        bonuses,
      });
    }
  }
  return activeSynergies;
}

/** Apply synergy bonuses to a fighter (mutates the fighter):
 *  - maxHp += maxHp * hpBonus (also heal currentHp proportionally)
 *  - attack += attack * attackBonus
 *  - defense += defense * defenseBonus
 *  - speed += speed * speedBonus
 */
export function applySynergyBonuses(fighter: BattleFighter, synergies: ActiveSynergy[]): BattleFighter {
  for (const synergy of synergies) {
    const { attackBonus, defenseBonus, speedBonus, hpBonus } = synergy.bonuses;

    if (hpBonus !== 0) {
      fighter.maxHp += fighter.maxHp * hpBonus;
      fighter.currentHp += fighter.currentHp * hpBonus;
      if (fighter.currentHp > fighter.maxHp) {
        fighter.currentHp = fighter.maxHp;
      }
    }
    if (attackBonus !== 0) {
      fighter.attack += fighter.attack * attackBonus;
    }
    if (defenseBonus !== 0) {
      fighter.defense += fighter.defense * defenseBonus;
    }
    if (speedBonus !== 0) {
      fighter.speed += fighter.speed * speedBonus;
    }
  }
  return fighter;
}
