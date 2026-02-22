// ============================================================================
// HERO CLASH v2 — GAME CONSTANTS & DATA
// ============================================================================
// All game data lives here. Workers MUST NOT modify types.ts.
// Workers CAN add heroes/chapters here if needed, but not restructure.
// ============================================================================

import type {
  HeroDef, AbilityDef, StatusEffectDef, StatusEffectId, SynergyDef,
  ChapterDef, TypeAdvantage, PowerType, GameSettings, Rarity, LogSeverity,
  StatusEffectApplication, GameConstants,
} from './types.js';

// ---------------------------------------------------------------------------
// HELPER: Status effect application shorthand
// ---------------------------------------------------------------------------

function eff(effectId: StatusEffectId, duration: number, magnitude: number, chance: number = 1): StatusEffectApplication {
  return { effectId, duration, magnitude, chance };
}

// ---------------------------------------------------------------------------
// ABILITY FACTORY
// ---------------------------------------------------------------------------

function ability(
  id: string, name: string, category: AbilityDef['category'], description: string,
  powerType: PowerType, targetType: AbilityDef['targetType'],
  baseDamage: number, baseHealing: number, cooldown: number,
  emoji: string,
  statusEffects: StatusEffectApplication[] = [],
  selfStatusEffects: StatusEffectApplication[] = []
): AbilityDef {
  return { id, name, category, description, powerType, targetType, baseDamage, baseHealing, cooldown, statusEffects, selfStatusEffects, emoji };
}

// ---------------------------------------------------------------------------
// STATUS EFFECT DEFINITIONS
// ---------------------------------------------------------------------------

const STATUS_EFFECTS_ARRAY: StatusEffectDef[] = [
  { id: 'burn', name: 'Burn', description: 'Takes fire damage each turn', emoji: '🔥', isDebuff: true, tickDamage: 8, tickHealing: 0, stunEffect: false, damageReduction: 0, speedMultiplier: 1, attackMultiplier: 1, evasionBonus: 0, stackable: false },
  { id: 'freeze', name: 'Freeze', description: 'Cannot act, reduced speed', emoji: '🧊', isDebuff: true, tickDamage: 0, tickHealing: 0, stunEffect: true, damageReduction: 0, speedMultiplier: 0.5, attackMultiplier: 1, evasionBonus: 0, stackable: false },
  { id: 'stun', name: 'Stun', description: 'Cannot act this turn', emoji: '💫', isDebuff: true, tickDamage: 0, tickHealing: 0, stunEffect: true, damageReduction: 0, speedMultiplier: 1, attackMultiplier: 1, evasionBonus: 0, stackable: false },
  { id: 'poison', name: 'Poison', description: 'Takes poison damage each turn', emoji: '☠️', isDebuff: true, tickDamage: 6, tickHealing: 0, stunEffect: false, damageReduction: 0, speedMultiplier: 1, attackMultiplier: 1, evasionBonus: 0, stackable: true },
  { id: 'shield', name: 'Shield', description: 'Reduces incoming damage', emoji: '🛡️', isDebuff: false, tickDamage: 0, tickHealing: 0, stunEffect: false, damageReduction: 0.3, speedMultiplier: 1, attackMultiplier: 1, evasionBonus: 0, stackable: false },
  { id: 'regen', name: 'Regen', description: 'Heals each turn', emoji: '💚', isDebuff: false, tickDamage: 0, tickHealing: 10, stunEffect: false, damageReduction: 0, speedMultiplier: 1, attackMultiplier: 1, evasionBonus: 0, stackable: false },
  { id: 'haste', name: 'Haste', description: 'Increased speed', emoji: '⚡', isDebuff: false, tickDamage: 0, tickHealing: 0, stunEffect: false, damageReduction: 0, speedMultiplier: 1.5, attackMultiplier: 1, evasionBonus: 0, stackable: false },
  { id: 'enrage', name: 'Enrage', description: 'Increased attack, reduced defense', emoji: '😡', isDebuff: false, tickDamage: 0, tickHealing: 0, stunEffect: false, damageReduction: -0.15, speedMultiplier: 1, attackMultiplier: 1.4, evasionBonus: 0, stackable: false },
  { id: 'invisible', name: 'Invisible', description: 'Hard to target, increased evasion', emoji: '👻', isDebuff: false, tickDamage: 0, tickHealing: 0, stunEffect: false, damageReduction: 0, speedMultiplier: 1, attackMultiplier: 1, evasionBonus: 0.4, stackable: false },
];

export const STATUS_EFFECTS: ReadonlyMap<StatusEffectId, StatusEffectDef> = new Map(
  STATUS_EFFECTS_ARRAY.map(e => [e.id, e])
);

// ---------------------------------------------------------------------------
// HERO DEFINITIONS — 36 heroes (18 Marvel, 18 DC)
// ---------------------------------------------------------------------------

