// ============================================================================
// HERO CLASH v2 — IMMUTABLE TYPE CONTRACT
// ============================================================================
// This file defines ALL types for the entire game. Workers MUST NOT modify it.
// Every module imports from here. No inline types, no ad-hoc interfaces.
// ============================================================================

// ---------------------------------------------------------------------------
// 1. ENUMS & LITERAL UNIONS
// ---------------------------------------------------------------------------

/** The six power types forming the advantage wheel:
 *  Cosmic > Magic > Tech > Mutant > Strength > Speed > Cosmic */
export type PowerType = 'cosmic' | 'magic' | 'tech' | 'mutant' | 'strength' | 'speed';

/** Universe origin */
export type Universe = 'marvel' | 'dc';

/** Alignment within a universe */
export type Alignment = 'hero' | 'villain';

/** Rarity tiers — affects stat scaling and border colors */
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

/** Ability targeting categories */
export type TargetType = 'single_enemy' | 'all_enemies' | 'self' | 'single_ally' | 'all_allies';

/** Ability categories */
export type AbilityCategory = 'attack' | 'defense' | 'support' | 'ultimate';

/** Status effect identifiers */
export type StatusEffectId =
  | 'burn'
  | 'freeze'
  | 'stun'
  | 'poison'
  | 'shield'
  | 'regen'
  | 'haste'
  | 'enrage'
  | 'invisible';

/** High-level game screens */
export type ScreenId =
  | 'main_menu'
  | 'team_select'
  | 'collection'
  | 'campaign_map'
  | 'battle'
  | 'battle_reward'
  | 'settings';

/** Battle phases within a turn */
export type BattlePhase =
  | 'player_turn'
  | 'ability_select'
  | 'target_select'
  | 'animation'
  | 'enemy_turn'
  | 'round_end'
  | 'victory'
  | 'defeat';

/** Terminal battle outcome */
export type BattleOutcome = 'victory' | 'defeat' | 'flee';

/** Synergy categories */
export type SynergyType =
  | 'universe_marvel'
  | 'universe_dc'
  | 'all_heroes'
  | 'all_villains'
  | 'anti_hero'
  | 'power_type_match';

/** Campaign difficulty modifiers */
export type DifficultyTier = 'normal' | 'hard' | 'nightmare';

/** Log entry severity for the battle log */
export type LogSeverity = 'damage' | 'heal' | 'buff' | 'debuff' | 'info' | 'critical' | 'miss' | 'system';

/** Damage result classification */
export type HitType = 'normal' | 'critical' | 'miss' | 'resisted' | 'super_effective';

/** Animation event types for the UI layer */
export type AnimationEventType =
  | 'damage_number'
  | 'heal_number'
  | 'status_apply'
  | 'status_expire'
  | 'screen_shake'
  | 'ability_flash'
  | 'death'
  | 'level_up';

/** Save slot identifiers */
export type SaveSlotId = 'auto' | 'slot1' | 'slot2' | 'slot3';

// ---------------------------------------------------------------------------
// 2. CORE DATA TYPES (read-only game data, defined in constants.ts)
// ---------------------------------------------------------------------------

/** A single ability definition (immutable game data) */
export interface AbilityDef {
  readonly id: string;
  readonly name: string;
  readonly category: AbilityCategory;
  readonly description: string;
  readonly powerType: PowerType;
  readonly targetType: TargetType;
  readonly baseDamage: number;       // 0 for non-damage abilities
  readonly baseHealing: number;      // 0 for non-healing abilities
  readonly cooldown: number;         // turns, 0 = no cooldown
  readonly statusEffects: readonly StatusEffectApplication[];
  readonly selfStatusEffects: readonly StatusEffectApplication[];
  readonly emoji: string;
}

/** Status effect application spec (used within ability definitions) */
export interface StatusEffectApplication {
  readonly effectId: StatusEffectId;
  readonly duration: number;          // turns
  readonly magnitude: number;         // effect-specific scalar
  readonly chance: number;            // 0-1 probability
}