const HEROES_ARRAY: HeroDef[] = [
  // ====== MARVEL HEROES ======
  {
    id: 'iron_man', name: 'Iron Man', emoji: '🤖', universe: 'marvel', alignment: 'hero',
    powerType: 'tech', rarity: 'epic',
    description: 'Genius billionaire in powered armor',
    baseStats: { maxHp: 180, attack: 75, defense: 65, speed: 60, critRate: 0.15, critDamage: 1.6 },
    abilities: [
      ability('im_repulsor', 'Repulsor Blast', 'attack', 'Fires a concentrated energy beam', 'tech', 'single_enemy', 70, 0, 0, '💥'),
      ability('im_shield', 'Energy Shield', 'defense', 'Deploys a protective barrier', 'tech', 'self', 0, 0, 2, '🛡️', [], [eff('shield', 2, 0.3)]),
      ability('im_scan', 'Tactical Scan', 'support', 'Analyzes enemy weaknesses, boosting team speed', 'tech', 'all_allies', 0, 0, 3, '🔍', [], [eff('haste', 2, 1.5)]),
      ability('im_unibeam', 'Unibeam', 'ultimate', 'Channels all power into a devastating chest beam', 'tech', 'single_enemy', 140, 0, 4, '⚡', [eff('burn', 2, 8, 0.6)]),
    ],
    unlockChapter: 0,
  },
  {
    id: 'spider_man', name: 'Spider-Man', emoji: '🕷️', universe: 'marvel', alignment: 'hero',
    powerType: 'mutant', rarity: 'rare',
    description: 'Friendly neighborhood web-slinger',
    baseStats: { maxHp: 160, attack: 60, defense: 50, speed: 85, critRate: 0.2, critDamage: 1.5 },
    abilities: [
      ability('sm_web', 'Web Strike', 'attack', 'Swings in for a powerful kick', 'mutant', 'single_enemy', 55, 0, 0, '🕸️'),
      ability('sm_dodge', 'Spider-Sense Dodge', 'defense', 'Senses danger and becomes invisible', 'mutant', 'self', 0, 0, 3, '🔮', [], [eff('invisible', 2, 0.4)]),
      ability('sm_web_trap', 'Web Trap', 'support', 'Immobilizes an enemy in webs', 'mutant', 'single_enemy', 20, 0, 2, '🕸️', [eff('stun', 1, 0, 0.8)]),
      ability('sm_maximum', 'Maximum Spider', 'ultimate', 'Unleashes a flurry of web-powered strikes on all enemies', 'mutant', 'all_enemies', 90, 0, 4, '🌀'),
    ],
    unlockChapter: 0,
  },
  {
    id: 'thor', name: 'Thor', emoji: '⚡', universe: 'marvel', alignment: 'hero',
    powerType: 'cosmic', rarity: 'legendary',
    description: 'God of Thunder, heir to Asgard',
    baseStats: { maxHp: 220, attack: 85, defense: 70, speed: 55, critRate: 0.12, critDamage: 1.8 },
    abilities: [
      ability('thor_strike', 'Mjolnir Strike', 'attack', 'Smashes with the enchanted hammer', 'cosmic', 'single_enemy', 80, 0, 0, '🔨'),
      ability('thor_armor', 'Asgardian Armor', 'defense', 'Channels divine protection', 'cosmic', 'self', 0, 0, 3, '✨', [], [eff('shield', 3, 0.35), eff('regen', 3, 12)]),
      ability('thor_lightning', 'Chain Lightning', 'support', 'Lightning arcs between enemies', 'cosmic', 'all_enemies', 45, 0, 2, '⚡', [eff('stun', 1, 0, 0.3)]),
      ability('thor_bifrost', 'Bifrost Smash', 'ultimate', 'Calls down the full power of the Bifrost', 'cosmic', 'all_enemies', 110, 0, 5, '🌈', [eff('burn', 2, 10, 0.5)]),
    ],
    unlockChapter: 0,
  },
  {
    id: 'captain_america', name: 'Captain America', emoji: '🛡️', universe: 'marvel', alignment: 'hero',
    powerType: 'strength', rarity: 'epic',
    description: 'Super-soldier and leader of the Avengers',
    baseStats: { maxHp: 200, attack: 65, defense: 80, speed: 60, critRate: 0.1, critDamage: 1.5 },
    abilities: [
      ability('ca_shield_throw', 'Shield Throw', 'attack', 'Hurls the vibranium shield', 'strength', 'single_enemy', 65, 0, 0, '🛡️'),
      ability('ca_rally', 'Rally Cry', 'defense', 'Inspires the team, boosting defense', 'strength', 'all_allies', 0, 0, 3, '📢', [], [eff('shield', 2, 0.25)]),
      ability('ca_tactical', 'Tactical Command', 'support', 'Coordinates the team for a speed boost', 'strength', 'all_allies', 0, 0, 2, '🎯', [], [eff('haste', 2, 1.3)]),
      ability('ca_avengers', 'Avengers Assemble', 'ultimate', 'Massive combo attack with the shield', 'strength', 'all_enemies', 95, 0, 4, '⭐', [eff('stun', 1, 0, 0.4)]),
    ],
    unlockChapter: 0,
  },
  {
    id: 'wolverine', name: 'Wolverine', emoji: '🐺', universe: 'marvel', alignment: 'hero',
    powerType: 'mutant', rarity: 'epic',
    description: 'Indestructible mutant with adamantium claws',
    baseStats: { maxHp: 190, attack: 80, defense: 55, speed: 70, critRate: 0.2, critDamage: 1.7 },
    abilities: [
      ability('wlv_slash', 'Adamantium Slash', 'attack', 'Rakes with indestructible claws', 'mutant', 'single_enemy', 75, 0, 0, '🗡️'),
      ability('wlv_regen', 'Healing Factor', 'defense', 'Regenerates from wounds', 'mutant', 'self', 0, 30, 2, '💚', [], [eff('regen', 3, 15)]),
      ability('wlv_rage', 'Berserker Rage', 'support', 'Enters a frenzy, boosting attack', 'mutant', 'self', 0, 0, 3, '😡', [], [eff('enrage', 3, 1.4)]),
      ability('wlv_frenzy', 'Weapon X Frenzy', 'ultimate', 'Unleashes primal fury on all enemies', 'mutant', 'all_enemies', 100, 0, 4, '💀', [eff('burn', 2, 6, 0.4)]),
    ],
    unlockChapter: 1,
  },
  {
    id: 'scarlet_witch', name: 'Scarlet Witch', emoji: '🔴', universe: 'marvel', alignment: 'hero',
    powerType: 'magic', rarity: 'legendary',
    description: 'Reality-warping hex magic wielder',
    baseStats: { maxHp: 150, attack: 90, defense: 40, speed: 65, critRate: 0.18, critDamage: 1.9 },
    abilities: [
      ability('sw_hex', 'Hex Bolt', 'attack', 'Fires a chaotic hex projectile', 'magic', 'single_enemy', 80, 0, 0, '🔴'),
      ability('sw_barrier', 'Chaos Barrier', 'defense', 'Creates a reality-bending shield', 'magic', 'all_allies', 0, 0, 3, '🟣', [], [eff('shield', 2, 0.25)]),
      ability('sw_warp', 'Reality Warp', 'support', 'Alters probability to debuff enemies', 'magic', 'all_enemies', 0, 0, 2, '🌀', [eff('poison', 3, 6, 0.6)]),
      ability('sw_no_more', 'No More Mutants', 'ultimate', 'Devastating reality-altering attack', 'magic', 'all_enemies', 130, 0, 5, '💥', [eff('burn', 2, 10, 0.5), eff('stun', 1, 0, 0.3)]),
    ],
    unlockChapter: 2,
  },
  {
    id: 'black_panther', name: 'Black Panther', emoji: '🐆', universe: 'marvel', alignment: 'hero',
    powerType: 'tech', rarity: 'epic',
    description: 'King of Wakanda with vibranium suit',
    baseStats: { maxHp: 185, attack: 72, defense: 75, speed: 68, critRate: 0.15, critDamage: 1.6 },
    abilities: [
      ability('bp_claw', 'Vibranium Claws', 'attack', 'Strikes with energy-absorbing claws', 'tech', 'single_enemy', 68, 0, 0, '🐾'),
      ability('bp_absorb', 'Kinetic Absorb', 'defense', 'Absorbs kinetic energy into suit', 'tech', 'self', 0, 0, 2, '💜', [], [eff('shield', 2, 0.35)]),
      ability('bp_ancestral', 'Ancestral Guidance', 'support', 'Calls upon the ancestors for wisdom', 'tech', 'all_allies', 0, 15, 3, '👑'),
      ability('bp_release', 'Kinetic Release', 'ultimate', 'Releases all stored energy in a shockwave', 'tech', 'all_enemies', 105, 0, 4, '💫'),
    ],
    unlockChapter: 2,
  },
  {
    id: 'hulk', name: 'Hulk', emoji: '💪', universe: 'marvel', alignment: 'hero',
    powerType: 'strength', rarity: 'legendary',
    description: 'The strongest one there is',
    baseStats: { maxHp: 280, attack: 95, defense: 60, speed: 35, critRate: 0.08, critDamage: 2.0 },
    abilities: [
      ability('hulk_smash', 'Hulk Smash', 'attack', 'Devastating ground pound', 'strength', 'single_enemy', 90, 0, 0, '💥'),
      ability('hulk_rage', 'Gamma Rage', 'defense', 'Gets angrier and tougher', 'strength', 'self', 0, 0, 3, '💚', [], [eff('enrage', 3, 1.5), eff('shield', 2, 0.2)]),
      ability('hulk_stomp', 'Thunderclap', 'support', 'Claps hands creating a shockwave that stuns', 'strength', 'all_enemies', 30, 0, 2, '👏', [eff('stun', 1, 0, 0.5)]),
      ability('hulk_worldbreaker', 'World Breaker', 'ultimate', 'Channels limitless rage into a catastrophic attack', 'strength', 'all_enemies', 140, 0, 5, '🌍', [eff('stun', 1, 0, 0.3)]),
    ],
    unlockChapter: 3,
  },
  {
    id: 'doctor_strange', name: 'Doctor Strange', emoji: '🔮', universe: 'marvel', alignment: 'hero',
    powerType: 'magic', rarity: 'legendary',
    description: 'Sorcerer Supreme, master of the mystic arts',
    baseStats: { maxHp: 155, attack: 88, defense: 45, speed: 62, critRate: 0.16, critDamage: 1.8 },
    abilities: [
      ability('ds_bolt', 'Bolts of Balthakk', 'attack', 'Mystic energy bolts', 'magic', 'single_enemy', 78, 0, 0, '✨'),
      ability('ds_mirror', 'Mirror Dimension', 'defense', 'Traps damage in mirror dimension', 'magic', 'all_allies', 0, 0, 3, '🪞', [], [eff('shield', 2, 0.3)]),
      ability('ds_time', 'Time Freeze', 'support', 'Slows enemy time', 'magic', 'all_enemies', 0, 0, 3, '⏰', [eff('freeze', 1, 0, 0.5)]),
      ability('ds_dormammu', 'Crimson Bands', 'ultimate', 'Binds all enemies in unbreakable bands', 'magic', 'all_enemies', 100, 0, 4, '🔴', [eff('stun', 2, 0, 0.6)]),
    ],
    unlockChapter: 4,
  },
  // ====== MARVEL VILLAINS ======
  {
    id: 'thanos', name: 'Thanos', emoji: '💎', universe: 'marvel', alignment: 'villain',
    powerType: 'cosmic', rarity: 'legendary',
    description: 'The Mad Titan, wielder of the Infinity Gauntlet',
    baseStats: { maxHp: 260, attack: 92, defense: 75, speed: 45, critRate: 0.14, critDamage: 1.9 },
    abilities: [
      ability('th_punch', 'Titan Punch', 'attack', 'A devastating cosmic-powered strike', 'cosmic', 'single_enemy', 85, 0, 0, '👊'),
      ability('th_stone', 'Space Stone', 'defense', 'Creates a spatial barrier', 'cosmic', 'self', 0, 0, 3, '💜', [], [eff('shield', 3, 0.4)]),
      ability('th_reality', 'Reality Stone', 'support', 'Warps reality to poison enemies', 'cosmic', 'all_enemies', 0, 0, 2, '🔴', [eff('poison', 3, 8, 0.7)]),
      ability('th_snap', 'The Snap', 'ultimate', 'Snaps fingers with the Infinity Gauntlet', 'cosmic', 'all_enemies', 150, 0, 5, '💎', [eff('stun', 1, 0, 0.5)]),
    ],
    unlockChapter: 5,
  },
  {
    id: 'loki', name: 'Loki', emoji: '🦊', universe: 'marvel', alignment: 'villain',
    powerType: 'magic', rarity: 'epic',
    description: 'God of Mischief, master of illusions',
    baseStats: { maxHp: 160, attack: 78, defense: 50, speed: 72, critRate: 0.18, critDamage: 1.7 },
    abilities: [
      ability('loki_dagger', 'Enchanted Daggers', 'attack', 'Throws illusory daggers', 'magic', 'single_enemy', 65, 0, 0, '🗡️'),
      ability('loki_illusion', 'Illusion Clone', 'defense', 'Creates an illusory double', 'magic', 'self', 0, 0, 3, '👤', [], [eff('invisible', 2, 0.4)]),
      ability('loki_charm', 'Mischief Charm', 'support', 'Charms an enemy, reducing their attack', 'magic', 'single_enemy', 0, 0, 2, '💚', [eff('freeze', 1, 0, 0.6)]),
      ability('loki_scepter', 'Scepter Blast', 'ultimate', 'Mind-controlling blast from the scepter', 'magic', 'all_enemies', 100, 0, 4, '🔵', [eff('stun', 1, 0, 0.4), eff('poison', 2, 6, 0.5)]),
    ],
    unlockChapter: 1,
  },
  {
    id: 'magneto', name: 'Magneto', emoji: '🧲', universe: 'marvel', alignment: 'villain',
    powerType: 'mutant', rarity: 'legendary',
    description: 'Master of magnetism and mutant supremacist',
    baseStats: { maxHp: 175, attack: 88, defense: 68, speed: 55, critRate: 0.14, critDamage: 1.7 },
    abilities: [
      ability('mag_crush', 'Metal Crush', 'attack', 'Tears metal from surroundings and hurls it', 'mutant', 'single_enemy', 78, 0, 0, '🧲'),
      ability('mag_field', 'Magnetic Field', 'defense', 'Generates a magnetic force field', 'mutant', 'all_allies', 0, 0, 3, '🔵', [], [eff('shield', 2, 0.3)]),
      ability('mag_pull', 'Magnetic Pull', 'support', 'Disrupts enemy tech, reducing speed', 'mutant', 'all_enemies', 25, 0, 2, '⚡', [eff('freeze', 1, 0, 0.4)]),
      ability('mag_asteroid', 'Asteroid M', 'ultimate', 'Drops a massive metallic asteroid', 'mutant', 'all_enemies', 120, 0, 5, '☄️', [eff('stun', 1, 0, 0.3)]),
    ],
    unlockChapter: 3,
  },
  {
    id: 'venom', name: 'Venom', emoji: '🖤', universe: 'marvel', alignment: 'villain',
    powerType: 'strength', rarity: 'epic',
    description: 'Alien symbiote bonded to a host',
    baseStats: { maxHp: 210, attack: 78, defense: 55, speed: 65, critRate: 0.16, critDamage: 1.6 },
    abilities: [
      ability('ven_tendril', 'Symbiote Tendril', 'attack', 'Lashes out with razor tendrils', 'strength', 'single_enemy', 72, 0, 0, '🖤'),
      ability('ven_absorb', 'Symbiote Armor', 'defense', 'Hardens the symbiote for protection', 'strength', 'self', 0, 20, 2, '🛡️', [], [eff('shield', 2, 0.3), eff('regen', 2, 8)]),
      ability('ven_web', 'Symbiote Web', 'support', 'Ensnares an enemy in black webs', 'strength', 'single_enemy', 30, 0, 2, '🕸️', [eff('stun', 1, 0, 0.7)]),
      ability('ven_frenzy', 'Lethal Protector', 'ultimate', 'Goes berserk with full symbiote power', 'strength', 'all_enemies', 105, 0, 4, '😈', [eff('poison', 2, 6, 0.5)]),
    ],
    unlockChapter: 2,
  },
  {
    id: 'green_goblin', name: 'Green Goblin', emoji: '👺', universe: 'marvel', alignment: 'villain',
    powerType: 'tech', rarity: 'rare',
    description: 'Insane genius on a weaponized glider',
    baseStats: { maxHp: 165, attack: 72, defense: 48, speed: 75, critRate: 0.2, critDamage: 1.6 },
    abilities: [
      ability('gg_bomb', 'Pumpkin Bomb', 'attack', 'Throws an explosive pumpkin bomb', 'tech', 'single_enemy', 65, 0, 0, '🎃'),
      ability('gg_glider', 'Glider Evasion', 'defense', 'Swoops away on the glider', 'tech', 'self', 0, 0, 2, '🦇', [], [eff('haste', 2, 1.4), eff('invisible', 1, 0.3)]),
      ability('gg_gas', 'Goblin Gas', 'support', 'Releases a cloud of hallucinogenic gas', 'tech', 'all_enemies', 20, 0, 3, '💨', [eff('poison', 3, 5, 0.6)]),
      ability('gg_rampage', 'Goblin Rampage', 'ultimate', 'Full aerial bombardment', 'tech', 'all_enemies', 95, 0, 4, '💣', [eff('burn', 2, 8, 0.5)]),
    ],
    unlockChapter: 1,
  },
  {
    id: 'ultron', name: 'Ultron', emoji: '🤖', universe: 'marvel', alignment: 'villain',
    powerType: 'tech', rarity: 'epic',
    description: 'AI bent on human extinction',
    baseStats: { maxHp: 200, attack: 80, defense: 72, speed: 58, critRate: 0.12, critDamage: 1.6 },
    abilities: [
      ability('ul_beam', 'Concussion Beam', 'attack', 'Fires a concentrated energy beam', 'tech', 'single_enemy', 75, 0, 0, '🔴'),
      ability('ul_adapt', 'Adaptive Shield', 'defense', 'Reconfigures armor to adapt', 'tech', 'self', 0, 0, 2, '🔧', [], [eff('shield', 2, 0.35)]),
      ability('ul_drone', 'Drone Swarm', 'support', 'Sends a swarm of drones to attack', 'tech', 'all_enemies', 35, 0, 3, '🐝', [eff('burn', 2, 5, 0.4)]),
      ability('ul_extinction', 'Extinction Protocol', 'ultimate', 'Activates full offensive systems', 'tech', 'all_enemies', 115, 0, 5, '☢️', [eff('burn', 2, 8, 0.4), eff('stun', 1, 0, 0.3)]),
    ],
    unlockChapter: 4,
  },
  {
    id: 'hela', name: 'Hela', emoji: '💀', universe: 'marvel', alignment: 'villain',
    powerType: 'cosmic', rarity: 'epic',
    description: 'Goddess of Death, ruler of Hel',
    baseStats: { maxHp: 195, attack: 82, defense: 60, speed: 62, critRate: 0.16, critDamage: 1.7 },
    abilities: [
      ability('hela_blade', 'Necrosword', 'attack', 'Conjures deadly necroblades', 'cosmic', 'single_enemy', 76, 0, 0, '⚔️'),
      ability('hela_undead', 'Undead Legion', 'defense', 'Summons undead warriors as shields', 'cosmic', 'self', 0, 0, 3, '💀', [], [eff('shield', 2, 0.3), eff('regen', 2, 8)]),
      ability('hela_drain', 'Death Touch', 'support', 'Drains life force from an enemy', 'cosmic', 'single_enemy', 40, 20, 2, '☠️', [eff('poison', 2, 6, 0.7)]),
      ability('hela_ragnarok', 'Eternal Night', 'ultimate', 'Unleashes the power of death itself', 'cosmic', 'all_enemies', 110, 0, 4, '🌑', [eff('poison', 3, 8, 0.6)]),
    ],
    unlockChapter: 5,
  },
  {
    id: 'mystique', name: 'Mystique', emoji: '🔵', universe: 'marvel', alignment: 'villain',
    powerType: 'speed', rarity: 'rare',
    description: 'Shape-shifting master spy',
    baseStats: { maxHp: 155, attack: 65, defense: 50, speed: 80, critRate: 0.22, critDamage: 1.6 },
    abilities: [
      ability('mys_strike', 'Shifting Strike', 'attack', 'Attacks while changing form', 'speed', 'single_enemy', 58, 0, 0, '🔵'),
      ability('mys_disguise', 'Perfect Disguise', 'defense', 'Becomes invisible through disguise', 'speed', 'self', 0, 0, 2, '🎭', [], [eff('invisible', 2, 0.4)]),
      ability('mys_sabotage', 'Sabotage', 'support', 'Sabotages an enemy, poisoning them', 'speed', 'single_enemy', 25, 0, 2, '💉', [eff('poison', 3, 7, 0.8)]),
      ability('mys_assassinate', 'Assassination', 'ultimate', 'A perfectly planned lethal strike', 'speed', 'single_enemy', 130, 0, 4, '🗡️'),
    ],
    unlockChapter: 3,
  },
  {
    id: 'dormammu', name: 'Dormammu', emoji: '🔥', universe: 'marvel', alignment: 'villain',
    powerType: 'magic', rarity: 'legendary',
    description: 'Ruler of the Dark Dimension',
    baseStats: { maxHp: 240, attack: 90, defense: 65, speed: 42, critRate: 0.1, critDamage: 1.8 },
    abilities: [
      ability('dor_flame', 'Dark Flame', 'attack', 'Hurls dark dimension fire', 'magic', 'single_enemy', 82, 0, 0, '🔥'),
      ability('dor_dimension', 'Dark Shield', 'defense', 'Channels dark dimension energy for protection', 'magic', 'self', 0, 0, 3, '🌑', [], [eff('shield', 3, 0.35)]),
      ability('dor_drain', 'Soul Drain', 'support', 'Drains soul energy from all enemies', 'magic', 'all_enemies', 30, 15, 3, '👤', [eff('poison', 2, 5, 0.5)]),
      ability('dor_annihilation', 'Dark Dimension', 'ultimate', 'Opens a rift to the Dark Dimension', 'magic', 'all_enemies', 135, 0, 5, '🌀', [eff('burn', 3, 10, 0.6), eff('freeze', 1, 0, 0.3)]),
    ],
    unlockChapter: 6,
  },

  // ====== DC HEROES ======
  {
    id: 'superman', name: 'Superman', emoji: '🦸', universe: 'dc', alignment: 'hero',
    powerType: 'cosmic', rarity: 'legendary',
    description: 'The Man of Steel, last son of Krypton',
    baseStats: { maxHp: 250, attack: 88, defense: 78, speed: 65, critRate: 0.1, critDamage: 1.7 },
    abilities: [
      ability('sup_punch', 'Super Punch', 'attack', 'A punch with the force of a freight train', 'cosmic', 'single_enemy', 82, 0, 0, '👊'),
      ability('sup_steel', 'Man of Steel', 'defense', 'Hardens body to near-invulnerable state', 'cosmic', 'self', 0, 0, 3, '🛡️', [], [eff('shield', 3, 0.4)]),
      ability('sup_vision', 'Heat Vision', 'support', 'Burns enemies with laser eyes', 'cosmic', 'all_enemies', 40, 0, 2, '👁️', [eff('burn', 2, 8, 0.5)]),
      ability('sup_solar', 'Solar Flare', 'ultimate', 'Releases stored solar energy in a massive blast', 'cosmic', 'all_enemies', 125, 0, 5, '☀️', [eff('burn', 2, 12, 0.6)]),
    ],
    unlockChapter: 0,
  },
  {
    id: 'batman', name: 'Batman', emoji: '🦇', universe: 'dc', alignment: 'hero',
    powerType: 'tech', rarity: 'epic',
    description: 'The Dark Knight, world\'s greatest detective',
    baseStats: { maxHp: 175, attack: 70, defense: 68, speed: 72, critRate: 0.2, critDamage: 1.7 },
    abilities: [
      ability('bat_strike', 'Batarang Strike', 'attack', 'Throws precision batarangs', 'tech', 'single_enemy', 65, 0, 0, '🦇'),
      ability('bat_smoke', 'Smoke Bomb', 'defense', 'Disappears in a cloud of smoke', 'tech', 'self', 0, 0, 2, '💨', [], [eff('invisible', 2, 0.4)]),
      ability('bat_analyze', 'Detective Analysis', 'support', 'Finds enemy weakness, boosting team crit', 'tech', 'all_allies', 0, 0, 3, '🔍', [], [eff('haste', 2, 1.3)]),
      ability('bat_fear', 'Fear Toxin Counter', 'ultimate', 'Uses fear against all enemies', 'tech', 'all_enemies', 95, 0, 4, '😱', [eff('stun', 1, 0, 0.5), eff('poison', 2, 5, 0.4)]),
    ],
    unlockChapter: 0,
  },
  {
    id: 'wonder_woman', name: 'Wonder Woman', emoji: '⚔️', universe: 'dc', alignment: 'hero',
    powerType: 'strength', rarity: 'legendary',
    description: 'Amazon warrior princess of Themyscira',
    baseStats: { maxHp: 210, attack: 82, defense: 72, speed: 62, critRate: 0.14, critDamage: 1.7 },
    abilities: [
      ability('ww_sword', 'Sword of Athena', 'attack', 'Strikes with the god-killer sword', 'strength', 'single_enemy', 78, 0, 0, '⚔️'),
      ability('ww_bracelet', 'Bracelet Block', 'defense', 'Deflects attacks with divine bracelets', 'strength', 'all_allies', 0, 0, 3, '✨', [], [eff('shield', 2, 0.3)]),
      ability('ww_lasso', 'Lasso of Truth', 'support', 'Binds an enemy, removing their buffs', 'strength', 'single_enemy', 35, 0, 2, '🪢', [eff('stun', 1, 0, 0.7)]),
      ability('ww_olympus', 'Wrath of Olympus', 'ultimate', 'Channels the power of the Greek gods', 'strength', 'all_enemies', 110, 0, 4, '⚡', [eff('burn', 2, 8, 0.4)]),
    ],
    unlockChapter: 0,
  },
  {
    id: 'flash', name: 'The Flash', emoji: '⚡', universe: 'dc', alignment: 'hero',
    powerType: 'speed', rarity: 'epic',
    description: 'The fastest man alive, speedster of Central City',
    baseStats: { maxHp: 145, attack: 68, defense: 42, speed: 98, critRate: 0.22, critDamage: 1.6 },
    abilities: [
      ability('fl_punch', 'Speed Punch', 'attack', 'Supersonic punch barrage', 'speed', 'single_enemy', 62, 0, 0, '👊'),
      ability('fl_phase', 'Phase Shift', 'defense', 'Vibrates molecules to phase through attacks', 'speed', 'self', 0, 0, 2, '💨', [], [eff('invisible', 1, 0.5)]),
      ability('fl_time', 'Speed Steal', 'support', 'Steals speed from enemies', 'speed', 'all_enemies', 0, 0, 3, '⏰', [eff('freeze', 1, 0, 0.4)], [eff('haste', 2, 1.5)]),
      ability('fl_infinite', 'Infinite Mass Punch', 'ultimate', 'Accelerates to near-light speed for one devastating punch', 'speed', 'single_enemy', 150, 0, 5, '💫', [eff('stun', 1, 0, 0.6)]),
    ],
    unlockChapter: 1,
  },
  {
    id: 'green_lantern', name: 'Green Lantern', emoji: '💚', universe: 'dc', alignment: 'hero',
    powerType: 'cosmic', rarity: 'epic',
    description: 'Willpower-fueled ring bearer of sector 2814',
    baseStats: { maxHp: 180, attack: 76, defense: 62, speed: 58, critRate: 0.14, critDamage: 1.6 },
    abilities: [
      ability('gl_construct', 'Construct Hammer', 'attack', 'Creates a massive green hammer', 'cosmic', 'single_enemy', 72, 0, 0, '🔨'),
      ability('gl_shield', 'Ring Shield', 'defense', 'Creates an energy dome shield', 'cosmic', 'all_allies', 0, 0, 3, '🟢', [], [eff('shield', 2, 0.3)]),
      ability('gl_chain', 'Construct Chain', 'support', 'Binds enemies in green chains', 'cosmic', 'single_enemy', 30, 0, 2, '⛓️', [eff('stun', 1, 0, 0.6)]),
      ability('gl_beam', 'Will Cannon', 'ultimate', 'Channels maximum willpower into a devastating beam', 'cosmic', 'all_enemies', 105, 0, 4, '💚', [eff('burn', 2, 7, 0.5)]),
    ],
    unlockChapter: 2,
  },
  {
    id: 'aquaman', name: 'Aquaman', emoji: '🔱', universe: 'dc', alignment: 'hero',
    powerType: 'strength', rarity: 'rare',
    description: 'King of Atlantis, ruler of the seas',
    baseStats: { maxHp: 205, attack: 74, defense: 65, speed: 55, critRate: 0.12, critDamage: 1.5 },
    abilities: [
      ability('aq_trident', 'Trident Strike', 'attack', 'Strikes with the royal trident', 'strength', 'single_enemy', 70, 0, 0, '🔱'),
      ability('aq_tidal', 'Tidal Shield', 'defense', 'Summons a wall of water for defense', 'strength', 'self', 0, 0, 2, '🌊', [], [eff('shield', 2, 0.3)]),
      ability('aq_summon', 'Ocean\'s Call', 'support', 'Summons sea creatures to attack', 'strength', 'all_enemies', 35, 0, 3, '🐋', [eff('freeze', 1, 0, 0.3)]),
      ability('aq_tsunami', 'Tsunami', 'ultimate', 'Unleashes a massive tidal wave', 'strength', 'all_enemies', 100, 0, 4, '🌊', [eff('freeze', 1, 0, 0.4), eff('stun', 1, 0, 0.3)]),
    ],
    unlockChapter: 3,
  },
  {
    id: 'martian_manhunter', name: 'Martian Manhunter', emoji: '👽', universe: 'dc', alignment: 'hero',
    powerType: 'magic', rarity: 'epic',
    description: 'Last Martian with telepathic and shape-shifting powers',
    baseStats: { maxHp: 190, attack: 75, defense: 68, speed: 58, critRate: 0.14, critDamage: 1.6 },
    abilities: [
      ability('mm_blast', 'Psychic Blast', 'attack', 'Devastating telepathic attack', 'magic', 'single_enemy', 72, 0, 0, '🧠'),
      ability('mm_phase', 'Phase Through', 'defense', 'Becomes intangible', 'magic', 'self', 0, 0, 2, '👻', [], [eff('invisible', 2, 0.4)]),
      ability('mm_telepathy', 'Telepathic Link', 'support', 'Boosts team coordination telepathically', 'magic', 'all_allies', 0, 0, 3, '🔗', [], [eff('haste', 2, 1.3)]),
      ability('mm_mindbreak', 'Mind Crush', 'ultimate', 'Overwhelms all enemies psychically', 'magic', 'all_enemies', 105, 0, 4, '💥', [eff('stun', 1, 0, 0.5)]),
    ],
    unlockChapter: 4,
  },
  {
    id: 'cyborg', name: 'Cyborg', emoji: '🦾', universe: 'dc', alignment: 'hero',
    powerType: 'tech', rarity: 'rare',
    description: 'Half human, half machine, all hero',
    baseStats: { maxHp: 185, attack: 70, defense: 70, speed: 52, critRate: 0.12, critDamage: 1.5 },
    abilities: [
      ability('cy_cannon', 'Sonic Cannon', 'attack', 'Fires a concentrated sonic blast', 'tech', 'single_enemy', 68, 0, 0, '📡'),
      ability('cy_repair', 'Self-Repair', 'defense', 'Activates nano-repair systems', 'tech', 'self', 0, 30, 3, '🔧', [], [eff('regen', 3, 12)]),
      ability('cy_hack', 'System Hack', 'support', 'Hacks into enemy systems', 'tech', 'single_enemy', 20, 0, 2, '💻', [eff('stun', 1, 0, 0.6)]),
      ability('cy_boom', 'Boom Tube', 'ultimate', 'Opens a Boom Tube that blasts all enemies', 'tech', 'all_enemies', 100, 0, 4, '🌀', [eff('burn', 2, 8, 0.4)]),
    ],
    unlockChapter: 2,
  },

  // ====== DC VILLAINS ======
  {
    id: 'joker', name: 'The Joker', emoji: '🃏', universe: 'dc', alignment: 'villain',
    powerType: 'speed', rarity: 'epic',
    description: 'The Clown Prince of Crime, agent of chaos',
    baseStats: { maxHp: 155, attack: 72, defense: 42, speed: 78, critRate: 0.25, critDamage: 1.8 },
    abilities: [
      ability('jk_acid', 'Acid Flower', 'attack', 'Sprays corrosive acid from a lapel flower', 'speed', 'single_enemy', 62, 0, 0, '🌸'),
      ability('jk_laugh', 'Laughing Gas', 'defense', 'Releases incapacitating gas', 'speed', 'all_enemies', 0, 0, 3, '😂', [eff('poison', 2, 5, 0.5)]),
      ability('jk_trick', 'Card Trick', 'support', 'Throws razor-sharp playing cards', 'speed', 'single_enemy', 45, 0, 2, '🃏', [eff('burn', 2, 5, 0.5)]),
      ability('jk_chaos', 'Chaos Bomb', 'ultimate', 'Plants explosive surprises everywhere', 'speed', 'all_enemies', 105, 0, 4, '💣', [eff('burn', 2, 8, 0.5), eff('poison', 2, 5, 0.4)]),
    ],
    unlockChapter: 1,
  },
  {
    id: 'darkseid', name: 'Darkseid', emoji: '👁️', universe: 'dc', alignment: 'villain',
    powerType: 'cosmic', rarity: 'legendary',
    description: 'Ruler of Apokolips, seeker of the Anti-Life Equation',
    baseStats: { maxHp: 270, attack: 94, defense: 80, speed: 40, critRate: 0.1, critDamage: 1.9 },
    abilities: [
      ability('dk_fist', 'Apokolips Fist', 'attack', 'Strikes with the power of a new god', 'cosmic', 'single_enemy', 88, 0, 0, '👊'),
      ability('dk_armor', 'God Armor', 'defense', 'Channels the power of Apokolips', 'cosmic', 'self', 0, 0, 3, '🛡️', [], [eff('shield', 3, 0.4)]),
      ability('dk_minions', 'Parademon Swarm', 'support', 'Sends parademons to overwhelm', 'cosmic', 'all_enemies', 35, 0, 2, '🦇', [eff('burn', 2, 5, 0.4)]),
      ability('dk_omega', 'Omega Beams', 'ultimate', 'Fires the unavoidable Omega Beams', 'cosmic', 'all_enemies', 140, 0, 5, '👁️', [eff('burn', 3, 10, 0.6)]),
    ],
    unlockChapter: 6,
  },
  {
    id: 'lex_luthor', name: 'Lex Luthor', emoji: '🧪', universe: 'dc', alignment: 'villain',
    powerType: 'tech', rarity: 'epic',
    description: 'Genius billionaire with a war suit powered by kryptonite',
    baseStats: { maxHp: 190, attack: 76, defense: 70, speed: 54, critRate: 0.14, critDamage: 1.6 },
    abilities: [
      ability('ll_blast', 'War Suit Blast', 'attack', 'Fires from the kryptonite-powered suit', 'tech', 'single_enemy', 70, 0, 0, '🔫'),
      ability('ll_shield', 'Force Field', 'defense', 'Activates personal force field', 'tech', 'self', 0, 0, 2, '🟣', [], [eff('shield', 2, 0.35)]),
      ability('ll_drone', 'LexCorp Drones', 'support', 'Deploys attack drones', 'tech', 'all_enemies', 30, 0, 3, '🛸', [eff('burn', 2, 5, 0.4)]),
      ability('ll_kryptonite', 'Kryptonite Cannon', 'ultimate', 'Fires concentrated kryptonite energy', 'tech', 'single_enemy', 135, 0, 4, '💚', [eff('poison', 3, 8, 0.7)]),
    ],
    unlockChapter: 3,
  },
  {
    id: 'sinestro', name: 'Sinestro', emoji: '💛', universe: 'dc', alignment: 'villain',
    powerType: 'cosmic', rarity: 'epic',
    description: 'Fear-powered Yellow Lantern Corps leader',
    baseStats: { maxHp: 178, attack: 78, defense: 58, speed: 62, critRate: 0.16, critDamage: 1.7 },
    abilities: [
      ability('sin_construct', 'Fear Construct', 'attack', 'Creates a terrifying yellow construct', 'cosmic', 'single_enemy', 72, 0, 0, '💛'),
      ability('sin_shield', 'Fear Shield', 'defense', 'Creates a fear-powered barrier', 'cosmic', 'all_allies', 0, 0, 3, '🟡', [], [eff('shield', 2, 0.28)]),
      ability('sin_terror', 'Instill Fear', 'support', 'Projects pure terror into enemies', 'cosmic', 'all_enemies', 0, 0, 2, '😱', [eff('freeze', 1, 0, 0.4)]),
      ability('sin_doom', 'Parallax Beam', 'ultimate', 'Channels the fear entity Parallax', 'cosmic', 'all_enemies', 108, 0, 4, '😈', [eff('stun', 1, 0, 0.4), eff('burn', 2, 7, 0.5)]),
    ],
    unlockChapter: 4,
  },
  {
    id: 'harley_quinn', name: 'Harley Quinn', emoji: '🎪', universe: 'dc', alignment: 'villain',
    powerType: 'speed', rarity: 'rare',
    description: 'Chaos incarnate, former psychiatrist turned villain',
    baseStats: { maxHp: 150, attack: 65, defense: 45, speed: 82, critRate: 0.24, critDamage: 1.7 },
    abilities: [
      ability('hq_mallet', 'Mallet Smash', 'attack', 'Swings an oversized mallet', 'speed', 'single_enemy', 60, 0, 0, '🔨'),
      ability('hq_cartwheel', 'Acrobatic Dodge', 'defense', 'Cartwheels away from danger', 'speed', 'self', 0, 0, 2, '🤸', [], [eff('haste', 2, 1.4), eff('invisible', 1, 0.3)]),
      ability('hq_confetti', 'Confetti Bomb', 'support', 'Throws a bomb filled with razor confetti', 'speed', 'all_enemies', 25, 0, 2, '🎊', [eff('burn', 2, 5, 0.5)]),
      ability('hq_rampage', 'Puddin\' Rampage', 'ultimate', 'Goes on a wild rampage with everything she has', 'speed', 'all_enemies', 95, 0, 4, '💥', [eff('stun', 1, 0, 0.4), eff('poison', 2, 5, 0.4)]),
    ],
    unlockChapter: 1,
  },
  {
    id: 'deathstroke', name: 'Deathstroke', emoji: '🎯', universe: 'dc', alignment: 'villain',
    powerType: 'strength', rarity: 'epic',
    description: 'World\'s deadliest assassin with enhanced abilities',
    baseStats: { maxHp: 188, attack: 80, defense: 62, speed: 70, critRate: 0.22, critDamage: 1.8 },
    abilities: [
      ability('ds_sword', 'Promethium Blade', 'attack', 'Slashes with his indestructible sword', 'strength', 'single_enemy', 74, 0, 0, '⚔️'),
      ability('ds_counter', 'Tactical Counter', 'defense', 'Prepares to counter incoming attacks', 'strength', 'self', 0, 0, 2, '🛡️', [], [eff('shield', 1, 0.4), eff('enrage', 2, 1.3)]),
      ability('ds_gunfire', 'Suppressive Fire', 'support', 'Fires at all enemies with dual pistols', 'strength', 'all_enemies', 30, 0, 2, '🔫', [eff('burn', 1, 4, 0.4)]),
      ability('ds_execute', 'Termination', 'ultimate', 'A precisely calculated finishing strike', 'strength', 'single_enemy', 140, 0, 4, '💀', [eff('poison', 2, 8, 0.6)]),
    ],
    unlockChapter: 3,
  },
  {
    id: 'poison_ivy', name: 'Poison Ivy', emoji: '🌿', universe: 'dc', alignment: 'villain',
    powerType: 'magic', rarity: 'rare',
    description: 'Eco-terrorist with power over all plant life',
    baseStats: { maxHp: 158, attack: 70, defense: 52, speed: 58, critRate: 0.14, critDamage: 1.5 },
    abilities: [
      ability('pi_vine', 'Vine Whip', 'attack', 'Lashes out with thorned vines', 'magic', 'single_enemy', 60, 0, 0, '🌿'),
      ability('pi_heal', 'Photosynthesis', 'defense', 'Heals using plant energy', 'magic', 'all_allies', 0, 25, 3, '🌸', [], [eff('regen', 2, 10)]),
      ability('pi_spore', 'Toxic Spores', 'support', 'Releases clouds of poisonous spores', 'magic', 'all_enemies', 15, 0, 2, '☠️', [eff('poison', 3, 7, 0.7)]),
      ability('pi_garden', 'Overgrowth', 'ultimate', 'Unleashes a massive surge of deadly plant growth', 'magic', 'all_enemies', 90, 0, 4, '🌳', [eff('poison', 3, 8, 0.6), eff('stun', 1, 0, 0.3)]),
    ],
    unlockChapter: 2,
  },
  {
    id: 'bane', name: 'Bane', emoji: '💪', universe: 'dc', alignment: 'villain',
    powerType: 'strength', rarity: 'rare',
    description: 'The man who broke the Bat, enhanced by Venom',
    baseStats: { maxHp: 230, attack: 82, defense: 65, speed: 40, critRate: 0.1, critDamage: 1.6 },
    abilities: [
      ability('bn_punch', 'Venom Punch', 'attack', 'Devastating enhanced punch', 'strength', 'single_enemy', 76, 0, 0, '👊'),
      ability('bn_venom', 'Venom Boost', 'defense', 'Injects Venom compound for power', 'strength', 'self', 0, 0, 3, '💉', [], [eff('enrage', 3, 1.5), eff('shield', 2, 0.2)]),
      ability('bn_grab', 'Bear Grab', 'support', 'Grabs and crushes an enemy', 'strength', 'single_enemy', 40, 0, 2, '🐻', [eff('stun', 1, 0, 0.7)]),
      ability('bn_break', 'Back Breaker', 'ultimate', 'The iconic spine-breaking move', 'strength', 'single_enemy', 145, 0, 4, '💀', [eff('stun', 2, 0, 0.5)]),
    ],
    unlockChapter: 4,
  },
  {
    id: 'reverse_flash', name: 'Reverse-Flash', emoji: '⚡', universe: 'dc', alignment: 'villain',
    powerType: 'speed', rarity: 'legendary',
    description: 'Speed Force negative, Barry Allen\'s nemesis from the future',
    baseStats: { maxHp: 148, attack: 74, defense: 40, speed: 96, critRate: 0.24, critDamage: 1.8 },
    abilities: [
      ability('rf_vibrate', 'Vibrating Strike', 'attack', 'Vibrates hand through an enemy', 'speed', 'single_enemy', 68, 0, 0, '👋'),
      ability('rf_phase', 'Negative Phase', 'defense', 'Phases out of reality briefly', 'speed', 'self', 0, 0, 2, '💨', [], [eff('invisible', 1, 0.5)]),
      ability('rf_time', 'Time Remnant', 'support', 'Creates a time remnant to confuse', 'speed', 'all_enemies', 0, 0, 3, '⏰', [eff('freeze', 1, 0, 0.5)], [eff('haste', 2, 1.5)]),
      ability('rf_negative', 'Negative Speed Force', 'ultimate', 'Unleashes the full negative Speed Force', 'speed', 'all_enemies', 115, 0, 5, '🔴', [eff('burn', 2, 8, 0.5), eff('freeze', 1, 0, 0.4)]),
    ],
    unlockChapter: 5,
  },
  {
    id: 'black_adam', name: 'Black Adam', emoji: '⚡', universe: 'dc', alignment: 'villain',
    powerType: 'magic', rarity: 'legendary',
    description: 'Ancient Egyptian anti-hero with the power of Shazam',
    baseStats: { maxHp: 240, attack: 90, defense: 72, speed: 58, critRate: 0.12, critDamage: 1.8 },
    abilities: [
      ability('ba_lightning', 'Shazam Lightning', 'attack', 'Calls down divine lightning', 'magic', 'single_enemy', 82, 0, 0, '⚡'),
      ability('ba_invuln', 'Stamina of Shu', 'defense', 'Channels divine invulnerability', 'magic', 'self', 0, 0, 3, '✨', [], [eff('shield', 3, 0.35), eff('regen', 2, 10)]),
      ability('ba_storm', 'Thunder Storm', 'support', 'Creates a devastating storm', 'magic', 'all_enemies', 40, 0, 2, '🌩️', [eff('stun', 1, 0, 0.4)]),
      ability('ba_wrath', 'Wrath of Aton', 'ultimate', 'Channels the full wrath of the Egyptian gods', 'magic', 'all_enemies', 125, 0, 5, '☀️', [eff('burn', 3, 10, 0.6)]),
    ],
    unlockChapter: 5,
  },
];

export const HEROES: readonly HeroDef[] = HEROES_ARRAY;
export const HERO_MAP: ReadonlyMap<string, HeroDef> = new Map(HEROES_ARRAY.map(h => [h.id, h]));

// ---------------------------------------------------------------------------
// TYPE ADVANTAGE SYSTEM: Cosmic > Magic > Tech > Mutant > Strength > Speed > Cosmic
// ---------------------------------------------------------------------------

const TYPE_WHEEL: PowerType[] = ['cosmic', 'magic', 'tech', 'mutant', 'strength', 'speed'];

function buildTypeAdvantageMap(): ReadonlyMap<string, TypeAdvantage> {
  const map = new Map<string, TypeAdvantage>();
  for (let i = 0; i < TYPE_WHEEL.length; i++) {
    const attacker = TYPE_WHEEL[i];
    for (let j = 0; j < TYPE_WHEEL.length; j++) {
      const defender = TYPE_WHEEL[j];
      const key = `${attacker}:${defender}`;
      if (i === j) {
        map.set(key, { multiplier: 1.0, label: 'normal' });
      } else if ((i + 1) % TYPE_WHEEL.length === j) {
        // attacker beats next in wheel
        map.set(key, { multiplier: 1.5, label: 'super_effective' });
      } else if ((j + 1) % TYPE_WHEEL.length === i) {
        // defender beats attacker (reverse)
        map.set(key, { multiplier: 0.75, label: 'resisted' });
      } else {
        map.set(key, { multiplier: 1.0, label: 'normal' });
      }
    }
  }
  return map;
}