/** Status effect runtime definition */
export interface StatusEffectDef {
  readonly id: StatusEffectId;
  readonly name: string;
  readonly description: string;
  readonly emoji: string;
  readonly isDebuff: boolean;
  readonly tickDamage: number;       // per-turn damage (burn, poison). 0 if none
  readonly tickHealing: number;      // per-turn healing (regen). 0 if none
  readonly stunEffect: boolean;      // prevents action (stun, freeze)
  readonly damageReduction: number;  // 0-1 multiplicative (shield)
  readonly speedMultiplier: number;  // 1.0 = normal (haste > 1, freeze could slow)
  readonly attackMultiplier: number; // enrage > 1
  readonly evasionBonus: number;     // invisible adds evasion
  readonly stackable: boolean;
}

/** Hero/Villain base definition (immutable game data) */
export interface HeroDef {
  readonly id: string;
  readonly name: string;
  readonly emoji: string;
  readonly universe: Universe;
  readonly alignment: Alignment;
  readonly powerType: PowerType;
  readonly rarity: Rarity;
  readonly description: string;
  readonly baseStats: BaseStats;
  readonly abilities: readonly [AbilityDef, AbilityDef, AbilityDef, AbilityDef]; // attack, defense, support, ultimate
  readonly unlockChapter: number;    // 0 = available from start
}

/** Immutable base stats for a hero definition */
export interface BaseStats {
  readonly maxHp: number;
  readonly attack: number;
  readonly defense: number;
  readonly speed: number;
  readonly critRate: number;         // 0-1
  readonly critDamage: number;       // multiplier, e.g. 1.5
}

/** Synergy bonus definition */
export interface SynergyDef {
  readonly type: SynergyType;
  readonly name: string;
  readonly description: string;
  readonly requiredCount: number;    // minimum heroes matching condition
  readonly attackBonus: number;      // additive percentage, e.g. 0.1 = +10%
  readonly defenseBonus: number;
  readonly speedBonus: number;
  readonly hpBonus: number;
}

/** Campaign chapter definition */
export interface ChapterDef {
  readonly id: number;               // 1-10
  readonly name: string;
  readonly description: string;
  readonly difficulty: DifficultyTier;
  readonly enemyTeam: readonly EnemySlotDef[];
  readonly rewards: ChapterRewards;
  readonly backgroundTheme: string;
  readonly bossName: string | null;
}

/** Enemy slot in a chapter definition */
export interface EnemySlotDef {
  readonly heroId: string;
  readonly level: number;
  readonly isBoss: boolean;
}

/** Rewards for completing a chapter */
export interface ChapterRewards {
  readonly xp: number;
  readonly unlockedHeroIds: readonly string[];
}

/** Power type advantage lookup result */
export interface TypeAdvantage {
  readonly multiplier: number;       // 1.5 = super effective, 0.75 = resisted, 1.0 = neutral
  readonly label: HitType;
}

// ---------------------------------------------------------------------------
// 3. RUNTIME STATE TYPES (mutable game state)
// ---------------------------------------------------------------------------

/** Top-level game state — single source of truth */
export interface GameState {
  currentScreen: ScreenId;
  previousScreen: ScreenId | null;
  player: PlayerState;
  battle: BattleState | null;
  settings: GameSettings;
  timestamp: number;                 // last save timestamp
}

/** Persistent player progress */
export interface PlayerState {
  name: string;
  heroRoster: HeroInstance[];        // all owned heroes with levels
  unlockedHeroIds: string[];
  campaignProgress: CampaignProgress;
  teamSlots: string[];               // hero IDs of currently selected team (max 4)
}

/** A leveled hero instance owned by the player */
export interface HeroInstance {
  heroId: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
}

/** Campaign progress tracking */
export interface CampaignProgress {
  currentChapter: number;
  completedChapters: number[];
  highestChapterReached: number;
}

/** In-battle state */
export interface BattleState {
  phase: BattlePhase;
  turnNumber: number;
  playerTeam: BattleFighter[];
  enemyTeam: BattleFighter[];
  activeFighterIndex: number;        // index into turn order
  turnOrder: TurnOrderEntry[];
  selectedAbilityIndex: number | null;
  log: BattleLogEntry[];
  animationQueue: AnimationEvent[];
  chapterId: number | null;          // null for non-campaign battles
  outcome: BattleOutcome | null;
  synergies: ActiveSynergy[];
}