export const TYPE_ADVANTAGE_MAP: ReadonlyMap<string, TypeAdvantage> = buildTypeAdvantageMap();

// ---------------------------------------------------------------------------
// SYNERGY DEFINITIONS
// ---------------------------------------------------------------------------

export const SYNERGIES: readonly SynergyDef[] = [
  { type: 'universe_marvel', name: 'Marvel Alliance', description: '3+ Marvel heroes: +10% ATK', requiredCount: 3, attackBonus: 0.1, defenseBonus: 0, speedBonus: 0, hpBonus: 0 },
  { type: 'universe_dc', name: 'DC Alliance', description: '3+ DC heroes: +10% DEF', requiredCount: 3, attackBonus: 0, defenseBonus: 0.1, speedBonus: 0, hpBonus: 0 },
  { type: 'all_heroes', name: 'Heroic Unity', description: 'All heroes: +8% HP', requiredCount: 4, attackBonus: 0, defenseBonus: 0, speedBonus: 0, hpBonus: 0.08 },
  { type: 'all_villains', name: 'Sinister Six', description: 'All villains: +12% ATK', requiredCount: 4, attackBonus: 0.12, defenseBonus: 0, speedBonus: 0, hpBonus: 0 },
  { type: 'anti_hero', name: 'Anti-Hero', description: 'Mix of heroes and villains: +6% SPD, +6% ATK', requiredCount: 2, attackBonus: 0.06, defenseBonus: 0, speedBonus: 0.06, hpBonus: 0 },
  { type: 'power_type_match', name: 'Power Resonance', description: '3+ same power type: +8% ATK, +5% DEF', requiredCount: 3, attackBonus: 0.08, defenseBonus: 0.05, speedBonus: 0, hpBonus: 0 },
];

// ---------------------------------------------------------------------------
// CAMPAIGN CHAPTERS (10 chapters)
// ---------------------------------------------------------------------------

export const CHAPTERS: readonly ChapterDef[] = [
  {
    id: 1, name: 'Streets of Gotham', description: 'Petty criminals threaten Gotham City.',
    difficulty: 'normal', backgroundTheme: 'city_night', bossName: null,
    enemyTeam: [
      { heroId: 'harley_quinn', level: 1, isBoss: false },
      { heroId: 'green_goblin', level: 1, isBoss: false },
    ],
    rewards: { xp: 50, unlockedHeroIds: ['wolverine', 'flash'] },
  },
  {
    id: 2, name: 'Revenge of the Tricksters', description: 'Loki and Joker team up for chaos.',
    difficulty: 'normal', backgroundTheme: 'carnival', bossName: 'Loki',
    enemyTeam: [
      { heroId: 'loki', level: 3, isBoss: true },
      { heroId: 'joker', level: 2, isBoss: false },
      { heroId: 'harley_quinn', level: 2, isBoss: false },
    ],
    rewards: { xp: 80, unlockedHeroIds: ['green_lantern', 'cyborg', 'black_panther'] },
  },
  {
    id: 3, name: 'The Symbiote Invasion', description: 'Venom leads a symbiote assault.',
    difficulty: 'normal', backgroundTheme: 'dark_lab', bossName: 'Venom',
    enemyTeam: [
      { heroId: 'venom', level: 4, isBoss: true },
      { heroId: 'poison_ivy', level: 3, isBoss: false },
      { heroId: 'mystique', level: 3, isBoss: false },
    ],
    rewards: { xp: 120, unlockedHeroIds: ['scarlet_witch', 'venom', 'poison_ivy'] },
  },
  {
    id: 4, name: 'Mutant Uprising', description: 'Magneto rallies mutants against humanity.',
    difficulty: 'hard', backgroundTheme: 'ruined_city', bossName: 'Magneto',
    enemyTeam: [
      { heroId: 'magneto', level: 5, isBoss: true },
      { heroId: 'mystique', level: 4, isBoss: false },
      { heroId: 'deathstroke', level: 4, isBoss: false },
    ],
    rewards: { xp: 160, unlockedHeroIds: ['magneto', 'lex_luthor', 'deathstroke', 'aquaman', 'hulk'] },
  },
  {
    id: 5, name: 'Rise of the Machines', description: 'Ultron and Lex Luthor forge an alliance.',
    difficulty: 'hard', backgroundTheme: 'tech_fortress', bossName: 'Ultron',
    enemyTeam: [
      { heroId: 'ultron', level: 6, isBoss: true },
      { heroId: 'lex_luthor', level: 5, isBoss: false },
      { heroId: 'green_goblin', level: 5, isBoss: false },
    ],
    rewards: { xp: 200, unlockedHeroIds: ['ultron', 'doctor_strange', 'martian_manhunter', 'sinestro'] },
  },
  {
    id: 6, name: 'Fear Incarnate', description: 'Sinestro and Bane spread terror across dimensions.',
    difficulty: 'hard', backgroundTheme: 'fear_dimension', bossName: 'Sinestro',
    enemyTeam: [
      { heroId: 'sinestro', level: 7, isBoss: true },
      { heroId: 'bane', level: 6, isBoss: false },
      { heroId: 'deathstroke', level: 6, isBoss: false },
      { heroId: 'harley_quinn', level: 5, isBoss: false },
    ],
    rewards: { xp: 250, unlockedHeroIds: ['bane'] },
  },
  {
    id: 7, name: 'The Dark Dimension', description: 'Dormammu threatens to consume Earth.',
    difficulty: 'nightmare', backgroundTheme: 'dark_dimension', bossName: 'Dormammu',
    enemyTeam: [
      { heroId: 'dormammu', level: 8, isBoss: true },
      { heroId: 'hela', level: 7, isBoss: false },
      { heroId: 'loki', level: 7, isBoss: false },
    ],
    rewards: { xp: 300, unlockedHeroIds: ['dormammu', 'hela', 'darkseid'] },
  },
  {
    id: 8, name: 'Cosmic War', description: 'Thanos and Darkseid converge on Earth.',
    difficulty: 'nightmare', backgroundTheme: 'space', bossName: 'Thanos',
    enemyTeam: [
      { heroId: 'thanos', level: 9, isBoss: true },
      { heroId: 'hela', level: 8, isBoss: false },
      { heroId: 'sinestro', level: 8, isBoss: false },
      { heroId: 'ultron', level: 7, isBoss: false },
    ],
    rewards: { xp: 400, unlockedHeroIds: ['thanos', 'reverse_flash', 'black_adam'] },
  },
  {
    id: 9, name: 'The Anti-Life Equation', description: 'Darkseid has found the Anti-Life Equation.',
    difficulty: 'nightmare', backgroundTheme: 'apokolips', bossName: 'Darkseid',
    enemyTeam: [
      { heroId: 'darkseid', level: 10, isBoss: true },
      { heroId: 'reverse_flash', level: 9, isBoss: false },
      { heroId: 'black_adam', level: 9, isBoss: false },
      { heroId: 'dormammu', level: 8, isBoss: false },
    ],
    rewards: { xp: 500, unlockedHeroIds: [] },
  },
  {
    id: 10, name: 'Endgame: Multiverse Collapse', description: 'Every villain unites for the final battle.',
    difficulty: 'nightmare', backgroundTheme: 'multiverse', bossName: 'Darkseid & Thanos',
    enemyTeam: [
      { heroId: 'darkseid', level: 12, isBoss: true },
      { heroId: 'thanos', level: 11, isBoss: true },
      { heroId: 'dormammu', level: 10, isBoss: false },
      { heroId: 'reverse_flash', level: 10, isBoss: false },
    ],
    rewards: { xp: 750, unlockedHeroIds: [] },
  },
];