/** A fighter on the battlefield (runtime, mutable) */
export interface BattleFighter {
  heroId: string;
  isPlayer: boolean;
  currentHp: number;
  maxHp: number;
  attack: number;
  defense: number;
  speed: number;
  critRate: number;
  critDamage: number;
  level: number;
  statusEffects: ActiveStatusEffect[];
  cooldowns: Record<string, number>; // abilityId → remaining turns
  isAlive: boolean;
  position: number;                  // 0-3 slot index
}

/** Turn order entry */
export interface TurnOrderEntry {
  fighterIndex: number;
  isPlayer: boolean;
  speed: number;
}

/** Active status effect on a fighter */
export interface ActiveStatusEffect {
  effectId: StatusEffectId;
  remainingTurns: number;
  magnitude: number;
  sourceHeroId: string;
}

/** Active synergy in battle */
export interface ActiveSynergy {
  type: SynergyType;
  name: string;
  bonuses: SynergyBonuses;
}

/** Computed synergy bonuses */
export interface SynergyBonuses {
  attackBonus: number;
  defenseBonus: number;
  speedBonus: number;
  hpBonus: number;
}

/** Battle log entry */
export interface BattleLogEntry {
  turn: number;
  message: string;
  severity: LogSeverity;
  timestamp: number;
}

/** Animation event for the UI to process */
export interface AnimationEvent {
  type: AnimationEventType;
  targetIsPlayer: boolean;
  targetPosition: number;
  value: number;
  text: string;
  duration: number;                  // ms
}

/** Result of a single ability use */
export interface AbilityResult {
  abilityId: string;
  userId: string;
  userIsPlayer: boolean;
  targets: TargetResult[];
  logEntries: BattleLogEntry[];
  animationEvents: AnimationEvent[];
}

/** Result against a single target */
export interface TargetResult {
  targetId: string;
  targetIsPlayer: boolean;
  targetPosition: number;
  damage: number;
  healing: number;
  hitType: HitType;
  appliedEffects: StatusEffectId[];
  killedTarget: boolean;
  previousHp: number;
  newHp: number;
}

// ---------------------------------------------------------------------------
// 4. UI TYPES
// ---------------------------------------------------------------------------

/** Settings the player can change */
export interface GameSettings {
  musicVolume: number;               // 0-1
  sfxVolume: number;                 // 0-1
  animationSpeed: 'slow' | 'normal' | 'fast';
  autoSave: boolean;
  showDamageNumbers: boolean;
  screenShake: boolean;
}

/** Hero card display data (derived, for UI rendering) */
export interface HeroCardData {
  def: HeroDef;
  instance: HeroInstance | null;     // null if not owned
  isUnlocked: boolean;
  isOnTeam: boolean;
  synergyHighlight: boolean;
}

/** Floating number animation data */
export interface FloatingNumber {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  opacity: number;
  velocityY: number;
  age: number;
  maxAge: number;
}

/** Particle effect data for canvas */
export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

/** Star for the starfield background */
export interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  brightness: number;
}

/** Screen transition configuration */
export interface ScreenTransition {
  from: ScreenId | null;
  to: ScreenId;
  progress: number;                  // 0 to 1
  duration: number;                  // ms
  startTime: number;
}

/** Dirty flags for UI update optimization */
export interface UIDirtyFlags {
  hpBars: boolean;
  statusEffects: boolean;
  turnOrder: boolean;
  battleLog: boolean;
  abilityButtons: boolean;
  heroCards: boolean;
  campaignMap: boolean;
  entireScreen: boolean;
}

// ---------------------------------------------------------------------------
// 5. SAVE/LOAD TYPES
// ---------------------------------------------------------------------------

/** Serialized save data for LocalStorage */
export interface SaveData {
  version: number;                   // schema version for migration
  slot: SaveSlotId;
  player: PlayerState;
  settings: GameSettings;
  timestamp: number;
}

/** Save metadata shown in the load screen */
export interface SaveSlotInfo {
  slot: SaveSlotId;
  exists: boolean;
  playerName: string;
  chapterProgress: number;
  heroCount: number;
  timestamp: number;
}

// ---------------------------------------------------------------------------
// 6. FUNCTION SIGNATURES (for modules to implement)
// ---------------------------------------------------------------------------

/** Battle engine pure function signatures */
export interface BattleEngine {
  computeTurnOrder(playerTeam: BattleFighter[], enemyTeam: BattleFighter[]): TurnOrderEntry[];
  executeAbility(
    user: BattleFighter,
    ability: AbilityDef,
    targets: BattleFighter[],
    allFighters: BattleFighter[],
    turnNumber: number
  ): AbilityResult;
  applyStatusEffectTicks(fighter: BattleFighter, turnNumber: number): StatusTickResult;
  getTypeAdvantage(attackerType: PowerType, defenderType: PowerType): TypeAdvantage;
  computeSynergies(team: BattleFighter[], heroDefs: Map<string, HeroDef>): ActiveSynergy[];
  applySynergyBonuses(fighter: BattleFighter, synergies: ActiveSynergy[]): BattleFighter;
  getValidTargets(ability: AbilityDef, user: BattleFighter, allies: BattleFighter[], enemies: BattleFighter[]): BattleFighter[];
  checkBattleEnd(playerTeam: BattleFighter[], enemyTeam: BattleFighter[]): BattleOutcome | null;
  selectEnemyAction(enemy: BattleFighter, playerTeam: BattleFighter[], enemyTeam: BattleFighter[], heroDefs: Map<string, HeroDef>): EnemyAction;
  decrementCooldowns(fighter: BattleFighter): void;
  cleanExpiredEffects(fighter: BattleFighter): StatusEffectId[];
}

/** Result from status effect ticks */
export interface StatusTickResult {
  damage: number;
  healing: number;
  expiredEffects: StatusEffectId[];
  isStunned: boolean;
  logEntries: BattleLogEntry[];
  animationEvents: AnimationEvent[];
}

/** Enemy AI decision */
export interface EnemyAction {
  abilityIndex: number;
  targetIndices: number[];           // indices into the target team
}

/** Level-up calculation result */
export interface LevelUpResult {
  levelsGained: number;
  newLevel: number;
  newXp: number;
  newXpToNextLevel: number;
}

/** XP system functions */
export interface XPSystem {
  addXP(hero: HeroInstance, amount: number): LevelUpResult;
  getXPForLevel(level: number): number;
  getStatMultiplier(level: number): number;
}

/** Save system functions */
export interface SaveSystem {
  save(state: GameState, slot: SaveSlotId): boolean;
  load(slot: SaveSlotId): SaveData | null;
  deleteSave(slot: SaveSlotId): void;
  listSlots(): SaveSlotInfo[];
  exportSave(slot: SaveSlotId): string;
  importSave(data: string): boolean;
}

// ---------------------------------------------------------------------------
// 7. CONSTANTS TYPE (shape of the constants module)
// ---------------------------------------------------------------------------

/** The shape that constants.ts must export */
export interface GameConstants {
  readonly HEROES: readonly HeroDef[];
  readonly HERO_MAP: ReadonlyMap<string, HeroDef>;
  readonly STATUS_EFFECTS: ReadonlyMap<StatusEffectId, StatusEffectDef>;
  readonly SYNERGIES: readonly SynergyDef[];
  readonly CHAPTERS: readonly ChapterDef[];
  readonly TYPE_ADVANTAGE_MAP: ReadonlyMap<string, TypeAdvantage>;
  readonly XP_TABLE: readonly number[];
  readonly MAX_TEAM_SIZE: number;
  readonly MAX_LEVEL: number;
  readonly BASE_CRIT_MULTIPLIER: number;
  readonly MISS_CHANCE_BASE: number;
  readonly LEVEL_STAT_MULTIPLIER: number;
  readonly DEFAULT_SETTINGS: GameSettings;
  readonly SAVE_VERSION: number;
  readonly RARITY_COLORS: Record<Rarity, string>;
  readonly POWER_TYPE_COLORS: Record<PowerType, string>;
  readonly SEVERITY_COLORS: Record<LogSeverity, string>;
  readonly ANIMATION_SPEEDS: Record<GameSettings['animationSpeed'], number>;
}