// ---------------------------------------------------------------------------
// XP TABLE (cumulative XP needed for each level, max level 30)
// ---------------------------------------------------------------------------

function buildXPTable(maxLevel: number): readonly number[] {
  const table: number[] = [0]; // level 1 = 0 XP
  for (let i = 1; i < maxLevel; i++) {
    table.push(Math.floor(50 * Math.pow(i, 1.8)));
  }
  return table;
}

export const XP_TABLE: readonly number[] = buildXPTable(30);

// ---------------------------------------------------------------------------
// TUNING CONSTANTS
// ---------------------------------------------------------------------------

export const MAX_TEAM_SIZE = 4;
export const MAX_LEVEL = 30;
export const BASE_CRIT_MULTIPLIER = 1.5;
export const MISS_CHANCE_BASE = 0.05;
export const LEVEL_STAT_MULTIPLIER = 0.04; // 4% per level

// ---------------------------------------------------------------------------
// UI CONSTANTS
// ---------------------------------------------------------------------------

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.7,
  sfxVolume: 0.8,
  animationSpeed: 'normal',
  autoSave: true,
  showDamageNumbers: true,
  screenShake: true,
};

export const RARITY_COLORS: Record<import('./types.js').Rarity, string> = {
  common: '#b0b0b0',
  rare: '#4a9eff',
  epic: '#a855f7',
  legendary: '#ffd700',
};

export const POWER_TYPE_COLORS: Record<PowerType, string> = {
  cosmic: '#a855f7',
  magic: '#ef4444',
  tech: '#3b82f6',
  mutant: '#22c55e',
  strength: '#f97316',
  speed: '#eab308',
};

export const SEVERITY_COLORS: Record<import('./types.js').LogSeverity, string> = {
  damage: '#ef4444',
  heal: '#22c55e',
  buff: '#3b82f6',
  debuff: '#a855f7',
  info: '#94a3b8',
  critical: '#ffd700',
  miss: '#6b7280',
  system: '#e0e0e0',
};

export const ANIMATION_SPEEDS: Record<import('./types.js').GameSettings['animationSpeed'], number> = {
  slow: 1.5,
  normal: 1.0,
  fast: 0.5,
};

// ---------------------------------------------------------------------------
// SAVE
// ---------------------------------------------------------------------------

export const SAVE_VERSION = 1;

// ---------------------------------------------------------------------------
// Aggregate export for type checking
// ---------------------------------------------------------------------------

export const GAME_CONSTANTS: GameConstants = {
  HEROES,
  HERO_MAP,
  STATUS_EFFECTS,
  SYNERGIES,
  CHAPTERS,
  TYPE_ADVANTAGE_MAP,
  XP_TABLE,
  MAX_TEAM_SIZE,
  MAX_LEVEL,
  BASE_CRIT_MULTIPLIER,
  MISS_CHANCE_BASE,
  LEVEL_STAT_MULTIPLIER,
  DEFAULT_SETTINGS,
  SAVE_VERSION,
  RARITY_COLORS,
  POWER_TYPE_COLORS,
  SEVERITY_COLORS,
  ANIMATION_SPEEDS,
};
