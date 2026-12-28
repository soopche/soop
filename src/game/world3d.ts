import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  computeCoopEnemySyncDiff,
  resolveCoopResumeSpawnPosition,
  type CoopWorldSnapshot,
} from './coopSync';
import {
  ActiveFoodBuffState,
  AimSurfaceTarget,
  ARCANE_SWORD_COOLDOWN_SEC,
  ARCANE_SWORD_LV6_SWING_COOLDOWN_SEC,
  ARCANE_SWORD_RANGE,
  ARCANE_SWORD_SWING_COOLDOWN_SEC,
  shouldTriggerArcaneSwordExpiringSound,
  ControlSchemeId,
  applyElementalSpellCombo,
  ArtifactId,
  ArtifactSlot,
  BARREL_RESPAWN_SEC,
  BASIC_RESOURCE_MOB_DROP_CHANCE,
  BEAR_CLEAVE_RADIUS,
  BEAR_FEAR_DURATION_SEC,
  BEAR_FEAR_RADIUS,
  BOAR_SLOW_DURATION_SEC,
  BOAR_SLOW_FACTOR,
  BOAR_SLOW_PERCENT,
  CAMPFIRE_HEAL_RADIUS,
  CAMPFIRE_HP_REGEN_PER_SEC,
  CAMPFIRE_MP_REGEN_MULTIPLIER,
  CAMPFIRE_TELEPORT_COOLDOWN_SEC,
  BED_INTERACT_RADIUS,
  BED_SLEEP_REGEN_MULTIPLIER,
  DOWNED_DURATION_SEC,
  REVIVE_HOLD_DURATION_SEC,
  REVIVE_ALLY_MANA_COST,
  REVIVE_RADIUS_M,
  RESPAWN_DEBUFF_DURATION_SEC,
  RESPAWN_DEBUFF_SPEED_FACTOR,
  RESPAWN_DEBUFF_SLEEP_DRAIN_MULT,
  getSpellCooldownForLevel,
  calculateElementalAllyStats,
  calculateExplosiveBarrelDamage,
  calculateInfusedSwordSlashDamage,
  SwordElementId,
  DASH_DISTANCE_M,
  DASH_COOLDOWN_SEC,
  KIDS_DASH_COOLDOWN_SEC,
  KIDS_MANA_REGEN_MULTIPLIER,
  DASH_DURATION_SEC,
  DASH_IFRAME_SEC,
  formatKeyCodeLabel,
  EliteAffixId,
  ELITE_AFFIX_IDS,
  ELITE_AFFIX_DEFS,
  getShortEnemyName,
  ELITE_SPAWN_CHANCE,
  ELITE_EXPLOSIVE_DELAY_SEC,
  ELITE_EXPLOSIVE_RADIUS_M,
  ELITE_EXPLOSIVE_DAMAGE,
  ELITE_ARTIFACT_DROP_CHANCE,
  RARE_UPGRADE_REAGENTS,
  TROPHY_UPGRADE_REAGENTS,
  countWallsSurroundingCampfire,
  findAimedWoodenWall,
  getCampfireEffectiveRegen,
  isCampfireShelteredByWalls,
  MAX_BUILT_WALLS,
  WALL_BUILD_DURATION_SEC,
  CookedBatFoodItem,
  CookedBearFoodItem,
  CookedBoarFoodItem,
  CookedRatFoodItem,
  CraftedPotionItem,
  DifficultyTier,
  ElementalAllyKind,
  ENGORGIO_BUFF_DURATION_SEC,
  EquipmentId,
  EQUIPMENT_CATALOG,
  evaluateEnemyBaseMaxHp,
  evaluateEnemyKillXp,
  evaluateSpikeLineWaveState,
  FLOOR_TRAP_DAMAGE,
  FLOOR_TRAP_SCALE_MULTIPLIER,
  FLOOR_TRAP_TRIGGER_RADIUS,
  FloorTrapSpec,
  FROST_WIND_COOLDOWN_SEC,
  FROST_WIND_DURATION_SEC,
  FROST_WIND_PULL_SPEED,
  FROST_WIND_RADIUS,
  FROST_WIND_TELEGRAPH_SEC,
  applyCooldownResetToSpellCooldowns,
  COOLDOWN_RESET_BASE_COOLDOWN_SEC,
  ARTIFACT_CATALOG,
  getCombinedArtifactBonuses,
  getDeterministicEnemyId,
  getDiabloDifficultyMultipliers,
  getLabyrinthChests,
  getLabyrinthFloorTraps,
  getLabyrinthLaserTraps,
  getLabyrinthRuneGates,
  getLabyrinthSpikeTrapZones,
  getLabyrinthStageLayout,
  getLabyrinthWaterLakes,
  getSpikeTrapDamage,
  getScaledEnemyStatsForMode,
  getDarkKiterVolleyAngles,
  getEnemyTwoBallVolleyAngles,
  getStage0StepSpec,
  getStage5SpawnSpecs,
  getWormBossSplitChildren,
  GLACIUS_SLOW_DURATION_SEC,
  GLACIUS_SLOW_FACTOR,
  HARVEST_NODE_RESPAWN_SEC,
  isPlayerTouchingSpikeLine,
  isStage0PrepComplete,
  isStage5WormBossArchetype,
  isStageBossDefeated,
  LabyrinthChestSpec,
  LabyrinthMultiplayerMode,
  LabyrinthRuneButtonSpec,
  LabyrinthRuneGateSpec,
  LabyrinthStageId,
  LaserBeamTrapSpec,
  STAGE_0_PREP_BANNER,
  STAGE_0_TOTAL_ENEMIES,
  Stage0PrepState,
  Stage0TrainingBehavior,
  MUD_BALL_SCALE_MULTIPLIER,
  MUD_BALL_SLOW_DURATION_SEC,
  MUD_BALL_SLOW_FACTOR,
  MUD_PUDDLE_DURATION_SEC,
  MUD_PUDDLE_RADIUS,
  MUD_PUDDLE_SLOW_FACTOR,
  PET_CATALOG,
  QuestEventType,
  ReagentId,
  REAGENTS,
  reconcileSharedEnemyDamage,
  rollChestLoot,
  RUNE_BUTTON_SCALE,
  segmentHitsWall,
  selectEnemyAggroTarget,
  SHIELD_BASE_DAMAGE_MULTIPLIER,
  SKELETON_ARROW_SPEED,
  SKELETON_VOLLEY_ARROW_SPEED,
  SKELETON_EARTHQUAKE_LENGTH,
  SKELETON_EARTHQUAKE_WIDTH,
  SKELETON_SHIELD_DAMAGE_MULTIPLIER,
  SPECIAL_COOLDOWN_SEC,
  SpellId,
  SPELLS,
  SPELL_COOLDOWN_SEC,
  SpikeTrapZoneSpec,
  Stage5WormBossArchetype,
  TameableSpeciesId,
  TELEPORT_BASE_COOLDOWN_SEC,
  TELEPORT_BLAST_RADIUS,
  WallBox,
  WaterLakeSpec,
  WORM_BURROW_DURATION_SEC,
  WORM_EMERGE_DAMAGE,
  WORM_EMERGE_RADIUS,
  WORM_EMERGE_STUN_SEC,
  WORM_FIRE_POOL_BURN_SEC,
  WORM_FIRE_POOL_DURATION_SEC,
  WORM_FIRE_POOL_RADIUS,
  WORM_LEECH_ATTACH_DURATION_SEC,
  WORM_LEECH_BITE_DAMAGE,
  WORM_LEECH_GLOW_DURATION_SEC,
  WORM_LEECH_HEAL_AMOUNT,
  WORM_LEECH_HEAL_PER_TICK,
  WORM_LEECH_JUMP_COOLDOWN_SEC,
  WORM_LEECH_LAND_RADIUS,
  WORM_LEECH_LATCH_DURATION_SEC,
  WORM_LEECH_RED_TELEGRAPH_SEC,
  WORM_MELEE_FIGHT_DURATION_SEC,
  WORM_MELEE_SURFACE_DURATION_SEC,
  WORM_PHASE1_MAX_HP,
  WORM_PHASE2_MAX_HP,
  WORM_PHASE3_MAX_HP,
  BEAR_FEAR_COOLDOWN_SEC,
  BEAR_FEAR_IMMUNITY_POST_SEC,
  BEAR_FEAR_INITIAL_COOLDOWN_SEC,
  canCaveBearUseFearRoar,
  formatEnemyDisplayName,
  isInstantBoulderShatterSpell,
  SKELETON_EARTHQUAKE_ACTIVE_SEC,
  SKELETON_EARTHQUAKE_TELEGRAPH_SEC,
  SKELETON_SHIELD_ACTIVE_SEC,
  SKELETON_SHIELD_COOLDOWN_SEC,
  STONE_CRUSHER_BOULDER_COOLDOWN_SEC,
  STONE_CRUSHER_BOULDER_HIT_RADIUS,
  STONE_CRUSHER_BOULDER_HP,
  STONE_CRUSHER_BOULDER_KNOCKBACK_M,
  STONE_CRUSHER_BOULDER_PLAYER_IMPACT_RADIUS,
  STONE_CRUSHER_BOULDER_RADIUS,
  STONE_CRUSHER_BOULDER_SPEED,
  WILD_BOAR_BASE_SPEED,
  WILD_BOAR_CADENCE_SEC,
  WILD_BOAR_MELEE_RANGE,
  WILD_BOAR_WINDUP_SEC,
  WORM_RANGED_SURFACE_DURATION_SEC,
  WORM_SPLIT_HP_RATIO,
  ARENA_INTERMISSION_SEC,
  ARENA_TOTAL_PROGRESSION_WAVES,
  createArenaBossChestSpec,
  getArenaSpikeTrapZone,
  getArenaWaveSpec,
  resolveArenaEffectiveDifficulty,
} from './spells';
import { audioEngine } from './audio';

// Reusable scratch vectors to guarantee Zero GC inside the 60fps loop
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _m4 = new THREE.Matrix4();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();
const _color = new THREE.Color();
const _aimDir = new THREE.Vector3();
const _aimFlatFwd = new THREE.Vector3();
const _aimSampleDists = [4.8, 8.2, 12.0, 16.0] as const;
const _aimSamples = [
  new THREE.Vector3(),
  new THREE.Vector3(),
  new THREE.Vector3(),
  new THREE.Vector3(),
  new THREE.Vector3(),
];

export type GameMapMode = 'arena' | 'labyrinth';

export interface HudSnapshot {
  mapMode: GameMapMode;
  labyrinthMultiplayerMode: LabyrinthMultiplayerMode;
  labyrinthStage: number;
  difficultyTier: DifficultyTier;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  score: number;
  bestScore: number;
  wave: number;
  enemiesAlive: number;
  labyrinthProgressPercent: number;
  distanceToGoal: number;
  bossInfo: {
    name: string;
    hp: number;
    maxHp: number;
    totemsAlive: number;
    enraged?: boolean;
  } | null;
  heldObjectName: string | null;
  tamedPet: {
    species: TameableSpeciesId;
    name: string;
    title: string;
    level: number;
    trainingStep: number;
    petXp: number;
    petNextXp: number;
    scale: number;
    attackDamage: number;
    engorgioTimeLeft: number;
    passiveBonus: string;
  } | null;
  transfiguredPetName: string | null;
  nearbyInteractPrompt: string | null;
  campfireStatus: 'none' | 'unlit_nearby' | 'lit_in_aura' | 'lit_nearby';
  campfireWallsCount?: number;
  campfireSheltered?: boolean;
  builtWallsCount?: number;
  maxBuiltWalls?: number;
  aimedWallId?: string | null;
  activeWallBuildCast?: {
    remainingSec: number;
    totalSec: number;
  } | null;
  activeFoodBuff: ActiveFoodBuffState | null;
  activeBatFoodBuff: ActiveFoodBuffState | null;
  aimSurfaceTarget: AimSurfaceTarget;
  activeElementalAlly: {
    kind: ElementalAllyKind;
    name: string;
    remainingSec: number;
    totalDurationSec: number;
    attackDamage: number;
  } | null;
  activeArcaneSword: {
    remainingSec: number;
    totalDurationSec: number;
    damage: number;
    slashDamage: number;
    level: number;
    swingCooldown: number;
    ignites: boolean;
    ignitesOnHit: boolean;
    stuns: boolean;
    stunsOnHitSec: number;
    element: SwordElementId | null;
  } | null;
  playerFearTimeLeft: number;
  respawnWeaknessTimeLeft: number;
  dashCooldown: number;
  healFeedback?: {
    amount: number;
    prevHpRatio: number;
    remainingMs: number;
  } | null;
  hasBed: boolean;
  hasCampfire: boolean;
  isSleepingOnBed: boolean;
  downedState: {
    remainingSec: number;
    totalSec: number;
  } | null;
  reviveProgress: {
    targetName: string;
    progress: number;
    total: number;
  } | null;
  testInvulnerable?: boolean;
  spellCooldowns: Record<SpellId, number>;
  openChestPreview: {
    chestId: string;
    label: string;
    reagents: Array<{ id: ReagentId; count: number }>;
    artifactId: ArtifactId | null;
  } | null;
  campfireTeleportCast: {
    active: boolean;
    remainingSec: number;
    totalSec: number;
    qualityPercent: number;
  } | null;
  stage0Tutorial?: {
    stepIndex: number;
    totalSteps: number;
    phase: 1 | 2 | 3 | 4;
    waitingForPrep: boolean;
    completed: boolean;
    voiceCastDone: boolean;
    prepState: Stage0PrepState;
    activeBanner: string;
  } | null;
  arenaState?: {
    phase: 'waiting_start' | 'combat' | 'intermission';
    currentWave: number;
    nextWave: number;
    intermissionSec: number;
    effectiveStage: number;
    effectiveDifficulty: DifficultyTier;
    nextWaveIsBoss: boolean;
    nextWaveTitle: string;
  } | null;
  lastCastBanner: {
    spellName: string;
    qualityPercent: number;
    damage: number;
    detail: string;
    color: string;
    timestamp: number;
  } | null;
  radar: HudRadarSnapshot | null;
}

export interface HudRadarSnapshot {
  mapMode: GameMapMode;
  stage: LabyrinthStageId;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  goalPortal: { x: number; z: number } | null;
  litCampfire: { x: number; z: number } | null;
  unactivatedButtons: Array<{ x: number; z: number; color: string }>;
  unopenedChests: Array<{ x: number; z: number }>;
  remotePlayers: Array<{ x: number; z: number }>;
}

export interface RemotePlayerState {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  hp: number;
  maxHp: number;
  level: number;
  staffId: string;
  shieldActive: boolean;
  isDowned?: boolean;
  wins: number;
}

export interface WorldCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onLootCollected: (reagentId: ReagentId, count: number, reason: string) => void;
  onChestOpened?: (chest: LabyrinthChestSpec) => void;
  onChestLooted?: (
    chest: LabyrinthChestSpec,
    contents: { reagents: Array<{ id: ReagentId; count: number }>; artifactId: ArtifactId | null }
  ) => void;
  onEliteArtifactDrop?: (artifactId: ArtifactId, enemyName: string) => void;
  onQuestEvent: (eventType: QuestEventType, amount?: number) => void;
  onXpGain: (xp: number) => void;
  onPetTamedOrUpgraded: (species: TameableSpeciesId, level: number) => void;
  onOpenCampfireCraft?: () => void;
  onStageUnlocked?: (nextStage: 1 | 2 | 3 | 4 | 5) => void;
  onWormBossDefeated?: () => void;
  onPlayerEnemyHit?: (info: { enemyId: string; damage: number; spellId: string }) => void;
  onGameOver: (victory: boolean, stats: { score: number; wave: number; enemiesDefeated: number }) => void;
  onMultiplayerMove?: (pos: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    hp: number;
    maxHp: number;
    shieldActive: boolean;
    isDowned?: boolean;
  }) => void;
  onMultiplayerHit?: (targetId: string, damage: number) => void;
  onMultiplayerHeal?: (targetId: string, healAmount: number) => void;
  onMultiplayerRevive?: (targetId: string) => void;
  onReviveBlockedToast?: (message: string) => void;
  getSpellLevel?: (spellId: SpellId) => number;
  onMultiplayerEnemyHit?: (payload: {
    hitId: string;
    enemyId: string;
    stage: number;
    damage: number;
    maxHp: number;
    x: number;
    y: number;
    z: number;
    spellId: string;
    stunSec: number;
    freezeSec: number;
  }) => void;
  onMultiplayerEnemySync?: (payload: {
    stage: number;
    enemies: Array<{
      id: string;
      archetype?: string;
      eliteAffix?: EliteAffixId | null;
      baseMaxHp?: number;
      hp: number;
      maxHp: number;
      x: number;
      y: number;
      z: number;
      state: string;
      killed?: boolean;
      hasSplitWorm?: boolean;
    }>;
  }) => void;
  onMultiplayerStageAdvance?: (payload: {
    stage: LabyrinthStageId;
    victory: boolean;
    reset: boolean;
  }) => void;
  onMultiplayerWorldEvent?: (payload: SharedWorldEventPayload) => void;
  onCoopProgressMutated?: () => void;
  getReagentInventory?: () => Record<ReagentId, number>;
  onConsumeReagent?: (reagentId: ReagentId, amount: number) => boolean;
  onMultiplayerLootDrop?: (payload: {
    syncId: string;
    reagentId: ReagentId;
    amount: number;
    x: number;
    z: number;
  }) => void;
  onMultiplayerLootPickup?: (payload: { syncId: string }) => void;
}

export interface SharedWorldEventPayload {
  kind:
    | 'harvest'
    | 'floor_trap'
    | 'laser_trap'
    | 'barrel_explode'
    | 'prop_sync'
    | 'campfire_place'
    | 'campfire_light'
    | 'bed_place'
    | 'wall_place'
    | 'wall_dismantle'
    | 'rune_button'
    | 'chest_open'
    | 'critter_kill'
    | 'critter_respawn';
  stage: number;
  targetId: string;
  x?: number;
  y?: number;
  z?: number;
  rotY?: number;
  vx?: number;
  vy?: number;
  vz?: number;
  isHeld?: boolean;
  isThrown?: boolean;
  throwDamage?: number;
}

export type GraphicsQuality = 'high' | 'medium' | 'ultralow';

interface FloatingDamageNumber {
  sprite: THREE.Sprite;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  material: THREE.SpriteMaterial;
  active: boolean;
  age: number;
  maxAge: number;
  velocityY: number;
  baseScaleX: number;
  baseScaleY: number;
}

interface PhysicsProp {
  id: string;
  name: string;
  kind: 'crate' | 'boulder' | 'shield' | 'barrel';
  mesh: THREE.Group;
  homePosition: THREE.Vector3;
  velocity: THREE.Vector3;
  radius: number;
  isHeld: boolean;
  isThrown: boolean;
  throwDamage: number;
  explodedTimer: number;
  isPet: boolean;
  petScale: number;
  petAttackTimer: number;
  petDuration: number;
}

export interface CampfireActor {
  id: string;
  mesh: THREE.Group;
  flameGroup: THREE.Group;
  fireLight: THREE.PointLight;
  auraRing: THREE.Mesh;
  position: THREE.Vector3;
  isLit: boolean;
  animPhase: number;
}

export interface BuiltWallActor {
  id: string;
  mesh: THREE.Group;
  bodyGroup: THREE.Group;
  position: THREE.Vector3;
  x: number;
  z: number;
  rotY: number;
  wallBox: WallBox;
  buildRemainingSec: number;
  totalBuildSec: number;
  isBuilt: boolean;
}

interface TameableAnimalActor {
  id: string;
  species: TameableSpeciesId;
  name: string;
  title: string;
  mesh: THREE.Group;
  tailOrWingPart: THREE.Object3D | null;
  badgeSprite: THREE.Sprite;
  homePosition: THREE.Vector3;
  position: THREE.Vector3;
  isTamed: boolean;
  level: number;
  trainingStep: number; // 0..2 (3 steps in Settings required per level)
  petXp: number;
  baseScale: number;
  scaleMultiplier: number;
  targetScale: number;
  baseAttack: number;
  attackPower: number;
  engorgioTimer: number;
  engorgioScaleMult: number;
  engorgioDamageMult: number;
  attackCooldown: number;
  animPhase: number;
  pounceTimer: number;
}

interface EnemyAnimParts {
  leftWing?: THREE.Object3D;
  rightWing?: THREE.Object3D;
  weaponOrTail?: THREE.Object3D;
  haloOrCore?: THREE.Object3D;
}

interface EnemyActor {
  id: string;
  name: string;
  archetype:
    | 'rat_swarmer'
    | 'wild_boar'
    | 'dark_kiter'
    | 'frost_charger'
    | 'sky_dive_gargoyle'
    | 'storm_harpy_shooter'
    | 'fire_demon'
    | 'water_monster'
    | 'stone_crusher'
    | 'mud_monster'
    | 'cave_bear'
    | 'skeleton_archer'
    | 'skeleton_hammer_shield'
    | 'boss_mage_1'
    | 'boss_mage_2'
    | 'boss_mage_3'
    | 'boss_elemental_4'
    | Stage5WormBossArchetype
    | 'boss_totem';
  isFlying: boolean;
  flyHeight: number;
  animPhase: number;
  animParts: EnemyAnimParts;
  lootId: ReagentId;
  mesh: THREE.Group;
  telegraphMesh: THREE.Mesh;
  hpBarCanvas: HTMLCanvasElement;
  hpBarTexture: THREE.CanvasTexture;
  baseMaxHp: number;
  hp: number;
  maxHp: number;
  speed: number;
  homePosition: THREE.Vector3;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  state: 'idle' | 'seek' | 'windup' | 'attack' | 'stunned' | 'ko';
  stateTimer: number;
  stunTimer: number;
  freezeTimer: number;
  petSlowTimer?: number;
  levitateTimer?: number;
  burnTimer: number;
  burnTickAccum: number;
  hitFlashTimer: number;
  koTimer: number;
  strafeDir: number;
  teleportTimer: number;
  chargeCooldown: number;
  chargeWindupTimer: number;
  chargeActiveTimer: number;
  chargeDir: THREE.Vector3;
  chargeHitPlayer: boolean;
  chargeTrajectoryLine?: THREE.Mesh;
  enragedPhase2: boolean;
  attackCycle: number;
  hasSplit?: boolean;
  hasSplitWorm?: boolean;
  burrowTimer?: number;
  surfaceTimer?: number;
  surfaceFightTimer?: number;
  burrowCooldown?: number;
  burrowTargetPos?: THREE.Vector3;
  emergeTargetPos?: THREE.Vector3;
  burrowWarningCircle?: THREE.Group;
  burrowWarningRing?: THREE.Mesh;
  shieldGuardActive?: boolean;
  shieldGuardTimer?: number;
  shieldBarrierMesh?: THREE.Mesh;
  boulderCooldown?: number;
  fearCooldown?: number;
  leechTelegraphTimer?: number;
  leechGlowTimer?: number;
  leechJumpCooldown?: number;
  leechJumpStartPos?: THREE.Vector3;
  leechJumpTargetPos?: THREE.Vector3;
  leechAttachedTimer?: number;
  leechLatchTimer?: number;
  leechTickAccum?: number;
  frostWindCooldown?: number;
  stage0Behavior?: Stage0TrainingBehavior;
  stage0Phase?: 1 | 2 | 3 | 4;
  isElite?: boolean;
  eliteAffix?: EliteAffixId | null;
  eliteFxPivot?: THREE.Group;
}

interface SpellProjectile {
  active: boolean;
  spellId: SpellId;
  casterId: string;
  sourceEnemyId?: string;
  mesh: THREE.Object3D;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  damage: number;
  qualityPercent: number;
  animalScale: number;
  petDuration: number;
  life: number;
  color: THREE.Color;
  isFireWall?: boolean;
  isMudBall?: boolean;
  isArrow?: boolean;
  spellLevel?: number;
  isPetAttack?: boolean;
}

interface MudPuddleActor {
  id: string;
  position: THREE.Vector3;
  radius: number;
  remainingSec: number;
  group: THREE.Group;
}

interface FirePoolActor {
  id: string;
  position: THREE.Vector3;
  radius: number;
  remainingSec: number;
  tickAccum: number;
  damagePerTick: number;
  group: THREE.Group;
}

interface EarthquakeLineActor {
  id: string;
  origin: THREE.Vector3;
  direction: THREE.Vector3;
  length: number;
  stripWidth: number;
  telegraphTimer: number;
  activeTimer: number;
  damage: number;
  hasDamagedPlayer: boolean;
  group: THREE.Group;
  stripMesh: THREE.Mesh;
  spikesGroup: THREE.Group;
}

interface RollingBoulderActor {
  id: string;
  mesh: THREE.Group;
  rollPivot: THREE.Group;
  position: THREE.Vector3;
  direction: THREE.Vector3;
  speed: number;
  hp: number;
  maxHp: number;
  damage: number;
  life: number;
  ownerId: string;
}

interface IceRainZoneActor {
  id: string;
  position: THREE.Vector3;
  radius: number;
  telegraphTimer: number;
  activeTimer: number;
  tickAccum: number;
  damagePerTick: number;
  group: THREE.Group;
  warningRing: THREE.Mesh;
  fillDisc: THREE.Mesh;
  rainGroup: THREE.Group;
}

interface FrostWindZoneActor {
  id: string;
  position: THREE.Vector3;
  casterEnemyId: string;
  casterPos: THREE.Vector3;
  radius: number;
  telegraphTimer: number;
  activeTimer: number;
  bannerCooldown: number;
  group: THREE.Group;
  blueRing: THREE.Mesh;
  fillDisc: THREE.Mesh;
  windStreamGroup: THREE.Group;
}

interface HarvestNode {
  id: string;
  name: string;
  reagentId: ReagentId;
  mesh: THREE.Group;
  position: THREE.Vector3;
  cooldown: number;
}

interface LootDrop {
  id: string;
  syncId?: string;
  localPickupLockSec?: number;
  reagentId: ReagentId;
  amount: number;
  visualKind: LootVisualKind;
  mesh: THREE.Group;
  position: THREE.Vector3;
  groundY: number;
  hoverPhase: number;
  age: number;
}

interface AmbientCritterActor {
  id: string;
  kind: 'bird' | 'scarab';
  mesh: THREE.Group;
  position: THREE.Vector3;
  alive: boolean;
  respawnTimer: number;
  animPhase: number;
  speed: number;
  // Bird patrol zone (14m x 14m square)
  zoneCenterX: number;
  zoneCenterZ: number;
  zoneHalfSpan: number;
  targetPos: THREE.Vector3;
  yaw: number;
  bankAngle: number;
  leftWingPivot?: THREE.Group;
  rightWingPivot?: THREE.Group;
  // Scarab wall mount & crawling bounds
  wallNormal: THREE.Vector3;
  wallTangent: THREE.Vector3;
  wallOrigin: THREE.Vector3;
  wallMinU: number;
  wallMaxU: number;
  wallMinY: number;
  wallMaxY: number;
  uPos: number;
  yPos: number;
  velU: number;
  velY: number;
  dirChangeTimer: number;
  legPivots?: THREE.Group[];
}

export interface FloorTrapActor {
  id: string;
  mesh: THREE.Group;
  armedGroup: THREE.Group;
  runeRing: THREE.Mesh;
  coreCrystal: THREE.Mesh;
  shockwaveMesh: THREE.Mesh;
  position: THREE.Vector3;
  radius: number;
  damage: number;
  triggered: boolean;
  explosionTimer: number;
  animPhase: number;
}

export interface LaserBeamTrapActor {
  id: string;
  spec: LaserBeamTrapSpec;
  mesh: THREE.Group;
  beamGroup: THREE.Group;
  position: THREE.Vector3;
  cooldown: number;
  animPhase: number;
}

export interface SpikeTrapZoneActor {
  id: string;
  spec: SpikeTrapZoneSpec;
  mesh: THREE.Group;
  lineGroups: THREE.Group[];
  lineWarnStrips: THREE.Mesh[];
  hitCooldown: number;
  elapsedTime: number;
}

export interface TreasureChestActor {
  id: string;
  spec: LabyrinthChestSpec;
  mesh: THREE.Group;
  lidPivot: THREE.Group;
  glowRing: THREE.Mesh;
  badgeSprite: THREE.Sprite;
  position: THREE.Vector3;
  opened: boolean;
  looted: boolean;
  contents: {
    reagents: Array<{ id: ReagentId; count: number }>;
    artifactId: ArtifactId | null;
  } | null;
  openAnimProgress: number;
  animPhase: number;
  removeOnLoot?: boolean;
}

export interface RuneButtonActor {
  id: string;
  spec: LabyrinthRuneButtonSpec;
  mesh: THREE.Group;
  crystalMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  badgeSprite: THREE.Sprite;
  position: THREE.Vector3;
  activated: boolean;
  animPhase: number;
}

export interface RuneGateActor {
  id: string;
  spec: LabyrinthRuneGateSpec;
  mesh: THREE.Group;
  leftDoor: THREE.Group;
  rightDoor: THREE.Group;
  badgeSprite: THREE.Sprite;
  wallBox: WallBox;
  isOpen: boolean;
  openingProgress: number;
  buttonsActivated: number;
  totalButtons: number;
}

export interface WaterLakeActor {
  id: string;
  spec: WaterLakeSpec;
  mesh: THREE.Group;
  waterSurface: THREE.Mesh;
  rippleRing1: THREE.Mesh;
  rippleRing2: THREE.Mesh;
  position: THREE.Vector3;
  animPhase: number;
}

export interface SnowPatchActor {
  id: string;
  mesh: THREE.Group;
  position: THREE.Vector3;
  radius: number;
  animPhase: number;
}

export interface ElementalAllyActor {
  id: string;
  kind: ElementalAllyKind;
  name: string;
  mesh: THREE.Group;
  position: THREE.Vector3;
  remainingSec: number;
  totalDurationSec: number;
  attackDamage: number;
  attackInterval: number;
  attackCooldown: number;
  projectileSpeed: number;
  animPhase: number;
}

export class ArcaneWorldEngine {
  private container: HTMLElement;
  private callbacks: WorldCallbacks;
  public readonly isSoftwareGl: boolean;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private worldContentGroup!: THREE.Group;
  private frameId = 0;
  private disposed = false;

  // Game & Map state
  private mode: 'title' | 'playing' | 'paused' | 'gameover' = 'title';
  public mapMode: GameMapMode = 'labyrinth';
  public labyrinthMultiplayerMode: LabyrinthMultiplayerMode = 'shared';
  public labyrinthStage: LabyrinthStageId = 1;
  public isMultiplayerHost = true;
  public isCoopLiveOverlayOpen = false;
  private killedEnemyIds = new Set<string>();
  private stage0StepIndex = 0;
  private stage0Completed = false;
  private stage0VoiceCastDone = false;
  private stage0PrepState: Stage0PrepState = {
    active: false,
    completed: false,
    campfireBuilt: false,
    wallBuilt: false,
    potionCrafted: false,
    foodCooked: false,
  };
  public difficultyTier: DifficultyTier = 1;
  private savedCharacterPet: {
    species: TameableSpeciesId;
    level: number;
    trainingStep: number;
    petXp: number;
  } | null = null;
  private titlePanTime = 0;
  private hitstopTimer = 0;
  private cameraTrauma = 0;
  private hudSyncAccum = 0;
  private netSyncAccum = 0;
  private enemySyncAccum = 0;

  // Player state
  public playerPos = new THREE.Vector3(0, 0, 18);
  private playerVel = new THREE.Vector3();
  public yaw = 0;
  public pitch = 0;
  private walkDistance = 0;
  public hp = 100;
  public maxHp = 100;
  public mp = 100;
  public maxMp = 100;
  private playerBaseLevel = 1;
  public score = 0;
  public bestScore = 0;
  public wave = 1;
  public enemiesDefeated = 0;
  private waveSpawnTimer = 0;
  private arenaPhase: 'waiting_start' | 'combat' | 'intermission' = 'waiting_start';
  private arenaNextWave = 1;
  private arenaIntermissionTimer = 0;
  private arenaEffectiveStage: 1 | 2 | 3 | 4 | 5 = 1;
  private arenaEffectiveDifficulty: DifficultyTier = 1;
  private arenaEndlessCycle = 0;
  private arenaBossChestDroppedForWave = 0;

  private getEffectiveStage(): LabyrinthStageId {
    return this.mapMode === 'arena' ? this.arenaEffectiveStage : this.labyrinthStage;
  }

  private getEffectiveDifficulty(): DifficultyTier {
    return this.mapMode === 'arena' ? this.arenaEffectiveDifficulty : this.difficultyTier;
  }

  // HP Bar Heal Feedback (3s highlight on Heal / Health Potion / Ally Heal — never passive regen)
  private lastHealFeedback: {
    amount: number;
    prevHpRatio: number;
    expiresAtMs: number;
  } | null = null;

  // Craftable Bed & Sleep Mechanic (max 1 bed, +50% HP/MP regen while sleeping, 100% respawn checkpoint)
  public playerBed: {
    id: string;
    mesh: THREE.Group;
    position: THREE.Vector3;
    rotY: number;
  } | null = null;
  public isSleepingOnBed = false;

  // Co-op Downed (25s bleedout) & Ally Revive (hold [E] 2.5s, 15 MP, Heal off CD)
  public isDowned = false;
  public downedRemainingSec = 0;
  private postReviveInvulnTimer = 0;
  private reviveHoldTargetId: string | null = null;
  private reviveHoldProgress = 0;
  private reviveBlockedToastCooldown = 0;
  private mobileHoldInteract = false;

  // Magic Dash / Dodge ([Q]) state (pre-allocated scratch direction, zero per-frame allocations)
  public dashCooldown = 0;
  private dashTimer = 0;
  private dashInvulnTimer = 0;
  private readonly dashDir = new THREE.Vector3(0, 0, -1);

  // Shared Elite Mob visual assets (cached low-poly geos/mats, flatShading, NO PointLights/shadows)
  private eliteRingGeo: THREE.RingGeometry | null = null;
  private eliteRingMats: Record<EliteAffixId, THREE.MeshBasicMaterial> | null = null;
  private eliteSwiftConeGeo: THREE.ConeGeometry | null = null;
  private eliteSwiftMat: THREE.MeshBasicMaterial | null = null;
  private eliteGemOctaGeo: THREE.OctahedronGeometry | null = null;
  private eliteVampiricMat: THREE.MeshBasicMaterial | null = null;
  private eliteExplosiveMat: THREE.MeshBasicMaterial | null = null;
  private eliteStoneSlabGeo: THREE.BoxGeometry | null = null;
  private eliteStoneMat: THREE.MeshStandardMaterial | null = null;
  private eliteExplosionRingGeo: THREE.RingGeometry | null = null;
  private eliteExplosionFillGeo: THREE.CircleGeometry | null = null;
  private eliteExplosionRingMat: THREE.MeshBasicMaterial | null = null;
  private eliteExplosionFillMat: THREE.MeshBasicMaterial | null = null;
  private eliteExplosions: Array<{
    x: number;
    z: number;
    radius: number;
    damage: number;
    remainingSec: number;
    maxSec: number;
    group: THREE.Group;
    ringMesh: THREE.Mesh;
    fillMesh: THREE.Mesh;
  }> = [];

  // Labyrinth Goal & Walls
  private labyrinthStartX = -40;
  private labyrinthStartZ = 92;
  private labyrinthHalfWidth = 56;
  private labyrinthHalfLength = 108;
  private labyrinthGoalPos = new THREE.Vector3(0, 0, -96);
  private labyrinthWalls: WallBox[] = [];
  private finishPortalGroup: THREE.Group | null = null;

  // Per-Spell Cooldowns
  public spellCooldowns: Record<SpellId, number> = {
    incendio: 0,
    wingardium: 0,
    expelliarmus: 0,
    stupefy: 0,
    vera_verto: 0,
    engorgio: 0,
    glacius: 0,
    arcane_sword: 0,
    teleport: 0,
    campfire_teleport: 0,
    cooldown_reset: 0,
  };
  private campfireTeleportChannel: {
    remainingSec: number;
    totalSec: number;
    qualityPercent: number;
    cdToApply: number;
  } | null = null;

  // First-person rig (Hands + Wand/Staff + Summoned Arcane Sword)
  private fpRig!: THREE.Group;
  private leftHandGroup!: THREE.Group;
  private leftOpenHandMesh!: THREE.Group;
  private leftGripHandMesh!: THREE.Group;
  private rightHandGroup!: THREE.Group;
  private wandMountGroup!: THREE.Group;
  private arcaneSwordGroup!: THREE.Group;
  private leftArcaneSwordGroup!: THREE.Group;
  private wandTipLight!: THREE.PointLight;
  private castRecoil = 0;
  private gestureAimOffset = new THREE.Vector2(0, 0);
  public equipped: Record<string, string | null> = {
    staff: 'wand_ollivander',
    robe: null,
    gloves: null,
    ring: null,
    boots: null,
  };
  private equippedStaffId: EquipmentId = 'wand_ollivander';
  private equippedArtifacts: Partial<Record<ArtifactSlot, ArtifactId>> = {};
  public equipmentBonuses: AppliedEquipmentBonuses = resolveEquippedGearSnapshot(this.equipped).bonuses;
  public testInvulnerable = false;
  public simplifiedGraphics = false;
  public graphicsQuality: GraphicsQuality = 'high';
  public controlScheme: ControlSchemeId = 'alt_aim';
  private interactKeyCode = 'KeyE';
  private radarEnabled = true;
  public tookDamageThisStage = false;
  private hemiLightRef: THREE.HemisphereLight | null = null;
  private keyLightRef: THREE.DirectionalLight | null = null;
  private rimLightRef: THREE.DirectionalLight | null = null;
  private labyrinthTorchPositions: Array<{ x: number; y: number; z: number; phase: number }> = [];
  private torchLightPool: THREE.PointLight[] = [];
  private torchFlickerTime = 0;
  private floatingDamageNumbers: FloatingDamageNumber[] = [];
  private readonly maxFloatingDamageNumbers = 24;

  public activeArcaneSword: {
    remainingSec: number;
    totalDurationSec: number;
    totalSec: number;
    damage: number;
    slashDamage: number;
    level: number;
    swingCooldown: number;
    swingCooldownSec: number;
    ignites: boolean;
    ignitesOnHit: boolean;
    stuns: boolean;
    stunsOnHit: boolean;
    stunsOnHitSec: number;
    dualWield: boolean;
    swingAnimTimer: number;
    swingDir: -1 | 1;
    swingHand: 'left' | 'right';
    element: SwordElementId | null;
    warningSoundPlayed?: boolean;
  } | null = null;

  // Input tracking
  private keysHeld = new Set<string>();
  private keysJustPressed = new Set<string>();
  private touchMoveX = 0;
  private touchMoveZ = 0;

  // World entities
  private props: PhysicsProp[] = [];
  private heldProp: PhysicsProp | null = null;
  private animals: TameableAnimalActor[] = [];
  private activeTamedPet: TameableAnimalActor | null = null;
  private enemies: EnemyActor[] = [];
  private projectiles: SpellProjectile[] = [];
  private harvestNodes: HarvestNode[] = [];
  private lootDrops: LootDrop[] = [];
  private lootAssetCache: LootAssetCache | null = null;
  private ambientCritters: AmbientCritterActor[] = [];
  private critterAssetCache: CritterAssetCache | null = null;
  private skyGroup: THREE.Group | null = null;
  private celestialAnchor: THREE.Group | null = null;
  private driftingClouds: Array<{ mesh: THREE.Group; speed: number; minX: number; maxX: number }> = [];
  private cloudSharedGeo: THREE.DodecahedronGeometry | null = null;
  private cloudSharedMat: THREE.MeshBasicMaterial | null = null;
  public floorTraps: FloorTrapActor[] = [];
  public laserTraps: LaserBeamTrapActor[] = [];
  public spikeTrapZones: SpikeTrapZoneActor[] = [];
  public chests: TreasureChestActor[] = [];
  public runeGates: RuneGateActor[] = [];
  public runeButtons: RuneButtonActor[] = [];
  public campfires: CampfireActor[] = [];
  public builtWalls: BuiltWallActor[] = [];
  public waterLakes: WaterLakeActor[] = [];
  public snowPatches: SnowPatchActor[] = [];
  public activeElementalAlly: ElementalAllyActor | null = null;
  public activeFoodBuff: ActiveFoodBuffState | null = null;
  public activeBatFoodBuff: ActiveFoodBuffState | null = null;
  private iceRainZones: IceRainZoneActor[] = [];
  private frostWindZones: FrostWindZoneActor[] = [];
  private mudPuddles: MudPuddleActor[] = [];
  private firePools: FirePoolActor[] = [];
  private earthquakeLines: EarthquakeLineActor[] = [];
  private rollingBoulders: RollingBoulderActor[] = [];
  private playerCombatEngageTimer = 0;
  private playerBurnTimer = 0;
  private playerBurnTickAccum = 0;
  private playerStunTimer = 0;
  private playerRegenTimer = 0;
  private playerSpeedBuffTimer = 0;
  private playerSlowTimer = 0;
  private playerMudBallSlowTimer = 0;
  private respawnWeaknessTimer = 0;
  private playerFearTimer = 0;
  private playerFearImmunityTimer = 0;
  private activeWingardiumLevel = 1;
  private remoteMeshes = new Map<
    string,
    {
      group: THREE.Group;
      bodyGroup: THREE.Group;
      isDetailed: boolean;
      staffId: string;
      shield: THREE.Mesh;
      hpBarCanvas: HTMLCanvasElement;
      hpBarTexture: THREE.CanvasTexture;
      data: RemotePlayerState;
    }
  >();

  // Pooled particle ring buffer (InstancedMesh)
  private readonly maxParticles = 160;
  private particleMesh!: THREE.InstancedMesh;
  private particleCursor = 0;
  private particlePos = new Float32Array(160 * 3);
  private particleVel = new Float32Array(160 * 3);
  private particleLife = new Float32Array(160);
  private particleMaxLife = new Float32Array(160);
  private particleScale = new Float32Array(160);

  private lastCastBanner: HudSnapshot['lastCastBanner'] = null;
  private lastTickTimeMs = 0;

  constructor(container: HTMLElement, callbacks: WorldCallbacks, initialMapMode: GameMapMode = 'labyrinth') {
    this.container = container;
    this.callbacks = callbacks;
    this.mapMode = initialMapMode;

    this.isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.initScene();
    this.buildFirstPersonHandsAndWand();
    this.initParticlePool();
    this.loadMapMode(this.mapMode);
    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.lastTickTimeMs = performance.now();
    if (typeof window !== 'undefined') {
      (window as unknown as { __arcaneEngine?: ArcaneWorldEngine }).__arcaneEngine = this;
    }
    this.tick();
  }

  private initScene() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    const isMobile = isMobileTouchDevice();
    const initDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const initGfx = computeRendererGraphicsConfig(
      this.graphicsQuality,
      initDpr,
      this.isSoftwareGl,
      isMobile
    );
    this.renderer.setPixelRatio(initGfx.pixelRatio);
    this.renderer.shadowMap.enabled = initGfx.shadowsEnabled;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const skyColor = new THREE.Color(0x0d1326);
    this.scene.background = skyColor;
    this.scene.fog = new THREE.FogExp2(0x0d1326, 0.011);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    this.camera = new THREE.PerspectiveCamera(70, width / height, 0.1, 260);
    this.camera.position.set(0, 1.72, 18);
    this.scene.add(this.camera);

    this.worldContentGroup = new THREE.Group();
    this.scene.add(this.worldContentGroup);

    const hemiLight = new THREE.HemisphereLight(0x6c92d6, 0x261e18, 0.9);
    hemiLight.position.set(0, 50, 0);
    this.hemiLightRef = hemiLight;
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe2b0, 1.65);
    keyLight.position.set(30, 52, 24);
    if (initGfx.shadowsEnabled) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      const d = 60;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 150;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.keyLightRef = keyLight;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-28, 22, -30);
    this.rimLightRef = rimLight;
    this.scene.add(rimLight);

    // Pooled unshadowed warm PointLights for nearby labyrinth wall torches (capped by graphicsQuality)
    for (let i = 0; i < 6; i++) {
      const torchLight = new THREE.PointLight(0xff8a24, 0, 30, 1.05);
      torchLight.castShadow = false;
      this.scene.add(torchLight);
      this.torchLightPool.push(torchLight);
    }

    // Pre-create & cache super-low-poly loot & ambient critter geometries and materials once for maximum FPS
    this.lootAssetCache = createLootAssetCache();
    this.critterAssetCache = createCritterAssetCache();

    // Pre-create shared flat unlit Elite Mob rings, orbiting affix visuals & Explosive Death warning assets (NO PointLight, NO shadow)
    this.eliteRingGeo = new THREE.RingGeometry(1.05, 1.42, 16);
    this.eliteRingMats = {
      swift: new THREE.MeshBasicMaterial({
        color: ELITE_AFFIX_DEFS.swift.ringColorInt,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      vampiric: new THREE.MeshBasicMaterial({
        color: ELITE_AFFIX_DEFS.vampiric.ringColorInt,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      explosive: new THREE.MeshBasicMaterial({
        color: ELITE_AFFIX_DEFS.explosive.ringColorInt,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
      stone: new THREE.MeshBasicMaterial({
        color: ELITE_AFFIX_DEFS.stone.ringColorInt,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    };
    this.eliteSwiftConeGeo = new THREE.ConeGeometry(0.14, 0.56, 5);
    this.eliteSwiftMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.92,
    });
    this.eliteGemOctaGeo = new THREE.OctahedronGeometry(0.22, 0);
    this.eliteVampiricMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
    });
    this.eliteExplosiveMat = new THREE.MeshBasicMaterial({
      color: 0xffa726,
    });
    this.eliteStoneSlabGeo = new THREE.BoxGeometry(0.42, 0.55, 0.16);
    this.eliteStoneMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.85,
      metalness: 0.18,
      flatShading: true,
    });
    // Unit-radius cached death-explosion floor telegraphs (scaled per explosion radius, NO PointLight/shadow)
    this.eliteExplosionRingGeo = new THREE.RingGeometry(0.92, 1.0, 24);
    this.eliteExplosionFillGeo = new THREE.CircleGeometry(1.0, 24);
    this.eliteExplosionRingMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.eliteExplosionFillMat = new THREE.MeshBasicMaterial({
      color: 0xea580c,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }

  public setSimplifiedGraphics(enabled: boolean) {
    this.setGraphicsQuality(enabled ? 'medium' : 'high');
  }

  public setControlScheme(scheme: ControlSchemeId) {
    this.controlScheme = scheme;
  }

  public setInteractKeyCode(code: string) {
    const clean = typeof code === 'string' && code.trim().length > 0 ? code.trim() : 'KeyE';
    this.interactKeyCode = clean;
    this.pushHudSnapshot();
  }

  public setTouchMoveVector(x: number, z: number) {
    const safeX = Number.isFinite(x) ? x : 0;
    const safeZ = Number.isFinite(z) ? z : 0;
    this.touchMoveX = Math.max(-1, Math.min(1, safeX));
    this.touchMoveZ = Math.max(-1, Math.min(1, safeZ));
  }

  public setRadarEnabled(enabled: boolean) {
    this.radarEnabled = enabled;
  }

  private isCurrentDayStage(): boolean {
    if (this.mapMode === 'arena') return true;
    return isDaytimeStage(this.labyrinthStage);
  }

  private applyAtmosphereForMapMode() {
    const isDayStage = this.isCurrentDayStage();
    const isLab = this.mapMode === 'labyrinth';
    const skyHex = isDayStage ? 0x87bce6 : 0x070b1a;
    const fogHex = isDayStage ? 0x9cc7e8 : 0x070b1a;

    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.setHex(skyHex);
    } else {
      this.scene.background = new THREE.Color(skyHex);
    }

    const fogDensity = isDayStage
      ? this.graphicsQuality === 'ultralow'
        ? 0.018
        : this.graphicsQuality === 'medium'
        ? 0.0095
        : 0.0055
      : isLab
      ? this.graphicsQuality === 'high'
        ? 0.009
        : 0.014
      : this.graphicsQuality === 'ultralow'
      ? 0.032
      : 0.016;

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.setHex(fogHex);
      this.scene.fog.density = fogDensity;
    } else {
      this.scene.fog = new THREE.FogExp2(fogHex, fogDensity);
    }

    this.scene.environmentIntensity = isDayStage ? 0.75 : 0.65;

    if (this.hemiLightRef) {
      if (isDayStage) {
        this.hemiLightRef.color.setHex(0xdbeafe);
        this.hemiLightRef.groundColor.setHex(0x5c5346);
        this.hemiLightRef.intensity = 0.85;
      } else {
        this.hemiLightRef.color.setHex(0x6482b8);
        this.hemiLightRef.groundColor.setHex(0x221c18);
        this.hemiLightRef.intensity = 0.78;
      }
    }
    if (this.keyLightRef) {
      if (isDayStage) {
        this.keyLightRef.color.setHex(0xfff2d6);
        this.keyLightRef.intensity = 0.85;
      } else {
        this.keyLightRef.color.setHex(0xffe2b0);
        this.keyLightRef.intensity = 1.15;
      }
    }
    if (this.rimLightRef) {
      this.rimLightRef.color.setHex(isDayStage ? 0x93c5fd : 0x38bdf8);
      this.rimLightRef.intensity = isDayStage ? 0.35 : 0.55;
    }

    if (isDayStage) {
      for (const tl of this.torchLightPool) {
        tl.intensity = 0;
      }
    }
  }

  private rebuildSkyEnvironment() {
    if (this.skyGroup) {
      this.scene.remove(this.skyGroup);
      this.disposeHierarchy(this.skyGroup);
      this.skyGroup = null;
    }
    this.celestialAnchor = null;
    this.driftingClouds = [];

    const skyGroup = new THREE.Group();
    const celestialAnchor = new THREE.Group();
    skyGroup.add(celestialAnchor);

    const isDayStage = this.isCurrentDayStage();

    if (isDayStage) {
      // Unlit low-poly Sun high in the sky (y = 65) + soft halo ring, castShadow = false
      const sunGeo = new THREE.IcosahedronGeometry(6.5, 1);
      const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8, fog: false });
      const sunMesh = new THREE.Mesh(sunGeo, sunMat);
      sunMesh.position.set(42, 65, -52);
      sunMesh.castShadow = false;
      sunMesh.receiveShadow = false;

      const haloGeo = new THREE.RingGeometry(7.6, 11.4, 24);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xfff4c2,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
        fog: false,
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.position.copy(sunMesh.position);
      haloMesh.lookAt(0, 1.7, 0);
      haloMesh.castShadow = false;
      haloMesh.receiveShadow = false;

      celestialAnchor.add(sunMesh, haloMesh);

      // 11 ultra-low-poly drifting clouds reusing ONE cached geometry and ONE MeshBasicMaterial
      if (!this.cloudSharedGeo) {
        this.cloudSharedGeo = new THREE.DodecahedronGeometry(3.2, 0);
      }
      if (!this.cloudSharedMat) {
        this.cloudSharedMat = new THREE.MeshBasicMaterial({
          color: 0xf8fafc,
          transparent: true,
          opacity: 0.82,
        });
      }

      const halfW = this.mapMode === 'labyrinth' ? Math.max(48, this.labyrinthHalfWidth + 28) : 78;
      const halfL = this.mapMode === 'labyrinth' ? Math.max(60, this.labyrinthHalfLength + 24) : 78;
      const cloudCount = 11;
      for (let i = 0; i < cloudCount; i++) {
        const cloud = new THREE.Group();
        const puffs = [
          { x: 0, y: 0, z: 0, sx: 1.55, sy: 0.62, sz: 1.05 },
          { x: -2.9, y: -0.35, z: 0.4, sx: 1.05, sy: 0.5, sz: 0.85 },
          { x: 3.1, y: -0.25, z: -0.35, sx: 1.15, sy: 0.52, sz: 0.9 },
        ];
        for (const pf of puffs) {
          const m = new THREE.Mesh(this.cloudSharedGeo, this.cloudSharedMat);
          m.position.set(pf.x, pf.y, pf.z);
          m.scale.set(pf.sx, pf.sy, pf.sz);
          m.castShadow = false;
          m.receiveShadow = false;
          m.userData.sharedSkyAsset = true;
          cloud.add(m);
        }
        const fracX = (i + 0.5) / cloudCount;
        const fracZ = ((i * 37) % 100) / 100;
        const cx = -halfW + fracX * halfW * 2;
        const cy = 32 + (i % 5) * 2.4;
        const cz = -halfL + fracZ * halfL * 2;
        cloud.position.set(cx, cy, cz);
        cloud.rotation.y = (i * 0.7) % (Math.PI * 2);
        skyGroup.add(cloud);
        this.driftingClouds.push({
          mesh: cloud,
          speed: 1.05 + (i % 4) * 0.32,
          minX: -halfW,
          maxX: halfW,
        });
      }
    } else {
      // Night Mode (Levels 3+): 1 single draw call star dome (~200 vertices, upper hemisphere r = 125, y = 18..110)
      const starCount = 200;
      const starPositions = new Float32Array(starCount * 3);
      const radius = 125;
      for (let i = 0; i < starCount; i++) {
        const y = 18 + ((i * 73 + 19) % 920) / 10; // 18..110
        const clampedY = Math.min(radius - 2, y);
        const ringR = Math.sqrt(Math.max(1, radius * radius - clampedY * clampedY));
        const theta = i * 2.399963229728653; // golden-angle distribution
        starPositions[i * 3] = Math.cos(theta) * ringR;
        starPositions[i * 3 + 1] = clampedY;
        starPositions[i * 3 + 2] = Math.sin(theta) * ringR;
      }
      const starsGeo = new THREE.BufferGeometry();
      starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      const starsMat = new THREE.PointsMaterial({
        color: 0xe2e8f0,
        size: 1.1,
        sizeAttenuation: true,
        fog: false,
      });
      const starsPoints = new THREE.Points(starsGeo, starsMat);
      starsPoints.frustumCulled = false;

      // Unlit low-poly Moon high in the night sky (y = 62) + translucent glow ring (opacity 0.2, fog: false)
      const moonGeo = new THREE.IcosahedronGeometry(5.5, 1);
      const moonMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe, fog: false });
      const moonMesh = new THREE.Mesh(moonGeo, moonMat);
      moonMesh.position.set(-38, 62, -56);
      moonMesh.castShadow = false;
      moonMesh.receiveShadow = false;

      const moonGlowGeo = new THREE.RingGeometry(6.5, 9.8, 24);
      const moonGlowMat = new THREE.MeshBasicMaterial({
        color: 0xbfdbfe,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
        fog: false,
      });
      const moonGlow = new THREE.Mesh(moonGlowGeo, moonGlowMat);
      moonGlow.position.copy(moonMesh.position);
      moonGlow.lookAt(0, 1.7, 0);
      moonGlow.castShadow = false;
      moonGlow.receiveShadow = false;

      celestialAnchor.add(starsPoints, moonMesh, moonGlow);
    }

    this.scene.add(skyGroup);
    this.skyGroup = skyGroup;
    this.celestialAnchor = celestialAnchor;
    this.updateSkyEnvironment(0);
  }

  private updateSkyEnvironment(dt: number) {
    if (this.celestialAnchor) {
      const refX = this.mode === 'title' ? this.camera.position.x : this.playerPos.x;
      const refZ = this.mode === 'title' ? this.camera.position.z : this.playerPos.z;
      this.celestialAnchor.position.set(refX, 0, refZ);
    }
    if (dt > 0 && this.driftingClouds.length > 0) {
      for (const c of this.driftingClouds) {
        c.mesh.position.x += c.speed * dt;
        if (c.mesh.position.x > c.maxX) {
          c.mesh.position.x = c.minX;
        }
      }
    }
  }

  public setGraphicsQuality(quality: GraphicsQuality) {
    this.graphicsQuality = quality;
    this.simplifiedGraphics = quality !== 'high';
    const isMobile = isMobileTouchDevice();
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const gfx = computeRendererGraphicsConfig(quality, dpr, this.isSoftwareGl, isMobile);
    this.renderer.setPixelRatio(gfx.pixelRatio);
    this.renderer.domElement.style.imageRendering = gfx.imageRendering;
    this.renderer.shadowMap.enabled = gfx.shadowsEnabled;
    if (this.keyLightRef) {
      this.keyLightRef.castShadow = gfx.shadowsEnabled;
    }
    this.camera.far = gfx.cameraFar;

    const maxTorchLights = quality === 'high' ? 6 : quality === 'medium' ? 4 : 0;
    for (let i = maxTorchLights; i < this.torchLightPool.length; i++) {
      this.torchLightPool[i].intensity = 0;
    }

    if (this.remoteMeshes.size > 0) {
      const wantDetailed = quality === 'high';
      for (const entry of this.remoteMeshes.values()) {
        if (entry.isDetailed !== wantDetailed) {
          entry.group.remove(entry.bodyGroup);
          this.disposeHierarchy(entry.bodyGroup);
          const nextBody = this.createRemoteWizardMesh(entry.staffId, wantDetailed);
          entry.group.add(nextBody);
          entry.bodyGroup = nextBody;
          entry.isDetailed = wantDetailed;
        }
      }
    }

    this.applyAtmosphereForMapMode();
    this.camera.updateProjectionMatrix();
    this.renderer.shadowMap.needsUpdate = true;
  }

  private createCobblestoneTextures(repeatCount = 45): {
    map: THREE.CanvasTexture;
    bumpMap: THREE.CanvasTexture;
  } {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#1b2130';
    ctx.fillRect(0, 0, 256, 256);

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 256;
    bumpCanvas.height = 256;
    const bCtx = bumpCanvas.getContext('2d')!;
    bCtx.fillStyle = '#222222';
    bCtx.fillRect(0, 0, 256, 256);

    const rows = 8;
    const cols = 8;
    const w = 256 / cols;
    const h = 256 / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const offsetX = (r % 2) * (w * 0.5);
        const x = (c * w + offsetX) % 256;
        const y = r * h;
        const shade = 52 + ((r * 7 + c * 13) % 16);
        ctx.fillStyle = `rgb(${shade}, ${shade + 5}, ${shade + 14})`;
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 5);
        ctx.fill();

        bCtx.fillStyle = '#c8c8c8';
        bCtx.beginPath();
        bCtx.roundRect(x + 2, y + 2, w - 4, h - 4, 5);
        bCtx.fill();
      }
    }

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeatCount, repeatCount);
    map.anisotropy = maxAniso;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(repeatCount, repeatCount);
    bumpMap.anisotropy = maxAniso;

    return { map, bumpMap };
  }

  /**
   * Switches between Mode 1 ('arena' — PvP & Endless Polygon) and Mode 2 ('labyrinth' — 10x Larger Multi-Stage Maze).
   * When preserveChosenPet is true (entering Stage 1 -> Stage 2 -> Stage 3), the player's chosen pet is carried over
   * with all its stats, and wild pet sanctuaries are not re-spawned.
   */
  public setDifficultyTier(tier: DifficultyTier) {
    this.difficultyTier = tier === 2 ? 2 : tier === 0 ? 0 : 1;
    this.pushHudSnapshot();
  }

  public getDifficultyTier(): DifficultyTier {
    return this.difficultyTier;
  }

  public restoreCharacterPet(
    species: TameableSpeciesId | 'none',
    level: number,
    trainingStep: number,
    petXp: number
  ) {
    if (species === 'none') {
      this.savedCharacterPet = null;
      return;
    }
    this.savedCharacterPet = {
      species,
      level: Math.max(1, Math.min(10, Math.round(level))),
      trainingStep: Math.max(0, Math.min(5, Math.round(trainingStep))),
      petXp: Math.max(0, Math.round(petXp)),
    };
    if (this.activeTamedPet && this.activeTamedPet.species === species) {
      this.activeTamedPet.level = this.savedCharacterPet.level;
      this.activeTamedPet.trainingStep = this.savedCharacterPet.trainingStep;
      this.activeTamedPet.petXp = this.savedCharacterPet.petXp;
      this.activeTamedPet.baseScale = Number(
        (1.0 + (this.activeTamedPet.level - 1) * 0.14).toFixed(2)
      );
      this.activeTamedPet.targetScale = this.activeTamedPet.baseScale;
      this.activeTamedPet.scaleMultiplier = this.activeTamedPet.baseScale;
      this.activeTamedPet.mesh.scale.setScalar(this.activeTamedPet.baseScale);
      const def = PET_CATALOG[this.activeTamedPet.species];
      this.activeTamedPet.baseAttack =
        def.baseAttack +
        (this.activeTamedPet.level - 1) * 2 +
        this.activeTamedPet.trainingStep;
      this.activeTamedPet.attackPower = this.activeTamedPet.baseAttack;
      this.updatePetBadge(this.activeTamedPet);
      this.pushHudSnapshot();
    }
  }

  private disposeHierarchy(obj: THREE.Object3D) {
    obj.traverse((child) => {
      if (
        child.userData?.sharedLootAsset ||
        child.userData?.sharedSkyAsset ||
        child.userData?.sharedCritterAsset ||
        child.userData?.sharedEliteAsset
      ) {
        return;
      }
      if (child instanceof THREE.Mesh || child instanceof THREE.Sprite || child instanceof THREE.Points) {
        if ((child instanceof THREE.Mesh || child instanceof THREE.Points) && child.geometry) {
          child.geometry.dispose();
        }
        const rawMat = child.material;
        const mats = Array.isArray(rawMat) ? rawMat : [rawMat];
        for (const m of mats) {
          if (!m) continue;
          const std = m as THREE.MeshStandardMaterial;
          std.map?.dispose();
          std.bumpMap?.dispose();
          m.dispose();
        }
      }
    });
  }

  private removeAndDisposeProjectile(index: number) {
    const proj = this.projectiles[index];
    if (!proj) return;
    this.scene.remove(proj.mesh);
    this.disposeHierarchy(proj.mesh);
    this.projectiles.splice(index, 1);
  }

  public loadMapMode(targetMode: GameMapMode, stage: LabyrinthStageId = 1, preserveChosenPet = false) {
    audioEngine.setCampfireLoop(false);
    this.mapMode = targetMode;
    this.labyrinthStage = stage;

    const savedPetState =
      preserveChosenPet && this.activeTamedPet
        ? {
            species: this.activeTamedPet.species,
            level: this.activeTamedPet.level,
            trainingStep: this.activeTamedPet.trainingStep,
            petXp: this.activeTamedPet.petXp,
          }
        : this.savedCharacterPet
        ? { ...this.savedCharacterPet }
        : null;

    // Clear previous world entities and dispose their WebGL geometries/materials/textures
    this.disposeHierarchy(this.worldContentGroup);
    while (this.worldContentGroup.children.length > 0) {
      this.worldContentGroup.remove(this.worldContentGroup.children[0]);
    }
    this.props = [];
    this.heldProp = null;
    this.animals = [];
    this.activeTamedPet = null;
    this.enemies = [];
    this.killedEnemyIds.clear();
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      this.removeAndDisposeProjectile(i);
    }
    this.iceRainZones = [];
    this.frostWindZones = [];
    this.mudPuddles = [];
    this.firePools = [];
    this.earthquakeLines = [];
    for (const boulder of this.rollingBoulders) {
      this.worldContentGroup.remove(boulder.mesh);
      this.disposeHierarchy(boulder.mesh);
    }
    this.rollingBoulders = [];
    this.harvestNodes = [];
    this.lootDrops = [];
    this.ambientCritters = [];
    if (!this.lootAssetCache) {
      this.lootAssetCache = createLootAssetCache();
    }
    if (!this.critterAssetCache) {
      this.critterAssetCache = createCritterAssetCache();
    }
    this.floorTraps = [];
    this.laserTraps = [];
    this.spikeTrapZones = [];
    this.chests = [];
    this.runeGates = [];
    this.runeButtons = [];
    this.campfires = [];
    this.playerBed = null;
    this.isSleepingOnBed = false;
    this.isDowned = false;
    this.downedRemainingSec = 0;
    this.postReviveInvulnTimer = 0;
    this.reviveHoldTargetId = null;
    this.reviveHoldProgress = 0;
    this.reviveBlockedToastCooldown = 0;
    this.mobileHoldInteract = false;
    this.builtWalls = [];
    this.waterLakes = [];
    this.snowPatches = [];
    this.activeElementalAlly = null;
    this.playerCombatEngageTimer = 0;
    this.playerBurnTimer = 0;
    this.playerBurnTickAccum = 0;
    this.playerStunTimer = 0;
    this.playerRegenTimer = 0;
    this.playerSpeedBuffTimer = 0;
    this.playerSlowTimer = 0;
    this.playerMudBallSlowTimer = 0;
    this.respawnWeaknessTimer = 0;
    this.playerFearTimer = 0;
    this.playerFearImmunityTimer = 0;
    this.lastHealFeedback = null;
    this.dashCooldown = 0;
    this.dashTimer = 0;
    this.dashInvulnTimer = 0;
    this.eliteExplosions = [];
    this.tookDamageThisStage = false;
    this.labyrinthWalls = [];
    this.labyrinthTorchPositions = [];
    for (const tl of this.torchLightPool) {
      tl.intensity = 0;
    }
    this.clearFloatingDamageNumbers();
    this.finishPortalGroup = null;
    if (this.activeArcaneSword) {
      this.dismissArcaneSword();
    }

    if (!preserveChosenPet) {
      this.activeFoodBuff = null;
      this.activeBatFoodBuff = null;
      this.recomputeMaxVitals();
      for (const k of Object.keys(this.spellCooldowns) as SpellId[]) {
        this.spellCooldowns[k] = 0;
      }
      this.hp = this.maxHp;
      this.mp = this.maxMp;
    } else {
      this.recomputeMaxVitals();
      // Entering next Stage Portal restores a bit of HP/MP for the harder floor
      this.hp = Math.min(this.maxHp, this.hp + 35);
      this.mp = Math.min(this.maxMp, this.mp + 35);
    }

    this.yaw = 0;
    this.pitch = 0;

    if (targetMode === 'arena') {
      this.wave = 0;
      this.arenaNextWave = 1;
      this.arenaPhase = 'waiting_start';
      this.arenaIntermissionTimer = 0;
      this.arenaEffectiveStage = 1;
      this.arenaEffectiveDifficulty = this.difficultyTier;
      this.arenaEndlessCycle = 0;
      this.arenaBossChestDroppedForWave = 0;
      this.playerPos.set(0, 0, 18);
      this.buildArenaEnvironment();
      this.spawnArenaEntities();
    } else {
      this.buildLabyrinthEnvironment();
      // Spawn at the safe beginning of the first Labyrinth corridor facing East (+X) along the hall (or facing North toward the target on Stage 0)
      this.playerPos.set(this.labyrinthStartX, 0, this.labyrinthStartZ);
      this.yaw = stage === 0 ? 0 : -Math.PI / 2;
      this.spawnLabyrinthEntities(savedPetState);
    }
    this.rebuildSkyEnvironment();
    this.applyAtmosphereForMapMode();
    this.spawnAmbientCritters();
    this.applyEquippedGear(this.equipped, { refillVitals: false });
  }

  private buildArenaEnvironment() {
    const { map, bumpMap } = this.createCobblestoneTextures(24);

    const groundGeo = new THREE.CircleGeometry(95, 48);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map,
      bumpMap,
      bumpScale: 0.08,
      roughness: 0.82,
      metalness: 0.1,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = !this.isSoftwareGl;
    this.worldContentGroup.add(ground);

    const ringGroup = new THREE.Group();
    ringGroup.position.y = 0.02;
    const outerRingGeo = new THREE.RingGeometry(11.2, 12.0, 48);
    outerRingGeo.rotateX(-Math.PI / 2);
    const runeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.75,
      roughness: 0.3,
      metalness: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    ringGroup.add(new THREE.Mesh(outerRingGeo, runeMat));
    this.worldContentGroup.add(ringGroup);

    // Natural outdoor craggy rock boundary cliffs
    const rockCount = 36;
    const rockGeo = new THREE.DodecahedronGeometry(3.2, 1);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.9, metalness: 0.08 });
    const rockInstanced = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
    for (let i = 0; i < rockCount; i++) {
      const a = (i / rockCount) * Math.PI * 2;
      const r = 42 + (i % 3) * 4;
      const s = 0.85 + (i % 5) * 0.28;
      _dummyObj.position.set(Math.cos(a) * r, s * 1.4, Math.sin(a) * r);
      _dummyObj.rotation.set(i * 0.4, a, i * 0.2);
      _dummyObj.scale.set(s * 1.3, s * (0.9 + (i % 4) * 0.35), s);
      _dummyObj.updateMatrix();
      rockInstanced.setMatrixAt(i, _dummyObj.matrix);
    }
    rockInstanced.instanceMatrix.needsUpdate = true;
    rockInstanced.computeBoundingSphere();
    this.worldContentGroup.add(rockInstanced);

    // Shallow water lake in Arena mode so Water -> Snow -> Water Helper / Snowman works in Arena too!
    this.spawnWaterLake({
      id: 'lake_arena',
      x: -14,
      z: 2,
      radiusX: 8.2,
      radiusZ: 5.4,
      label: 'Озеро Дуэльной Арены',
    });
  }

  private createSanctuaryArchMesh(): THREE.Group {
    // Pure glowing golden-cyan arcane portal ring (grey stone towers removed as requested!)
    const archGroup = new THREE.Group();
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0xb45309,
      emissiveIntensity: 0.6,
      roughness: 0.25,
      metalness: 0.85,
    });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.4,
      roughness: 0.15,
      metalness: 0.2,
    });

    const portalRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.28, 12, 32), trimMat);
    portalRing.position.set(0, 4.4, 0);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.14, 10, 28), crystalMat);
    innerRing.position.set(0, 4.4, 0);
    const spireCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), crystalMat);
    spireCrystal.position.set(0, 9.5, 0);

    archGroup.add(portalRing, innerRing, spireCrystal);
    return archGroup;
  }

  /**
  /**
   * Builds the Ancient Arcane Hedge & Stone Labyrinth for Stages 1, 2, and 3 using verified traversable layouts.
   */
  private buildLabyrinthEnvironment() {
    const layout = getLabyrinthStageLayout(this.labyrinthStage);
    this.labyrinthStartX = layout.startX;
    this.labyrinthStartZ = layout.startZ;
    this.labyrinthHalfWidth = layout.halfWidth;
    this.labyrinthHalfLength = layout.halfLength;
    this.labyrinthGoalPos.set(0, 0, layout.goalZ);

    const { map, bumpMap } = this.createCobblestoneTextures(
      this.labyrinthStage === 5
        ? 112
        : this.labyrinthStage === 4
        ? 96
        : this.labyrinthStage === 3
        ? 80
        : 64
    );

    const groundW = layout.halfWidth * 2 + 44;
    const groundD = layout.halfLength * 2 + 44;
    const groundGeo = new THREE.PlaneGeometry(groundW, groundD);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      map,
      bumpMap,
      bumpScale: 0.08,
      roughness: 0.88,
      metalness: 0.06,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = !this.isSoftwareGl;
    this.worldContentGroup.add(ground);

    const stoneWallMat = new THREE.MeshStandardMaterial({
      color: 0x293242,
      roughness: 0.85,
      metalness: 0.15,
    });
    const hedgeMat = new THREE.MeshStandardMaterial({
      color:
        this.labyrinthStage === 5
          ? 0x311042
          : this.labyrinthStage === 4
          ? 0x3b0764
          : this.labyrinthStage === 3
          ? 0x1e1b4b
          : 0x134e3a,
      roughness: 0.72,
      metalness: 0.08,
    });
    const capGoldMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.32,
      metalness: 0.82,
    });

    const pillarMatrices: THREE.Matrix4[] = [];
    const capMatrices: THREE.Matrix4[] = [];
    const sconceMatrices: THREE.Matrix4[] = [];
    const flameMatrices: THREE.Matrix4[] = [];
    const pillarPlacedKeys = new Set<string>();
    const mat4 = new THREE.Matrix4();
    const posVec = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scaleVec = new THREE.Vector3(1, 1, 1);

    for (const ws of layout.wallSpecs) {
      const wallGroup = new THREE.Group();
      wallGroup.position.set(ws.x, 0, ws.z);

      const stoneBase = new THREE.Mesh(new THREE.BoxGeometry(ws.w, 1.8, ws.d), stoneWallMat);
      stoneBase.position.y = 0.9;
      const hedgeBody = new THREE.Mesh(
        new THREE.BoxGeometry(ws.w * 0.96, 3.4, ws.d * 0.96),
        hedgeMat
      );
      hedgeBody.position.y = 3.5;
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(ws.w, 0.25, ws.d), capGoldMat);
      goldTrim.position.y = 1.85;

      wallGroup.add(stoneBase, hedgeBody, goldTrim);
      this.worldContentGroup.add(wallGroup);

      // Compute low-poly stone pillars & torches along wall segments to break up flat wall runs
      const isHoriz = ws.w >= ws.d;
      const longLen = isHoriz ? ws.w : ws.d;
      const thick = isHoriz ? ws.d : ws.w;
      if (longLen >= 10) {
        const span = Math.max(0, longLen - 3.0);
        const segCount = Math.max(1, Math.round(span / 20));
        for (let s = 0; s <= segCount; s++) {
          const t = segCount === 0 ? 0.5 : s / segCount;
          const along = -span / 2 + t * span;

          // Determine which side(s) face into the playable labyrinth interior
          const isOuterNegX = !isHoriz && ws.x <= -layout.halfWidth + 1;
          const isOuterPosX = !isHoriz && ws.x >= layout.halfWidth - 1;
          const isOuterNegZ = isHoriz && ws.z <= -layout.halfLength + 1;
          const isOuterPosZ = isHoriz && ws.z >= layout.halfLength - 1;
          const isOuterWall = isOuterNegX || isOuterPosX || isOuterNegZ || isOuterPosZ;

          let nx = 0;
          let nz = 0;
          if (isHoriz) {
            nz = isOuterNegZ ? 1 : isOuterPosZ ? -1 : s % 2 === 0 ? 1 : -1;
          } else {
            nx = isOuterNegX ? 1 : isOuterPosX ? -1 : s % 2 === 0 ? 1 : -1;
          }

          const px = isHoriz ? ws.x + along : ws.x + nx * (thick * 0.5 - 0.14);
          const pz = isHoriz ? ws.z + nz * (thick * 0.5 - 0.14) : ws.z + along;

          const dedupKey = `${Math.round(px / 2)}_${Math.round(pz / 2)}`;
          if (pillarPlacedKeys.has(dedupKey)) continue;
          pillarPlacedKeys.add(dedupKey);

          // Pillar shaft (height 5.4 -> center y = 2.7, flush with floor y = 0)
          posVec.set(px, 2.7, pz);
          quat.identity();
          mat4.compose(posVec, quat, scaleVec);
          pillarMatrices.push(mat4.clone());

          // Plinth & capital blocks
          posVec.set(px, 0.22, pz);
          mat4.compose(posVec, quat, scaleVec);
          capMatrices.push(mat4.clone());
          posVec.set(px, 5.45, pz);
          mat4.compose(posVec, quat, scaleVec);
          capMatrices.push(mat4.clone());

          // Add wall torch ONLY on Night Stages (Levels 3+); remove all torches on Day Stages (Levels 0, 1, 2)
          if (!isDaytimeStage(this.labyrinthStage)) {
            const distGoal = Math.hypot(px - this.labyrinthGoalPos.x, pz - this.labyrinthGoalPos.z);
            const distStart = Math.hypot(px - this.labyrinthStartX, pz - this.labyrinthStartZ);
            const shouldPlaceTorch =
              distGoal > 6.5 &&
              distStart > 4.5 &&
              (isOuterWall ? s % 2 === 1 : s % 2 === 0 || segCount <= 1);
            if (shouldPlaceTorch) {
              const tx = px + nx * 0.52;
              const tz = pz + nz * 0.52;
              posVec.set(tx, 2.95, tz);
              mat4.compose(posVec, quat, scaleVec);
              sconceMatrices.push(mat4.clone());

              posVec.set(tx, 3.42, tz);
              mat4.compose(posVec, quat, scaleVec);
              flameMatrices.push(mat4.clone());

              this.labyrinthTorchPositions.push({
                x: tx + nx * 1.15,
                y: 2.55,
                z: tz + nz * 1.15,
                phase: this.labyrinthTorchPositions.length * 1.17,
              });
            }
          }
        }
      }
    }

    if (pillarMatrices.length > 0) {
      const pillarGeo = new THREE.CylinderGeometry(0.42, 0.5, 5.4, 6);
      const pillarMat = new THREE.MeshStandardMaterial({
        color: 0x3b4456,
        roughness: 0.9,
        metalness: 0.12,
        flatShading: true,
      });
      const pillarInst = new THREE.InstancedMesh(pillarGeo, pillarMat, pillarMatrices.length);
      for (let i = 0; i < pillarMatrices.length; i++) {
        pillarInst.setMatrixAt(i, pillarMatrices[i]);
      }
      pillarInst.instanceMatrix.needsUpdate = true;
      pillarInst.computeBoundingSphere();
      this.worldContentGroup.add(pillarInst);

      const capGeo = new THREE.BoxGeometry(1.12, 0.44, 1.12);
      const capMat = new THREE.MeshStandardMaterial({
        color: 0x242b38,
        roughness: 0.85,
        metalness: 0.2,
        flatShading: true,
      });
      const capInst = new THREE.InstancedMesh(capGeo, capMat, capMatrices.length);
      for (let i = 0; i < capMatrices.length; i++) {
        capInst.setMatrixAt(i, capMatrices[i]);
      }
      capInst.instanceMatrix.needsUpdate = true;
      capInst.computeBoundingSphere();
      this.worldContentGroup.add(capInst);
    }

    if (sconceMatrices.length > 0) {
      const sconceGeo = new THREE.CylinderGeometry(0.09, 0.06, 0.62, 5);
      const sconceMat = new THREE.MeshStandardMaterial({
        color: 0x1e2430,
        roughness: 0.45,
        metalness: 0.75,
        flatShading: true,
      });
      const sconceInst = new THREE.InstancedMesh(sconceGeo, sconceMat, sconceMatrices.length);
      for (let i = 0; i < sconceMatrices.length; i++) {
        sconceInst.setMatrixAt(i, sconceMatrices[i]);
      }
      sconceInst.instanceMatrix.needsUpdate = true;
      sconceInst.computeBoundingSphere();
      this.worldContentGroup.add(sconceInst);

      const flameGeo = new THREE.ConeGeometry(0.19, 0.48, 5);
      const flameMat = new THREE.MeshBasicMaterial({
        color: 0xffb32c,
      });
      const flameInst = new THREE.InstancedMesh(flameGeo, flameMat, flameMatrices.length);
      for (let i = 0; i < flameMatrices.length; i++) {
        flameInst.setMatrixAt(i, flameMatrices[i]);
      }
      flameInst.instanceMatrix.needsUpdate = true;
      flameInst.computeBoundingSphere();
      this.worldContentGroup.add(flameInst);
    }

    this.labyrinthWalls = layout.wallBoxes;

    // Glowing Waypoint Braziers & Guiding Floor Runes along the winding path from Start to Finish
    const waypoints =
      this.labyrinthStage === 3
        ? [
            new THREE.Vector3(0, 0, 132),
            new THREE.Vector3(44, 0, 118),
            new THREE.Vector3(44, 0, 90),
            new THREE.Vector3(-44, 0, 88),
            new THREE.Vector3(-44, 0, 62),
            new THREE.Vector3(44, 0, 60),
            new THREE.Vector3(44, 0, 34),
            new THREE.Vector3(-44, 0, 32),
            new THREE.Vector3(-44, 0, 6),
            new THREE.Vector3(44, 0, 4),
            new THREE.Vector3(44, 0, -22),
            new THREE.Vector3(-44, 0, -24),
            new THREE.Vector3(-44, 0, -50),
            new THREE.Vector3(44, 0, -52),
            new THREE.Vector3(44, 0, -78),
            new THREE.Vector3(-44, 0, -80),
            new THREE.Vector3(-44, 0, -106),
            new THREE.Vector3(0, 0, -124),
          ]
        : [
            new THREE.Vector3(0, 0, 86),
            new THREE.Vector3(34, 0, 82),
            new THREE.Vector3(36, 0, 48),
            new THREE.Vector3(-34, 0, 46),
            new THREE.Vector3(-36, 0, 8),
            new THREE.Vector3(34, 0, 8),
            new THREE.Vector3(36, 0, -32),
            new THREE.Vector3(-34, 0, -32),
            new THREE.Vector3(-34, 0, -72),
            new THREE.Vector3(0, 0, -82),
          ];

    // Grey waypoint towers/pedestals removed as requested ("давай уберем вообще эти серые башни видимо они ничего не делают")

    // Grand Finish Portal at the Heart of the Labyrinth
    this.finishPortalGroup = this.createSanctuaryArchMesh();
    this.finishPortalGroup.position.copy(this.labyrinthGoalPos);

    const portalVortexGeo = new THREE.CircleGeometry(4.4, 32);
    const portalVortexMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    });
    const vortex = new THREE.Mesh(portalVortexGeo, portalVortexMat);
    vortex.position.set(0, 5.5, 0);
    this.finishPortalGroup.add(vortex);
    // On Stage 0 (Уровень 0), the Portal to Stage 1 only appears after all 12 training enemies are defeated!
    this.finishPortalGroup.visible = this.labyrinthStage !== 0;
    this.worldContentGroup.add(this.finishPortalGroup);

    // Spawn the Stage-Specific Shallow Water Lakes (Stage 5 has 2 water lakes in two places!):
    const stageLakes = getLabyrinthWaterLakes(this.labyrinthStage);
    for (const lakeSpec of stageLakes) {
      this.spawnWaterLake(lakeSpec);
    }
  }

  private spawnWaterLake(spec: WaterLakeSpec) {
    const group = new THREE.Group();
    group.position.set(spec.x, 0.015, spec.z);

    // Shallow sandy/pebble shoreline rim
    const shoreMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.9,
      metalness: 0.1,
    });
    const shoreGeo = new THREE.CircleGeometry(1.0, 36);
    shoreGeo.rotateX(-Math.PI / 2);
    const shoreDisc = new THREE.Mesh(shoreGeo, shoreMat);
    shoreDisc.scale.set(spec.radiusX + 0.85, 1, spec.radiusZ + 0.85);
    shoreDisc.position.y = 0.005;
    group.add(shoreDisc);

    // Glowing translucent shallow water surface
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.35,
      transparent: true,
      opacity: 0.82,
    });
    const waterGeo = new THREE.CircleGeometry(1.0, 40);
    waterGeo.rotateX(-Math.PI / 2);
    const waterSurface = new THREE.Mesh(waterGeo, waterMat);
    waterSurface.scale.set(spec.radiusX, 1, spec.radiusZ);
    waterSurface.position.y = 0.022;
    group.add(waterSurface);

    // Animated water ripple rings
    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const rGeo1 = new THREE.RingGeometry(0.45, 0.5, 32);
    rGeo1.rotateX(-Math.PI / 2);
    const rippleRing1 = new THREE.Mesh(rGeo1, rippleMat);
    rippleRing1.scale.set(spec.radiusX, 1, spec.radiusZ);
    rippleRing1.position.y = 0.032;

    const rGeo2 = new THREE.RingGeometry(0.75, 0.79, 32);
    rGeo2.rotateX(-Math.PI / 2);
    const rippleRing2 = new THREE.Mesh(rGeo2, rippleMat);
    rippleRing2.scale.set(spec.radiusX, 1, spec.radiusZ);
    rippleRing2.position.y = 0.032;
    group.add(rippleRing1, rippleRing2);

    // Decorative shoreline stones
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.85,
      flatShading: true,
    });
    const rockSteps = 14;
    for (let i = 0; i < rockSteps; i++) {
      const a = (i / rockSteps) * Math.PI * 2;
      const rx = Math.cos(a) * (spec.radiusX + 0.35);
      const rz = Math.sin(a) * (spec.radiusZ + 0.35);
      const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38 + (i % 3) * 0.14, 0), stoneMat);
      pebble.position.set(rx, 0.14, rz);
      pebble.scale.set(1.2, 0.55, 1.0);
      group.add(pebble);
    }

    this.worldContentGroup.add(group);
    this.waterLakes.push({
      id: spec.id,
      spec,
      mesh: group,
      waterSurface,
      rippleRing1,
      rippleRing2,
      position: new THREE.Vector3(spec.x, 0, spec.z),
      animPhase: 0,
    });
  }

  /**
   * Freezes part of a shallow water lake into a 3D Snow Patch (`Снег`) when hit by Ice Magic (`Лед` [2]).
   */
  public freezeWaterIntoSnowPatch(targetPoint: THREE.Vector3): SnowPatchActor {
    // If a snow patch already exists very close to targetPoint, refresh/return it
    for (const existing of this.snowPatches) {
      if (Math.hypot(existing.position.x - targetPoint.x, existing.position.z - targetPoint.z) < 2.6) {
        this.spawnParticles(_v1.copy(existing.position).setY(0.4), 0xe0f2fe, 24, 5.5);
        return existing;
      }
    }

    const pos = new THREE.Vector3(targetPoint.x, 0.04, targetPoint.z);
    const radius = 3.5;
    const group = new THREE.Group();
    group.position.copy(pos);

    const snowMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xbae6fd,
      emissiveIntensity: 0.32,
      roughness: 0.65,
      metalness: 0.05,
      flatShading: true,
    });
    const iceRimMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.5,
      roughness: 0.2,
      metalness: 0.35,
      flatShading: true,
    });

    const baseDiscGeo = new THREE.CylinderGeometry(radius, radius + 0.35, 0.14, 20);
    const baseDisc = new THREE.Mesh(baseDiscGeo, snowMat);
    baseDisc.position.y = 0.07;
    group.add(baseDisc);

    // Layered snow mounds on the frozen patch
    const moundOffsets = [
      { x: -1.1, z: -0.6, r: 1.15, h: 0.35 },
      { x: 1.0, z: 0.5, r: 1.05, h: 0.32 },
      { x: 0.1, z: -0.9, r: 0.95, h: 0.28 },
      { x: -0.4, z: 0.9, r: 1.1, h: 0.3 },
    ];
    for (const m of moundOffsets) {
      const mound = new THREE.Mesh(new THREE.SphereGeometry(m.r, 12, 8), snowMat);
      mound.scale.set(1, m.h / m.r, 1);
      mound.position.set(m.x, 0.12, m.z);
      group.add(mound);
    }

    // Frost crystals around the edge
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 5), iceRimMat);
      shard.position.set(Math.cos(a) * (radius - 0.35), 0.26, Math.sin(a) * (radius - 0.35));
      shard.rotation.z = -Math.cos(a) * 0.25;
      shard.rotation.x = Math.sin(a) * 0.25;
      group.add(shard);
    }

    this.worldContentGroup.add(group);
    const patch: SnowPatchActor = {
      id: `snow_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      mesh: group,
      position: new THREE.Vector3(pos.x, 0, pos.z),
      radius,
      animPhase: 0,
    };
    this.snowPatches.push(patch);
    this.spawnParticles(_v1.copy(pos).setY(0.5), 0xe0f2fe, 32, 6.5);
    return patch;
  }

  /**
   * Determines whether the player's crosshair is currently aimed at a Snow patch (`'snow'`),
   * a Shallow Water lake (`'water'`), or neither (`'none'`).
   */
  public getAimedSurfaceInfo(): {
    target: AimSurfaceTarget;
    point: THREE.Vector3 | null;
    lake: WaterLakeActor | null;
    snowPatch: SnowPatchActor | null;
  } {
    if (!this.camera) {
      return { target: 'none', point: null, lake: null, snowPatch: null };
    }

    // Use un-bobbed eye position and un-shaken yaw/pitch so walking never causes aimSurfaceTarget to flicker!
    const eyeX = this.playerPos.x;
    const eyeY = 1.72;
    const eyeZ = this.playerPos.z;
    const cosPitch = Math.cos(this.pitch);
    _aimDir
      .set(
        -Math.sin(this.yaw) * cosPitch,
        Math.sin(this.pitch),
        -Math.cos(this.yaw) * cosPitch
      )
      .normalize();

    _aimFlatFwd.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    let sampleCount = 0;

    // 1. Exact camera ray intersection with ground plane y = 0.03
    if (_aimDir.y < -0.015) {
      const t = (0.03 - eyeY) / _aimDir.y;
      if (t > 0.5 && t <= 34) {
        _aimSamples[sampleCount++].set(eyeX + _aimDir.x * t, 0, eyeZ + _aimDir.z * t);
      }
    }

    // 2. Also sample forward ground look points (5m, 8.5m, 12.5m ahead) when looking horizontally toward a lake/snow patch
    if (_aimDir.y >= -0.35 && _aimDir.y <= 0.32) {
      for (let dIdx = 0; dIdx < _aimSampleDists.length; dIdx++) {
        const dist = _aimSampleDists[dIdx];
        _aimSamples[sampleCount++].set(
          this.playerPos.x + _aimFlatFwd.x * dist,
          0,
          this.playerPos.z + _aimFlatFwd.z * dist
        );
      }
    }

    // First check Snow patches (since Snow patches sit on top of Water lakes!)
    for (let s = 0; s < sampleCount; s++) {
      const pt = _aimSamples[s];
      for (const patch of this.snowPatches) {
        const d = Math.hypot(pt.x - patch.position.x, pt.z - patch.position.z);
        if (d <= patch.radius + 1.1) {
          if (
            this.mapMode === 'labyrinth' &&
            segmentHitsWall(
              this.playerPos.x,
              this.playerPos.z,
              patch.position.x,
              patch.position.z,
              this.labyrinthWalls,
              0.15
            )
          ) {
            continue;
          }
          return {
            target: 'snow',
            point: patch.position.clone(),
            lake: null,
            snowPatch: patch,
          };
        }
      }
    }

    // Next check Water lakes
    for (let s = 0; s < sampleCount; s++) {
      const pt = _aimSamples[s];
      for (const lake of this.waterLakes) {
        const nx = (pt.x - lake.position.x) / (lake.spec.radiusX + 1.0);
        const nz = (pt.z - lake.position.z) / (lake.spec.radiusZ + 1.0);
        if (nx * nx + nz * nz <= 1.0) {
          if (
            this.mapMode === 'labyrinth' &&
            segmentHitsWall(
              this.playerPos.x,
              this.playerPos.z,
              pt.x,
              pt.z,
              this.labyrinthWalls,
              0.15
            )
          ) {
            continue;
          }
          // Clamp point inside lake ellipse
          const distScale = Math.hypot(
            (pt.x - lake.position.x) / lake.spec.radiusX,
            (pt.z - lake.position.z) / lake.spec.radiusZ
          );
          const clampedPt = pt.clone();
          if (distScale > 0.78) {
            clampedPt.x =
              lake.position.x + ((pt.x - lake.position.x) / distScale) * 0.78;
            clampedPt.z =
              lake.position.z + ((pt.z - lake.position.z) / distScale) * 0.78;
          }
          return {
            target: 'water',
            point: clampedPt,
            lake,
            snowPatch: null,
          };
        }
      }
    }

    return { target: 'none', point: null, lake: null, snowPatch: null };
  }

  /**
   * Builds 3D mesh for either:
   * - `'water_spirit'` (`Водяной Помощник` — 2 stacked water spheres, larger bottom, smaller top)
   * - `'snowman'` (`Боевой Снеговик` — 3 stacked white snow spheres, carrot nose, coal eyes, twig arms)
   */
  private createElementalAllyMesh(kind: ElementalAllyKind): THREE.Group {
    const group = new THREE.Group();
    this.addContactShadow(group, 0.85);

    if (kind === 'water_spirit') {
      const waterMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0284c7,
        emissiveIntensity: 0.75,
        roughness: 0.12,
        metalness: 0.25,
        transparent: true,
        opacity: 0.88,
      });
      const coreGlowMat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.4,
        roughness: 0.1,
      });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

      // Sphere 1 (Larger bottom water sphere)
      const bottomSphere = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 14), waterMat);
      bottomSphere.position.set(0, 0.58, 0);
      // Sphere 2 (Smaller top water sphere)
      const topSphere = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), waterMat);
      topSphere.position.set(0, 1.32, 0);

      // Glowing eyes on top sphere
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
      eyeL.position.set(-0.12, 1.38, -0.32);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.12;

      // Orbiting water droplets
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const drop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), coreGlowMat);
        drop.position.set(Math.cos(a) * 0.72, 0.85 + i * 0.18, Math.sin(a) * 0.72);
        group.add(drop);
      }

      group.add(bottomSphere, topSphere, eyeL, eyeR);
    } else {
      // 'snowman' — Three stacked snow spheres (3 кружка)
      const snowMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        emissive: 0xe0f2fe,
        emissiveIntensity: 0.25,
        roughness: 0.7,
        metalness: 0.05,
      });
      const coalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
      const carrotMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 0.4,
        roughness: 0.5,
      });
      const twigMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });

      const sphere1 = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 14), snowMat);
      sphere1.position.set(0, 0.54, 0);
      const sphere2 = new THREE.Mesh(new THREE.SphereGeometry(0.41, 16, 12), snowMat);
      sphere2.position.set(0, 1.28, 0);
      const sphere3 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), snowMat);
      sphere3.position.set(0, 1.84, 0);

      // Carrot nose & coal eyes + coal buttons
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 8), carrotMat);
      nose.rotation.x = -Math.PI / 2;
      nose.position.set(0, 1.84, -0.36);

      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), coalMat);
      eyeL.position.set(-0.09, 1.9, -0.25);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.09;

      const btn1 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), coalMat);
      btn1.position.set(0, 1.4, -0.39);
      const btn2 = btn1.clone();
      btn2.position.set(0, 1.2, -0.4);

      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.65, 6), twigMat);
      armL.position.set(-0.58, 1.35, 0);
      armL.rotation.z = 0.95;
      const armR = armL.clone();
      armR.position.x = 0.58;
      armR.rotation.z = -0.95;

      group.add(sphere1, sphere2, sphere3, nose, eyeL, eyeR, btn1, btn2, armL, armR);
    }

    return group;
  }

  /**
   * Summons or replaces the player's single active Elemental Ally (`Водяной Помощник` or `Боевой Снеговик`).
   * Duration is 60 to 180 seconds (1 to 3 minutes) based on drawing accuracy (`castQualityPercent`).
   */
  public summonElementalAlly(
    kind: ElementalAllyKind,
    castQualityPercent: number,
    spellLevel = 1,
    spawnOrigin?: THREE.Vector3
  ): ElementalAllyActor {
    if (this.activeElementalAlly) {
      this.worldContentGroup.remove(this.activeElementalAlly.mesh);
      this.activeElementalAlly = null;
    }

    const stats = calculateElementalAllyStats(kind, castQualityPercent, spellLevel);
    const mesh = this.createElementalAllyMesh(kind);

    _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();
    // Position Elemental Ally in front and to the LEFT of the player (mirroring the Cat on the right!)
    const defaultPos = this.playerPos
      .clone()
      .addScaledVector(_forward, 3.4)
      .addScaledVector(_right, -2.25);
    defaultPos.y = 0;

    const pos = spawnOrigin ? new THREE.Vector3(spawnOrigin.x, 0, spawnOrigin.z) : defaultPos;
    mesh.position.copy(pos);
    this.worldContentGroup.add(mesh);

    const actor: ElementalAllyActor = {
      id: `elem_${kind}_${Date.now()}`,
      kind,
      name: stats.name,
      mesh,
      position: pos,
      remainingSec: stats.durationSec,
      totalDurationSec: stats.durationSec,
      attackDamage: stats.attackDamage,
      attackInterval: stats.attackInterval,
      attackCooldown: 0.5,
      projectileSpeed: stats.projectileSpeed,
      animPhase: 0,
    };
    this.activeElementalAlly = actor;
    this.spawnParticles(
      _v1.copy(pos).setY(1.0),
      kind === 'water_spirit' ? 0x0ea5e9 : 0xe0f2fe,
      30,
      6.5
    );
    audioEngine.playVictoryFanfare();
    this.pushHudSnapshot();
    return actor;
  }

  /**
   * Builds detailed low-poly faceted First-Person Mage Hands & Bracers per Reference Image 1:
   * - Faceted indigo-violet wizard sleeves with golden embroidered cuff trim
   * - Steel-grey wrist armor plates & fingerless dark arcane gloves
   * - 5 articulated low-poly fingers with silver rings and glowing cyan crystals
   */
  private buildFirstPersonHandsAndWand() {
    this.fpRig = new THREE.Group();
    this.camera.add(this.fpRig);

    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xe5b899,
      roughness: 0.62,
      metalness: 0.05,
      flatShading: true,
    });
    const sleeveMat = new THREE.MeshStandardMaterial({
      color: 0x312e81,
      roughness: 0.72,
      metalness: 0.15,
      flatShading: true,
    });
    const sleeveFoldMat = new THREE.MeshStandardMaterial({
      color: 0x3730a3,
      roughness: 0.68,
      metalness: 0.15,
      flatShading: true,
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.88,
      flatShading: true,
    });
    const gloveMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      roughness: 0.75,
      metalness: 0.2,
      flatShading: true,
    });
    const steelGuardMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.28,
      metalness: 0.85,
      flatShading: true,
    });
    const ringGemMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.65,
      roughness: 0.1,
      metalness: 0.2,
      flatShading: true,
    });

    const buildArticulatedHand = (isLeft: boolean): THREE.Group => {
      const handGroup = new THREE.Group();
      const side = isLeft ? 1 : -1;

      // 1. Flared faceted wizard robe sleeve + gold embroidered cuff border
      const sleeveOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.072, 0.105, 0.34, 8, 2),
        sleeveMat
      );
      sleeveOuter.rotation.x = Math.PI / 2.25;
      sleeveOuter.position.set(isLeft ? -0.035 : 0.035, -0.105, 0.21);
      handGroup.add(sleeveOuter);

      const sleeveCuffBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.074, 0.078, 0.048, 8),
        sleeveFoldMat
      );
      sleeveCuffBand.rotation.x = Math.PI / 2.25;
      sleeveCuffBand.position.set(isLeft ? -0.012 : 0.012, -0.032, 0.062);
      handGroup.add(sleeveCuffBand);

      const goldCuffRing1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.006, 6, 12),
        goldTrimMat
      );
      goldCuffRing1.position.set(isLeft ? -0.01 : 0.01, -0.022, 0.044);
      const goldCuffRing2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.078, 0.005, 6, 12),
        goldTrimMat
      );
      goldCuffRing2.position.set(isLeft ? -0.015 : 0.015, -0.04, 0.08);
      handGroup.add(goldCuffRing1, goldCuffRing2);

      // Gold embroidery scroll accents around the cuff
      for (let e = 0; e < 6; e++) {
        const ang = (e / 6) * Math.PI * 2;
        const emb = new THREE.Mesh(new THREE.OctahedronGeometry(0.011, 0), goldTrimMat);
        emb.position.set(
          (isLeft ? -0.012 : 0.012) + Math.cos(ang) * 0.074,
          -0.03 + Math.sin(ang) * 0.074 * 0.4,
          0.062 - Math.sin(ang) * 0.025
        );
        emb.scale.set(1.4, 0.6, 0.9);
        handGroup.add(emb);
      }

      // 2. Metallic steel wrist armor guard + diamond crest
      const wristPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.082, 0.022, 0.075),
        steelGuardMat
      );
      wristPlate.position.set(0, 0.018, 0.015);
      wristPlate.rotation.x = 0.15;
      const wristDiamond = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.018, 0),
        goldTrimMat
      );
      wristDiamond.scale.set(1.0, 0.35, 1.35);
      wristDiamond.position.set(0, 0.031, 0.015);
      handGroup.add(wristPlate, wristDiamond);

      // 3. Dark fingerless arcane glove wrapping the palm
      const glovePalm = new THREE.Mesh(
        new THREE.BoxGeometry(0.092, 0.04, 0.098),
        gloveMat
      );
      glovePalm.position.set(0, -0.002, -0.035);
      handGroup.add(glovePalm);

      // Exposed skin at upper palm knuckle line
      const knuckleBridge = new THREE.Mesh(
        new THREE.BoxGeometry(0.088, 0.034, 0.028),
        skinMat
      );
      knuckleBridge.position.set(0, -0.002, -0.086);
      handGroup.add(knuckleBridge);

      // 4. Thumb (with silver band at knuckle)
      const thumbGroup = new THREE.Group();
      if (isLeft) {
        thumbGroup.position.set(side * 0.052, -0.008, -0.035);
        thumbGroup.rotation.set(0.25, side * -0.45, side * -0.55);
      } else {
        // Right hand is rolled (-Z) so -X is on the upper-left side of the grip; thumb wraps over & around the wand shaft
        thumbGroup.position.set(-0.046, -0.008, -0.044);
        thumbGroup.rotation.set(-0.48, -0.32, -0.45);
      }

      const thumbRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.016, 0.0035, 6, 10),
        steelGuardMat
      );
      thumbRing.rotation.x = Math.PI / 2;
      const thumbSeg1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.013, 0.015, 0.042, 6),
        skinMat
      );
      thumbSeg1.rotation.x = Math.PI / 2;
      thumbSeg1.position.set(0, 0, -0.022);

      const thumbSeg2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.013, 0.036, 6),
        skinMat
      );
      thumbSeg2.rotation.x = Math.PI / 2 + (isLeft ? 0.25 : -0.58);
      thumbSeg2.position.set(0, isLeft ? -0.005 : -0.014, -0.052);
      thumbGroup.add(thumbRing, thumbSeg1, thumbSeg2);
      handGroup.add(thumbGroup);

      // 5. Four Articulated Fingers (Index, Middle, Ring, Pinky) + Glowing Cyan Ring Gems
      const fingerSpecs = [
        { x: side * 0.033, len1: 0.046, len2: 0.038, r: 0.012, hasGem: true },
        { x: side * 0.011, len1: 0.052, len2: 0.042, r: 0.0125, hasGem: false },
        { x: side * -0.011, len1: 0.048, len2: 0.038, r: 0.012, hasGem: isLeft },
        { x: side * -0.032, len1: 0.039, len2: 0.032, r: 0.0105, hasGem: false },
      ];

      fingerSpecs.forEach((f, idx) => {
        const fGroup = new THREE.Group();
        fGroup.position.set(f.x, isLeft ? 0.002 : -0.004, -0.095);
        // Left hand open spellcasting pose (+rotation.x);
        // Right hand palm faces inward/downward (-Y) so fingers curl into the palm (-rotation.x) around the wand shaft!
        const curl1 = isLeft ? 0.22 + idx * 0.08 : -(0.68 + idx * 0.08);
        const curl2 = isLeft ? 0.35 + idx * 0.1 : -(1.12 + idx * 0.06);
        fGroup.rotation.x = curl1;
        fGroup.rotation.y = isLeft ? (1.5 - idx) * 0.06 : (1.5 - idx) * 0.04;

        const seg1 = new THREE.Mesh(
          new THREE.CylinderGeometry(f.r * 0.9, f.r, f.len1, 6),
          skinMat
        );
        seg1.rotation.x = Math.PI / 2;
        seg1.position.set(0, 0, -f.len1 * 0.5);
        fGroup.add(seg1);

        if (f.hasGem) {
          const band = new THREE.Mesh(
            new THREE.TorusGeometry(f.r * 1.05, 0.0032, 6, 10),
            steelGuardMat
          );
          band.position.set(0, 0, -f.len1 * 0.38);
          const gem = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.011, 0),
            ringGemMat
          );
          gem.position.set(0, f.r * 1.25, -f.len1 * 0.38);
          fGroup.add(band, gem);
        }

        const knuckle = new THREE.Group();
        knuckle.position.set(0, 0, -f.len1);
        knuckle.rotation.x = curl2;
        const seg2 = new THREE.Mesh(
          new THREE.CylinderGeometry(f.r * 0.72, f.r * 0.88, f.len2, 6),
          skinMat
        );
        seg2.rotation.x = Math.PI / 2;
        seg2.position.set(0, 0, -f.len2 * 0.5);
        knuckle.add(seg2);
        fGroup.add(knuckle);

        handGroup.add(fGroup);
      });

      return handGroup;
    };

    // Left Spellweaving Hand (open pose by default, switches to mirrored clenched grip when dual-wielding Lv6 Arcane Sword)
    this.leftHandGroup = new THREE.Group();
    this.leftOpenHandMesh = buildArticulatedHand(true);
    this.leftHandGroup.add(this.leftOpenHandMesh);
    this.leftHandGroup.position.set(-0.39, -0.19, -0.52);
    this.leftHandGroup.rotation.set(0.42, 0.42, -0.46);
    this.fpRig.add(this.leftHandGroup);

    // Wand/Sword Gripping Hand (supports right hand and mirrored left hand for Lv6 Dual-Wield Arcane Sword):
    // Built in a natural diagonal sword/wand grip matching Reference Image 1 (image_9dcda095.png):
    // - Back of the purple fingerless glove & steel diamond wrist guard on the outer side
    // - Index finger (with glowing cyan gem ring) arching OVER the top of the shaft
    // - Thumb, Middle, Ring, and Pinky fingers wrapping around the shaft
    const buildRightWandGrippingHand = (isLeft = false): THREE.Group => {
      const sx = isLeft ? -1 : 1;
      const handGroup = new THREE.Group();

      // 1. Wide flared wizard robe cuff with golden trim & filigree
      const cuffGroup = new THREE.Group();
      cuffGroup.position.set(sx * 0.022, -0.045, 0.115);
      cuffGroup.rotation.set(-0.22, sx * -0.12, sx * 0.28);

      const sleeveCuff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.115, 0.24, 8),
        sleeveMat
      );
      sleeveCuff.rotation.x = Math.PI / 2;
      cuffGroup.add(sleeveCuff);

      const cuffTrimRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.072, 0.008, 6, 12),
        goldTrimMat
      );
      cuffTrimRing.position.set(0, 0, -0.11);
      cuffGroup.add(cuffTrimRing);

      for (let i = 0; i < 5; i++) {
        const ang = (i / 4 - 0.5) * 1.5;
        const emb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.009, 0),
          goldTrimMat
        );
        emb.position.set(
          Math.cos(ang) * 0.072,
          Math.sin(ang) * 0.072 * 0.5,
          -0.085
        );
        emb.scale.set(1.4, 0.6, 0.9);
        cuffGroup.add(emb);
      }
      handGroup.add(cuffGroup);

      // 2. Metallic steel wrist armor guard + gold diamond crest on outer top of wrist
      const wristGuardGroup = new THREE.Group();
      wristGuardGroup.position.set(sx * 0.028, 0.006, 0.012);
      wristGuardGroup.rotation.set(0.18, sx * -0.15, sx * -0.48);

      const wristPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.082, 0.022, 0.078),
        steelGuardMat
      );
      const wristDiamond = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.018, 0),
        goldTrimMat
      );
      wristDiamond.scale.set(1.0, 0.35, 1.35);
      wristDiamond.position.set(0, 0.014, 0);
      wristGuardGroup.add(wristPlate, wristDiamond);
      handGroup.add(wristGuardGroup);

      // 3. Grip Group aligned with the diagonal Wand/Sword Shaft (-Math.PI / 2.85, sx * 0.08, sx * 0.24)
      const gripOrigin = new THREE.Group();
      gripOrigin.position.set(sx * -0.015, 0.008, -0.055);
      gripOrigin.rotation.set(-Math.PI / 2.85, sx * 0.08, sx * 0.24);

      // Dorsal purple fingerless glove wrapping the back of the hand along the shaft
      const dorsalGlove = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.042, 0.135, 7),
        gloveMat
      );
      dorsalGlove.position.set(sx * 0.024, -0.022, 0.012);
      dorsalGlove.rotation.z = sx * -0.18;
      gripOrigin.add(dorsalGlove);

      const gloveArch = new THREE.Mesh(
        new THREE.BoxGeometry(0.052, 0.115, 0.044),
        gloveMat
      );
      gloveArch.position.set(sx * 0.014, -0.018, 0.018);
      gloveArch.rotation.y = sx * 0.25;
      gripOrigin.add(gloveArch);

      // Exposed pale skin at upper knuckle ridge on the back of the glove
      const knuckleSkin = new THREE.Mesh(
        new THREE.BoxGeometry(0.044, 0.098, 0.034),
        skinMat
      );
      knuckleSkin.position.set(sx * 0.004, -0.012, 0.022);
      gripOrigin.add(knuckleSkin);

      // 4. Index Finger at top of grip (y = +0.036): arches OVER the top of the shaft with glowing cyan ring!
      const indexGroup = new THREE.Group();
      indexGroup.position.set(sx * 0.018, 0.036, 0.016);

      const idxSeg1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0125, 0.014, 0.048, 6),
        skinMat
      );
      idxSeg1.rotation.z = Math.PI / 2;
      idxSeg1.position.set(sx * -0.016, 0.008, 0.006);
      idxSeg1.rotation.y = sx * -0.25;
      indexGroup.add(idxSeg1);

      // Glowing cyan crystal ring on top of Index Finger
      const idxRingBand = new THREE.Mesh(
        new THREE.TorusGeometry(0.0145, 0.0035, 6, 10),
        steelGuardMat
      );
      idxRingBand.rotation.y = Math.PI / 2;
      idxRingBand.position.set(sx * -0.006, 0.008, 0.008);
      const idxGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.013, 0),
        ringGemMat
      );
      idxGem.position.set(sx * -0.006, 0.022, 0.014);
      indexGroup.add(idxRingBand, idxGem);

      const idxSeg2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0105, 0.0125, 0.042, 6),
        skinMat
      );
      idxSeg2.position.set(sx * -0.038, -0.002, -0.008);
      idxSeg2.rotation.set(0.45, sx * 0.2, sx * 0.85);
      indexGroup.add(idxSeg2);
      gripOrigin.add(indexGroup);

      // 5. Thumb (y = +0.006): wraps across the front of the shaft with silver ring
      const thumbWrap = new THREE.Group();
      thumbWrap.position.set(sx * 0.016, 0.006, 0.028);

      const thumbBand = new THREE.Mesh(
        new THREE.TorusGeometry(0.015, 0.0035, 6, 10),
        steelGuardMat
      );
      thumbBand.rotation.y = Math.PI / 2;
      thumbBand.position.set(sx * -0.012, 0, 0);

      const tSeg1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.013, 0.015, 0.046, 6),
        skinMat
      );
      tSeg1.rotation.z = Math.PI / 2;
      tSeg1.position.set(sx * -0.018, 0.004, -0.004);
      tSeg1.rotation.y = sx * 0.28;

      const tSeg2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.013, 0.038, 6),
        skinMat
      );
      tSeg2.rotation.z = Math.PI / 2;
      tSeg2.position.set(sx * -0.044, 0.012, -0.016);
      tSeg2.rotation.y = sx * 0.75;

      thumbWrap.add(thumbBand, tSeg1, tSeg2);
      gripOrigin.add(thumbWrap);

      // 6. Middle, Ring, and Pinky Fingers wrapping visibly around the inner side of the shaft!
      const gripFingers = [
        { y: -0.018, r: 0.0125, len1: 0.048, len2: 0.038, hasBand: true },
        { y: -0.044, r: 0.012, len1: 0.045, len2: 0.036, hasBand: false },
        { y: -0.068, r: 0.0105, len1: 0.038, len2: 0.032, hasBand: false },
      ];

      gripFingers.forEach((gf) => {
        const fg = new THREE.Group();
        fg.position.set(0, gf.y, 0);

        // Proximal segment wrapping around the inner side of the shaft
        const s1 = new THREE.Mesh(
          new THREE.CylinderGeometry(gf.r * 0.92, gf.r, gf.len1, 6),
          skinMat
        );
        s1.rotation.z = Math.PI / 2;
        s1.position.set(sx * -0.016, 0, -0.014);
        s1.rotation.y = sx * -0.35;
        fg.add(s1);

        // Distal segment curling around the inner side toward the front (+Z) of the shaft
        const s2 = new THREE.Mesh(
          new THREE.CylinderGeometry(gf.r * 0.78, gf.r * 0.92, gf.len2, 6),
          skinMat
        );
        s2.position.set(sx * -0.028, 0.002, 0.008);
        s2.rotation.set(Math.PI / 2 - 0.25, sx * 0.35, sx * -0.25);
        fg.add(s2);

        if (gf.hasBand) {
          const fBand = new THREE.Mesh(
            new THREE.TorusGeometry(gf.r * 1.08, 0.0032, 6, 10),
            steelGuardMat
          );
          fBand.position.set(sx * -0.025, 0.002, 0.012);
          fBand.rotation.x = Math.PI / 2;
          fg.add(fBand);
        }

        gripOrigin.add(fg);
      });

      handGroup.add(gripOrigin);
      return handGroup;
    };

    this.leftGripHandMesh = buildRightWandGrippingHand(true);
    this.leftGripHandMesh.visible = false;
    this.leftHandGroup.add(this.leftGripHandMesh);

    this.rightHandGroup = buildRightWandGrippingHand(false);
    this.rightHandGroup.position.set(0.38, -0.175, -0.50);
    this.rightHandGroup.rotation.set(0.26, -0.34, 0.28);

    this.wandMountGroup = new THREE.Group();
    this.rightHandGroup.add(this.wandMountGroup);

    this.wandTipLight = new THREE.PointLight(0x38bdf8, 1.8, 6.0);
    this.wandTipLight.position.set(-0.08, 0.24, -0.52);
    this.rightHandGroup.add(this.wandTipLight);

    this.arcaneSwordGroup = this.buildArcaneSwordMesh(false);
    this.arcaneSwordGroup.visible = false;
    this.rightHandGroup.add(this.arcaneSwordGroup);

    this.leftArcaneSwordGroup = this.buildArcaneSwordMesh(true);
    this.leftArcaneSwordGroup.visible = false;
    this.leftHandGroup.add(this.leftArcaneSwordGroup);

    this.fpRig.add(this.rightHandGroup);
    this.rebuildWandMesh(this.equippedStaffId);
  }

  private buildArcaneSwordMesh(isLeft = false): THREE.Group {
    const sx = isLeft ? -1 : 1;
    const swordGroup = new THREE.Group();
    const swordPivot = new THREE.Group();
    // Matches gripOrigin in buildRightWandGrippingHand(isLeft) so the fingers wrap directly around the sword hilt on both hands!
    swordPivot.position.set(sx * -0.015, 0.008, -0.055);
    swordPivot.rotation.set(-Math.PI / 2.85, sx * 0.08, sx * 0.24);
    swordGroup.add(swordPivot);

    const goldGuardMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.48,
      roughness: 0.22,
      metalness: 0.9,
      flatShading: true,
    });
    const bladeCoreMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.15,
      roughness: 0.08,
      metalness: 0.35,
      flatShading: true,
    });
    const bladeAuraMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
    });

    // Hilt & Golden Pommel wrapped by the hand fingers
    const grip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.025, 0.22, 8),
      new THREE.MeshStandardMaterial({
        color: 0x1e1b4b,
        roughness: 0.45,
        metalness: 0.35,
        flatShading: true,
      })
    );
    grip.position.set(0, 0.02, 0);

    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), goldGuardMat);
    pommel.position.set(0, -0.1, 0);

    // Ornate Golden Crossguard with Glowing Gem right above the hand grip
    const crossguard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.042, 0.052), goldGuardMat);
    crossguard.position.set(0, 0.14, 0);
    const guardWingL = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 4), goldGuardMat);
    guardWingL.position.set(-0.15, 0.16, 0);
    guardWingL.rotation.z = 0.45;
    const guardWingR = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 4), goldGuardMat);
    guardWingR.position.set(0.15, 0.16, 0);
    guardWingR.rotation.z = -0.45;
    const guardGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), bladeCoreMat);
    guardGem.position.set(0, 0.145, 0.022);

    // Long Radiant Arcane Broadsword Blade extending upward along +Y (inside bladeScaleGroup at y=0.14 so Frost elongates blade cleanly without stretching hilt)
    const bladeScaleGroup = new THREE.Group();
    bladeScaleGroup.position.set(0, 0.14, 0);

    const bladeLength = 0.72;
    const bladeGeo = new THREE.BoxGeometry(0.068, bladeLength, 0.018);
    const blade = new THREE.Mesh(bladeGeo, bladeCoreMat);
    blade.position.set(0, 0.02 + bladeLength * 0.5, 0);

    const fullerGeo = new THREE.BoxGeometry(0.024, bladeLength * 0.86, 0.024);
    const fuller = new THREE.Mesh(fullerGeo, goldGuardMat);
    fuller.position.set(0, 0.02 + bladeLength * 0.45, 0);

    const tipGeo = new THREE.ConeGeometry(0.048, 0.18, 4);
    tipGeo.rotateY(Math.PI / 4);
    const bladeTip = new THREE.Mesh(tipGeo, bladeCoreMat);
    bladeTip.position.set(0, 0.02 + bladeLength + 0.08, 0);
    bladeTip.scale.set(1.0, 1.0, 0.35);

    const auraBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.098, bladeLength + 0.08, 0.028),
      bladeAuraMat
    );
    auraBlade.position.set(0, 0.02 + bladeLength * 0.52, 0);

    // === 1. FIRE OVERLAY (jagged low-poly orange/yellow flame fins + charred core accents + 4 floating ember octahedra) ===
    const fireOverlay = new THREE.Group();
    fireOverlay.position.y = -0.14;
    fireOverlay.visible = false;
    const fireOuterMat = new THREE.MeshStandardMaterial({
      color: 0xff6b00,
      emissive: 0xea580c,
      emissiveIntensity: 1.55,
      roughness: 0.28,
      metalness: 0.08,
      flatShading: true,
    });
    const fireHotMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.8,
      roughness: 0.2,
      metalness: 0.05,
      flatShading: true,
    });
    const fireCharMat = new THREE.MeshStandardMaterial({
      color: 0x261510,
      emissive: 0x451a03,
      emissiveIntensity: 0.3,
      roughness: 0.85,
      metalness: 0.12,
      flatShading: true,
    });
    const flameFinGeo = new THREE.ConeGeometry(0.028, 0.13, 3);
    const emberGeo = new THREE.OctahedronGeometry(0.016, 0);
    const charCoreGeo = new THREE.OctahedronGeometry(0.024, 0);

    const flameFinSpecs: Array<{
      x: number;
      y: number;
      z: number;
      rz: number;
      sy: number;
      hot: boolean;
    }> = [
      { x: -0.058, y: 0.24, z: 0.002, rz: 0.72, sy: 1.05, hot: false },
      { x: 0.058, y: 0.29, z: -0.002, rz: -0.72, sy: 1.12, hot: true },
      { x: -0.062, y: 0.42, z: 0.004, rz: 0.64, sy: 1.24, hot: true },
      { x: 0.062, y: 0.48, z: -0.004, rz: -0.64, sy: 1.2, hot: false },
      { x: -0.056, y: 0.62, z: -0.003, rz: 0.56, sy: 1.08, hot: false },
      { x: 0.056, y: 0.68, z: 0.003, rz: -0.56, sy: 1.05, hot: true },
    ];
    for (const finSpec of flameFinSpecs) {
      const fin = new THREE.Mesh(flameFinGeo, finSpec.hot ? fireHotMat : fireOuterMat);
      fin.position.set(finSpec.x, finSpec.y, finSpec.z);
      fin.rotation.z = finSpec.rz;
      fin.scale.set(1.12, finSpec.sy, 0.52);
      fireOverlay.add(fin);
    }
    const charAccent1 = new THREE.Mesh(charCoreGeo, fireCharMat);
    charAccent1.position.set(0, 0.32, 0);
    charAccent1.scale.set(1.15, 2.0, 0.62);
    const charAccent2 = new THREE.Mesh(charCoreGeo, fireCharMat);
    charAccent2.position.set(0, 0.54, 0);
    charAccent2.scale.set(1.0, 1.85, 0.62);
    fireOverlay.add(charAccent1, charAccent2);

    const fireEmberPositions: Array<[number, number, number]> = [
      [-0.105, 0.3, 0.018],
      [0.108, 0.42, -0.016],
      [-0.098, 0.58, -0.014],
      [0.095, 0.72, 0.02],
    ];
    for (let i = 0; i < fireEmberPositions.length; i++) {
      const [ex, ey, ez] = fireEmberPositions[i];
      const ember = new THREE.Mesh(emberGeo, i % 2 === 0 ? fireHotMat : fireOuterMat);
      ember.position.set(ex, ey, ez);
      ember.scale.set(0.85, 1.55, 0.85);
      fireOverlay.add(ember);
    }

    // === 2. FROST OVERLAY (angular faceted cyan/white crystal spikes + 4 small floating frost shards) ===
    const frostOverlay = new THREE.Group();
    frostOverlay.position.y = -0.14;
    frostOverlay.visible = false;
    const frostCyanMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.2,
      roughness: 0.14,
      metalness: 0.22,
      flatShading: true,
    });
    const frostWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf0f9ff,
      emissive: 0x7dd3fc,
      emissiveIntensity: 1.35,
      roughness: 0.1,
      metalness: 0.15,
      flatShading: true,
    });
    const frostSpikeGeo = new THREE.ConeGeometry(0.025, 0.145, 4);
    const frostShardGeo = new THREE.OctahedronGeometry(0.016, 0);

    const frostSpikeSpecs: Array<{
      x: number;
      y: number;
      z: number;
      rz: number;
      sy: number;
      white: boolean;
    }> = [
      { x: -0.058, y: 0.22, z: 0.004, rz: 0.58, sy: 0.98, white: true },
      { x: 0.058, y: 0.25, z: -0.004, rz: -0.58, sy: 0.98, white: false },
      { x: -0.062, y: 0.39, z: -0.004, rz: 0.64, sy: 1.18, white: false },
      { x: 0.062, y: 0.45, z: 0.004, rz: -0.64, sy: 1.2, white: true },
      { x: -0.058, y: 0.59, z: 0.004, rz: 0.54, sy: 1.1, white: true },
      { x: 0.058, y: 0.65, z: -0.004, rz: -0.54, sy: 1.1, white: false },
      { x: -0.048, y: 0.78, z: 0, rz: 0.4, sy: 0.9, white: false },
      { x: 0.048, y: 0.82, z: 0, rz: -0.4, sy: 0.9, white: true },
    ];
    for (const spikeSpec of frostSpikeSpecs) {
      const spike = new THREE.Mesh(
        frostSpikeGeo,
        spikeSpec.white ? frostWhiteMat : frostCyanMat
      );
      spike.position.set(spikeSpec.x, spikeSpec.y, spikeSpec.z);
      spike.rotation.z = spikeSpec.rz;
      spike.scale.set(1.0, spikeSpec.sy, 0.68);
      frostOverlay.add(spike);
    }
    const frostShardPositions: Array<[number, number, number]> = [
      [-0.104, 0.34, 0.018],
      [0.104, 0.52, 0.014],
      [-0.095, 0.68, -0.016],
      [0.092, 0.29, -0.018],
    ];
    for (let i = 0; i < frostShardPositions.length; i++) {
      const [fx, fy, fz] = frostShardPositions[i];
      const shard = new THREE.Mesh(frostShardGeo, i % 2 === 0 ? frostWhiteMat : frostCyanMat);
      shard.position.set(fx, fy, fz);
      shard.rotation.set(0.4, 0.6, 0.3);
      frostOverlay.add(shard);
    }

    // === 3. LIGHTNING OVERLAY (jagged bright yellow-white low-poly zigzag bolts wrapping around the blade + 4 tiny electric spark octahedra) ===
    const lightningOverlay = new THREE.Group();
    lightningOverlay.position.y = -0.14;
    lightningOverlay.visible = false;
    const lightningBoltMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 2.2,
      roughness: 0.14,
      metalness: 0.08,
      flatShading: true,
    });
    const lightningSparkBlueMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.9,
      roughness: 0.16,
      metalness: 0.1,
      flatShading: true,
    });
    const boltSegGeo = new THREE.BoxGeometry(0.015, 0.15, 0.015);
    const sparkGeo = new THREE.OctahedronGeometry(0.015, 0);

    const boltSegSpecs: Array<{
      x: number;
      y: number;
      z: number;
      rx: number;
      ry: number;
      rz: number;
      sy: number;
    }> = [
      // Lower wrap front-left -> front-right
      { x: 0.0, y: 0.24, z: 0.023, rx: 0.12, ry: 0.1, rz: -0.78, sy: 1.08 },
      // Side-right upward jagged kink
      { x: 0.058, y: 0.34, z: 0.002, rx: -0.58, ry: 0.0, rz: 0.24, sy: 0.95 },
      // Mid wrap back-right -> back-left
      { x: 0.0, y: 0.44, z: -0.023, rx: -0.1, ry: 0.0, rz: 0.75, sy: 1.1 },
      // Side-left upward jagged kink
      { x: -0.058, y: 0.54, z: 0.002, rx: 0.56, ry: 0.0, rz: -0.22, sy: 0.98 },
      // Upper-mid wrap front-left -> front-right
      { x: 0.0, y: 0.64, z: 0.023, rx: 0.12, ry: 0.0, rz: -0.74, sy: 1.05 },
      // Upper-right back kink
      { x: 0.05, y: 0.74, z: -0.004, rx: -0.45, ry: 0.0, rz: 0.35, sy: 0.9 },
      // Mid-front counter zigzag fork
      { x: -0.018, y: 0.47, z: 0.025, rx: 0.08, ry: 0.0, rz: 0.62, sy: 0.9 },
      { x: 0.02, y: 0.79, z: 0.02, rx: 0.1, ry: 0.0, rz: 0.55, sy: 0.78 },
    ];
    for (const b of boltSegSpecs) {
      const seg = new THREE.Mesh(boltSegGeo, lightningBoltMat);
      seg.position.set(b.x, b.y, b.z);
      seg.rotation.set(b.rx, b.ry, b.rz);
      seg.scale.set(1.0, b.sy, 1.0);
      lightningOverlay.add(seg);
    }
    const lightningSparkPositions: Array<[number, number, number]> = [
      [-0.095, 0.3, 0.022],
      [0.098, 0.47, -0.02],
      [-0.09, 0.64, -0.018],
      [0.09, 0.76, 0.022],
    ];
    for (let i = 0; i < lightningSparkPositions.length; i++) {
      const [lx, ly, lz] = lightningSparkPositions[i];
      const spark = new THREE.Mesh(
        sparkGeo,
        i % 2 === 0 ? lightningBoltMat : lightningSparkBlueMat
      );
      spark.position.set(lx, ly, lz);
      spark.scale.set(0.85, 1.4, 0.85);
      lightningOverlay.add(spark);
    }

    bladeScaleGroup.add(
      blade,
      fuller,
      bladeTip,
      auraBlade,
      fireOverlay,
      frostOverlay,
      lightningOverlay
    );

    swordPivot.add(
      grip,
      pommel,
      crossguard,
      guardWingL,
      guardWingR,
      guardGem,
      bladeScaleGroup
    );

    swordGroup.userData = {
      bladeCoreMat,
      bladeAuraMat,
      bladeScaleGroup,
      fireOverlay,
      frostOverlay,
      lightningOverlay,
    };

    return swordGroup;
  }

  private applyArcaneSwordVisualElement(element: SwordElementId | null) {
    const groups = [this.arcaneSwordGroup, this.leftArcaneSwordGroup];
    let coreColor = 0xe0f2fe;
    let coreEmissive = 0x38bdf8;
    let coreEmissiveIntensity = 2.15;
    let auraColor = 0x38bdf8;
    let auraOpacity = 0.38;
    let lightColor = 0x38bdf8;

    if (element === 'fire') {
      coreColor = 0xff6b00;
      coreEmissive = 0xea580c;
      coreEmissiveIntensity = 1.55;
      auraColor = 0xfde047;
      auraOpacity = 0.24;
      lightColor = 0xff6b00;
    } else if (element === 'frost') {
      coreColor = 0xe0f2fe;
      coreEmissive = 0x38bdf8;
      coreEmissiveIntensity = 1.75;
      auraColor = 0x38bdf8;
      auraOpacity = 0.36;
      lightColor = 0x38bdf8;
    } else if (element === 'lightning') {
      coreColor = 0x818cf8;
      coreEmissive = 0x4f46e5;
      coreEmissiveIntensity = 1.65;
      auraColor = 0x60a5fa;
      auraOpacity = 0.26;
      lightColor = 0xfacc15;
    }

    for (const grp of groups) {
      if (!grp || !grp.userData) continue;
      const {
        bladeCoreMat,
        bladeAuraMat,
        bladeScaleGroup,
        fireOverlay,
        frostOverlay,
        lightningOverlay,
      } = grp.userData as {
        bladeCoreMat?: THREE.MeshStandardMaterial;
        bladeAuraMat?: THREE.MeshBasicMaterial;
        bladeScaleGroup?: THREE.Group;
        fireOverlay?: THREE.Group;
        frostOverlay?: THREE.Group;
        lightningOverlay?: THREE.Group;
      };
      if (bladeCoreMat) {
        bladeCoreMat.color.setHex(coreColor);
        bladeCoreMat.emissive.setHex(coreEmissive);
        bladeCoreMat.emissiveIntensity = coreEmissiveIntensity;
      }
      if (bladeAuraMat) {
        bladeAuraMat.color.setHex(auraColor);
        bladeAuraMat.opacity = auraOpacity;
      }
      if (bladeScaleGroup) {
        bladeScaleGroup.scale.y = element === 'frost' ? 1.32 : 1.0;
      }
      if (fireOverlay) fireOverlay.visible = element === 'fire';
      if (frostOverlay) frostOverlay.visible = element === 'frost';
      if (lightningOverlay) lightningOverlay.visible = element === 'lightning';
    }

    if (this.wandTipLight) {
      this.wandTipLight.color.setHex(lightColor);
    }
  }

  public infuseArcaneSwordElement(element: SwordElementId): boolean {
    if (!this.activeArcaneSword || this.activeArcaneSword.remainingSec <= 0) {
      return false;
    }
    this.activeArcaneSword.element = element;
    this.applyArcaneSwordVisualElement(element);

    this.camera.getWorldDirection(_forward);
    _forward.normalize();
    const burstPos = _v1.copy(this.camera.position).addScaledVector(_forward, 2.35);
    burstPos.y -= 0.32;

    if (element === 'fire') {
      this.spawnParticles(burstPos, 0xff6b00, 10, 3.4);
      this.spawnParticles(burstPos, 0xfde047, 6, 2.8);
      audioEngine.playSpellCast('incendio', 95);
      this.lastCastBanner = {
        spellName: '🔥 Меч усилен Огнём! (+20% урона и поджог)',
        qualityPercent: 100,
        damage: calculateInfusedSwordSlashDamage(this.activeArcaneSword.slashDamage, 'fire'),
        detail: '',
        color: '#f97316',
        timestamp: performance.now(),
      };
    } else if (element === 'frost') {
      this.spawnParticles(burstPos, 0x38bdf8, 10, 3.4);
      this.spawnParticles(burstPos, 0xe0f2fe, 6, 2.8);
      audioEngine.playSpellCast('glacius', 95);
      this.lastCastBanner = {
        spellName: '❄️ Меч усилен Морозом! (замедление и +2.5м дальность)',
        qualityPercent: 100,
        damage: this.activeArcaneSword.slashDamage,
        detail: '',
        color: '#38bdf8',
        timestamp: performance.now(),
      };
    } else {
      this.spawnParticles(burstPos, 0xfacc15, 10, 3.6);
      this.spawnParticles(burstPos, 0x818cf8, 6, 3.0);
      audioEngine.playSpellCast('expelliarmus', 95);
      this.lastCastBanner = {
        spellName: '⚡ Меч усилен Молнией! (+40% урона)',
        qualityPercent: 100,
        damage: calculateInfusedSwordSlashDamage(this.activeArcaneSword.slashDamage, 'lightning'),
        detail: '',
        color: '#facc15',
        timestamp: performance.now(),
      };
    }

    this.pushHudSnapshot();
    return true;
  }

  public hasActiveArcaneSword(): boolean {
    return Boolean(this.activeArcaneSword && this.activeArcaneSword.remainingSec > 0);
  }

  public summonArcaneSword(opts: {
    durationSec: number;
    slashDamage: number;
    level: number;
    ignitesOnHit: boolean;
    stunsOnHit?: boolean;
    qualityPercent: number;
  }) {
    const dualWield = opts.level >= 6;
    const swingCooldownSec = dualWield
      ? ARCANE_SWORD_LV6_SWING_COOLDOWN_SEC
      : ARCANE_SWORD_SWING_COOLDOWN_SEC;

    audioEngine.stopArcaneSwordExpiringSound();

    this.activeArcaneSword = {
      remainingSec: opts.durationSec,
      totalDurationSec: opts.durationSec,
      totalSec: opts.durationSec,
      damage: opts.slashDamage,
      slashDamage: opts.slashDamage,
      level: opts.level,
      ignites: opts.ignitesOnHit,
      ignitesOnHit: opts.ignitesOnHit,
      stuns: false,
      stunsOnHit: false,
      stunsOnHitSec: 0,
      dualWield,
      swingCooldown: 0,
      swingCooldownSec,
      swingAnimTimer: 0,
      swingDir: 1,
      swingHand: 'right',
      element: null,
      warningSoundPlayed: false,
    };
    this.applyArcaneSwordVisualElement(null);
    this.wandMountGroup.visible = false;
    this.arcaneSwordGroup.visible = true;
    if (this.leftArcaneSwordGroup) {
      this.leftArcaneSwordGroup.visible = dualWield;
    }
    if (this.leftOpenHandMesh) {
      this.leftOpenHandMesh.visible = !dualWield;
    }
    if (this.leftGripHandMesh) {
      this.leftGripHandMesh.visible = dualWield;
    }
    this.wandTipLight.color.setHex(0x38bdf8);
    this.wandTipLight.intensity = 2.6;
    this.spawnParticles(_v1.copy(this.playerPos).setY(1.3), 0x38bdf8, 28, 6.5);
    this.lastCastBanner = {
      spellName: dualWield
        ? `⚔️⚔️ Два Магических Меча призваны (${opts.durationSec.toFixed(1)}с · урон ${opts.slashDamage} · удар раз в 0.7с · Вправо [ПКМ] — правая рука, Влево [ПКМ] — левая рука)!`
        : `🗡️ Магический Меч призван (${opts.durationSec.toFixed(1)}с · урон ${opts.slashDamage}${
            opts.level >= 4 ? ' · Голос [R]: Огонь/Мороз/Молния' : ''
          })! Зажмите [ПКМ] и ведите влево/вправо!`,
      qualityPercent: opts.qualityPercent,
      damage: opts.slashDamage,
      detail: '',
      color: '#38bdf8',
      timestamp: performance.now(),
    };
    this.pushHudSnapshot();
  }

  public dismissArcaneSword(reason?: string) {
    if (!this.activeArcaneSword) return;
    this.activeArcaneSword = null;
    audioEngine.stopArcaneSwordExpiringSound();
    this.applyArcaneSwordVisualElement(null);
    if (this.arcaneSwordGroup) {
      this.arcaneSwordGroup.visible = false;
      this.arcaneSwordGroup.rotation.set(0, 0, 0);
      this.arcaneSwordGroup.position.set(0, 0, 0);
    }
    if (this.leftArcaneSwordGroup) {
      this.leftArcaneSwordGroup.visible = false;
      this.leftArcaneSwordGroup.rotation.set(0, 0, 0);
      this.leftArcaneSwordGroup.position.set(0, 0, 0);
    }
    if (this.leftOpenHandMesh) {
      this.leftOpenHandMesh.visible = true;
    }
    if (this.leftGripHandMesh) {
      this.leftGripHandMesh.visible = false;
    }
    if (this.wandMountGroup) {
      this.wandMountGroup.visible = true;
    }
    if (reason) {
      this.lastCastBanner = {
        spellName: reason,
        qualityPercent: 100,
        damage: 0,
        detail: '',
        color: '#94a3b8',
        timestamp: performance.now(),
      };
    }
    this.pushHudSnapshot();
  }

  /**
   * Swings the summoned Arcane Sword left (`dir = -1`) or right (`dir = 1`) when dragging RMB!
   * - At Levels 1..5: swings the right-hand sword once every 1.0s (`ARCANE_SWORD_SWING_COOLDOWN_SEC = 1.0`).
   * - At Level 6 (`dualWield`): holds a second sword in the left hand; swiping right (`dir = 1`) strikes with the right hand,
   *   swiping left (`dir = -1`) strikes with the left hand, and deals damage every 0.7s (`ARCANE_SWORD_LV6_SWING_COOLDOWN_SEC = 0.7`)!
   */
  public swingArcaneSword(dir: -1 | 1): boolean {
    if (this.isDowned || !this.activeArcaneSword || this.activeArcaneSword.remainingSec <= 0) {
      return false;
    }
    if (this.isSleepingOnBed) {
      this.isSleepingOnBed = false;
    }
    const isDual = this.activeArcaneSword.dualWield;
    const activeHand: 'left' | 'right' = isDual && dir < 0 ? 'left' : 'right';
    this.activeArcaneSword.swingDir = dir;
    this.activeArcaneSword.swingHand = activeHand;
    this.activeArcaneSword.swingAnimTimer = 0.28;

    if (this.activeArcaneSword.swingCooldown > 0) {
      return false;
    }
    this.activeArcaneSword.swingCooldown = this.activeArcaneSword.swingCooldownSec;
    this.castRecoil = 0.85;
    this.playerCombatEngageTimer = 10.0;
    audioEngine.playSpellCast('arcane_sword', 95);

    this.camera.getWorldDirection(_forward);
    _forward.normalize();
    const flatFwd = _v2.copy(_forward).setY(0);
    if (flatFwd.lengthSq() < 0.001) flatFwd.set(0, 0, -1);
    flatFwd.normalize();

    const element = this.activeArcaneSword.element;
    const slashRange = element === 'frost' ? ARCANE_SWORD_RANGE + 2.5 : ARCANE_SWORD_RANGE;
    const slashPos = _v1.copy(this.camera.position).addScaledVector(_forward, 1.85);
    if (element === 'fire') {
      this.spawnParticles(slashPos, 0xff6b00, 22, 6.5);
      this.spawnParticles(slashPos, 0xfde047, 12, 5.5);
    } else if (element === 'frost') {
      this.spawnParticles(slashPos, 0x38bdf8, 22, 6.5);
      this.spawnParticles(slashPos, 0xe0f2fe, 12, 5.5);
    } else if (element === 'lightning') {
      this.spawnParticles(slashPos, 0xfacc15, 22, 7.0);
      this.spawnParticles(slashPos, 0x818cf8, 12, 6.0);
    } else {
      this.spawnParticles(slashPos, 0x38bdf8, 22, 6.5);
    }

    const hitColorHex =
      element === 'fire'
        ? 0xff6b00
        : element === 'frost'
        ? 0x38bdf8
        : element === 'lightning'
        ? 0xfacc15
        : 0x38bdf8;

    let hitCount = 0;
    const dmg = calculateInfusedSwordSlashDamage(this.activeArcaneSword.slashDamage, element);
    for (const enemy of this.enemies) {
      if (enemy.state === 'ko') continue;
      if (enemy.burrowTimer && enemy.burrowTimer > 0) continue;
      const dx = enemy.position.x - this.playerPos.x;
      const dz = enemy.position.z - this.playerPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= slashRange) {
        const toEnemy = _v3.set(dx, 0, dz).normalize();
        const dot = toEnemy.dot(flatFwd);
        if (dot >= 0.25 || dist <= 2.4) {
          const knock = toEnemy.clone().multiplyScalar(9.5);
          if (element === 'fire') {
            enemy.burnTimer = Math.max(enemy.burnTimer, 3.5);
            this.spawnParticles(_v4.copy(enemy.position).setY(1.2), 0xff6b00, 14, 5.5);
          } else if (element === 'frost') {
            enemy.freezeTimer = Math.max(enemy.freezeTimer, GLACIUS_SLOW_DURATION_SEC);
            this.spawnParticles(_v4.copy(enemy.position).setY(1.2), 0x38bdf8, 14, 5.5);
          } else if (element === 'lightning') {
            this.spawnParticles(_v4.copy(enemy.position).setY(1.2), 0xfacc15, 14, 6.5);
            this.spawnParticles(_v4.copy(enemy.position).setY(1.2), 0x60a5fa, 8, 5.5);
          }
          this.damageEnemy(enemy, dmg, knock, hitColorHex, false, 'arcane_sword');
          hitCount++;
        }
      }
    }

    // Check Ambient Huntable Critters in melee range (1 hit kill, never blocks combat or portal)
    for (const critter of this.ambientCritters) {
      if (!critter.alive) continue;
      const dx = critter.position.x - this.playerPos.x;
      const dz = critter.position.z - this.playerPos.z;
      const dist = Math.hypot(dx, dz);
      const dy = Math.abs(critter.position.y - this.camera.position.y);
      if (dist <= slashRange + 0.6 && dy <= 2.6) {
        const toCritter = _v3.set(dx, 0, dz);
        if (toCritter.lengthSq() > 0.0001) toCritter.normalize();
        const dot = toCritter.dot(flatFwd);
        if (dot >= 0.2 || dist <= 2.4) {
          this.killAmbientCritter(critter);
          hitCount++;
        }
      }
    }

    // Check Elemental Rune Buttons in melee range too
    for (const btn of this.runeButtons) {
      if (btn.activated) continue;
      if (btn.position.distanceTo(slashPos) < 2.2) {
        const matchesFire = element === 'fire' && btn.spec.requiredSpellId === 'incendio';
        const matchesFrost = element === 'frost' && btn.spec.requiredSpellId === 'glacius';
        const matchesLightning =
          element === 'lightning' && btn.spec.requiredSpellId === 'expelliarmus';
        if (matchesFire || matchesFrost || matchesLightning) {
          this.activateRuneButton(btn.id, false);
        }
      }
    }

    if (hitCount > 0) {
      const handLabel = isDual
        ? activeHand === 'right'
          ? 'Правый меч →'
          : '← Левый меч'
        : dir > 0
        ? 'вправо →'
        : '← влево';
      const elementTag =
        element === 'fire'
          ? ' 🔥 + Поджог!'
          : element === 'frost'
          ? ' ❄️ + Замедление!'
          : element === 'lightning'
          ? ' ⚡ +40% Молния!'
          : '';
      const bannerColor =
        element === 'fire'
          ? '#f97316'
          : element === 'frost'
          ? '#38bdf8'
          : element === 'lightning'
          ? '#facc15'
          : '#38bdf8';
      this.lastCastBanner = {
        spellName: `🗡️ Удар Магическим Мечом (${handLabel}): ${dmg} ур.${elementTag}`,
        qualityPercent: 100,
        damage: dmg,
        detail: '',
        color: bannerColor,
        timestamp: performance.now(),
      };
    }
    this.pushHudSnapshot();
    return true;
  }

  /**
   * Single source of truth for applying equipped staff & wearable artifacts on the 3D engine.
   * Validates IDs against EQUIPMENT_CATALOG / ARTIFACT_CATALOG, recalculates derived stats & maxHp/maxMp,
   * updates the 3D first-person wand/staff mesh & gem color, refills or clamps vitals, and emits HUD state.
   */
  public applyEquippedGear(
    equipped: Record<string, string | null>,
    options?: { refillVitals?: boolean }
  ) {
    const { cleanEquipped, bonuses } = resolveEquippedGearSnapshot(equipped);
    this.equipped = cleanEquipped;
    this.equippedStaffId = bonuses.staffId;
    this.equippedArtifacts = { ...bonuses.artifacts };
    this.equipmentBonuses = bonuses;

    this.recomputeMaxVitals(false);
    if (options?.refillVitals) {
      this.hp = this.maxHp;
      this.mp = this.maxMp;
    } else {
      this.hp = Math.min(this.hp, this.maxHp);
      this.mp = Math.min(this.mp, this.maxMp);
    }

    this.rebuildWandMesh(this.equippedStaffId);
    this.pushHudSnapshot();
  }

  public setEquippedStaff(staffId: EquipmentId) {
    this.applyEquippedGear({ ...this.equipped, staff: staffId }, { refillVitals: false });
  }

  public setEquippedArtifacts(equipped: Partial<Record<ArtifactSlot, ArtifactId>>) {
    this.applyEquippedGear(
      {
        staff: this.equippedStaffId,
        robe: equipped.robe ?? null,
        gloves: equipped.gloves ?? null,
        ring: equipped.ring ?? null,
        boots: equipped.boots ?? null,
      },
      { refillVitals: false }
    );
  }

  public toggleTestInvulnerability(): boolean {
    this.testInvulnerable = !this.testInvulnerable;
    if (this.testInvulnerable) {
      this.hp = this.maxHp;
      this.playerSlowTimer = 0;
      this.respawnWeaknessTimer = 0;
      this.playerFearTimer = 0;
      this.playerFearImmunityTimer = 0;
      this.playerBurnTimer = 0;
      this.playerStunTimer = 0;
    }
    this.lastCastBanner = {
      spellName: this.testInvulnerable
        ? '🛡️ ТЕСТ: Полная неуязвимость ВКЛЮЧЕНА [O / Щ]'
        : '🛡️ ТЕСТ: Полная неуязвимость ВЫКЛЮЧЕНА [O / Щ]',
      qualityPercent: 100,
      damage: 0,
      detail: '',
      color: this.testInvulnerable ? '#4ade80' : '#94a3b8',
      timestamp: performance.now(),
    };
    this.pushHudSnapshot();
    return this.testInvulnerable;
  }

  public setPlayerBaseLevel(level: number, fullRestore = false) {
    this.playerBaseLevel = Math.max(1, Math.floor(level || 1));
    this.recomputeMaxVitals(false);
    if (fullRestore) {
      this.hp = this.maxHp;
      this.mp = this.maxMp;
    }
    this.pushHudSnapshot();
  }

  private recomputeMaxVitals(grantPositiveDelta = true) {
    const artBonuses = getCombinedArtifactBonuses(this.equippedArtifacts);
    const foodHp = this.activeFoodBuff ? this.activeFoodBuff.bonusMaxHp : 0;
    const foodMp = this.activeBatFoodBuff ? this.activeBatFoodBuff.bonusMaxMp || 0 : 0;
    const levelHpBonus = Math.max(0, this.playerBaseLevel - 1) * 15;
    const levelMpBonus = Math.max(0, this.playerBaseLevel - 1) * 10;
    const nextMaxHp = 100 + levelHpBonus + artBonuses.bonusMaxHp + foodHp;
    const nextMaxMp = 100 + levelMpBonus + artBonuses.bonusMaxMp + foodMp;
    const hpDelta = nextMaxHp - this.maxHp;
    const mpDelta = nextMaxMp - this.maxMp;
    this.maxHp = nextMaxHp;
    this.maxMp = nextMaxMp;
    if (grantPositiveDelta && hpDelta > 0) {
      this.hp = Math.min(this.maxHp, this.hp + hpDelta);
    } else {
      this.hp = Math.min(this.hp, this.maxHp);
    }
    if (grantPositiveDelta && mpDelta > 0) {
      this.mp = Math.min(this.maxMp, this.mp + mpDelta);
    } else {
      this.mp = Math.min(this.mp, this.maxMp);
    }
  }

  /**
   * Builds all 4 Wands/Staffs in the ornate crystal-tipped Reference Image 1 style:
   * - Spiral-carved dark wood shaft with gold pommel and mid-grip collar
   * - Golden filigree bands & 4-pronged crown socket
   * - Large multi-faceted glowing crystal spearhead + floating arcane sparkles
   */
  private rebuildWandMesh(staffId: EquipmentId) {
    if (!this.wandMountGroup) return;
    this.disposeHierarchy(this.wandMountGroup);
    while (this.wandMountGroup.children.length > 0) {
      this.wandMountGroup.remove(this.wandMountGroup.children[0]);
    }

    const def = EQUIPMENT_CATALOG[staffId] || EQUIPMENT_CATALOG.wand_ollivander;
    const crystalHex = def.gemColor || '#38bdf8';

    const woodMat = new THREE.MeshStandardMaterial({
      color: def.primaryColor,
      roughness: 0.48,
      metalness: 0.18,
      flatShading: true,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.38,
      roughness: 0.22,
      metalness: 0.9,
      flatShading: true,
    });
    const gemMat = new THREE.MeshStandardMaterial({
      color: crystalHex,
      emissive: crystalHex,
      emissiveIntensity: 1.75,
      roughness: 0.08,
      metalness: 0.2,
      transparent: true,
      opacity: 0.94,
      flatShading: true,
    });
    const coreGemMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
    });

    const isStaff = def.type === 'staff';
    const wandPivot = new THREE.Group();
    // Matches gripOrigin in buildRightWandGrippingHand so the fingers wrap directly around the wand shaft!
    wandPivot.position.set(-0.015, 0.008, -0.055);
    wandPivot.rotation.set(-Math.PI / 2.85, 0.08, 0.24);
    this.wandMountGroup.add(wandPivot);

    const length = isStaff ? 0.58 : 0.48;
    const radiusTop = isStaff ? 0.019 : 0.015;
    const radiusBottom = isStaff ? 0.025 : 0.020;

    // 1. Faceted carved wood shaft
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 7, 6),
      woodMat
    );
    shaft.position.y = length * 0.34;
    wandPivot.add(shaft);

    // 2. Golden pommel cap at bottom of handle
    const pommelRing = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusBottom * 1.18, radiusBottom * 1.05, 0.028, 8),
      goldMat
    );
    pommelRing.position.y = -length * 0.16;
    const pommelGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(radiusBottom * 0.95, 0),
      goldMat
    );
    pommelGem.position.y = -length * 0.19;
    wandPivot.add(pommelRing, pommelGem);

    // 3. Mid-shaft golden grip collar (right above the hand grip)
    const gripCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusBottom * 1.15, radiusBottom * 1.15, 0.026, 8),
      goldMat
    );
    gripCollar.position.y = length * 0.14;
    wandPivot.add(gripCollar);

    // 4. Spiral golden filigree vines wrapping up the shaft
    const spiralSteps = 12;
    for (let s = 0; s < spiralSteps; s++) {
      const t = s / (spiralSteps - 1);
      const y = length * (0.18 + t * 0.62);
      const r = THREE.MathUtils.lerp(radiusBottom, radiusTop, t) * 1.06;
      const angle = t * Math.PI * 3.4;
      for (const offset of [0, Math.PI]) {
        const bead = new THREE.Mesh(new THREE.OctahedronGeometry(0.0058, 0), goldMat);
        bead.position.set(Math.cos(angle + offset) * r, y, Math.sin(angle + offset) * r);
        bead.scale.set(1, 1.85, 1);
        wandPivot.add(bead);
      }
    }

    // 5. Golden Crown Socket & 4 Curved Golden Prongs holding the Crystal
    const crownY = length * 0.84;
    const crownCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop * 1.65, radiusTop * 1.2, 0.04, 8),
      goldMat
    );
    crownCollar.position.y = crownY;
    wandPivot.add(crownCollar);

    const prongCount = isStaff ? 6 : 4;
    for (let p = 0; p < prongCount; p++) {
      const a = (p / prongCount) * Math.PI * 2 + Math.PI / 4;
      const prong = new THREE.Mesh(
        new THREE.ConeGeometry(0.008, isStaff ? 0.082 : 0.068, 4),
        goldMat
      );
      const pr = radiusTop * 1.48;
      prong.position.set(Math.cos(a) * pr, crownY + 0.04, Math.sin(a) * pr);
      prong.rotation.z = -Math.cos(a) * 0.18;
      prong.rotation.x = Math.sin(a) * 0.18;
      wandPivot.add(prong);
    }

    // 6. Large Faceted Glowing Crystal Spearhead Tip (matching Reference Image 1)
    const crystalRadius = isStaff ? 0.042 : 0.034;
    const crystalHeight = isStaff ? 0.165 : 0.135;
    const tipCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(crystalRadius, 0),
      gemMat
    );
    tipCrystal.scale.set(1.0, crystalHeight / (crystalRadius * 1.8), 0.88);
    tipCrystal.position.y = crownY + crystalHeight * 0.56;
    wandPivot.add(tipCrystal);

    const innerCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(crystalRadius * 0.58, 0),
      coreGemMat
    );
    innerCore.scale.copy(tipCrystal.scale);
    innerCore.position.copy(tipCrystal.position);
    wandPivot.add(innerCore);

    // 7. Floating Arcane Sparkle Motes around the Crystal Tip
    const moteOffsets = [
      { x: -0.048, y: 0.025, z: 0.022, s: 0.0065 },
      { x: 0.044, y: 0.05, z: -0.02, s: 0.0055 },
      { x: -0.03, y: 0.08, z: -0.03, s: 0.005 },
      { x: 0.038, y: -0.015, z: 0.032, s: 0.006 },
      { x: 0.0, y: 0.095, z: 0.024, s: 0.0052 },
    ];
    for (const m of moteOffsets) {
      const mote = new THREE.Mesh(new THREE.OctahedronGeometry(m.s, 0), coreGemMat);
      mote.position.set(m.x, tipCrystal.position.y + m.y, m.z);
      wandPivot.add(mote);
    }

    if (this.wandTipLight) {
      this.wandTipLight.color.set(crystalHex);
    }
  }

  private initParticlePool() {
    const geo = new THREE.OctahedronGeometry(0.11, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(geo, mat, this.maxParticles);
    this.particleMesh.frustumCulled = false;

    for (let i = 0; i < this.maxParticles; i++) {
      _dummyObj.position.set(0, -100, 0);
      _dummyObj.scale.setScalar(0.001);
      _dummyObj.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummyObj.matrix);
      this.particleMesh.setColorAt(i, _color.setHex(0xffffff));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(this.particleMesh);
  }

  public spawnParticles(origin: THREE.Vector3, colorHex: string | number, count = 14, speed = 5) {
    _color.set(colorHex);
    const actualCount =
      this.graphicsQuality === 'ultralow'
        ? Math.max(2, Math.round(count * 0.12))
        : this.graphicsQuality === 'medium'
        ? Math.max(4, Math.round(count * 0.38))
        : count;
    for (let i = 0; i < actualCount; i++) {
      const idx = this.particleCursor;
      this.particleCursor = (this.particleCursor + 1) % this.maxParticles;

      const i3 = idx * 3;
      this.particlePos[i3] = origin.x + (Math.random() - 0.5) * 0.3;
      this.particlePos[i3 + 1] = origin.y + (Math.random() - 0.5) * 0.3;
      this.particlePos[i3 + 2] = origin.z + (Math.random() - 0.5) * 0.3;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const spd = speed * (0.4 + Math.random() * 0.8);
      this.particleVel[i3] = Math.sin(phi) * Math.cos(theta) * spd;
      this.particleVel[i3 + 1] = Math.cos(phi) * spd + 1.8;
      this.particleVel[i3 + 2] = Math.sin(phi) * Math.sin(theta) * spd;

      this.particleMaxLife[idx] = 0.35 + Math.random() * 0.35;
      this.particleLife[idx] = this.particleMaxLife[idx];
      this.particleScale[idx] = 0.7 + Math.random() * 1.1;

      this.particleMesh.setColorAt(idx, _color);
    }
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private addContactShadow(parent: THREE.Group, radius = 0.8) {
    const shadowGeo = new THREE.CircleGeometry(radius, 16);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const disc = new THREE.Mesh(shadowGeo, shadowMat);
    disc.position.y = 0.015;
    parent.add(disc);
  }

  private createBillboardBadge(text: string, borderColor: string, subText = ''): THREE.Sprite {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 72;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = 'rgba(12, 10, 20, 0.86)';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(4, 4, 248, 64, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 128, subText ? 32 : 44);

    if (subText) {
      ctx.fillStyle = borderColor;
      ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(subText, 128, 54);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(2.4, 0.68, 1);
    return sprite;
  }

  /**
   * Builds the high-detail faceted low-poly Pine Tree per Reference Image 2 (`/public/assets/aistudio/image_eb76dffa.png`):
   * - Tapered 9-sided warm brown trunk
   * - 3 stacked beveled conical green foliage tiers (`ConeGeometry` + underside bevel frustum)
   */
  private spawnTreeNode(pos: THREE.Vector3, idx: number) {
    const group = new THREE.Group();
    group.position.copy(pos);
    this.addContactShadow(group, 1.85);

    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0x7c4d2b,
      roughness: 0.85,
      metalness: 0.05,
      flatShading: true,
    });
    const foliageMat = new THREE.MeshStandardMaterial({
      color: 0x5ca92c,
      emissive: 0x14532d,
      emissiveIntensity: 0.18,
      roughness: 0.58,
      metalness: 0.06,
      flatShading: true,
    });
    const foliageUnderMat = new THREE.MeshStandardMaterial({
      color: 0x3f7d20,
      roughness: 0.68,
      metalness: 0.05,
      flatShading: true,
    });

    // Tapered faceted trunk
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.66, 2.35, 9),
      trunkMat
    );
    trunk.position.y = 1.175;
    group.add(trunk);

    // 3 stacked beveled conical foliage tiers matching Reference Image 2
    const tiers = [
      { y: 2.85, rTop: 1.32, rMid: 2.18, rBot: 1.86, coneH: 1.55, lipH: 0.34 },
      { y: 4.15, rTop: 0.92, rMid: 1.78, rBot: 1.5, coneH: 1.45, lipH: 0.3 },
      { y: 5.45, rTop: 0.0, rMid: 1.32, rBot: 1.1, coneH: 1.65, lipH: 0.26 },
    ];

    for (const t of tiers) {
      // Lower beveled lip frustum
      const lip = new THREE.Mesh(
        new THREE.CylinderGeometry(t.rMid, t.rBot, t.lipH, 10),
        foliageUnderMat
      );
      lip.position.y = t.y - t.coneH * 0.5 - t.lipH * 0.5;
      // Upper faceted slope/cone
      const slope = new THREE.Mesh(
        t.rTop > 0.01
          ? new THREE.CylinderGeometry(t.rTop, t.rMid, t.coneH, 10)
          : new THREE.ConeGeometry(t.rMid, t.coneH, 10),
        foliageMat
      );
      slope.position.y = t.y;
      group.add(lip, slope);
    }

    this.worldContentGroup.add(group);

    this.harvestNodes.push({
      id:
        this.mapMode === 'labyrinth'
          ? `tree_s${this.labyrinthStage}_${idx}`
          : `tree_arena_${idx}`,
      name: 'Древний Тис',
      reagentId: 'ancient_wood',
      mesh: group,
      position: pos.clone(),
      cooldown: 0,
    });
  }

  /**
   * Builds the Potted Mandrake Creature (`Корень мандрагоры`) per Reference Image 2 (`/public/assets/aistudio/image_eb76dffa.png`):
   * - Weathered terracotta pot with thick rim and dark soil mound
   * - Grumpy root-humanoid Mandrake (stubby legs, plump root body, outstretched arms, brow/eyes/mouth)
   * - Crown of 6 serrated faceted green leaves sprouting from the head
   */
  private spawnHerbNode(pos: THREE.Vector3, idx: number) {
    const group = new THREE.Group();
    group.position.copy(pos);
    // Face the Mandrake toward the approaching player along the corridor (`-X` / center)
    group.rotation.y = Math.PI / 2 + (idx % 2 === 0 ? -0.25 : 0.25);
    group.scale.setScalar(1.24);
    this.addContactShadow(group, 0.85);

    const potMat = new THREE.MeshStandardMaterial({
      color: 0xb86b43,
      roughness: 0.82,
      metalness: 0.06,
      flatShading: true,
    });
    const potRimMat = new THREE.MeshStandardMaterial({
      color: 0xc87d55,
      roughness: 0.78,
      metalness: 0.06,
      flatShading: true,
    });
    const soilMat = new THREE.MeshStandardMaterial({
      color: 0x3b2f2f,
      roughness: 0.92,
      metalness: 0.02,
      flatShading: true,
    });
    const mandrakeMat = new THREE.MeshStandardMaterial({
      color: 0x6e4e37,
      roughness: 0.8,
      metalness: 0.05,
      flatShading: true,
    });
    const darkFeatureMat = new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.9,
      flatShading: true,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x4d8c32,
      emissive: 0x15803d,
      emissiveIntensity: 0.25,
      roughness: 0.48,
      metalness: 0.05,
      flatShading: true,
    });

    // 1. Terracotta Pot + Beveled Rim + Dark Soil Mound
    const potBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.34, 0.36, 10),
      potMat
    );
    potBody.position.y = 0.18;
    const potRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.51, 0.48, 0.08, 10),
      potRimMat
    );
    potRim.position.y = 0.38;
    const soilMound = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 10, 6),
      soilMat
    );
    soilMound.scale.set(1.0, 0.32, 1.0);
    soilMound.position.y = 0.39;
    group.add(potBody, potRim, soilMound);

    // 2. Sculpted Mandrake Root Creature standing in the pot
    const legL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.052, 0.22, 7),
      mandrakeMat
    );
    legL.position.set(-0.085, 0.54, 0);
    const legR = legL.clone();
    legR.position.x = 0.085;

    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.155, 0.36, 9, 2),
      mandrakeMat
    );
    torso.position.y = 0.78;

    const head = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.185, 1),
      mandrakeMat
    );
    head.scale.set(0.95, 1.12, 0.92);
    head.position.y = 1.04;

    // Grumpy brow ridge, dark sunken eyes, and grumpy mouth
    const brow = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.036, 0.06),
      mandrakeMat
    );
    brow.position.set(0, 1.09, -0.155);
    const eyeL = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 6, 6),
      darkFeatureMat
    );
    eyeL.position.set(-0.062, 1.055, -0.165);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.062;
    const mouth = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.026, 0.04),
      darkFeatureMat
    );
    mouth.position.set(0, 0.975, -0.168);

    // Outstretched root arms with twiggy rootlets
    const armL = new THREE.Mesh(
      new THREE.ConeGeometry(0.048, 0.28, 6),
      mandrakeMat
    );
    armL.position.set(-0.22, 0.78, 0);
    armL.rotation.z = 1.05;
    const armR = new THREE.Mesh(
      new THREE.ConeGeometry(0.048, 0.28, 6),
      mandrakeMat
    );
    armR.position.set(0.22, 0.78, 0);
    armR.rotation.z = -1.05;

    group.add(legL, legR, torso, head, brow, eyeL, eyeR, mouth, armL, armR);

    // 3. Crown of 6 Serrated Faceted Green Leaves sprouting from the head
    const leafCount = 6;
    for (let l = 0; l < leafCount; l++) {
      const a = (l / leafCount) * Math.PI * 2 + 0.25;
      const leafGroup = new THREE.Group();
      leafGroup.position.set(Math.cos(a) * 0.05, 1.2, Math.sin(a) * 0.05);
      leafGroup.rotation.y = -a + Math.PI / 2;
      leafGroup.rotation.x = 0.52 + (l % 2) * 0.14;

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.024, 0.16, 5),
        mandrakeMat
      );
      stem.position.set(0, 0.06, 0);

      // Serrated leaf blade (3 overlapping diamond segments)
      for (let s = 0; s < 3; s++) {
        const w = 0.11 - s * 0.018;
        const seg = new THREE.Mesh(new THREE.OctahedronGeometry(w, 0), leafMat);
        seg.scale.set(1.15, 1.55, 0.22);
        seg.position.set(0, 0.18 + s * 0.13, 0);
        leafGroup.add(seg);
      }

      leafGroup.add(stem);
      group.add(leafGroup);
    }

    this.worldContentGroup.add(group);
    this.harvestNodes.push({
      id:
        this.mapMode === 'labyrinth'
          ? `herb_s${this.labyrinthStage}_${idx}`
          : `herb_arena_${idx}`,
      name: 'Корень Мандрагоры',
      reagentId: 'mandrake_root',
      mesh: group,
      position: pos.clone(),
      cooldown: 0,
    });
  }

  private spawnTameableAnimal(species: TameableSpeciesId, pos: THREE.Vector3, idx: number) {
    const def = PET_CATALOG[species];
    const { group, tailOrWingPart } = this.createDetailedTameablePetMesh(species);
    group.position.copy(pos);

    const badge = this.createBillboardBadge(
      `${def.name}`,
      def.primaryColor,
      '[E] Приручить питомца'
    );
    badge.position.set(0, 1.85, 0);
    group.add(badge);

    this.worldContentGroup.add(group);

    this.animals.push({
      id: `pet_${species}_${idx}`,
      species,
      name: def.name,
      title: def.title,
      mesh: group,
      tailOrWingPart,
      badgeSprite: badge,
      homePosition: pos.clone(),
      position: pos.clone(),
      isTamed: false,
      level: 1,
      trainingStep: 0,
      petXp: 0,
      baseScale: 1.0,
      scaleMultiplier: 1.0,
      targetScale: 1.0,
      baseAttack: def.baseAttack,
      attackPower: def.baseAttack,
      engorgioTimer: 0,
      engorgioScaleMult: 1.0,
      engorgioDamageMult: 1.0,
      attackCooldown: def.attackInterval,
      animPhase: idx * 1.7,
      pounceTimer: 0,
    });
  }

  private spawnArenaEntities() {
    [
      new THREE.Vector3(-14, 0, 8),
      new THREE.Vector3(14, 0, 9),
      new THREE.Vector3(-18, 0, -8),
      new THREE.Vector3(18, 0, -8),
    ].forEach((pos, idx) => this.spawnTreeNode(pos, idx));

    [
      new THREE.Vector3(-8, 0, 12),
      new THREE.Vector3(8, 0, 12),
    ].forEach((pos, idx) => this.spawnHerbNode(pos, idx));

    const propSpecs: Array<{ pos: THREE.Vector3; kind: PhysicsProp['kind']; name: string }> = [
      { pos: new THREE.Vector3(-4.5, 0, 9), kind: 'crate', name: 'Окованный сундук' },
      { pos: new THREE.Vector3(4.5, 0, 9), kind: 'shield', name: 'Рунный щит стража' },
      { pos: new THREE.Vector3(-6.5, 0, 4), kind: 'barrel', name: 'Красная взрывная бочка' },
      { pos: new THREE.Vector3(6.5, 0, 4), kind: 'barrel', name: 'Красная взрывная бочка' },
    ];
    propSpecs.forEach((spec, idx) => this.spawnPhysicsProp(spec.pos, spec.kind, spec.name, idx));

    // Spawn the 4 tameable animals along the far southern perimeter (out of the combat area, safely inside the 35.5m boundary)
    this.spawnTameableAnimal('cat', new THREE.Vector3(-12, 0, 29.5), 0);
    this.spawnTameableAnimal('fox', new THREE.Vector3(-4, 0, 31.5), 1);
    this.spawnTameableAnimal('owl', new THREE.Vector3(4, 0, 31.5), 2);
    this.spawnTameableAnimal('salamander', new THREE.Vector3(12, 0, 29.5), 3);

    // Spawn 7 well-spaced explosive floor traps in Arena mode (re-armed at the start of every wave)
    const arenaTrapCoords = [
      { x: -20, z: -16 },
      { x: -4, z: -22 },
      { x: -8, z: -10 },
      { x: 24, z: -12 },
      { x: 24, z: 4 },
      { x: -24, z: 12 },
      { x: 2, z: -4 },
    ];
    arenaTrapCoords.forEach((pt, idx) => {
      this.spawnFloorTrap(
        {
          id: `trap_arena_${idx}`,
          x: pt.x,
          z: pt.z,
          radius: FLOOR_TRAP_TRIGGER_RADIUS,
          damage: FLOOR_TRAP_DAMAGE,
        },
        idx
      );
    });

    // Spawn 4-line sequential wave spike trap zone on Arena
    this.spawnSpikeTrapZone(getArenaSpikeTrapZone(), 0);
  }

  private rearmArenaFloorTraps() {
    for (let i = 0; i < this.floorTraps.length; i++) {
      const trap = this.floorTraps[i];
      trap.triggered = false;
      trap.explosionTimer = 0;
      trap.armedGroup.visible = true;
      trap.shockwaveMesh.visible = false;
    }
  }

  private spawnLabyrinthEntities(
    savedPetState: {
      species: TameableSpeciesId;
      level: number;
      trainingStep: number;
      petXp: number;
    } | null = null
  ) {
    // 1. Tameable Pets:
    // On Stage 1: Cat Mursik is placed further into the labyrinth (Z = +44, after the first corridor & initial enemies)
    // so the player fights solo for the first stretch before discovering Mursik!
    // On Stage 2 (after entering the Portal): Do NOT spawn wild pet sanctuaries! Keep ONLY the pet chosen on Stage 1!
    if (this.labyrinthStage === 1 && !savedPetState) {
      this.spawnTameableAnimal('cat', new THREE.Vector3(-18, 0, 44), 0);
      this.spawnTameableAnimal('fox', new THREE.Vector3(24, 0, 14), 1);
      this.spawnTameableAnimal('owl', new THREE.Vector3(-24, 0, -18), 2);
      this.spawnTameableAnimal('salamander', new THREE.Vector3(34, 0, -44), 3);
    } else if (savedPetState) {
      // Carry over the exact chosen pet from Stage 1 onto Stage 2 / Stage 3 right in front-right of the player!
      const startPetPos = new THREE.Vector3(this.labyrinthStartX + 3.4, 0, this.labyrinthStartZ + 2.25);
      this.spawnTameableAnimal(savedPetState.species, startPetPos, 0);
      const carriedPet = this.animals[0];
      if (carriedPet) {
        carriedPet.isTamed = true;
        carriedPet.level = savedPetState.level;
        carriedPet.trainingStep = savedPetState.trainingStep;
        carriedPet.petXp = savedPetState.petXp;
        carriedPet.baseScale = Number((1.0 + (carriedPet.level - 1) * 0.14).toFixed(2));
        carriedPet.targetScale = carriedPet.baseScale;
        carriedPet.scaleMultiplier = carriedPet.baseScale;
        carriedPet.mesh.scale.setScalar(carriedPet.baseScale);
        const def = PET_CATALOG[carriedPet.species];
        carriedPet.baseAttack =
          def.baseAttack + (carriedPet.level - 1) * 2 + carriedPet.trainingStep;
        carriedPet.attackPower = carriedPet.baseAttack;
        this.activeTamedPet = carriedPet;
        this.updatePetBadge(carriedPet);
      }
    }

    // 2. Harvestable Trees & Mandrake Flowers:
    // Include several Trees and Mandrake Flowers right in the safe starting zone before any enemies!
    const stage5Specs = this.labyrinthStage === 5 ? getStage5SpawnSpecs() : null;
    const treeSpots =
      this.labyrinthStage === 0
        ? [
            new THREE.Vector3(-18, 0, 22),
            new THREE.Vector3(18, 0, 22),
            new THREE.Vector3(-20, 0, 14),
            new THREE.Vector3(20, 0, 14),
            new THREE.Vector3(-22, 0, -4),
            new THREE.Vector3(22, 0, -4),
          ]
        : this.labyrinthStage === 5 && stage5Specs
        ? stage5Specs.trees.map((pt) => new THREE.Vector3(pt.x, 0, pt.z))
        : this.labyrinthStage === 4
        ? [
            new THREE.Vector3(-70, 0, 174),
            new THREE.Vector3(-52, 0, 156),
            new THREE.Vector3(-48, 0, 172),
            new THREE.Vector3(-32, 0, 168),
            new THREE.Vector3(24, 0, 164),
            new THREE.Vector3(52, 0, 131),
            new THREE.Vector3(-34, 0, 112),
            new THREE.Vector3(52, 0, 63),
            new THREE.Vector3(36, 0, 22),
            new THREE.Vector3(-52, 0, -73),
          ]
        : this.labyrinthStage === 3
        ? [
            new THREE.Vector3(-54, 0, 146),
            new THREE.Vector3(-38, 0, 128),
            new THREE.Vector3(-34, 0, 142),
            new THREE.Vector3(-18, 0, 140),
            new THREE.Vector3(12, 0, 136),
            new THREE.Vector3(52, 0, 84),
            new THREE.Vector3(-28, 0, 66),
            new THREE.Vector3(-44, 0, 14),
            new THREE.Vector3(36, 0, -18),
            new THREE.Vector3(44, 0, -72),
          ]
        : this.labyrinthStage === 2
        ? [
            new THREE.Vector3(-50, 0, 114),
            new THREE.Vector3(-36, 0, 98),
            new THREE.Vector3(-31, 0, 110),
            new THREE.Vector3(-16, 0, 108),
            new THREE.Vector3(24, 0, 96),
            new THREE.Vector3(48, 0, 72),
            new THREE.Vector3(-48, 0, 42),
            new THREE.Vector3(24, 0, 22),
            new THREE.Vector3(34, 0, -28),
            new THREE.Vector3(-28, 0, -56),
          ]
        : [
            new THREE.Vector3(-46, 0, 98),
            new THREE.Vector3(-34, 0, 84),
            new THREE.Vector3(-28, 0, 96),
            new THREE.Vector3(-14, 0, 94),
            new THREE.Vector3(18, 0, 86),
            new THREE.Vector3(44, 0, 74),
            new THREE.Vector3(36, 0, 42),
            new THREE.Vector3(-24, 0, 38),
            new THREE.Vector3(-36, 0, -6),
            new THREE.Vector3(-12, 0, -32),
          ];
    treeSpots.forEach((p, i) => this.spawnTreeNode(p, i));

    const herbSpots =
      this.labyrinthStage === 0
        ? [new THREE.Vector3(-20, 0, 6), new THREE.Vector3(20, 0, 6)]
        : this.labyrinthStage === 5 && stage5Specs
        ? stage5Specs.herbs.map((pt) => new THREE.Vector3(pt.x, 0, pt.z))
        : this.labyrinthStage === 4
        ? [
            new THREE.Vector3(-44, 0, 162),
            new THREE.Vector3(-44, 0, 97),
            new THREE.Vector3(4, 0, 29),
            new THREE.Vector3(-40, 0, -73),
          ]
        : this.labyrinthStage === 3
        ? [
            new THREE.Vector3(-37, 0, 132),
            new THREE.Vector3(-44, 0, 84),
            new THREE.Vector3(24, 0, 28),
            new THREE.Vector3(-28, 0, -36),
          ]
        : this.labyrinthStage === 2
        ? [
            new THREE.Vector3(-34, 0, 100),
            new THREE.Vector3(34, 0, 66),
            new THREE.Vector3(28, 0, -6),
            new THREE.Vector3(24, 0, -78),
          ]
        : [
            new THREE.Vector3(-31, 0, 87),
            new THREE.Vector3(-18, 0, 48),
            new THREE.Vector3(24, 0, 8),
            new THREE.Vector3(-28, 0, -44),
          ];
    herbSpots.forEach((p, i) => this.spawnHerbNode(p, i));

    // Kids Mode: place +4 extra trees and +3 extra mandrakes in widely separated open spots across the whole map
    // (never clumped next to existing trees/mandrakes, walls, traps, chests, start, or boss arena)
    if (this.difficultyTier === 0 && this.labyrinthStage >= 1) {
      const stageTrapsForAvoid = getLabyrinthFloorTraps(this.labyrinthStage);
      const stageSpikesForAvoid = getLabyrinthSpikeTrapZones(this.labyrinthStage);
      const stageChestsForAvoid = getLabyrinthChests(this.labyrinthStage);
      const hazardAvoidPts: Array<{ x: number; z: number; r: number }> = [
        { x: this.labyrinthStartX, z: this.labyrinthStartZ, r: 9.0 },
        { x: this.labyrinthGoalPos.x, z: this.labyrinthGoalPos.z, r: 22.0 },
        ...stageTrapsForAvoid.map((t) => ({ x: t.x, z: t.z, r: 4.2 })),
        ...stageSpikesForAvoid.map((s) => ({ x: s.x, z: s.z, r: 5.5 })),
        ...stageChestsForAvoid.map((c) => ({ x: c.x, z: c.z, r: 4.5 })),
      ];

      const placedTrees: THREE.Vector3[] = treeSpots.map((p) => p.clone());
      const placedHerbs: THREE.Vector3[] = herbSpots.map((p) => p.clone());
      const zStart = this.labyrinthStartZ - 8;
      const zEnd = this.labyrinthGoalPos.z + 22;
      const zSpan = Math.max(20, zStart - zEnd);

      const treeFractions = [0.16, 0.38, 0.62, 0.84];
      for (let k = 0; k < treeFractions.length; k++) {
        const bandCenterZ = zStart - zSpan * treeFractions[k];
        const spot = this.findWellSpacedLabyrinthSpot(
          bandCenterZ,
          zSpan * 0.16,
          placedTrees,
          placedHerbs,
          hazardAvoidPts,
          2.0,
          k % 2 === 0 ? -1 : 1
        );
        if (spot) {
          placedTrees.push(spot);
          this.spawnTreeNode(spot, treeSpots.length + k);
        }
      }

      const herbFractions = [0.22, 0.52, 0.80];
      for (let k = 0; k < herbFractions.length; k++) {
        const bandCenterZ = zStart - zSpan * herbFractions[k];
        const spot = this.findWellSpacedLabyrinthSpot(
          bandCenterZ,
          zSpan * 0.18,
          placedHerbs,
          placedTrees,
          hazardAvoidPts,
          1.6,
          k % 2 === 0 ? 1 : -1
        );
        if (spot) {
          placedHerbs.push(spot);
          this.spawnHerbNode(spot, herbSpots.length + k);
        }
      }
    }

    // 3. Physics props for Telekinesis shields & Explosive Red Barrels along the Labyrinth (no grey obelisk towers!)
    const propSpots: Array<{ pos: THREE.Vector3; kind: PhysicsProp['kind']; name: string }> =
      this.labyrinthStage === 0
        ? [
            { pos: new THREE.Vector3(-14, 0, -4), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(14, 0, -4), kind: 'shield', name: 'Рунный щит стража' },
          ]
        : this.labyrinthStage === 5 && stage5Specs
        ? stage5Specs.props.map((p) => ({
            pos: new THREE.Vector3(p.x, 0, p.z),
            kind: p.kind,
            name: p.name,
          }))
        : this.labyrinthStage === 4
        ? [
            { pos: new THREE.Vector3(-18, 0, 163), kind: 'shield', name: 'Рунный щит стража' },
            { pos: new THREE.Vector3(38, 0, 131), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(12, 0, 102), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(-42, 0, 63), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(0, 0, 29), kind: 'shield', name: 'Щит Древних' },
            { pos: new THREE.Vector3(-28, 0, -5), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(8, 0, -39), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(-26, 0, -73), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(8, 0, -107), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(-8, 0, -158), kind: 'shield', name: 'Щит Против Босса' },
            { pos: new THREE.Vector3(8, 0, -158), kind: 'barrel', name: 'Красная взрывная бочка' },
          ]
        : this.labyrinthStage === 3
        ? [
            { pos: new THREE.Vector3(-15, 0, this.labyrinthStartZ - 3), kind: 'shield', name: 'Рунный щит стража' },
            { pos: new THREE.Vector3(24, 0, 82), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(0, 0, 54), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(-44, 0, 18), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(16, 0, 2), kind: 'shield', name: 'Щит Древних' },
            { pos: new THREE.Vector3(44, 0, -28), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(0, 0, -82), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(-6, 0, -128), kind: 'shield', name: 'Щит Против Босса' },
            { pos: new THREE.Vector3(6, 0, -128), kind: 'barrel', name: 'Красная взрывная бочка' },
          ]
        : this.labyrinthStage === 2
        ? [
            { pos: new THREE.Vector3(-15, 0, this.labyrinthStartZ - 3), kind: 'shield', name: 'Рунный щит стража' },
            { pos: new THREE.Vector3(34, 0, 76), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(4, 0, 66), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(46, 0, 38), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(0, 0, -4), kind: 'shield', name: 'Щит Древних' },
            { pos: new THREE.Vector3(-28, 0, -46), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(28, 0, -76), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(-6, 0, -98), kind: 'shield', name: 'Щит Против Босса' },
            { pos: new THREE.Vector3(6, 0, -98), kind: 'barrel', name: 'Красная взрывная бочка' },
          ]
        : [
            { pos: new THREE.Vector3(-15, 0, this.labyrinthStartZ - 3), kind: 'shield', name: 'Рунный щит стража' },
            { pos: new THREE.Vector3(24, 0, 82), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(28, 0, 48), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(-22, 0, 40), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(0, 0, 8), kind: 'shield', name: 'Щит Древних' },
            { pos: new THREE.Vector3(28, 0, -28), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(-24, 0, -68), kind: 'barrel', name: 'Красная взрывная бочка' },
            { pos: new THREE.Vector3(-6, 0, this.labyrinthGoalPos.z + 26), kind: 'shield', name: 'Щит Против Босса' },
            { pos: new THREE.Vector3(6, 0, this.labyrinthGoalPos.z + 26), kind: 'barrel', name: 'Красная взрывная бочка' },
          ];
    propSpots.forEach((s, i) => this.spawnPhysicsProp(s.pos, s.kind, s.name, i));

    // 4. Enemies across the Labyrinth (pushed past the safe starting grove so zero enemies attack at spawn!)
    if (this.labyrinthStage === 0) {
      this.stage0StepIndex = 0;
      this.stage0Completed = false;
      this.stage0VoiceCastDone = false;
      this.stage0PrepState = {
        active: false,
        completed: false,
        campfireBuilt: false,
        wallBuilt: false,
        potionCrafted: false,
        foodCooked: false,
      };
      this.spawnNextStage0Enemy();
    } else if (this.labyrinthStage === 1) {
      const stage1Enemies: Array<{ pos: THREE.Vector3; arch: EnemyActor['archetype'] }> = [
        // First enemies placed near the East turn (X >= 28, Z <= 78), well beyond the safe starting grove!
        { pos: new THREE.Vector3(28, 0, 78), arch: 'rat_swarmer' },
        { pos: new THREE.Vector3(38, 0, 72), arch: 'rat_swarmer' },
        { pos: new THREE.Vector3(36, 0, 58), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(26, 0, 50), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(6, 0, 48), arch: 'rat_swarmer' },
        // Mid-labyrinth corridors after Cat Mursik sanctuary (strictly outside the 3 Secret Rooms!)
        { pos: new THREE.Vector3(-24, 0, 34), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(-36, 0, 14), arch: 'rat_swarmer' },
        { pos: new THREE.Vector3(-22, 0, 10), arch: 'rat_swarmer' },
        { pos: new THREE.Vector3(-8, 0, 8), arch: 'frost_charger' },
        { pos: new THREE.Vector3(18, 0, 8), arch: 'storm_harpy_shooter' },
        { pos: new THREE.Vector3(26, 0, -4), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(34, 0, -26), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(14, 0, -30), arch: 'rat_swarmer' },
        { pos: new THREE.Vector3(0, 0, -32), arch: 'frost_charger' },
        { pos: new THREE.Vector3(-22, 0, -38), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(-34, 0, -58), arch: 'storm_harpy_shooter' },
        { pos: new THREE.Vector3(-12, 0, -68), arch: 'sky_dive_gargoyle' },
        // END OF STAGE 1 BOSS guarding the Portal at Z = -82!
        { pos: new THREE.Vector3(0, 0, -82), arch: 'boss_mage_1' },
      ];
      const finalStage1 =
        this.difficultyTier === 0 ? this.selectAndSpaceKidsEnemies(stage1Enemies) : stage1Enemies;
      finalStage1.forEach((spec, idx) => {
        this.spawnSingleEnemy(spec.arch, spec.pos, idx, 1);
      });
    } else if (this.labyrinthStage === 2) {
      // STAGE 2: Placed strictly inside open 20m maze corridors & chambers (away from walls & spike zones!)
      const stage2Enemies: Array<{ pos: THREE.Vector3; arch: EnemyActor['archetype'] }> = [
        { pos: new THREE.Vector3(36, 0, 96), arch: 'rat_swarmer' },
        { pos: new THREE.Vector3(48, 0, 74), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(32, 0, 64), arch: 'frost_charger' },
        { pos: new THREE.Vector3(0, 0, 66), arch: 'storm_harpy_shooter' },
        { pos: new THREE.Vector3(-34, 0, 68), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(-28, 0, 22), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(6, 0, 22), arch: 'rat_swarmer' },
        { pos: new THREE.Vector3(48, 0, 26), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(26, 0, 46), arch: 'frost_charger' },
        { pos: new THREE.Vector3(28, 0, -4), arch: 'storm_harpy_shooter' },
        { pos: new THREE.Vector3(0, 0, -4), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(-28, 0, -4), arch: 'frost_charger' },
        { pos: new THREE.Vector3(-28, 0, -28), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(-28, 0, -56), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(4, 0, -52), arch: 'storm_harpy_shooter' },
        { pos: new THREE.Vector3(28, 0, -28), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(28, 0, -78), arch: 'frost_charger' },
        { pos: new THREE.Vector3(-24, 0, -80), arch: 'sky_dive_gargoyle' },
        // END OF STAGE 2 BOSS + 2 ALLIED SHOOTING TOTEMS inside the Stage 2 Boss Arena (Z in [-120..-94])!
        { pos: new THREE.Vector3(-9.5, 0, -102), arch: 'boss_totem' },
        { pos: new THREE.Vector3(9.5, 0, -102), arch: 'boss_totem' },
        { pos: new THREE.Vector3(0, 0, -106), arch: 'boss_mage_2' },
      ];
      const finalStage2 =
        this.difficultyTier === 0 ? this.selectAndSpaceKidsEnemies(stage2Enemies) : stage2Enemies;
      finalStage2.forEach((spec, idx) => {
        this.spawnSingleEnemy(spec.arch, spec.pos, idx, 2);
      });
    } else if (this.labyrinthStage === 3) {
      // STAGE 3: Fewer rats (`Крыс меньше с 3 уровня`) and fast Wild Boars (`wild_boar`) along the open 24m maze corridors!
      const stage3Enemies: Array<{ pos: THREE.Vector3; arch: EnemyActor['archetype'] }> = [
        { pos: new THREE.Vector3(32, 0, 134), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(50, 0, 92), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(24, 0, 80), arch: 'wild_boar' },
        { pos: new THREE.Vector3(-6, 0, 84), arch: 'storm_harpy_shooter' },
        { pos: new THREE.Vector3(-36, 0, 84), arch: 'wild_boar' },
        { pos: new THREE.Vector3(-28, 0, 108), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(-28, 0, 56), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(0, 0, 56), arch: 'frost_charger' },
        { pos: new THREE.Vector3(36, 0, 52), arch: 'storm_harpy_shooter' },
        { pos: new THREE.Vector3(-12, 0, 2), arch: 'wild_boar' },
        { pos: new THREE.Vector3(-44, 0, 18), arch: 'frost_charger' },
        { pos: new THREE.Vector3(24, 0, 26), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(14, 0, 2), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(48, 0, 2), arch: 'storm_harpy_shooter' },
        { pos: new THREE.Vector3(52, 0, -22), arch: 'wild_boar' },
        { pos: new THREE.Vector3(38, 0, -38), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(6, 0, -34), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(-28, 0, -22), arch: 'frost_charger' },
        { pos: new THREE.Vector3(-38, 0, -36), arch: 'storm_harpy_shooter' },
        { pos: new THREE.Vector3(-38, 0, -84), arch: 'wild_boar' },
        { pos: new THREE.Vector3(-6, 0, -82), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(0, 0, -68), arch: 'frost_charger' },
        { pos: new THREE.Vector3(38, 0, -64), arch: 'storm_harpy_shooter' },
        { pos: new THREE.Vector3(48, 0, -82), arch: 'wild_boar' },
        { pos: new THREE.Vector3(28, 0, -106), arch: 'dark_kiter' },
        // END OF STAGE 3 TELEPORTING BOSS + 2 ALLIED TOTEMS inside the Stage 3 Boss Arena (Z in [-152..-122])!
        { pos: new THREE.Vector3(-11, 0, -130), arch: 'boss_totem' },
        { pos: new THREE.Vector3(11, 0, -130), arch: 'boss_totem' },
        { pos: new THREE.Vector3(0, 0, -134), arch: 'boss_mage_3' },
      ];
      const finalStage3 =
        this.difficultyTier === 0 ? this.selectAndSpaceKidsEnemies(stage3Enemies) : stage3Enemies;
      finalStage3.forEach((spec, idx) => {
        this.spawnSingleEnemy(spec.arch, spec.pos, idx, 4);
      });
    } else if (this.labyrinthStage === 4) {
      // STAGE 4 TRUE MAZE: Strengthened Fire Demons (`fire_demon`), Water Monsters (`water_monster`),
      // Stone Crushers (`stone_crusher`), Wild Boars (`wild_boar`), plus Tri-Elemental Boss (`boss_elemental_4`)!
      const stage4Enemies: Array<{ pos: THREE.Vector3; arch: EnemyActor['archetype'] }> = [
        { pos: new THREE.Vector3(46, 0, 166), arch: 'fire_demon' },
        { pos: new THREE.Vector3(62, 0, 131), arch: 'stone_crusher' },
        { pos: new THREE.Vector3(38, 0, 131), arch: 'water_monster' },
        { pos: new THREE.Vector3(-24, 0, 131), arch: 'wild_boar' },
        { pos: new THREE.Vector3(-56, 0, 131), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(-60, 0, 97), arch: 'stone_crusher' },
        { pos: new THREE.Vector3(-4, 0, 102), arch: 'water_monster' },
        { pos: new THREE.Vector3(18, 0, 102), arch: 'fire_demon' },
        { pos: new THREE.Vector3(62, 0, 97), arch: 'sky_dive_gargoyle' },
        { pos: new THREE.Vector3(60, 0, 63), arch: 'water_monster' },
        { pos: new THREE.Vector3(26, 0, 63), arch: 'wild_boar' },
        { pos: new THREE.Vector3(-28, 0, 63), arch: 'fire_demon' },
        { pos: new THREE.Vector3(-62, 0, 63), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(-62, 0, 29), arch: 'water_monster' },
        { pos: new THREE.Vector3(-10, 0, 29), arch: 'stone_crusher' },
        { pos: new THREE.Vector3(12, 0, 29), arch: 'wild_boar' },
        { pos: new THREE.Vector3(58, 0, 29), arch: 'storm_harpy_shooter' },
        { pos: new THREE.Vector3(66, 0, 2), arch: 'water_monster' },
        { pos: new THREE.Vector3(6, 0, -5), arch: 'fire_demon' },
        { pos: new THREE.Vector3(-38, 0, -5), arch: 'stone_crusher' },
        { pos: new THREE.Vector3(-64, 0, -5), arch: 'dark_kiter' },
        { pos: new THREE.Vector3(-60, 0, -34), arch: 'fire_demon' },
        { pos: new THREE.Vector3(-8, 0, -34), arch: 'water_monster' },
        { pos: new THREE.Vector3(28, 0, -34), arch: 'wild_boar' },
        { pos: new THREE.Vector3(66, 0, -34), arch: 'stone_crusher' },
        { pos: new THREE.Vector3(56, 0, -73), arch: 'fire_demon' },
        { pos: new THREE.Vector3(-16, 0, -73), arch: 'water_monster' },
        { pos: new THREE.Vector3(-56, 0, -73), arch: 'stone_crusher' },
        { pos: new THREE.Vector3(-64, 0, -125), arch: 'water_monster' },
        { pos: new THREE.Vector3(-24, 0, -107), arch: 'wild_boar' },
        { pos: new THREE.Vector3(6, 0, -107), arch: 'stone_crusher' },
        { pos: new THREE.Vector3(58, 0, -107), arch: 'fire_demon' },
        { pos: new THREE.Vector3(38, 0, -138), arch: 'stone_crusher' },
        { pos: new THREE.Vector3(-38, 0, -138), arch: 'fire_demon' },
        // END OF STAGE 4 TRI-ELEMENTAL BOSS + 2 ALLIED TOTEMS guarding the Portal at Z = -172!
        { pos: new THREE.Vector3(-14, 0, -158), arch: 'boss_totem' },
        { pos: new THREE.Vector3(14, 0, -158), arch: 'boss_totem' },
        { pos: new THREE.Vector3(0, 0, -163), arch: 'boss_elemental_4' },
      ];
      const finalStage4 =
        this.difficultyTier === 0 ? this.selectAndSpaceKidsEnemies(stage4Enemies) : stage4Enemies;
      finalStage4.forEach((spec, idx) => {
        this.spawnSingleEnemy(spec.arch, spec.pos, idx, 6);
      });
    } else if (this.labyrinthStage === 5 && stage5Specs) {
      // STAGE 5 ("Великие Катакомбы Древних"):
      // Populated with Mud Monsters (`mud_monster`), Cave Bears (`cave_bear`), Skeleton Archers (`skeleton_archer`),
      // Skeleton Hammer-Shield Warriors (`skeleton_hammer_shield`), and the Giant 3-Phase Splitting Worm Boss (`boss_worm_5_p1`)!
      const stage5EnemyList = stage5Specs.enemies.map((spec) => ({
        pos: new THREE.Vector3(spec.x, 0, spec.z),
        arch: spec.arch,
      }));
      const finalStage5 =
        this.difficultyTier === 0 ? this.selectAndSpaceKidsEnemies(stage5EnemyList) : stage5EnemyList;
      finalStage5.forEach((spec, idx) => {
        this.spawnSingleEnemy(spec.arch, spec.pos, idx, 8);
      });
    }

    // 5. Explosive Floor Traps (14 on Stage 1, 18 on Stage 2, 24 on Stage 3, 28 on Stage 4)
    const stageTraps = getLabyrinthFloorTraps(this.labyrinthStage);
    stageTraps.forEach((trapSpec, idx) => {
      this.spawnFloorTrap(trapSpec, idx);
    });

    // 6. Full-Width Blue Laser Beam Traps (5 on Stage 2, 6 horizontal on Stage 3, 8 on Stage 4)
    const stageLaserTraps = getLabyrinthLaserTraps(this.labyrinthStage);
    stageLaserTraps.forEach((laserSpec, idx) => {
      this.spawnLaserBeamTrap(laserSpec, idx);
    });

    // 7. Sequential Wave Spike Trap Zones (`Ловушка Шипы`, Enshrouded-style wave timing: Stage 2 [3,3], Stage 3 [4,4,4], Stage 4 [3,4,5])
    const stageSpikeZones = getLabyrinthSpikeTrapZones(this.labyrinthStage);
    stageSpikeZones.forEach((spikeSpec, idx) => {
      this.spawnSpikeTrapZone(spikeSpec, idx);
    });

    // 8. Treasure Chests (`Сундуки с ресурсами и артефактами`: Stage 1: 4, Stage 2: 5, Stage 3: 6, Stage 4: 6)
    const stageChests = getLabyrinthChests(this.labyrinthStage);
    stageChests.forEach((chestSpec, idx) => {
      this.spawnTreasureChest(chestSpec, idx);
    });

    // 9. Solid Sliding Rune Gates & Secret Room Doors + Elemental Magic Buttons (Floor & Wall)
    const stageRuneGates = getLabyrinthRuneGates(this.labyrinthStage);
    stageRuneGates.forEach((gateSpec, idx) => {
      this.spawnRuneGateAndButtons(gateSpec, idx);
    });
  }

  private spawnSpikeTrapZone(spec: SpikeTrapZoneSpec, idx: number) {
    const zoneGroup = new THREE.Group();
    zoneGroup.position.set(spec.x, 0, spec.z);

    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.72,
      metalness: 0.65,
    });
    const slotMat = new THREE.MeshBasicMaterial({
      color: 0x090d16,
    });
    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x991b1b,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.92,
    });

    const lineGroups: THREE.Group[] = [];
    const lineWarnStrips: THREE.Mesh[] = [];

    for (let i = 0; i < spec.lines.length; i++) {
      const line = spec.lines[i];
      const localZ = line.centerZ - spec.z;

      // Floor metal grate plate spanning 100% wall-to-wall across the corridor
      const grate = new THREE.Mesh(
        new THREE.BoxGeometry(spec.width - 0.3, 0.06, spec.lineDepth - 0.25),
        plateMat
      );
      grate.position.set(0, 0.03, localZ);
      zoneGroup.add(grate);

      // Glowing warning strip along each spike row
      const warnMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.3,
      });
      const warnStrip = new THREE.Mesh(
        new THREE.PlaneGeometry(spec.width - 0.5, spec.lineDepth - 0.45),
        warnMat
      );
      warnStrip.rotation.x = -Math.PI / 2;
      warnStrip.position.set(0, 0.068, localZ);
      zoneGroup.add(warnStrip);
      lineWarnStrips.push(warnStrip);

      // Movable spike bed for this line
      const spikesHolder = new THREE.Group();
      spikesHolder.position.set(0, -1.15, localZ);

      const cols = Math.max(6, Math.floor(spec.width / 1.65));
      const subRows = 2;
      for (let r = 0; r < subRows; r++) {
        const rz = (r - 0.5) * (spec.lineDepth * 0.46);
        for (let c = 0; c < cols; c++) {
          const cx = -spec.width * 0.45 + (c / Math.max(1, cols - 1)) * (spec.width * 0.9);
          const hole = new THREE.Mesh(new THREE.CircleGeometry(0.24, 8), slotMat);
          hole.rotation.x = -Math.PI / 2;
          hole.position.set(cx, 0.072, localZ + rz);
          zoneGroup.add(hole);

          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.21, 1.38, 6), spikeMat);
          spike.position.set(cx, 0.69, rz);
          spikesHolder.add(spike);
        }
      }

      zoneGroup.add(spikesHolder);
      lineGroups.push(spikesHolder);
    }

    const scaledDmg = getSpikeTrapDamage(this.getEffectiveStage(), this.getEffectiveDifficulty());
    const badge = this.createBillboardBadge(
      `🩸 ${spec.label}`,
      '#ef4444',
      `Волна шипов (${spec.lineCount} ряда по очереди) · Урон ${scaledDmg}`
    );
    badge.scale.set(3.8, 1.0, 1);
    badge.position.set(0, 3.6, 0);
    zoneGroup.add(badge);

    this.worldContentGroup.add(zoneGroup);
    this.spikeTrapZones.push({
      id: spec.id,
      spec,
      mesh: zoneGroup,
      lineGroups,
      lineWarnStrips,
      hitCooldown: 0,
      elapsedTime: idx * 0.65,
    });
  }

  private spawnTreasureChest(spec: LabyrinthChestSpec, idx: number) {
    const group = new THREE.Group();
    group.position.set(spec.x, 0, spec.z);
    this.addContactShadow(group, 1.15);

    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.68,
      metalness: 0.18,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.88,
    });
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.6,
      roughness: 0.12,
    });

    // Chest base box
    const baseBox = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.82, 1.05), woodMat);
    baseBox.position.y = 0.41;
    const bandL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.86, 1.1), goldMat);
    bandL.position.set(-0.52, 0.42, 0);
    const bandR = bandL.clone();
    bandR.position.x = 0.52;
    const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.12), goldMat);
    lockPlate.position.set(0, 0.68, 0.54);
    const lockGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), gemMat);
    lockGem.position.set(0, 0.68, 0.62);
    group.add(baseBox, bandL, bandR, lockPlate, lockGem);

    // Hinged lid pivot at the back edge (y = 0.82, z = -0.5)
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.82, -0.5);
    const lidMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.52, 1.55, 12, 1, false, 0, Math.PI),
      woodMat
    );
    lidMesh.rotation.z = Math.PI / 2;
    lidMesh.position.set(0, 0, 0.5);
    const lidStrapL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.16, 12, 1, false, 0, Math.PI),
      goldMat
    );
    lidStrapL.rotation.z = Math.PI / 2;
    lidStrapL.position.set(-0.52, 0, 0.5);
    const lidStrapR = lidStrapL.clone();
    lidStrapR.position.x = 0.52;
    lidPivot.add(lidMesh, lidStrapL, lidStrapR);
    group.add(lidPivot);

    // Golden floor aura ring
    const ringGeo = new THREE.RingGeometry(1.1, 1.38, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const glowRing = new THREE.Mesh(ringGeo, ringMat);
    glowRing.position.y = 0.04;
    group.add(glowRing);

    const badgeSubtitle =
      spec.artifactPool.length > 0
        ? '[E] Осмотреть (Ресурсы + Артефакт)'
        : '[E] Осмотреть (Ресурсы)';
    const badge = this.createBillboardBadge(
      `🎁 ${spec.label}`,
      '#facc15',
      badgeSubtitle
    );
    badge.scale.set(3.4, 0.92, 1);
    badge.position.set(0, 2.25, 0);
    group.add(badge);

    this.worldContentGroup.add(group);
    this.chests.push({
      id: spec.id,
      spec,
      mesh: group,
      lidPivot,
      glowRing,
      badgeSprite: badge,
      position: new THREE.Vector3(spec.x, 0, spec.z),
      opened: false,
      looted: false,
      contents: null,
      openAnimProgress: 0,
      animPhase: idx * 1.1,
    });
  }

  private buildChestContents(spec: LabyrinthChestSpec): {
    reagents: Array<{ id: ReagentId; count: number }>;
    artifactId: ArtifactId | null;
  } {
    const rolled = rollChestLoot(spec, []);
    const reagents = (Object.entries(rolled.reagents) as Array<[ReagentId, number]>)
      .filter(([, count]) => count && count > 0)
      .map(([id, count]) => ({ id, count: count || 1 }));
    return {
      reagents,
      artifactId: rolled.artifactId,
    };
  }

  public openTreasureChest(chest: TreasureChestActor, fromRemote = false) {
    if (chest.opened) return;
    chest.opened = true;
    if (!chest.contents) {
      chest.contents = this.buildChestContents(chest.spec);
    }

    if (chest.badgeSprite) {
      chest.mesh.remove(chest.badgeSprite);
      this.disposeHierarchy(chest.badgeSprite);
    }
    const openedBadge = this.createBillboardBadge(
      `👁️ ${chest.spec.label}`,
      '#38bdf8',
      'Нажмите [E] ещё раз — Взять!'
    );
    openedBadge.scale.set(3.2, 0.88, 1);
    openedBadge.position.set(0, 2.25, 0);
    chest.badgeSprite = openedBadge;
    chest.mesh.add(openedBadge);

    (chest.glowRing.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
    this.spawnParticles(_v1.copy(chest.position).setY(1.0), 0xfacc15, 24, 6.0);
    audioEngine.playLootPickupSound();

    if (fromRemote) {
      chest.looted = true;
    }
    this.pushHudSnapshot();
  }

  public lootTreasureChest(chest: TreasureChestActor, fromRemote = false) {
    if (chest.looted) return;
    if (!chest.opened) {
      chest.opened = true;
    }
    const finalContents = chest.contents ?? this.buildChestContents(chest.spec);
    chest.contents = finalContents;
    chest.looted = true;

    if (chest.badgeSprite) {
      chest.mesh.remove(chest.badgeSprite);
      this.disposeHierarchy(chest.badgeSprite);
    }
    const lootedBadge = this.createBillboardBadge(
      `✨ ${chest.spec.label}`,
      '#22c55e',
      'Сундук пуст (Взято)'
    );
    lootedBadge.scale.set(3.1, 0.84, 1);
    lootedBadge.position.set(0, 2.25, 0);
    chest.badgeSprite = lootedBadge;
    chest.mesh.add(lootedBadge);

    (chest.glowRing.material as THREE.MeshBasicMaterial).color.setHex(0x22c55e);
    this.spawnParticles(_v1.copy(chest.position).setY(1.0), 0xfacc15, 36, 7.5);
    this.spawnParticles(_v1.copy(chest.position).setY(1.0), 0x22c55e, 24, 6.0);
    audioEngine.playLootPickupSound();

    if (!fromRemote) {
      this.emitWorldEvent({
        kind: 'chest_open',
        stage: this.labyrinthStage,
        targetId: chest.id,
      });
      this.callbacks.onChestLooted?.(chest.spec, finalContents);
      this.callbacks.onChestOpened?.(chest.spec);
    }
    if (chest.removeOnLoot) {
      this.worldContentGroup.remove(chest.mesh);
      this.disposeHierarchy(chest.mesh);
      const chestIdx = this.chests.indexOf(chest);
      if (chestIdx !== -1) {
        this.chests.splice(chestIdx, 1);
      }
    }
    this.pushHudSnapshot();
  }

  private spawnArenaBossChest(x: number, z: number) {
    const clampedLen = Math.hypot(x, z);
    const maxR = 26;
    const cx = clampedLen > maxR ? (x / clampedLen) * maxR : x;
    const cz = clampedLen > maxR ? (z / clampedLen) * maxR : z;
    const spec = createArenaBossChestSpec(
      Math.max(1, this.wave),
      this.arenaEffectiveStage,
      this.arenaEffectiveDifficulty,
      cx,
      cz
    );
    this.spawnTreasureChest(spec, this.chests.length);
    const spawnedChest = this.chests[this.chests.length - 1];
    if (spawnedChest && spawnedChest.id === spec.id) {
      spawnedChest.removeOnLoot = true;
    }
    this.arenaBossChestDroppedForWave = this.wave;
    this.spawnParticles(_v1.set(cx, 1.1, cz), 0xfacc15, 36, 8.0);
    this.lastCastBanner = {
      spellName: `🎁 Появился ${spec.label}! Нажмите [E], чтобы открыть и забрать награду!`,
      qualityPercent: 100,
      damage: 0,
      detail: '',
      color: '#facc15',
      timestamp: performance.now(),
    };
    this.pushHudSnapshot();
  }

  public collectActivePreviewChest(): boolean {
    for (const chest of this.chests) {
      if (chest.opened && !chest.looted && chest.position.distanceTo(this.playerPos) <= 4.5) {
        this.lootTreasureChest(chest, false);
        return true;
      }
    }
    return false;
  }

  private spawnRuneGateAndButtons(spec: LabyrinthRuneGateSpec, _idx: number) {
    const gateGroup = new THREE.Group();
    gateGroup.position.set(spec.x, 0, spec.z);

    const doorWidth = spec.w / 2;
    const doorHeight = 5.4;
    const doorDepth = spec.d;

    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      roughness: 0.72,
      metalness: 0.35,
      flatShading: true,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.85,
      flatShading: true,
    });
    const runeCoreMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.5,
      roughness: 0.15,
    });

    const buildDoorHalf = (sideSign: -1 | 1): THREE.Group => {
      const half = new THREE.Group();
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(doorWidth, doorHeight, doorDepth),
        stoneMat
      );
      slab.position.set(sideSign * (doorWidth / 2), doorHeight / 2, 0);
      half.add(slab);

      const topBar = new THREE.Mesh(
        new THREE.BoxGeometry(doorWidth, 0.36, doorDepth + 0.24),
        trimMat
      );
      topBar.position.set(sideSign * (doorWidth / 2), doorHeight - 0.18, 0);
      const midBar = new THREE.Mesh(
        new THREE.BoxGeometry(doorWidth, 0.28, doorDepth + 0.28),
        trimMat
      );
      midBar.position.set(sideSign * (doorWidth / 2), doorHeight * 0.5, 0);
      half.add(topBar, midBar);

      const sealCrystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        runeCoreMat
      );
      sealCrystal.position.set(sideSign * 1.4, doorHeight * 0.5, 0);
      half.add(sealCrystal);
      return half;
    };

    const leftDoor = buildDoorHalf(-1);
    const rightDoor = buildDoorHalf(1);
    gateGroup.add(leftDoor, rightDoor);

    const badge = this.createBillboardBadge(
      `🔒 ${spec.label}`,
      '#f59e0b',
      `Кнопки магии: 0 / ${spec.buttons.length}`
    );
    badge.scale.set(4.2, 1.15, 1);
    badge.position.set(0, 6.5, 0);
    gateGroup.add(badge);

    this.worldContentGroup.add(gateGroup);

    const pad = 0.85;
    const wallBox: WallBox = {
      minX: spec.x - spec.w / 2 - pad,
      maxX: spec.x + spec.w / 2 + pad,
      minZ: spec.z - spec.d / 2 - pad,
      maxZ: spec.z + spec.d / 2 + pad,
    };

    this.runeGates.push({
      id: spec.id,
      spec,
      mesh: gateGroup,
      leftDoor,
      rightDoor,
      badgeSprite: badge,
      wallBox,
      isOpen: false,
      openingProgress: 0,
      buttonsActivated: 0,
      totalButtons: spec.buttons.length,
    });

    // Spawn each Elemental Magic Button (on Floor or Wall) required for this Gate (30% smaller via RUNE_BUTTON_SCALE = 0.7)
    spec.buttons.forEach((btnSpec, bIdx) => {
      const btnGroup = new THREE.Group();
      btnGroup.position.set(btnSpec.x, btnSpec.y, btnSpec.z);
      btnGroup.scale.setScalar(RUNE_BUTTON_SCALE);

      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.55,
        metalness: 0.7,
        flatShading: true,
      });
      const crystalMat = new THREE.MeshStandardMaterial({
        color: btnSpec.colorHex,
        emissive: btnSpec.colorHex,
        emissiveIntensity: 1.75,
        roughness: 0.12,
        metalness: 0.25,
      });
      const ringMat = new THREE.MeshBasicMaterial({
        color: btnSpec.colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      });

      let crystalMesh: THREE.Mesh;
      let ringMesh: THREE.Mesh;

      if (btnSpec.mount === 'floor') {
        const plate = new THREE.Mesh(
          new THREE.CylinderGeometry(1.05, 1.25, 0.24, 12),
          baseMat
        );
        plate.position.y = 0.12;
        btnGroup.add(plate);

        const rGeo = new THREE.RingGeometry(0.68, 0.96, 24);
        rGeo.rotateX(-Math.PI / 2);
        ringMesh = new THREE.Mesh(rGeo, ringMat);
        ringMesh.position.y = 0.26;
        btnGroup.add(ringMesh);

        crystalMesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.46, 0),
          crystalMat
        );
        crystalMesh.position.y = 0.72;
        btnGroup.add(crystalMesh);
      } else {
        // Wall-mounted arcane switch plate
        const wallPlate = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 1.5, 0.35),
          baseMat
        );
        btnGroup.add(wallPlate);

        const rGeo = new THREE.RingGeometry(0.52, 0.74, 24);
        ringMesh = new THREE.Mesh(rGeo, ringMat);
        ringMesh.position.z = 0.2;
        btnGroup.add(ringMesh);

        crystalMesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.44, 0),
          crystalMat
        );
        crystalMesh.position.y = 0.0;
        btnGroup.add(crystalMesh);
      }

      const mountText = btnSpec.mount === 'wall' ? 'На стене' : 'На полу';
      const btnBadge = this.createBillboardBadge(
        `🎯 Кнопка (${mountText})`,
        btnSpec.colorHex,
        `Выстрелите: ${btnSpec.spellLabel}`
      );
      btnBadge.scale.set(3.2, 0.9, 1);
      btnBadge.position.set(0, btnSpec.mount === 'wall' ? 1.45 : 1.95, 0);
      btnGroup.add(btnBadge);

      this.worldContentGroup.add(btnGroup);
      this.runeButtons.push({
        id: btnSpec.id,
        spec: btnSpec,
        mesh: btnGroup,
        crystalMesh,
        ringMesh,
        badgeSprite: btnBadge,
        position: new THREE.Vector3(btnSpec.x, btnSpec.y, btnSpec.z),
        activated: false,
        animPhase: bIdx * 1.4,
      });
    });
  }

  public activateRuneButton(buttonId: string, fromRemote = false) {
    const btn = this.runeButtons.find((b) => b.id === buttonId);
    if (!btn || btn.activated) return;
    btn.activated = true;

    const cMat = btn.crystalMesh.material as THREE.MeshStandardMaterial;
    cMat.color.set('#22c55e');
    cMat.emissive.set('#16a34a');
    cMat.emissiveIntensity = 2.1;

    const rMat = btn.ringMesh.material as THREE.MeshBasicMaterial;
    rMat.color.set('#22c55e');

    if (btn.badgeSprite) {
      btn.mesh.remove(btn.badgeSprite);
      this.disposeHierarchy(btn.badgeSprite);
    }
    const nextBadge = this.createBillboardBadge(
      `✅ Кнопка активна`,
      '#22c55e',
      btn.spec.spellLabel
    );
    nextBadge.scale.set(3.0, 0.85, 1);
    nextBadge.position.set(0, btn.spec.mount === 'wall' ? 1.45 : 1.95, 0);
    btn.badgeSprite = nextBadge;
    btn.mesh.add(nextBadge);

    this.spawnParticles(btn.position, 0x22c55e, 28, 6.5);
    audioEngine.playPickupChime();

    if (!fromRemote) {
      this.callbacks.onQuestEvent('activate_rune_button', 1);
      this.emitWorldEvent({
        kind: 'rune_button',
        stage: this.labyrinthStage,
        targetId: btn.id,
      });
    }

    const gate = this.runeGates.find((g) => g.id === btn.spec.gateId);
    if (gate) {
      gate.buttonsActivated = this.runeButtons.filter(
        (b) => b.spec.gateId === gate.id && b.activated
      ).length;

      if (gate.badgeSprite) {
        gate.mesh.remove(gate.badgeSprite);
        this.disposeHierarchy(gate.badgeSprite);
      }
      if (gate.buttonsActivated >= gate.totalButtons && !gate.isOpen) {
        gate.isOpen = true;
        const openBadge = this.createBillboardBadge(
          `🔓 ${gate.spec.label}`,
          '#22c55e',
          `Ворота открыты (${gate.buttonsActivated}/${gate.totalButtons})`
        );
        openBadge.scale.set(4.2, 1.15, 1);
        openBadge.position.set(0, 6.5, 0);
        gate.badgeSprite = openBadge;
        gate.mesh.add(openBadge);

        this.spawnParticles(
          new THREE.Vector3(gate.spec.x, 2.5, gate.spec.z),
          0x22c55e,
          42,
          9.0
        );
        audioEngine.playVictoryFanfare();
        this.lastCastBanner = {
          spellName: `🔓 Все кнопки нажаты (${gate.buttonsActivated}/${gate.totalButtons})! Сплошные ворота раздвигаются!`,
          qualityPercent: 100,
          damage: 0,
          detail: '',
          color: '#22c55e',
          timestamp: performance.now(),
        };
      } else {
        const progressBadge = this.createBillboardBadge(
          `🔒 ${gate.spec.label}`,
          '#f59e0b',
          `Кнопки магии: ${gate.buttonsActivated} / ${gate.totalButtons}`
        );
        progressBadge.scale.set(4.2, 1.15, 1);
        progressBadge.position.set(0, 6.5, 0);
        gate.badgeSprite = progressBadge;
        gate.mesh.add(progressBadge);

        this.lastCastBanner = {
          spellName: `✨ Кнопка «${btn.spec.spellLabel}» нажата (${gate.buttonsActivated}/${gate.totalButtons})!`,
          qualityPercent: 100,
          damage: 0,
          detail: '',
          color: btn.spec.colorHex,
          timestamp: performance.now(),
        };
      }
    }
    this.pushHudSnapshot();
  }

  private emitWorldEvent(payload: SharedWorldEventPayload) {
    if (
      this.mapMode === 'labyrinth' &&
      this.labyrinthMultiplayerMode === 'shared' &&
      this.callbacks.onMultiplayerWorldEvent
    ) {
      this.callbacks.onMultiplayerWorldEvent(payload);
    }
    if (payload.kind !== 'prop_sync') {
      this.callbacks.onCoopProgressMutated?.();
    }
  }

  private spawnLaserBeamTrap(spec: LaserBeamTrapSpec, idx: number) {
    const group = new THREE.Group();
    group.position.set(spec.x, 0, spec.z);
    if (spec.axis === 'z') {
      group.rotation.y = Math.PI / 2;
    }

    const pylonMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.85,
      flatShading: true,
    });
    const emitterCrystalMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.9,
      roughness: 0.15,
      metalness: 0.2,
    });

    const halfSpan = spec.span / 2;
    for (const sideSign of [-1, 1]) {
      const pylon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.36, 1.85, 8),
        pylonMat
      );
      pylon.position.set(sideSign * (halfSpan - 0.15), 0.925, 0);
      group.add(pylon);

      for (const beamY of [0.62, 1.22]) {
        const emitter = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.22, 0),
          emitterCrystalMat
        );
        emitter.position.set(sideSign * (halfSpan - 0.25), beamY, 0);
        group.add(emitter);
      }
    }

    const beamGroup = new THREE.Group();
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
    });
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.65,
    });

    for (const beamY of [0.62, 1.22]) {
      const coreGeo = new THREE.CylinderGeometry(0.055, 0.055, spec.span, 10);
      coreGeo.rotateZ(Math.PI / 2);
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.y = beamY;

      const glowGeo = new THREE.CylinderGeometry(0.16, 0.16, spec.span, 12);
      glowGeo.rotateZ(Math.PI / 2);
      const glowMesh = new THREE.Mesh(glowGeo, glowMat);
      glowMesh.position.y = beamY;

      beamGroup.add(coreMesh, glowMesh);
    }

    group.add(beamGroup);
    this.worldContentGroup.add(group);

    this.laserTraps.push({
      id: spec.id,
      spec,
      mesh: group,
      beamGroup,
      position: new THREE.Vector3(spec.x, 0, spec.z),
      cooldown: 0,
      animPhase: idx * 1.3,
    });
  }

  public triggerLaserBeamTrap(laser: LaserBeamTrapActor, fromRemote = false) {
    if (laser.cooldown > 0) return;
    laser.cooldown = laser.spec.respawnSec; // Disappears for 60 seconds!
    laser.beamGroup.visible = false;

    const hitPos = _v1.copy(fromRemote ? laser.position : this.playerPos).setY(1.0);
    this.spawnParticles(hitPos, 0x38bdf8, 36, 8.5);
    this.spawnParticles(hitPos, 0xe0f2fe, 20, 6.0);
    audioEngine.playLaserTrapSound();

    if (!fromRemote) {
      this.emitWorldEvent({
        kind: 'laser_trap',
        stage: this.labyrinthStage,
        targetId: laser.id,
      });
      if (!this.testInvulnerable) {
        this.tookDamageThisStage = true;
        this.hp = Math.max(0, this.hp - laser.spec.damage);
        this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.68);
      }

      this.lastCastBanner = {
        spellName: this.testInvulnerable
          ? `🛡️ Синий луч поглощён неуязвимостью (0 ОЗ)`
          : `⚡ Синий луч ловушки! -${laser.spec.damage} ОЗ (исчез на ${laser.spec.respawnSec}с)`,
        qualityPercent: 100,
        damage: this.testInvulnerable ? 0 : laser.spec.damage,
        detail: '',
        color: '#38bdf8',
        timestamp: performance.now(),
      };

      if (!this.testInvulnerable && this.hp <= 0 && this.mode === 'playing') {
        this.mode = 'gameover';
        audioEngine.playDefeatSting();
        this.callbacks.onGameOver(false, {
          score: this.score,
          wave: this.wave,
          enemiesDefeated: this.enemiesDefeated,
        });
      }
    }
    this.pushHudSnapshot();
  }

  private spawnFloorTrap(spec: FloorTrapSpec, idx: number) {
    const group = new THREE.Group();
    group.position.set(spec.x, 0.02, spec.z);
    // +20% larger trap size as requested ("И сделай ловушки на 20 % больше размером")
    group.scale.setScalar(FLOOR_TRAP_SCALE_MULTIPLIER);

    // Scorched dark stone base ring (remains visible even after detonation)
    const baseRingMat = new THREE.MeshStandardMaterial({
      color: 0x1f2430,
      roughness: 0.85,
      metalness: 0.45,
    });
    const basePlate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.28, 0.05, 18),
      baseRingMat
    );
    basePlate.position.y = 0.025;
    group.add(basePlate);

    // Armed visuals (hidden after detonation)
    const armedGroup = new THREE.Group();
    group.add(armedGroup);

    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.35,
      metalness: 0.8,
    });
    for (let s = 0; s < 6; s++) {
      const angle = (s / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 4), spikeMat);
      spike.position.set(Math.cos(angle) * 1.05, 0.14, Math.sin(angle) * 1.05);
      spike.rotation.z = Math.cos(angle) * 0.4;
      spike.rotation.x = -Math.sin(angle) * 0.4;
      armedGroup.add(spike);
    }

    const runeMat = new THREE.MeshBasicMaterial({
      color: 0xff3b00,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const runeGeo = new THREE.RingGeometry(0.58, 0.88, 24);
    runeGeo.rotateX(-Math.PI / 2);
    const runeRing = new THREE.Mesh(runeGeo, runeMat);
    runeRing.position.y = 0.065;

    const crossBarGeo1 = new THREE.PlaneGeometry(1.45, 0.12);
    crossBarGeo1.rotateX(-Math.PI / 2);
    const crossBar1 = new THREE.Mesh(crossBarGeo1, runeMat);
    const crossBar2 = new THREE.Mesh(crossBarGeo1, runeMat);
    crossBar2.rotation.y = Math.PI / 2;
    runeRing.add(crossBar1, crossBar2);
    armedGroup.add(runeRing);

    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xff4500,
      emissive: 0xff2200,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), coreMat);
    coreCrystal.position.y = 0.22;
    armedGroup.add(coreCrystal);

    // Expanding fiery shockwave sphere when stepped on
    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0xff5500,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const shockwaveMesh = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 12), shockwaveMat);
    shockwaveMesh.position.y = 0.35;
    shockwaveMesh.visible = false;
    group.add(shockwaveMesh);

    this.worldContentGroup.add(group);
    this.floorTraps.push({
      id: spec.id,
      mesh: group,
      armedGroup,
      runeRing,
      coreCrystal,
      shockwaveMesh,
      position: new THREE.Vector3(spec.x, 0, spec.z),
      radius: spec.radius,
      damage: spec.damage,
      triggered: false,
      explosionTimer: 0,
      animPhase: idx * 1.1,
    });
  }

  public triggerFloorTrap(trap: FloorTrapActor, fromRemote = false) {
    if (trap.triggered) return;
    trap.triggered = true;
    trap.explosionTimer = 0.42;
    trap.armedGroup.visible = false;
    trap.shockwaveMesh.visible = true;
    trap.shockwaveMesh.scale.setScalar(0.5);

    const blastOrigin = _v1.copy(trap.position).setY(0.5);
    this.spawnParticles(blastOrigin, 0xff3b00, 38, 9.0);
    this.spawnParticles(blastOrigin, 0xfacc15, 22, 6.5);
    audioEngine.playFireTrapSound();

    if (!fromRemote) {
      this.emitWorldEvent({
        kind: 'floor_trap',
        stage: this.labyrinthStage,
        targetId: trap.id,
      });
      if (!this.testInvulnerable) {
        this.tookDamageThisStage = true;
        // Floor trap explosion strictly deals 30 HP damage ("отнимет 30 здоровья")
        this.hp = Math.max(0, this.hp - trap.damage);
        this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.65);
      }

      this.lastCastBanner = {
        spellName: this.testInvulnerable
          ? `🛡️ Ловушка поглощена неуязвимостью (0 ОЗ)`
          : `💥 Ловушка! -${trap.damage} ОЗ`,
        qualityPercent: 100,
        damage: this.testInvulnerable ? 0 : trap.damage,
        detail: '',
        color: '#ef4444',
        timestamp: performance.now(),
      };

      if (!this.testInvulnerable && this.hp <= 0 && this.mode === 'playing') {
        this.mode = 'gameover';
        audioEngine.playDefeatSting();
        this.callbacks.onGameOver(false, {
          score: this.score,
          wave: this.wave,
          enemiesDefeated: this.enemiesDefeated,
        });
      }
    }
    this.pushHudSnapshot();
  }

  private spawnPhysicsProp(pos: THREE.Vector3, kind: PhysicsProp['kind'], name: string, idx: number) {
    const group = this.createPhysicsPropMesh(kind);
    group.position.copy(pos);
    this.worldContentGroup.add(group);

    this.props.push({
      id:
        this.mapMode === 'labyrinth'
          ? `prop_s${this.labyrinthStage}_${idx}`
          : `prop_arena_${idx}`,
      name,
      kind,
      mesh: group,
      homePosition: pos.clone(),
      velocity: new THREE.Vector3(),
      radius: 0.85,
      isHeld: false,
      isThrown: false,
      throwDamage: kind === 'barrel' ? 68 : 32,
      explodedTimer: 0,
      isPet: false,
      petScale: 1,
      petAttackTimer: 0,
      petDuration: 0,
    });
  }

  private createPhysicsPropMesh(kind: PhysicsProp['kind']): THREE.Group {
    const group = new THREE.Group();
    this.addContactShadow(group, 0.8);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78, metalness: 0.1 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 });
    const runeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
      roughness: 0.25,
    });

    if (kind === 'crate') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 1.0), woodMat);
      box.position.y = 0.5;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.18, 1.06), ironMat);
      frame.position.y = 0.5;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), runeMat);
      gem.position.y = 1.08;
      group.add(box, frame, gem);
    } else if (kind === 'shield') {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.65, 0.18, 8), ironMat);
      plate.rotation.x = Math.PI / 2;
      plate.position.y = 0.75;
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), runeMat);
      boss.position.set(0, 0.75, 0.1);
      group.add(plate, boss);
    } else {
      // Bright Crimson-Red Explosive Alchemical Barrel ("красные бочки давай сделаем что б они взрывались при броске")
      const redBarrelMat = new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        emissive: 0x991b1b,
        emissiveIntensity: 0.35,
        roughness: 0.42,
        metalness: 0.18,
      });
      const fireCoreMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xff4500,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.18, 12), redBarrelMat);
      body.position.y = 0.59;
      const hoop1 = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.045, 8, 16), ironMat);
      hoop1.rotation.x = Math.PI / 2;
      hoop1.position.y = 0.3;
      const hoop2 = hoop1.clone();
      hoop2.position.y = 0.88;
      const hazardGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), fireCoreMat);
      hazardGem.position.y = 1.26;
      group.add(body, hoop1, hoop2, hazardGem);
    }

    return group;
  }

  /**
   * Detonates a thrown Red Explosive Barrel (`barrel`) on impact, dealing AoE damage scaled by `Тяни` power!
   */
  public detonateExplosiveBarrel(prop: PhysicsProp, fromRemote = false) {
    if (prop.explodedTimer > 0) return;
    const blastPos = prop.mesh.position.clone();
    blastPos.y = 0.7;

    if (!fromRemote) {
      this.emitWorldEvent({
        kind: 'barrel_explode',
        stage: this.labyrinthStage,
        targetId: prop.id,
        x: Number(blastPos.x.toFixed(2)),
        y: Number(blastPos.y.toFixed(2)),
        z: Number(blastPos.z.toFixed(2)),
        throwDamage: prop.throwDamage,
      });
    }

    this.spawnParticles(blastPos, 0xff3b00, 42, 10.5);
    this.spawnParticles(blastPos, 0xfacc15, 26, 7.5);
    audioEngine.playHeavyImpact(true);
    this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.55);

    const blastRadius = 6.2;
    let enemiesHit = 0;
    if (!fromRemote) {
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const d = Math.hypot(enemy.position.x - blastPos.x, enemy.position.z - blastPos.z);
        if (d <= blastRadius) {
          const knockDir = new THREE.Vector3(
            enemy.position.x - blastPos.x,
            0,
            enemy.position.z - blastPos.z
          );
          if (knockDir.lengthSq() < 0.01) knockDir.set(0, 0, -1);
          knockDir.normalize().multiplyScalar(7.5);
          this.damageEnemy(enemy, prop.throwDamage, knockDir, 0xff4500);
          enemiesHit++;
        }
      }

      if (enemiesHit > 0) {
        this.callbacks.onQuestEvent('barrel_explode_hit', enemiesHit);
      }

      // Friendly fire / PvP on remote wizards caught in the barrel blast radius!
      if (this.callbacks.onMultiplayerHit) {
        for (const [remoteId, entry] of this.remoteMeshes.entries()) {
          const distToRemote = Math.hypot(
            entry.data.x - blastPos.x,
            entry.data.z - blastPos.z
          );
          if (distToRemote <= blastRadius) {
            this.callbacks.onMultiplayerHit(remoteId, prop.throwDamage);
          }
        }
      }

      this.lastCastBanner = {
        spellName: `💥 Взрыв бочки: ${prop.throwDamage} ур.${enemiesHit > 0 ? ` (${enemiesHit} враг.)` : ''}`,
        qualityPercent: 100,
        damage: prop.throwDamage,
        detail: '',
        color: '#ef4444',
        timestamp: performance.now(),
      };
    }

    prop.isThrown = false;
    prop.isHeld = false;
    prop.velocity.set(0, 0, 0);
    prop.explodedTimer = BARREL_RESPAWN_SEC; // Respawns at homePosition after 60 seconds (1 minute)
    prop.mesh.visible = false;
  }

  /**
   * Places an unlit 3D Campfire (`Костёр`) in front of the player using 3 firewood (`ancient_wood`).
   * Must be shot with the Fire spell (`Огонь` / `incendio`) to ignite!
   */
  public placeCampfire(
    customPos?: THREE.Vector3,
    customId?: string,
    fromRemote = false
  ): CampfireActor {
    // Single Campfire Rule: Only 1 campfire can exist at a time! Building a second one removes the previous campfire.
    if (this.campfires.length > 0) {
      for (const oldCf of this.campfires) {
        this.spawnParticles(_v1.copy(oldCf.position).setY(0.5), 0x94a3b8, 16, 4.0);
        this.worldContentGroup.remove(oldCf.mesh);
      }
      this.campfires = [];
    }

    _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    const pos = customPos
      ? customPos.clone()
      : this.playerPos.clone().addScaledVector(_forward, 2.4);
    pos.y = 0;
    if (this.mapMode === 'labyrinth' && !customPos) {
      this.resolveLabyrinthCollisions(pos);
    }

    const group = new THREE.Group();
    group.position.copy(pos);

    // Stone ring around the campfire
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.85,
      flatShading: true,
    });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), stoneMat);
      stone.position.set(Math.cos(a) * 0.68, 0.1, Math.sin(a) * 0.68);
      stone.scale.set(1.2, 0.75, 1.0);
      group.add(stone);
    }

    // Stacked wooden logs (Дрова)
    const logMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.8,
      flatShading: true,
    });
    for (let l = 0; l < 4; l++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.15, 6), logMat);
      log.position.set(0, 0.18 + (l % 2) * 0.08, 0);
      log.rotation.z = Math.PI / 2 - 0.28;
      log.rotation.y = (l / 4) * Math.PI;
      group.add(log);
    }

    // Subtle small-radius healing aura ring on the floor (visible only when lit!)
    const auraGeo = new THREE.RingGeometry(CAMPFIRE_HEAL_RADIUS - 0.18, CAMPFIRE_HEAL_RADIUS, 36);
    auraGeo.rotateX(-Math.PI / 2);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });
    const auraRing = new THREE.Mesh(auraGeo, auraMat);
    auraRing.position.y = 0.03;
    auraRing.visible = false;
    group.add(auraRing);

    // Low-poly 3D Flames (hidden until shot with Fire spell `Огонь`!)
    const flameGroup = new THREE.Group();
    flameGroup.position.y = 0.25;
    flameGroup.visible = false;

    const outerFlameMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.8,
      roughness: 0.15,
      flatShading: true,
    });
    const innerFlameMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xfacc15,
      emissiveIntensity: 2.2,
      roughness: 0.1,
      flatShading: true,
    });

    const mainFlame = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.95, 5), outerFlameMat);
    mainFlame.position.y = 0.42;
    const coreFlame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.68, 5), innerFlameMat);
    coreFlame.position.set(0, 0.35, 0.04);
    const sideFlame1 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.58, 4), outerFlameMat);
    sideFlame1.position.set(-0.18, 0.28, 0.1);
    sideFlame1.rotation.z = 0.22;
    const sideFlame2 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 4), innerFlameMat);
    sideFlame2.position.set(0.18, 0.26, -0.08);
    sideFlame2.rotation.z = -0.22;

    flameGroup.add(mainFlame, coreFlame, sideFlame1, sideFlame2);
    group.add(flameGroup);

    const fireLight = new THREE.PointLight(0xff8c24, 0, 22, 1.15);
    fireLight.position.set(0, 1.35, 0);
    group.add(fireLight);

    this.worldContentGroup.add(group);

    const actor: CampfireActor = {
      id:
        customId ||
        `campfire_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      mesh: group,
      flameGroup,
      fireLight,
      auraRing,
      position: pos,
      isLit: false,
      animPhase: Math.random() * 5,
    };
    this.campfires.push(actor);
    this.spawnParticles(_v1.copy(pos).setY(0.4), 0xd97706, 14, 3.5);
    if (!fromRemote) {
      this.emitWorldEvent({
        kind: 'campfire_place',
        stage: this.labyrinthStage,
        targetId: actor.id,
        x: Number(pos.x.toFixed(2)),
        z: Number(pos.z.toFixed(2)),
      });
    }
    if (this.mapMode === 'labyrinth' && this.labyrinthStage === 0) {
      this.igniteCampfire(actor, fromRemote);
      this.notifyStage0PrepAction('campfire');
    }
    this.pushHudSnapshot();
    return actor;
  }

  /**
   * Places a compact low-poly Wooden Bed (`Кровать`) 2.2m ahead of the player (max 1 bed; replaces previous).
   * Zero PointLights, castShadow = false, flatShading: true for Android 60 FPS budget.
   */
  public placeBed(
    customPos?: THREE.Vector3,
    customRotY?: number,
    customId?: string,
    fromRemote = false
  ): { id: string; mesh: THREE.Group; position: THREE.Vector3; rotY: number } {
    if (this.playerBed) {
      this.spawnParticles(_v1.copy(this.playerBed.position).setY(0.5), 0x94a3b8, 14, 3.6);
      this.worldContentGroup.remove(this.playerBed.mesh);
      this.disposeHierarchy(this.playerBed.mesh);
      this.playerBed = null;
      this.isSleepingOnBed = false;
    }

    _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    const pos = customPos
      ? customPos.clone()
      : this.playerPos.clone().addScaledVector(_forward, 2.2);
    pos.y = 0;
    if (this.mapMode === 'labyrinth' && !customPos) {
      this.resolveLabyrinthCollisions(pos);
    }
    const rotY = typeof customRotY === 'number' ? customRotY : this.yaw;

    const group = new THREE.Group();
    group.position.copy(pos);
    group.rotation.y = rotY;

    const woodDarkMat = new THREE.MeshStandardMaterial({
      color: 0x5c3a21,
      roughness: 0.85,
      flatShading: true,
    });
    const woodFrameMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.82,
      flatShading: true,
    });
    const blanketMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      roughness: 0.9,
      flatShading: true,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.85,
      flatShading: true,
    });
    const pillowMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.92,
      flatShading: true,
    });

    // 4 low-poly wooden legs
    const legGeo = new THREE.BoxGeometry(0.11, 0.34, 0.11);
    const legOffsets: Array<[number, number]> = [
      [-0.52, -0.94],
      [0.52, -0.94],
      [-0.52, 0.94],
      [0.52, 0.94],
    ];
    for (const [lx, lz] of legOffsets) {
      const leg = new THREE.Mesh(legGeo, woodDarkMat);
      leg.position.set(lx, 0.17, lz);
      leg.castShadow = false;
      leg.receiveShadow = false;
      group.add(leg);
    }

    // Wooden bed frame base
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.16, 2.08), woodFrameMat);
    frame.position.set(0, 0.34, 0);
    frame.castShadow = false;
    frame.receiveShadow = false;
    group.add(frame);

    // Headboard & footboard
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.56, 0.12), woodDarkMat);
    headboard.position.set(0, 0.58, -1.0);
    headboard.castShadow = false;
    headboard.receiveShadow = false;
    group.add(headboard);

    const footboard = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.3, 0.1), woodDarkMat);
    footboard.position.set(0, 0.45, 1.0);
    footboard.castShadow = false;
    footboard.receiveShadow = false;
    group.add(footboard);

    // Mattress underlayer
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 1.9), pillowMat);
    mattress.position.set(0, 0.48, 0);
    mattress.castShadow = false;
    mattress.receiveShadow = false;
    group.add(mattress);

    // Dark-blue blanket covering lower 72% of bed + fold trim
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.15, 1.38), blanketMat);
    blanket.position.set(0, 0.52, 0.28);
    blanket.castShadow = false;
    blanket.receiveShadow = false;
    group.add(blanket);

    const foldTrim = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.16), trimMat);
    foldTrim.position.set(0, 0.57, -0.36);
    foldTrim.castShadow = false;
    foldTrim.receiveShadow = false;
    group.add(foldTrim);

    // Pale pillow near headboard
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.16, 0.38), pillowMat);
    pillow.position.set(0, 0.61, -0.68);
    pillow.rotation.x = 0.1;
    pillow.castShadow = false;
    pillow.receiveShadow = false;
    group.add(pillow);

    this.worldContentGroup.add(group);

    const bedId =
      customId || `bed_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    this.playerBed = {
      id: bedId,
      mesh: group,
      position: pos,
      rotY,
    };

    this.spawnParticles(_v1.copy(pos).setY(0.5), 0x3b82f6, 14, 3.6);
    if (!fromRemote) {
      this.emitWorldEvent({
        kind: 'bed_place',
        stage: this.labyrinthStage,
        targetId: bedId,
        x: Number(pos.x.toFixed(2)),
        z: Number(pos.z.toFixed(2)),
        rotY: Number(rotY.toFixed(2)),
      });
    }
    this.pushHudSnapshot();
    return this.playerBed;
  }

  /**
   * Ignites an unlit Campfire when hit by the Fire spell (`Огонь` / `incendio`)!
   */
  public igniteCampfire(campfire: CampfireActor, fromRemote = false, silent = false) {
    if (campfire.isLit) return;
    campfire.isLit = true;
    campfire.flameGroup.visible = true;
    campfire.auraRing.visible = true;
    campfire.fireLight.intensity = 10.5;

    const firePos = _v1.copy(campfire.position).setY(0.6);
    if (!silent) {
      this.spawnParticles(firePos, 0xf97316, 32, 6.5);
      this.spawnParticles(firePos, 0xfde047, 18, 4.5);
      audioEngine.playVictoryFanfare();
    }
    const distToPlayer = Math.hypot(
      campfire.position.x - this.playerPos.x,
      campfire.position.z - this.playerPos.z
    );
    if (distToPlayer <= CAMPFIRE_HEAL_RADIUS + 2.0) {
      audioEngine.setCampfireLoop(true, true);
    }
    if (!fromRemote) {
      this.emitWorldEvent({
        kind: 'campfire_light',
        stage: this.labyrinthStage,
        targetId: campfire.id,
        x: Number(campfire.position.x.toFixed(2)),
        z: Number(campfire.position.z.toFixed(2)),
      });
      this.callbacks.onQuestEvent('light_campfire', 1);
      this.callbacks.onLootCollected(
        'ancient_wood',
        0,
        '🔥 Костёр зажжён! Вблизи: +0.5 ОЗ/с и +50% реген МП (окружите 3 стенами [B] для бонуса ×2!).'
      );
    }
    this.pushHudSnapshot();
  }

  /**
   * Places a player-built 3D Wooden Palisade Wall (`Стена`) in front of the player:
   * - Costs 2 wood (`WALL_WOOD_COST = 2`)
   * - Builds over 2.0 seconds (`WALL_BUILD_DURATION_SEC = 2.0`)
   * - Up to `MAX_BUILT_WALLS = 12` walls can exist on the map at once
   * - Blocks enemy projectiles, charges, and abilities, and 3 walls around a campfire double HP/MP regeneration!
   */
  public placeWoodenWall(
    customPos?: THREE.Vector3,
    customRotY?: number,
    customId?: string,
    instantBuilt = false
  ): BuiltWallActor | null {
    if (this.builtWalls.length >= MAX_BUILT_WALLS) {
      return null;
    }

    _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    const pos = customPos
      ? customPos.clone()
      : this.playerPos.clone().addScaledVector(_forward, 2.85);
    pos.y = 0;

    // Snap wall orientation perpendicular to player's gaze along cardinal axes so walls align cleanly around campfires
    const rotY =
      customRotY !== undefined
        ? customRotY
        : Math.abs(Math.cos(this.yaw)) >= Math.abs(Math.sin(this.yaw))
        ? 0
        : Math.PI / 2;

    const halfLen = 1.7; // 3.4m wide wall
    const halfThick = 0.28; // 0.56m thick wall
    const halfX = Math.abs(Math.cos(rotY)) >= 0.5 ? halfLen : halfThick;
    const halfZ = Math.abs(Math.cos(rotY)) >= 0.5 ? halfThick : halfLen;

    const group = new THREE.Group();
    group.position.copy(pos);
    group.rotation.y = rotY;

    // Ground stone foundation sill
    const sillMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.85,
      flatShading: true,
    });
    const foundationSill = new THREE.Mesh(
      new THREE.BoxGeometry(halfLen * 2.02, 0.16, halfThick * 2.1),
      sillMat
    );
    foundationSill.position.y = 0.08;
    group.add(foundationSill);

    // Rising wooden palisade body group (scales Y from 0.15 -> 1.0 over 2.0s construction!)
    const bodyGroup = new THREE.Group();
    const logLightMat = new THREE.MeshStandardMaterial({
      color: 0x854d0e,
      roughness: 0.78,
      metalness: 0.08,
      flatShading: true,
    });
    const logDarkMat = new THREE.MeshStandardMaterial({
      color: 0x713f12,
      roughness: 0.85,
      metalness: 0.06,
      flatShading: true,
    });
    const postMat = new THREE.MeshStandardMaterial({
      color: 0x5c2d0c,
      roughness: 0.72,
      metalness: 0.1,
      flatShading: true,
    });
    const ironBandMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.78,
      flatShading: true,
    });

    // 5 stacked horizontal timber logs
    for (let l = 0; l < 5; l++) {
      const logMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, halfLen * 1.92, 8),
        l % 2 === 0 ? logLightMat : logDarkMat
      );
      logMesh.rotation.z = Math.PI / 2;
      logMesh.position.set(0, 0.34 + l * 0.41, 0);
      bodyGroup.add(logMesh);
    }

    // 2 vertical corner support posts + conical palisade tips + 4 forged iron reinforcement bands
    for (const side of [-1, 1]) {
      const postX = side * (halfLen - 0.22);
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.27, 2.42, 8),
        postMat
      );
      post.position.set(postX, 1.25, 0);
      bodyGroup.add(post);

      const postCap = new THREE.Mesh(
        new THREE.ConeGeometry(0.27, 0.42, 6),
        logLightMat
      );
      postCap.position.set(postX, 2.62, 0);
      bodyGroup.add(postCap);

      for (const bandY of [0.65, 1.85]) {
        const band = new THREE.Mesh(
          new THREE.BoxGeometry(0.56, 0.15, 0.58),
          ironBandMat
        );
        band.position.set(postX, bandY, 0);
        bodyGroup.add(band);
      }
    }

    bodyGroup.scale.set(1, instantBuilt ? 1 : 0.15, 1);
    group.add(bodyGroup);
    this.worldContentGroup.add(group);

    const wallBox: WallBox = {
      minX: pos.x - halfX - 0.55,
      maxX: pos.x + halfX + 0.55,
      minZ: pos.z - halfZ - 0.55,
      maxZ: pos.z + halfZ + 0.55,
    };

    const wallActor: BuiltWallActor = {
      id: customId || `wall_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      mesh: group,
      bodyGroup,
      position: pos,
      x: pos.x,
      z: pos.z,
      rotY,
      wallBox,
      buildRemainingSec: instantBuilt ? 0 : WALL_BUILD_DURATION_SEC,
      totalBuildSec: WALL_BUILD_DURATION_SEC,
      isBuilt: instantBuilt,
    };

    this.builtWalls.push(wallActor);
    if (!instantBuilt) {
      this.spawnParticles(_v1.copy(pos).setY(0.5), 0xd97706, 18, 4.2);
    }
    if (!customId) {
      audioEngine.playWallSound('build');
      this.callbacks.onQuestEvent('build_wall', 1);
      this.emitWorldEvent({
        kind: 'wall_place',
        stage: this.labyrinthStage,
        targetId: wallActor.id,
        x: pos.x,
        z: pos.z,
        rotY,
      });
    }
    if (this.mapMode === 'labyrinth' && this.labyrinthStage === 0) {
      this.notifyStage0PrepAction('wall');
    }
    this.pushHudSnapshot();
    return wallActor;
  }

  public notifyStage0VoiceCast() {
    if (this.mapMode !== 'labyrinth' || this.labyrinthStage !== 0) return;
    if (this.stage0VoiceCastDone) return;
    this.stage0VoiceCastDone = true;
    if (this.stage0Completed) {
      if (this.finishPortalGroup) {
        this.finishPortalGroup.visible = true;
      }
      this.spawnParticles(_v1.copy(this.labyrinthGoalPos).setY(2.5), 0x38bdf8, 42, 7.5);
      this.lastCastBanner = {
        spellName: '🌀 Уровень 0 пройден! Открылся Портал на 1-й уровень Лабиринта — войдите в него!',
        qualityPercent: 100,
        damage: 0,
        detail: '',
        color: '#22c55e',
        timestamp: performance.now(),
      };
    }
    audioEngine.playVictoryFanfare();
    this.pushHudSnapshot();
  }

  /**
   * Spawns the next 1-by-1 enemy on Stage 0 (Уровень 0) or pauses at Step 12 for the mandatory Campfire/Wall/Potion/Food preparation gate.
   */
  private spawnNextStage0Enemy() {
    if (this.mapMode !== 'labyrinth' || this.labyrinthStage !== 0) return;
    const spec = getStage0StepSpec(this.stage0StepIndex);
    if (!spec) {
      this.stage0Completed = true;
      if (this.stage0VoiceCastDone) {
        if (this.finishPortalGroup) {
          this.finishPortalGroup.visible = true;
        }
        this.spawnParticles(_v1.copy(this.labyrinthGoalPos).setY(2.5), 0x38bdf8, 42, 7.5);
        audioEngine.playVictoryFanfare();
        this.lastCastBanner = {
          spellName: '🌀 Уровень 0 пройден! Открылся Портал на 1-й уровень Лабиринта — войдите в него!',
          qualityPercent: 100,
          damage: 0,
          detail: '',
          color: '#22c55e',
          timestamp: performance.now(),
        };
      } else {
        if (this.finishPortalGroup) {
          this.finishPortalGroup.visible = false;
        }
        this.lastCastBanner = {
          spellName:
            '🎙️ Почти готово! Зажмите [R] (или 🎤) и произнесите любое заклинание голосом хотя бы 1 раз, чтобы открыть портал на 1-й уровень!',
          qualityPercent: 100,
          damage: 0,
          detail: '',
          color: '#f59e0b',
          timestamp: performance.now(),
        };
      }
      this.pushHudSnapshot();
      return;
    }

    if (spec.requiresPrepBeforeSpawn && !this.stage0PrepState.completed) {
      if (isStage0PrepComplete(this.stage0PrepState)) {
        this.stage0PrepState.completed = true;
        this.stage0PrepState.active = false;
        this.callbacks.onQuestEvent('stage0_prep_complete', 1);
      } else {
        this.stage0PrepState.active = true;
        this.callbacks.onLootCollected(
          'ancient_wood',
          5,
          '⛺ Подготовка к 4-й волне: выданы припасы для Костра [C], Стены [B], Зелья и Еды [I]!'
        );
        this.callbacks.onLootCollected('mandrake_root', 2, '');
        this.callbacks.onLootCollected('rat_meat', 2, '');
        this.lastCastBanner = {
          spellName: STAGE_0_PREP_BANNER,
          qualityPercent: 100,
          damage: 0,
          detail: '',
          color: '#f59e0b',
          timestamp: performance.now(),
        };
        this.pushHudSnapshot();
        return;
      }
    }

    const pos = new THREE.Vector3(spec.spawnX, 0, spec.spawnZ);
    this.spawnSingleEnemy(spec.archetype, pos, spec.stepIndex, 1);
    const spawned = this.enemies[this.enemies.length - 1];
    if (spawned) {
      spawned.stage0Behavior = spec.behavior;
      spawned.stage0Phase = spec.phase;
      spawned.state = spec.canMove ? 'seek' : 'idle';
      this.spawnParticles(_v1.copy(pos).setY(1.2), 0x38bdf8, 22, 5.0);
    }

    if (spec.phaseBanner) {
      this.lastCastBanner = {
        spellName: spec.phaseBanner,
        qualityPercent: 100,
        damage: 0,
        detail: '',
        color:
          spec.phase === 1
            ? '#38bdf8'
            : spec.phase === 2
            ? '#fde047'
            : spec.phase === 3
            ? '#c084fc'
            : '#ef4444',
        timestamp: performance.now(),
      };
    }
    this.pushHudSnapshot();
  }

  public notifyStage0PrepAction(action: 'campfire' | 'wall' | 'potion' | 'food' | 'complete_all') {
    if (action === 'campfire') this.stage0PrepState.campfireBuilt = true;
    if (action === 'wall') this.stage0PrepState.wallBuilt = true;
    if (action === 'potion') this.stage0PrepState.potionCrafted = true;
    if (action === 'food') this.stage0PrepState.foodCooked = true;
    if (action === 'complete_all') {
      this.stage0PrepState.campfireBuilt = true;
      this.stage0PrepState.wallBuilt = true;
      this.stage0PrepState.potionCrafted = true;
      this.stage0PrepState.foodCooked = true;
    }

    if (
      this.mapMode === 'labyrinth' &&
      this.labyrinthStage === 0 &&
      !this.stage0PrepState.completed &&
      isStage0PrepComplete(this.stage0PrepState)
    ) {
      this.stage0PrepState.completed = true;
      const wasWaiting = this.stage0PrepState.active;
      this.stage0PrepState.active = false;
      this.callbacks.onQuestEvent('stage0_prep_complete', 1);
      if (wasWaiting && this.stage0StepIndex === 12) {
        this.spawnNextStage0Enemy();
      }
    }
    this.pushHudSnapshot();
  }

  /**
   * Returns the player-built Wooden Wall (`Стена`) currently aimed at by the player's crosshair ray within 11.5m.
   */
  public getAimedWoodenWall(): { wall: BuiltWallActor; index: number; distance: number } | null {
    const aimDir = {
      x: -Math.sin(this.yaw),
      z: -Math.cos(this.yaw),
    };
    return findAimedWoodenWall(this.playerPos, aimDir, this.builtWalls, 11.5);
  }

  /**
   * Dismantles/breaks the player-built Wooden Wall (`Стена`) that the player is aiming at (`по наведению куда целишься`),
   * and returns it so the caller refunds +1 wood (`ancient_wood`).
   */
  public dismantleNearestWoodenWall(): BuiltWallActor | null {
    const aimed = this.getAimedWoodenWall();
    if (!aimed) return null;

    const [removed] = this.builtWalls.splice(aimed.index, 1);
    this.worldContentGroup.remove(removed.mesh);
    this.spawnParticles(_v1.copy(removed.position).setY(1.1), 0xd97706, 24, 5.5);
    this.spawnParticles(_v1.copy(removed.position).setY(1.1), 0x94a3b8, 12, 4.0);
    audioEngine.playWallSound('dismantle');
    this.callbacks.onQuestEvent('dismantle_wall', 1);
    this.emitWorldEvent({
      kind: 'wall_dismantle',
      stage: this.labyrinthStage,
      targetId: removed.id,
    });
    this.pushHudSnapshot();
    return removed;
  }

  private recordHealFeedback(prevHp: number, actualHealed: number) {
    const rounded = Math.round(actualHealed);
    if (rounded <= 0) return;
    const now = performance.now();
    const prevRatio = this.maxHp > 0 ? Math.max(0, Math.min(1, prevHp / this.maxHp)) : 0;
    if (this.lastHealFeedback && this.lastHealFeedback.expiresAtMs > now) {
      this.lastHealFeedback = {
        amount: this.lastHealFeedback.amount + rounded,
        prevHpRatio: Math.min(this.lastHealFeedback.prevHpRatio, prevRatio),
        expiresAtMs: now + 3000,
      };
    } else {
      this.lastHealFeedback = {
        amount: rounded,
        prevHpRatio: prevRatio,
        expiresAtMs: now + 3000,
      };
    }
  }

  /**
   * Drinks a crafted Health or Mana Potion (`10..50` HP or MP).
   */
  public applyCraftedPotion(potion: CraftedPotionItem): boolean {
    if (potion.kind === 'health') {
      const prevHp = this.hp;
      this.hp = Math.min(this.maxHp, this.hp + potion.restoreAmount);
      this.recordHealFeedback(prevHp, this.hp - prevHp);
      this.spawnParticles(_v1.copy(this.playerPos).setY(1.2), 0x22c55e, 22, 4.5);
    } else {
      this.mp = Math.min(this.maxMp, this.mp + potion.restoreAmount);
      this.spawnParticles(_v1.copy(this.playerPos).setY(1.2), 0x38bdf8, 22, 4.5);
    }
    audioEngine.playPickupChime();
    this.pushHudSnapshot();
    return true;
  }

  /**
   * Eats a Cooked Rat, Boar, or Bear Meal (`+10..120 Max HP` and `+0.1..1.6 HP/s`).
   */
  public applyCookedFoodBuff(food: CookedRatFoodItem | CookedBoarFoodItem | CookedBearFoodItem) {
    this.activeFoodBuff = {
      name: food.name,
      bonusMaxHp: food.bonusMaxHp,
      hpRegenPerSec: food.hpRegenPerSec,
      remainingSec: food.durationSec,
      totalDurationSec: food.durationSec,
    };
    this.recomputeMaxVitals();
    this.spawnParticles(_v1.copy(this.playerPos).setY(1.3), 0xf97316, 26, 5.0);
    audioEngine.playVictoryFanfare();
    this.pushHudSnapshot();
  }

  /**
   * Eats a Cooked Bat Meal (`Жареная летучая мышь`: `+10..50 Max MP` and `+0.1..0.5 MP/s` for `1..5 minutes`).
   */
  public applyCookedBatFoodBuff(food: CookedBatFoodItem) {
    this.activeBatFoodBuff = {
      name: food.name,
      bonusMaxHp: 0,
      hpRegenPerSec: 0,
      bonusMaxMp: food.bonusMaxMp,
      mpRegenPerSec: food.mpRegenPerSec,
      remainingSec: food.durationSec,
      totalDurationSec: food.durationSec,
    };
    this.recomputeMaxVitals();
    this.spawnParticles(_v1.copy(this.playerPos).setY(1.3), 0x818cf8, 26, 5.0);
    audioEngine.playVictoryFanfare();
    this.pushHudSnapshot();
  }

  /**
   * Builds high-detail, unmistakable multi-part 3D models for Tameable Pets:
   * - 'cat' (Котик Мурзик): Ginger tabby with pointed ears, pink inner ears, whiskers, collar bell, paws, swaying tail
   * - 'fox' (Лис Иней): Arctic white-and-cyan fox with long snout, dark-tipped ears, crystal crest, huge fluffy tail
   * - 'owl' (Совенок Филин): Plump horned owl with golden lantern eyes, beak, flapping feathered wings
   * - 'salamander' (Саламандр Игнис): Crimson fire drake with horned head, glowing dorsal spines, splayed legs, whip tail
   */
  private createDetailedTameablePetMesh(species: TameableSpeciesId): {
    group: THREE.Group;
    tailOrWingPart: THREE.Object3D | null;
  } {
    const group = new THREE.Group();
    this.addContactShadow(group, 0.85);
    let tailOrWingPart: THREE.Object3D | null = null;

    if (species === 'cat') {
      const gingerMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55, metalness: 0.1 });
      const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6, metalness: 0.05 });
      const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 });
      const emeraldEyeMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x10b981,
        emissiveIntensity: 1.1,
      });
      const bellMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.2,
        metalness: 0.8,
        roughness: 0.2,
      });

      // Plump cat torso + white chest bib
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.48, 8, 12), gingerMat);
      torso.rotation.x = Math.PI / 2;
      torso.position.set(0, 0.44, 0);

      const chestBib = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), creamMat);
      chestBib.position.set(0, 0.42, -0.26);

      // Rounded feline head
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 14), gingerMat);
      head.position.set(0, 0.74, -0.34);

      const muzzleL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), creamMat);
      muzzleL.position.set(-0.06, 0.68, -0.56);
      const muzzleR = muzzleL.clone();
      muzzleR.position.x = 0.06;

      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.05, 3), pinkMat);
      nose.rotation.x = Math.PI / 2;
      nose.position.set(0, 0.72, -0.62);

      // Pointed Cat Ears + Pink Inner Ears
      const earGeo = new THREE.ConeGeometry(0.11, 0.24, 4);
      const earL = new THREE.Mesh(earGeo, gingerMat);
      earL.position.set(-0.16, 1.0, -0.32);
      earL.rotation.z = 0.22;
      const earR = new THREE.Mesh(earGeo, gingerMat);
      earR.position.set(0.16, 1.0, -0.32);
      earR.rotation.z = -0.22;

      const innerEarL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 3), pinkMat);
      innerEarL.position.set(-0.16, 0.99, -0.36);
      innerEarL.rotation.z = 0.22;
      const innerEarR = innerEarL.clone();
      innerEarR.position.x = 0.16;
      innerEarR.rotation.z = -0.22;

      // Glowing Emerald Cat Eyes
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), emeraldEyeMat);
      eyeL.position.set(-0.11, 0.78, -0.56);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.11;

      // Collar & Arcane Bell
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.21, 0.028, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
      );
      collar.rotation.x = Math.PI / 2.4;
      collar.position.set(0, 0.58, -0.28);
      const bell = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 1), bellMat);
      bell.position.set(0, 0.5, -0.45);

      // 4 White-Socked Paws
      for (let i = 0; i < 4; i++) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.34, 8), gingerMat);
        const lx = i % 2 === 0 ? -0.15 : 0.15;
        const lz = i < 2 ? -0.22 : 0.22;
        leg.position.set(lx, 0.18, lz);
        const paw = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), creamMat);
        paw.position.set(lx, 0.06, lz - 0.03);
        group.add(leg, paw);
      }

      // Upright Swaying Cat Tail
      const tailGroup = new THREE.Group();
      tailGroup.position.set(0, 0.52, 0.34);
      const tailSeg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.38, 6, 8), gingerMat);
      tailSeg1.position.set(0, 0.22, 0.1);
      tailSeg1.rotation.x = -0.45;
      const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), creamMat);
      tailTip.position.set(0, 0.44, 0.2);
      tailGroup.add(tailSeg1, tailTip);
      tailOrWingPart = tailGroup;

      group.add(
        torso,
        chestBib,
        head,
        muzzleL,
        muzzleR,
        nose,
        earL,
        earR,
        innerEarL,
        innerEarR,
        eyeL,
        eyeR,
        collar,
        bell,
        tailGroup
      );
    } else if (species === 'fox') {
      const snowMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.5, metalness: 0.1 });
      const iceMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      });
      const darkTipMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });

      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.58, 8, 12), snowMat);
      torso.rotation.x = Math.PI / 2;
      torso.position.y = 0.46;

      const head = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.54, 8), snowMat);
      head.rotation.x = -Math.PI / 2;
      head.position.set(0, 0.72, -0.45);

      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 4), darkTipMat);
      earL.position.set(-0.15, 0.98, -0.3);
      const earR = earL.clone();
      earR.position.x = 0.15;

      const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), iceMat);
      crest.position.set(0, 0.74, 0);

      for (let i = 0; i < 4; i++) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.4, 8), darkTipMat);
        leg.position.set(i % 2 === 0 ? -0.15 : 0.15, 0.2, i < 2 ? -0.26 : 0.26);
        group.add(leg);
      }

      const tailGroup = new THREE.Group();
      tailGroup.position.set(0, 0.48, 0.38);
      const fluffyTail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.68, 8), snowMat);
      fluffyTail.rotation.x = Math.PI / 2.6;
      fluffyTail.position.set(0, 0.12, 0.3);
      tailGroup.add(fluffyTail);
      tailOrWingPart = tailGroup;

      group.add(torso, head, earL, earR, crest, tailGroup);
    } else if (species === 'owl') {
      const featherMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.65, metalness: 0.15 });
      const breastMat = new THREE.MeshStandardMaterial({ color: 0xddd6fe, roughness: 0.7 });
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xeab308,
        emissiveIntensity: 1.1,
      });

      const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 14), featherMat);
      body.scale.set(1, 1.25, 0.95);
      body.position.y = 0.75;

      const breast = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), breastMat);
      breast.position.set(0, 0.72, -0.14);

      const eyeL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 12), goldMat);
      eyeL.rotation.x = Math.PI / 2;
      eyeL.position.set(-0.12, 0.92, -0.32);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.12;

      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 4), goldMat);
      beak.rotation.x = -Math.PI / 2;
      beak.position.set(0, 0.84, -0.4);

      const wingsGroup = new THREE.Group();
      wingsGroup.position.set(0, 0.8, 0);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.32), featherMat);
      wingL.position.set(-0.42, 0, 0);
      const wingR = wingL.clone();
      wingR.position.x = 0.42;
      wingsGroup.add(wingL, wingR);
      tailOrWingPart = wingsGroup;

      group.add(body, breast, eyeL, eyeR, beak, wingsGroup);
    } else {
      const scaleMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.25 });
      const fireMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 1.2,
      });

      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.65, 8, 12), scaleMat);
      torso.rotation.x = Math.PI / 2;
      torso.position.y = 0.35;

      const head = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 6), scaleMat);
      head.rotation.x = -Math.PI / 2;
      head.position.set(0, 0.48, -0.48);

      for (let s = 0; s < 4; s++) {
        const spine = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), fireMat);
        spine.position.set(0, 0.6, -0.2 + s * 0.18);
        group.add(spine);
      }

      const tailGroup = new THREE.Group();
      tailGroup.position.set(0, 0.32, 0.4);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.65, 6), fireMat);
      tail.rotation.x = Math.PI / 2;
      tail.position.z = 0.3;
      tailGroup.add(tail);
      tailOrWingPart = tailGroup;

      group.add(torso, head, tailGroup);
    }

    return { group, tailOrWingPart };
  }

  /**
   * Builds full-detail, articulated multi-part 3D Enemy Models with animated wings, limbs, weapons, and halos
   * so every ground and flying enemy looks like a crafted dark-fantasy creature rather than a prototype.
   */
  private createEnemyMesh(
    archetype: EnemyActor['archetype'],
    name: string,
    eliteAffix?: EliteAffixId | null
  ): {
    group: THREE.Group;
    telegraphMesh: THREE.Mesh;
    hpBarCanvas: HTMLCanvasElement;
    hpBarTexture: THREE.CanvasTexture;
    animParts: EnemyAnimParts;
    chargeTrajectoryLine?: THREE.Mesh;
    burrowWarningRing?: THREE.Mesh;
    shieldBarrierMesh?: THREE.Mesh;
  } {
    const group = new THREE.Group();
    const isFlying =
      archetype === 'sky_dive_gargoyle' || archetype === 'storm_harpy_shooter';
    if (!isFlying) {
      this.addContactShadow(group, 1.25);
    }

    const animParts: EnemyAnimParts = {};

    const telegraphGeo = new THREE.RingGeometry(1.1, 1.45, 28);
    telegraphGeo.rotateX(-Math.PI / 2);
    const telegraphMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const telegraphMesh = new THREE.Mesh(telegraphGeo, telegraphMat);
    telegraphMesh.position.y = isFlying ? -0.45 : 0.04;
    group.add(telegraphMesh);

    if (archetype === 'rat_swarmer') {
      // Armored Shadow Plague Stalker: Chitin armor plates, muscular haunches, articulated legs with claws,
      // open fanged maw, glowing toxic back crystals, and whipping segmented tail
      const furMat = new THREE.MeshStandardMaterial({
        color: 0x2e1065,
        roughness: 0.65,
        metalness: 0.2,
      });
      const chitinMat = new THREE.MeshStandardMaterial({
        color: 0x4c1d95,
        roughness: 0.35,
        metalness: 0.65,
      });
      const toxicMat = new THREE.MeshStandardMaterial({
        color: 0xc084fc,
        emissive: 0x9333ea,
        emissiveIntensity: 1.35,
        roughness: 0.2,
      });
      const boneMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
      const redEyeMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xdc2626,
        emissiveIntensity: 1.6,
      });

      const bodyGroup = new THREE.Group();
      bodyGroup.scale.setScalar(1.18);

      const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 14), furMat);
      haunch.scale.set(1.0, 0.92, 1.25);
      haunch.position.set(0, 0.58, -0.32);

      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.62, 10, 14), furMat);
      torso.rotation.x = Math.PI / 2.15;
      torso.position.set(0, 0.64, 0.18);

      // Chitin back armor plates
      for (let p = 0; p < 3; p++) {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.68 - p * 0.08, 0.14, 0.34), chitinMat);
        plate.position.set(0, 0.92 - p * 0.06, 0.32 - p * 0.32);
        plate.rotation.x = 0.2;
        bodyGroup.add(plate);
      }

      // 4 Articulated Legs with Claws
      for (let l = 0; l < 4; l++) {
        const lx = l % 2 === 0 ? -0.38 : 0.38;
        const lz = l < 2 ? 0.36 : -0.32;
        const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 6, 8), furMat);
        thigh.position.set(lx, 0.36, lz);
        thigh.rotation.z = l % 2 === 0 ? 0.25 : -0.25;
        const paw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.26), chitinMat);
        paw.position.set(lx * 1.15, 0.08, lz + 0.08);
        bodyGroup.add(thigh, paw);
      }

      // Expressive Forward-Facing Rat Head + Tapered Snout (+Z) + Pink Nose + Incisors + Whiskers + Round Rat Ears
      const headCranium = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 14), furMat);
      headCranium.scale.set(1.05, 0.95, 1.1);
      headCranium.position.set(0, 0.72, 0.54);

      // IMPORTANT: ConeGeometry tip is +Y, so rotation.x = +Math.PI / 2 points the snout tip forward (+Z) toward the player!
      const snout = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.68, 12), furMat);
      snout.rotation.x = Math.PI / 2;
      snout.position.set(0, 0.67, 0.86);

      const lowerJaw = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.48, 10), furMat);
      lowerJaw.rotation.x = Math.PI / 2 + 0.22;
      lowerJaw.position.set(0, 0.53, 0.8);

      // Glowing Pink/Crimson Rat Nose Tip right at the front of the snout (+Z = 1.20)
      const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), redEyeMat);
      noseTip.position.set(0, 0.68, 1.2);

      // Large Round Rat Ears facing forward
      const earGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.06, 14);
      const earL = new THREE.Mesh(earGeo, furMat);
      earL.rotation.x = Math.PI / 2;
      earL.rotation.z = -0.25;
      earL.position.set(-0.28, 1.0, 0.48);
      const earR = new THREE.Mesh(earGeo, furMat);
      earR.rotation.x = Math.PI / 2;
      earR.rotation.z = 0.25;
      earR.position.set(0.28, 1.0, 0.48);

      // Bright Glowing Red Eyes clearly visible on the front-sides of the face
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), redEyeMat);
      eyeL.position.set(-0.18, 0.8, 0.76);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.18;

      // Prominent White Rat Incisors (front teeth) & Fangs
      for (const side of [-1, 1]) {
        const incisor = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, 0.045), boneMat);
        incisor.position.set(side * 0.042, 0.56, 1.06);
        const lowerFang = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 5), boneMat);
        lowerFang.position.set(side * 0.09, 0.56, 0.94);
        bodyGroup.add(incisor, lowerFang);

        // Whiskers sticking out from the snout
        for (const wAngle of [-0.18, 0.14]) {
          const whisker = new THREE.Mesh(
            new THREE.CylinderGeometry(0.01, 0.005, 0.42, 5),
            boneMat
          );
          whisker.rotation.z = side * (Math.PI / 2 - 0.15);
          whisker.rotation.y = side * wAngle;
          whisker.position.set(side * 0.24, 0.66 + wAngle * 0.2, 1.0);
          bodyGroup.add(whisker);
        }
      }

      // Segmented Whip Tail
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.48, -0.68);
      const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.1, 1.25, 8), toxicMat);
      tailMesh.rotation.x = -Math.PI / 2.25;
      tailMesh.position.set(0, 0.12, -0.55);
      tailPivot.add(tailMesh);
      animParts.weaponOrTail = tailPivot;

      bodyGroup.add(
        haunch,
        torso,
        headCranium,
        snout,
        lowerJaw,
        noseTip,
        earL,
        earR,
        eyeL,
        eyeR,
        tailPivot
      );
      group.add(bodyGroup);
    } else if (archetype === 'wild_boar') {
      // STAGE 3 & 4 FAST MONSTER: Дикий Кабан (`wild_boar`)
      // Muscular dark-brown bristled boar with high charging shoulders, flat snout disk,
      // 2 large curved ivory tusks (`Клыки лютого кабана`), glowing amber eyes, bristly dorsal mane, and 4 hooves!
      const bodyGroup = new THREE.Group();
      bodyGroup.scale.setScalar(1.32);

      const boarHideMat = new THREE.MeshStandardMaterial({
        color: 0x451a03,
        roughness: 0.78,
        metalness: 0.1,
        flatShading: true,
      });
      const maneMat = new THREE.MeshStandardMaterial({
        color: 0x1c1917,
        roughness: 0.85,
        metalness: 0.08,
        flatShading: true,
      });
      const snoutMat = new THREE.MeshStandardMaterial({
        color: 0x9a3412,
        roughness: 0.65,
        flatShading: true,
      });
      const tuskMat = new THREE.MeshStandardMaterial({
        color: 0xfef9c3,
        emissive: 0xfde047,
        emissiveIntensity: 0.35,
        roughness: 0.22,
        metalness: 0.15,
      });
      const amberEyeMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xff5500,
        emissiveIntensity: 2.0,
      });

      // Heavy muscular boar barrel torso + high hunched charging shoulder hump
      const torso = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.42, 0.78, 8, 12),
        boarHideMat
      );
      torso.rotation.x = Math.PI / 2;
      torso.position.set(0, 0.62, -0.05);

      const shoulderHump = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.46, 1),
        boarHideMat
      );
      shoulderHump.scale.set(1.08, 1.15, 1.05);
      shoulderHump.position.set(0, 0.78, 0.25);

      // 4 sturdy boar legs with dark hooves
      const legCoords = [
        [-0.28, 0.32, 0.38],
        [0.28, 0.32, 0.38],
        [-0.28, 0.3, -0.42],
        [0.28, 0.3, -0.42],
      ];
      for (const [lx, ly, lz] of legCoords) {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.08, 0.56, 7),
          boarHideMat
        );
        leg.position.set(lx, ly, lz);
        const hoof = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.11, 0.14, 6),
          maneMat
        );
        hoof.position.set(lx, 0.07, lz + 0.03);
        bodyGroup.add(leg, hoof);
      }

      // Boar Head & Flat Snout Disk
      const head = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 0.68, 8),
        boarHideMat
      );
      head.rotation.x = Math.PI / 2 + 0.15;
      head.position.set(0, 0.66, 0.72);

      const snoutDisk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.21, 0.14, 12),
        snoutMat
      );
      snoutDisk.rotation.x = Math.PI / 2;
      snoutDisk.scale.set(1.18, 1.0, 0.92);
      snoutDisk.position.set(0, 0.58, 1.06);

      // Raised fleshy outer rim around the boar's snout (`ободок пятачка`)
      const snoutRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.175, 0.032, 7, 14),
        snoutMat
      );
      snoutRim.scale.set(1.18, 0.92, 1.0);
      snoutRim.position.set(0, 0.58, 1.12);

      // Deep dark recessed boar nostrils (`ноздри на пятачке`) + fleshy nostril rings + center philtrum crease
      const nostrilCavityMat = new THREE.MeshStandardMaterial({
        color: 0x0f0703,
        roughness: 0.95,
      });
      const snoutGroup = new THREE.Group();
      snoutGroup.add(snoutDisk, snoutRim);

      const philtrumCrease = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.13, 0.03),
        nostrilCavityMat
      );
      philtrumCrease.position.set(0, 0.52, 1.132);
      snoutGroup.add(philtrumCrease);

      for (const side of [-1, 1]) {
        const nostrilRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.052, 0.015, 6, 10),
          snoutMat
        );
        nostrilRing.position.set(side * 0.088, 0.6, 1.132);
        nostrilRing.rotation.z = -side * 0.22;

        const nostrilHole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.048, 0.04, 0.055, 8),
          nostrilCavityMat
        );
        nostrilHole.rotation.x = Math.PI / 2;
        nostrilHole.rotation.z = -side * 0.22;
        nostrilHole.scale.set(0.88, 1.0, 1.18);
        nostrilHole.position.set(side * 0.088, 0.6, 1.122);

        const nostrilDepth = new THREE.Mesh(
          new THREE.SphereGeometry(0.044, 7, 7),
          nostrilCavityMat
        );
        nostrilDepth.scale.set(0.85, 1.12, 0.7);
        nostrilDepth.position.set(side * 0.088, 0.6, 1.138);

        snoutGroup.add(nostrilRing, nostrilHole, nostrilDepth);
      }

      // 2 Large Curved Ivory Tusks (`Клыки кабана`) jutting upward on left & right of snout!
      for (const side of [-1, 1]) {
        const tuskBase = new THREE.Mesh(
          new THREE.ConeGeometry(0.065, 0.44, 7),
          tuskMat
        );
        tuskBase.position.set(side * 0.23, 0.68, 0.94);
        tuskBase.rotation.z = -side * 0.38;
        tuskBase.rotation.x = 0.28;
        bodyGroup.add(tuskBase);

        const ear = new THREE.Mesh(
          new THREE.ConeGeometry(0.12, 0.28, 5),
          boarHideMat
        );
        ear.position.set(side * 0.28, 0.96, 0.54);
        ear.rotation.z = -side * 0.45;
        ear.rotation.x = 0.25;
        bodyGroup.add(ear);
      }

      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), amberEyeMat);
      eyeL.position.set(-0.2, 0.76, 0.78);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.2;

      // Tufted Boar Tail
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.68, -0.66);
      const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.42, 6), maneMat);
      tailMesh.rotation.x = -Math.PI / 2.6;
      tailMesh.position.set(0, 0.08, -0.18);
      tailPivot.add(tailMesh);
      animParts.weaponOrTail = tailPivot;

      bodyGroup.add(
        torso,
        shoulderHump,
        head,
        snoutGroup,
        eyeL,
        eyeR,
        tailPivot
      );
      group.add(bodyGroup);
    } else if (archetype === 'sky_dive_gargoyle') {
      // LARGE FLYING MELEE ENEMY: Крылатая Каменная Горгулья (Flies at Y=3.3m, huge articulated bat-stone wings,
      // horned demonic head, glowing magma chest core, taloned feet, and twin magma claws)
      const bodyGroup = new THREE.Group();
      bodyGroup.scale.setScalar(1.38);

      const basaltMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.55,
        metalness: 0.45,
      });
      const obsidianMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.35,
        metalness: 0.75,
      });
      const magmaMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 1.55,
        roughness: 0.2,
      });

      // Muscular Gargoyle Torso & Glowing Magma Heart Core
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.42, 1.25, 8), basaltMat);
      torso.position.set(0, 0.15, 0);
      const chestArmor = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0), obsidianMat);
      chestArmor.scale.set(1.15, 0.9, 0.75);
      chestArmor.position.set(0, 0.32, 0.22);

      const magmaCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), magmaMat);
      magmaCore.position.set(0, 0.32, 0.55);
      animParts.haloOrCore = magmaCore;

      // Horned Gargoyle Head & Glowing Eyes
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 1), basaltMat);
      head.position.set(0, 0.98, 0.18);

      const hornGeo = new THREE.ConeGeometry(0.11, 0.62, 6);
      const hornL = new THREE.Mesh(hornGeo, obsidianMat);
      hornL.position.set(-0.28, 1.32, 0.05);
      hornL.rotation.z = 0.48;
      hornL.rotation.x = -0.35;
      const hornR = hornL.clone();
      hornR.position.x = 0.28;
      hornR.rotation.z = -0.48;

      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), magmaMat);
      eyeL.position.set(-0.14, 1.02, 0.48);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.14;

      // Huge Articulated Bat/Dragon Wings (Left & Right Wing Pivots for Flapping Animation!)
      const createGargoyleWing = (side: -1 | 1): THREE.Group => {
        const wingPivot = new THREE.Group();
        wingPivot.position.set(side * 0.48, 0.52, -0.15);

        const armSpar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 1.65, 6), obsidianMat);
        armSpar.rotation.z = side * (Math.PI / 2.3);
        armSpar.position.set(side * 0.75, 0.25, 0);

        const membrane1 = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.55, 4), basaltMat);
        membrane1.scale.set(1.2, 1.0, 0.18);
        membrane1.rotation.z = side * 0.65;
        membrane1.position.set(side * 0.85, -0.05, -0.05);

        const membrane2 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.35, 4), magmaMat);
        membrane2.scale.set(1.1, 1.0, 0.14);
        membrane2.rotation.z = side * 0.95;
        membrane2.position.set(side * 1.42, 0.12, -0.08);

        const wingClaw = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 5), magmaMat);
        wingClaw.position.set(side * 1.45, 0.58, 0.12);
        wingClaw.rotation.x = Math.PI / 3;

        wingPivot.add(armSpar, membrane1, membrane2, wingClaw);
        return wingPivot;
      };

      const leftWing = createGargoyleWing(-1);
      const rightWing = createGargoyleWing(1);
      animParts.leftWing = leftWing;
      animParts.rightWing = rightWing;

      // Twin Swooping Forearms & Magma Claws
      const armsGroup = new THREE.Group();
      for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.52, 6, 8), basaltMat);
        arm.position.set(side * 0.62, 0.12, 0.42);
        arm.rotation.x = Math.PI / 3;
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 5), magmaMat);
        claw.rotation.x = Math.PI / 2;
        claw.position.set(side * 0.62, -0.08, 0.78);
        armsGroup.add(arm, claw);
      }
      animParts.weaponOrTail = armsGroup;

      // Taloned Hind Legs
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.45, 6, 8), obsidianMat);
        leg.position.set(side * 0.32, -0.62, 0.08);
        leg.rotation.x = 0.35;
        bodyGroup.add(leg);
      }

      bodyGroup.add(
        torso,
        chestArmor,
        magmaCore,
        head,
        hornL,
        hornR,
        eyeL,
        eyeR,
        leftWing,
        rightWing,
        armsGroup
      );
      group.add(bodyGroup);
    } else if (archetype === 'storm_harpy_shooter') {
      // LARGE FLYING RANGED ENEMY: Штормовая Гарпия-Стрелок (Hovers high at Y=4.2m, wide feathered lightning wings,
      // Valkyrie storm crown, glowing cyan eyes, tail feathers, and lightning orb caster)
      const bodyGroup = new THREE.Group();
      bodyGroup.scale.setScalar(1.42);

      const stormFeatherMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.4,
        metalness: 0.35,
      });
      const goldArmorMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.25,
        metalness: 0.88,
      });
      const lightningMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.65,
        roughness: 0.15,
      });

      const torso = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.35, 10), stormFeatherMat);
      torso.rotation.x = Math.PI;
      torso.position.set(0, 0.15, 0);

      const breastplate = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.32, 0.68, 8), goldArmorMat);
      breastplate.position.set(0, 0.38, 0.12);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), stormFeatherMat);
      head.position.set(0, 0.96, 0.14);

      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.55, 5), goldArmorMat);
      crown.position.set(0, 1.32, 0.12);

      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 4), goldArmorMat);
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 0.94, 0.48);

      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), lightningMat);
      eyeL.position.set(-0.14, 1.0, 0.4);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.14;

      // Wide Articulated Storm-Feather Wings (Left & Right Wing Pivots)
      const createHarpyWing = (side: -1 | 1): THREE.Group => {
        const wingPivot = new THREE.Group();
        wingPivot.position.set(side * 0.44, 0.52, -0.08);

        for (let f = 0; f < 4; f++) {
          const feather = new THREE.Mesh(
            new THREE.ConeGeometry(0.28 - f * 0.03, 1.55 - f * 0.12, 5),
            f % 2 === 0 ? stormFeatherMat : lightningMat
          );
          feather.scale.set(1.0, 1.0, 0.22);
          feather.rotation.z = side * (0.85 + f * 0.22);
          feather.position.set(side * (0.65 + f * 0.28), 0.18 - f * 0.12, -f * 0.06);
          wingPivot.add(feather);
        }
        return wingPivot;
      };

      const leftWing = createHarpyWing(-1);
      const rightWing = createHarpyWing(1);
      animParts.leftWing = leftWing;
      animParts.rightWing = rightWing;

      // Floating Storm Lightning Focus Orb in front of chest
      const stormOrbGroup = new THREE.Group();
      stormOrbGroup.position.set(0, 0.28, 0.65);
      const orbCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), lightningMat);
      const orbRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 8, 20), goldArmorMat);
      stormOrbGroup.add(orbCore, orbRing);
      animParts.haloOrCore = stormOrbGroup;

      // Fan of Tail Feathers
      const tailFan = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.95, 6), stormFeatherMat);
      tailFan.scale.set(1.2, 1.0, 0.2);
      tailFan.rotation.x = -0.55;
      tailFan.position.set(0, -0.62, -0.35);
      animParts.weaponOrTail = tailFan;

      bodyGroup.add(
        torso,
        breastplate,
        head,
        crown,
        beak,
        eyeL,
        eyeR,
        leftWing,
        rightWing,
        stormOrbGroup,
        tailFan
      );
      group.add(bodyGroup);
    } else if (
      archetype === 'dark_kiter' ||
      archetype === 'boss_mage_1' ||
      archetype === 'boss_mage_2' ||
      archetype === 'boss_mage_3'
    ) {
      // Exact Low-Poly Faceted Enemy Wizard from Reference Image:
      // Bent pointed hat with wide brim, dark hood framing angular beige wooden mask with 2 glowing eyes,
      // jagged purple shoulder mantle, dark charcoal outer coat with split jagged tails over deep purple inner robe,
      // wide-stance boots, right hand at side, and extended forward casting arm holding a crooked wooden wand
      // with floating golden-orange & magenta-purple low-poly polyhedra sparkling at the tip!
      const isBoss1 = archetype === 'boss_mage_1';
      const isBoss2 = archetype === 'boss_mage_2';
      const isBoss3 = archetype === 'boss_mage_3';

      const bodyGroup = new THREE.Group();
      if (isBoss1) bodyGroup.scale.setScalar(1.62);
      else if (isBoss2) bodyGroup.scale.setScalar(1.98);
      else if (isBoss3) bodyGroup.scale.setScalar(2.2);
      else bodyGroup.scale.setScalar(1.16);

      const outerCoatMat = new THREE.MeshStandardMaterial({
        color: isBoss3 ? 0x273549 : 0x3e3b47,
        roughness: 0.82,
        metalness: 0.12,
        flatShading: true,
      });
      const innerPurpleMat = new THREE.MeshStandardMaterial({
        color: isBoss3 ? 0x1e40af : isBoss2 ? 0x6b21a8 : 0x543361,
        roughness: 0.75,
        metalness: 0.15,
        flatShading: true,
      });
      const mantlePurpleMat = new THREE.MeshStandardMaterial({
        color: isBoss3 ? 0x1d4ed8 : 0x4c2f54,
        roughness: 0.76,
        metalness: 0.16,
        flatShading: true,
      });
      const hatMat = new THREE.MeshStandardMaterial({
        color: 0x3e3242,
        roughness: 0.8,
        metalness: 0.12,
        flatShading: true,
      });
      const darkTrimMat = new THREE.MeshStandardMaterial({
        color: 0x25212c,
        roughness: 0.85,
        metalness: 0.2,
        flatShading: true,
      });
      const maskSkinMat = new THREE.MeshStandardMaterial({
        color: 0x8d7768,
        roughness: 0.65,
        metalness: 0.08,
        flatShading: true,
      });
      const eyeGlowMat = new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfde68a,
        emissiveIntensity: 2.2,
        roughness: 0.1,
      });
      const wandWoodMat = new THREE.MeshStandardMaterial({
        color: 0x6b4c35,
        roughness: 0.78,
        metalness: 0.08,
        flatShading: true,
      });
      const goldSparkMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.85,
        roughness: 0.15,
        flatShading: true,
      });
      const magentaSparkMat = new THREE.MeshStandardMaterial({
        color: 0xd946ef,
        emissive: 0xc026d3,
        emissiveIntensity: 1.75,
        roughness: 0.15,
        flatShading: true,
      });
      const violetSparkMat = new THREE.MeshStandardMaterial({
        color: 0x9333ea,
        emissive: 0x7e22ce,
        emissiveIntensity: 1.5,
        roughness: 0.2,
        flatShading: true,
      });

      // 1. Wide-Stance Low-Poly Boots & Legs
      for (const side of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.72, 5), darkTrimMat);
        leg.position.set(side * 0.28, 0.42, side > 0 ? 0.08 : -0.06);
        leg.rotation.z = -side * 0.12;
        const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.42), darkTrimMat);
        boot.position.set(side * 0.32, 0.1, side > 0 ? 0.16 : 0.02);
        boot.rotation.y = -side * 0.22;
        bodyGroup.add(leg, boot);
      }

      // 2. Deep Purple Inner Robe Skirt + Jagged Hem & Dark Waist Belt
      const innerSkirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.56, 1.08, 6),
        innerPurpleMat
      );
      innerSkirt.position.y = 0.84;
      bodyGroup.add(innerSkirt);

      // Split Dark Outer Coat Panels & Jagged Purple/Charcoal Coat Tails
      for (const side of [-1, 1]) {
        const coatPanel = new THREE.Mesh(
          new THREE.ConeGeometry(0.42, 1.22, 4),
          outerCoatMat
        );
        coatPanel.position.set(side * 0.26, 0.86, -0.04);
        coatPanel.rotation.z = -side * 0.22;
        coatPanel.rotation.y = side * 0.4;
        bodyGroup.add(coatPanel);

        // Jagged triangular coat spikes at bottom hem
        for (let j = 0; j < 3; j++) {
          const spike = new THREE.Mesh(
            new THREE.ConeGeometry(0.16, 0.46, 3),
            j % 2 === 0 ? mantlePurpleMat : outerCoatMat
          );
          spike.rotation.x = Math.PI;
          spike.position.set(
            side * (0.16 + j * 0.13),
            0.34,
            0.18 - j * 0.14
          );
          spike.rotation.z = side * 0.16;
          bodyGroup.add(spike);
        }
      }

      // Waist Belt & Inner Purple Tunic Chest
      const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.18, 6), darkTrimMat);
      belt.position.y = 1.26;
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.29, 0.68, 6), innerPurpleMat);
      torso.position.y = 1.62;
      const outerVest = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.32, 0.64, 6), outerCoatMat);
      outerVest.position.set(0, 1.62, -0.04);
      bodyGroup.add(belt, torso, outerVest);

      // 3. Jagged Purple Shoulder Mantle / Capelet (Layered pointed collar like reference)
      const mantleBase = new THREE.Mesh(
        new THREE.ConeGeometry(0.64, 0.48, 6),
        mantlePurpleMat
      );
      mantleBase.position.set(0, 1.88, 0);
      bodyGroup.add(mantleBase);

      for (let m = 0; m < 6; m++) {
        const ang = (m / 6) * Math.PI * 2 + 0.5;
        const dags = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 3), mantlePurpleMat);
        dags.rotation.x = Math.PI;
        dags.position.set(Math.cos(ang) * 0.42, 1.66, Math.sin(ang) * 0.38);
        dags.rotation.z = Math.cos(ang) * 0.35;
        bodyGroup.add(dags);
      }

      // 4. Dark Hood & Angular Beige Mask with 2 Glowing Eyes
      const hoodOuter = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.66, 6), darkTrimMat);
      hoodOuter.position.set(0, 2.24, -0.02);
      const faceMask = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.42, 5), maskSkinMat);
      faceMask.position.set(0, 2.16, 0.12);
      faceMask.rotation.y = Math.PI / 5;

      const eyeL = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), eyeGlowMat);
      eyeL.scale.set(1.3, 0.85, 0.6);
      eyeL.position.set(-0.075, 2.22, 0.29);
      const eyeR = eyeL.clone();
      eyeR.position.set(0.075, 2.22, 0.29);
      bodyGroup.add(hoodOuter, faceMask, eyeL, eyeR);

      // 5. Crooked Pointed Low-Poly Wizard Hat with Wide Brim
      const hatGroup = new THREE.Group();
      hatGroup.position.set(0, 2.42, 0);
      const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.07, 7), hatMat);
      hatBrim.rotation.z = -0.06;
      hatBrim.rotation.x = 0.05;
      const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.12, 6), darkTrimMat);
      hatBand.position.y = 0.08;
      const hatMidCone = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.56, 6), hatMat);
      hatMidCone.position.set(-0.03, 0.34, -0.02);
      hatMidCone.rotation.z = 0.16;
      const hatCrookedTip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.48, 5), hatMat);
      hatCrookedTip.position.set(-0.18, 0.68, -0.06);
      hatCrookedTip.rotation.z = 0.65;
      hatCrookedTip.rotation.x = -0.18;
      hatGroup.add(hatBrim, hatBand, hatMidCone, hatCrookedTip);
      bodyGroup.add(hatGroup);

      // 6. Right Arm (Viewer's Left: angled down at side with flared sleeve & beige low-poly hand)
      const sideArmGroup = new THREE.Group();
      sideArmGroup.position.set(-0.44, 1.82, -0.04);
      sideArmGroup.rotation.z = -0.32;
      sideArmGroup.rotation.x = 0.12;
      const sideSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.66, 5), outerCoatMat);
      sideSleeve.position.y = -0.3;
      const sideCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.14, 5), mantlePurpleMat);
      sideCuff.position.y = -0.62;
      const sideHand = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), maskSkinMat);
      sideHand.scale.set(0.85, 1.25, 0.9);
      sideHand.position.set(0, -0.74, 0.04);
      sideArmGroup.add(sideSleeve, sideCuff, sideHand);
      bodyGroup.add(sideArmGroup);

      // 7. Extended Forward Casting Arm + Crooked Wooden Wand + Floating Golden & Purple Polyhedra!
      const castArmGroup = new THREE.Group();
      castArmGroup.position.set(0.38, 1.82, 0.12);
      // Extend arm forward (+Z) toward the player/target with flared wizard sleeve
      const castSleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.24, 0.78, 5),
        outerCoatMat
      );
      castSleeve.rotation.x = Math.PI / 2 - 0.12;
      castSleeve.position.set(0.08, -0.04, 0.36);

      const castCuff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.25, 0.14, 5),
        mantlePurpleMat
      );
      castCuff.rotation.x = Math.PI / 2 - 0.12;
      castCuff.position.set(0.1, -0.08, 0.72);

      const castHand = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), maskSkinMat);
      castHand.position.set(0.1, -0.1, 0.84);

      // Crooked Wooden Wand (2 angled segments)
      const wandSeg1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.036, 0.48, 5),
        wandWoodMat
      );
      wandSeg1.rotation.x = Math.PI / 2 - 0.28;
      wandSeg1.rotation.z = -0.12;
      wandSeg1.position.set(0.13, -0.02, 1.05);

      const wandSeg2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.024, 0.44, 5),
        wandWoodMat
      );
      wandSeg2.rotation.x = Math.PI / 2 - 0.42;
      wandSeg2.rotation.z = 0.08;
      wandSeg2.position.set(0.14, 0.12, 1.42);

      // Floating Low-Poly Arcane Polyhedra Cluster at Wand Tip (exact reference match!)
      const wandSparkGroup = new THREE.Group();
      wandSparkGroup.position.set(0.14, 0.28, 1.78);

      const bigGoldPoly = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), goldSparkMat);
      bigGoldPoly.position.set(0, 0, 0);

      const smallOrangePoly = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), goldSparkMat);
      smallOrangePoly.position.set(-0.18, -0.18, -0.12);

      const bigMagentaPoly = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.155, 0),
        magentaSparkMat
      );
      bigMagentaPoly.position.set(0.24, 0.28, 0.18);

      const midVioletPoly1 = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.095, 0),
        violetSparkMat
      );
      midVioletPoly1.position.set(-0.14, 0.24, 0.06);

      const midVioletPoly2 = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.085, 0),
        magentaSparkMat
      );
      midVioletPoly2.position.set(0.26, -0.06, 0.12);

      // Tiny orbiting crystal shards
      for (let s = 0; s < 5; s++) {
        const shard = new THREE.Mesh(
          new THREE.ConeGeometry(0.035, 0.12, 3),
          s % 2 === 0 ? goldSparkMat : magentaSparkMat
        );
        const a = (s / 5) * Math.PI * 2;
        shard.position.set(Math.cos(a) * 0.34, Math.sin(a) * 0.28, (s - 2) * 0.06);
        shard.rotation.set(a, a * 1.5, a * 0.7);
        wandSparkGroup.add(shard);
      }

      wandSparkGroup.add(
        bigGoldPoly,
        smallOrangePoly,
        bigMagentaPoly,
        midVioletPoly1,
        midVioletPoly2
      );

      castArmGroup.add(castSleeve, castCuff, castHand, wandSeg1, wandSeg2, wandSparkGroup);
      animParts.weaponOrTail = castArmGroup;
      animParts.haloOrCore = wandSparkGroup;

      bodyGroup.add(castArmGroup);
      group.add(bodyGroup);
    } else if (archetype === 'boss_totem') {
      // Allied Shooting Totem guarding Boss 2 / Boss 3: Carved Obsidian Pillar + Glowing Rotating Rings + Arcane Eye Turret
      const stoneMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.75,
        metalness: 0.3,
      });
      const runeMat = new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x9333ea,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.3,
        metalness: 0.85,
      });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.12, 0.65, 8), stoneMat);
      base.position.y = 0.32;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.76, 2.5, 8), stoneMat);
      pillar.position.y = 1.65;
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.065, 8, 20), goldMat);
      ring1.rotation.x = Math.PI / 2;
      ring1.position.y = 1.45;

      const turretGroup = new THREE.Group();
      turretGroup.position.y = 3.15;
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.06, 8, 20), runeMat);
      const eyeCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 0), runeMat);
      turretGroup.add(ring2, eyeCore);
      animParts.haloOrCore = turretGroup;

      group.add(base, pillar, ring1, turretGroup);
    } else if (archetype === 'fire_demon') {
      // Stage 4 Fire Demon (Огненный Демон): Obsidian-crimson horned demon with glowing magma core,
      // articulated flame wings, and fiery rune blades (shoots a moving Wall of Fire!)
      const obsidianMat = new THREE.MeshStandardMaterial({
        color: 0x271216,
        roughness: 0.42,
        metalness: 0.55,
      });
      const magmaMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 1.55,
        roughness: 0.2,
      });
      const crimsonMat = new THREE.MeshStandardMaterial({
        color: 0xb91c1c,
        roughness: 0.35,
        metalness: 0.45,
      });

      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 1.0, 7), obsidianMat);
      legL.position.set(-0.34, 0.5, 0);
      const legR = legL.clone();
      legR.position.x = 0.34;

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.52, 1.45, 8), crimsonMat);
      torso.position.y = 1.52;

      const magmaCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 1), magmaMat);
      magmaCore.position.set(0, 1.58, 0.58);
      animParts.haloOrCore = magmaCore;

      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), obsidianMat);
      head.position.set(0, 2.52, 0.08);

      for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), magmaMat);
        eye.position.set(side * 0.15, 2.56, 0.42);
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.78, 6), magmaMat);
        horn.position.set(side * 0.36, 2.95, -0.05);
        horn.rotation.z = -side * 0.52;
        horn.rotation.x = 0.22;
        group.add(eye, horn);
      }

      const wingGeo = new THREE.ConeGeometry(0.58, 1.9, 4);
      const wingL = new THREE.Mesh(wingGeo, magmaMat);
      wingL.position.set(-0.88, 2.15, -0.35);
      wingL.rotation.z = 0.62;
      const wingR = new THREE.Mesh(wingGeo, magmaMat);
      wingR.position.set(0.88, 2.15, -0.35);
      wingR.rotation.z = -0.62;
      animParts.leftWing = wingL;
      animParts.rightWing = wingR;

      const bladeGroup = new THREE.Group();
      bladeGroup.position.set(0.92, 1.48, 0.32);
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 6), obsidianMat);
      const flameBlade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.65, 0.32), magmaMat);
      flameBlade.position.y = 0.95;
      bladeGroup.add(hilt, flameBlade);
      animParts.weaponOrTail = bladeGroup;

      group.add(legL, legR, torso, magmaCore, head, wingL, wingR, bladeGroup);
    } else if (archetype === 'water_monster') {
      // Stage 4 Water Monster (Водяной Монстр): Swirling abyssal hydro-elemental with glowing cyan core,
      // wave-crest tentacles, and cryo-crown (casts Ice Rain AoE on the floor!)
      const deepSeaMat = new THREE.MeshStandardMaterial({
        color: 0x0369a1,
        roughness: 0.18,
        metalness: 0.35,
      });
      const hydroGlowMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 1.45,
        roughness: 0.12,
      });
      const foamMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      });

      const vortexBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.98, 1.15, 12),
        deepSeaMat
      );
      vortexBase.position.y = 0.58;

      const hydroTorso = new THREE.Mesh(new THREE.SphereGeometry(0.74, 14, 12), deepSeaMat);
      hydroTorso.scale.set(1.0, 1.28, 0.92);
      hydroTorso.position.y = 1.68;

      const coreOrb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), hydroGlowMat);
      coreOrb.position.set(0, 1.78, 0.56);

      const headCrest = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.92, 8), hydroGlowMat);
      headCrest.position.set(0, 2.75, 0);

      for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), foamMat);
        eye.position.set(side * 0.18, 2.35, 0.52);
        group.add(eye);
      }

      const tentacleL = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.26, 1.65, 8),
        hydroGlowMat
      );
      tentacleL.position.set(-0.92, 1.65, 0.25);
      tentacleL.rotation.z = 0.48;
      const tentacleR = tentacleL.clone();
      tentacleR.position.x = 0.92;
      tentacleR.rotation.z = -0.48;
      animParts.leftWing = tentacleL;
      animParts.rightWing = tentacleR;

      const crownGroup = new THREE.Group();
      crownGroup.position.y = 2.65;
      const iceRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.06, 8, 20), foamMat);
      iceRing.rotation.x = Math.PI / 2;
      crownGroup.add(iceRing);
      animParts.haloOrCore = crownGroup;

      group.add(
        vortexBase,
        hydroTorso,
        coreOrb,
        headCrest,
        tentacleL,
        tentacleR,
        crownGroup
      );
    } else if (archetype === 'stone_crusher') {
      // Stage 4 Stone Crusher / Golem (Каменный Крушитель): Hulking jagged basalt/granite colossus
      // with glowing tectonic core and a floor Charge Trajectory Line shown during its 1s red windup!
      const graniteMat = new THREE.MeshStandardMaterial({
        color: 0x57534e,
        roughness: 0.88,
        metalness: 0.18,
      });
      const basaltMat = new THREE.MeshStandardMaterial({
        color: 0x292524,
        roughness: 0.92,
        metalness: 0.22,
      });
      const tectonicMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 1.35,
        roughness: 0.25,
      });

      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.12, 0.58), basaltMat);
      legL.position.set(-0.46, 0.56, 0);
      const legR = legL.clone();
      legR.position.x = 0.46;

      const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.96, 0), graniteMat);
      torso.scale.set(1.15, 1.1, 0.92);
      torso.position.y = 1.75;

      const coreRune = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), tectonicMat);
      coreRune.position.set(0, 1.78, 0.82);
      animParts.haloOrCore = coreRune;

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.64), basaltMat);
      head.position.set(0, 2.82, 0.12);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.22), tectonicMat);
      visor.position.set(0, 2.84, 0.42);

      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.55, 0.56), graniteMat);
      armL.position.set(-1.22, 1.68, 0.24);
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.65, 0.62), graniteMat);
      armR.position.set(1.22, 1.68, 0.24);
      animParts.weaponOrTail = armR;

      group.add(legL, legR, torso, coreRune, head, visor, armL, armR);
    } else if (archetype === 'boss_elemental_4') {
      // STAGE 4 FINAL BOSS: Tri-Elemental Titan (БОСС 4: Элементаль Трёх Стихий — Огонь, Вода и Земля)
      // Combines Earth basalt armor, Fire magma wing & horn, and Water/Ice crystal wing & vortex!
      const earthStoneMat = new THREE.MeshStandardMaterial({
        color: 0x44403c,
        roughness: 0.82,
        metalness: 0.28,
      });
      const fireMagmaMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 1.65,
        roughness: 0.18,
      });
      const waterIceMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 1.65,
        roughness: 0.15,
      });
      const triCoreMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.8,
        roughness: 0.1,
      });

      const baseVortex = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.65, 1.55, 12),
        earthStoneMat
      );
      baseVortex.position.y = 0.78;

      const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(1.32, 0), earthStoneMat);
      torso.scale.set(1.18, 1.25, 0.95);
      torso.position.y = 2.45;

      const triCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 1), triCoreMat);
      triCore.position.set(0, 2.55, 1.05);

      const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), earthStoneMat);
      head.position.set(0, 4.15, 0.1);

      const hornFire = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.15, 6), fireMagmaMat);
      hornFire.position.set(-0.48, 4.75, 0);
      hornFire.rotation.z = 0.45;
      const hornIce = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.15, 6), waterIceMat);
      hornIce.position.set(0.48, 4.75, 0);
      hornIce.rotation.z = -0.45;

      const wingFireL = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.85, 5), fireMagmaMat);
      wingFireL.position.set(-1.55, 3.25, -0.45);
      wingFireL.rotation.z = 0.58;
      const wingIceR = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.85, 5), waterIceMat);
      wingIceR.position.set(1.55, 3.25, -0.45);
      wingIceR.rotation.z = -0.58;
      animParts.leftWing = wingFireL;
      animParts.rightWing = wingIceR;

      const elementalHalo = new THREE.Group();
      elementalHalo.position.set(0, 3.35, -0.35);
      const fireRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.08, 8, 28), fireMagmaMat);
      const iceRing = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.08, 8, 28), waterIceMat);
      iceRing.rotation.y = Math.PI / 3;
      elementalHalo.add(fireRing, iceRing);
      animParts.haloOrCore = elementalHalo;

      const crusherArm = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.2, 0.68), earthStoneMat);
      crusherArm.position.set(1.65, 2.35, 0.45);
      animParts.weaponOrTail = crusherArm;

      group.add(
        baseVortex,
        torso,
        triCore,
        head,
        hornFire,
        hornIce,
        wingFireL,
        wingIceR,
        elementalHalo,
        crusherArm
      );
    } else if (archetype === 'frost_charger') {
      // Multi-part Frost Dragon Vanguard Knight: Articulated Ice-Dragon Wings, Horned Dragon Helm,
      // Frost Halberd, Rune Tower Shield, and Glowing Cryo-Core
      const iceArmorMat = new THREE.MeshStandardMaterial({
        color: 0x0369a1,
        roughness: 0.24,
        metalness: 0.82,
      });
      const crystalMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.35,
        roughness: 0.15,
      });
      const silverMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.25,
        metalness: 0.9,
      });

      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.46), iceArmorMat);
      legL.position.set(-0.36, 0.52, 0);
      const legR = legL.clone();
      legR.position.x = 0.36;

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.68, 1.5, 8), iceArmorMat);
      torso.position.y = 1.58;
      const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), crystalMat);
      coreGem.position.set(0, 1.65, 0.76);
      animParts.haloOrCore = coreGem;

      // Articulated Dragon Crystal Wings on Back
      const wingGeo = new THREE.ConeGeometry(0.52, 1.85, 5);
      const wingL = new THREE.Mesh(wingGeo, crystalMat);
      wingL.position.set(-0.92, 2.32, -0.38);
      wingL.rotation.z = 0.58;
      const wingR = new THREE.Mesh(wingGeo, crystalMat);
      wingR.position.set(0.92, 2.32, -0.38);
      wingR.rotation.z = -0.58;
      animParts.leftWing = wingL;
      animParts.rightWing = wingR;

      const helm = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.98, 6), iceArmorMat);
      helm.position.y = 2.68;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.36), crystalMat);
      visor.position.set(0, 2.52, 0.32);

      for (const side of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.65, 5), silverMat);
        horn.position.set(side * 0.42, 2.95, 0);
        horn.rotation.z = -side * 0.48;
        group.add(horn);
      }

      // Animated Frost Halberd in Right Hand
      const halberdGroup = new THREE.Group();
      halberdGroup.position.set(1.06, 1.48, 0.28);
      const halberdShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 2.95, 8),
        silverMat
      );
      const halberdBlade = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), crystalMat);
      halberdBlade.scale.set(0.55, 1.75, 0.85);
      halberdBlade.position.set(0, 1.32, 0.12);
      halberdGroup.add(halberdShaft, halberdBlade);
      animParts.weaponOrTail = halberdGroup;

      // Tower Ice Shield in Left Hand
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.64, 0.18, 6), crystalMat);
      shield.rotation.x = Math.PI / 2;
      shield.position.set(-1.05, 1.5, 0.4);

      group.add(
        legL,
        legR,
        torso,
        coreGem,
        wingL,
        wingR,
        helm,
        visor,
        halberdGroup,
        shield
      );
    } else if (archetype === 'mud_monster') {
      // STAGE 5 MOB: Болотный Грязевик (`mud_monster`)
      // Semi-liquid bog monster rising from a puddle of bubbling mud, with dripping sludge tendrils and glowing amber core
      const mudMat = new THREE.MeshStandardMaterial({
        color: 0x422006,
        roughness: 0.35,
        metalness: 0.25,
        flatShading: true,
      });
      const oozeMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0xb45309,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      });

      const basePuddle = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.35, 0.28, 12),
        mudMat
      );
      basePuddle.position.y = 0.14;

      const lowerBlob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), mudMat);
      lowerBlob.scale.set(1.15, 1.05, 1.15);
      lowerBlob.position.y = 0.9;

      const upperTorso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), mudMat);
      upperTorso.position.set(0, 1.75, 0.08);

      const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), oozeMat);
      coreGem.position.set(0, 1.65, 0.52);
      animParts.haloOrCore = coreGem;

      const armGroup = new THREE.Group();
      for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.25, 7), mudMat);
        arm.position.set(side * 0.82, 1.6, 0.35);
        arm.rotation.z = side * 0.55;
        arm.rotation.x = 0.5;
        armGroup.add(arm);

        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), oozeMat);
        eye.position.set(side * 0.24, 2.02, 0.56);
        group.add(eye);
      }
      animParts.weaponOrTail = armGroup;

      group.add(basePuddle, lowerBlob, upperTorso, coreGem, armGroup);
    } else if (archetype === 'cave_bear') {
      // STAGE 5 MOB: Пещерный Медведь (`cave_bear`) — Reference Sheet (`/public/assets/aistudio/image_4080c35e.png`):
      // Faceted low-poly grizzly bear in warm cinnamon-brown fur (`0x8b4a24`), lighter shoulder hump (`0x9e562b`),
      // darker chest/underbelly (`0x5c2e14`), short stubby triangular bear tail, broad head with cupped round ears,
      // distinct light sandy-tan tapered muzzle (`0xd49b5e`), sculpted dark polygonal bear nose (`0x231712`) with
      // nostrils and vertical philtrum crease, and 4 thick plantigrade legs with wide paws & 4 grey claws each (`CLAW`)!
      const bodyGroup = new THREE.Group();
      bodyGroup.scale.setScalar(1.38);

      const bearFurMat = new THREE.MeshStandardMaterial({
        color: 0x8b4a24,
        roughness: 0.78,
        metalness: 0.05,
        flatShading: true,
      });
      const bearLightFurMat = new THREE.MeshStandardMaterial({
        color: 0x9e562b,
        roughness: 0.74,
        metalness: 0.05,
        flatShading: true,
      });
      const bearDarkFurMat = new THREE.MeshStandardMaterial({
        color: 0x5c2e14,
        roughness: 0.85,
        metalness: 0.04,
        flatShading: true,
      });
      const muzzleMat = new THREE.MeshStandardMaterial({
        color: 0xd49b5e,
        roughness: 0.66,
        metalness: 0.04,
        flatShading: true,
      });
      const noseMat = new THREE.MeshStandardMaterial({
        color: 0x231712,
        roughness: 0.52,
        metalness: 0.08,
        flatShading: true,
      });
      const nostrilDarkMat = new THREE.MeshStandardMaterial({
        color: 0x0d0806,
        roughness: 0.92,
      });
      const eyeMat = new THREE.MeshStandardMaterial({
        color: 0x1a110b,
        roughness: 0.32,
      });
      const clawMat = new THREE.MeshStandardMaterial({
        color: 0x8c8275,
        roughness: 0.44,
        metalness: 0.16,
        flatShading: true,
      });

      // 1. Faceted Low-Poly Grizzly Torso, Shoulder Hump, Hindquarters, Deep Chest & Stubby Tail
      const ribcage = new THREE.Mesh(
        new THREE.CylinderGeometry(0.54, 0.6, 1.06, 8),
        bearFurMat
      );
      ribcage.rotation.x = Math.PI / 2;
      ribcage.scale.set(1.08, 1.0, 1.04);
      ribcage.position.set(0, 1.02, 0.02);

      const shoulderHump = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.58, 0),
        bearLightFurMat
      );
      shoulderHump.scale.set(1.12, 0.96, 1.16);
      shoulderHump.position.set(0, 1.18, 0.36);

      const backRidge = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.22, 0.96),
        bearLightFurMat
      );
      backRidge.position.set(0, 1.46, -0.06);
      backRidge.rotation.x = -0.08;

      const hindquarters = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.58, 0),
        bearFurMat
      );
      hindquarters.scale.set(1.14, 1.02, 1.08);
      hindquarters.position.set(0, 1.03, -0.48);

      const deepChest = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.46, 0),
        bearDarkFurMat
      );
      deepChest.scale.set(1.08, 0.92, 0.95);
      deepChest.position.set(0, 0.84, 0.52);

      const underbelly = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.24, 0.98),
        bearDarkFurMat
      );
      underbelly.position.set(0, 0.64, -0.04);

      // Cute stubby triangular bear tail (`BACK` & `SIDE` view)
      const stubTail = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.24, 4),
        bearFurMat
      );
      stubTail.position.set(0, 1.12, -1.02);
      stubTail.rotation.x = -2.35;
      stubTail.rotation.y = Math.PI / 4;

      // 2. Sculpted Bear Head (`HEAD` callout): Broad Cranium, Cheek Jowls, Cupped Ears, Tan Muzzle & Polygonal Nose!
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.16, 0.92);

      const cranium = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.42, 1),
        bearFurMat
      );
      cranium.scale.set(1.16, 0.98, 0.95);

      const foreheadPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.18, 0.36),
        bearLightFurMat
      );
      foreheadPlate.position.set(0, 0.19, 0.08);
      foreheadPlate.rotation.x = 0.22;

      // Wide furry side cheek jowls (giving the bear head its iconic wide pentagonal silhouette in `FRONT` & `HEAD`)
      for (const side of [-1, 1]) {
        const cheekJowl = new THREE.Mesh(
          new THREE.ConeGeometry(0.24, 0.38, 5),
          bearFurMat
        );
        cheekJowl.position.set(side * 0.31, -0.06, 0.02);
        cheekJowl.rotation.z = side * 0.65;
        cheekJowl.rotation.x = 0.15;

        // Cupped Round Bear Ears (`уши медведя`)
        const earOuter = new THREE.Mesh(
          new THREE.CylinderGeometry(0.115, 0.095, 0.085, 7),
          bearFurMat
        );
        earOuter.rotation.x = Math.PI / 2;
        earOuter.rotation.z = -side * 0.32;
        earOuter.position.set(side * 0.31, 0.31, -0.04);

        const earInner = new THREE.Mesh(
          new THREE.CylinderGeometry(0.068, 0.058, 0.09, 6),
          bearDarkFurMat
        );
        earInner.rotation.x = Math.PI / 2;
        earInner.rotation.z = -side * 0.32;
        earInner.position.set(side * 0.31, 0.305, -0.028);

        // Prominent Brow Ridge + High-Contrast Visible Bear Eyes (`Медведь добавь глаза визуально их не видно`)
        // Positioned clearly outside the cranium (`z = 0.378..0.422`) with dark socket, amber-gold iris, dark pupil & specular glint!
        const brow = new THREE.Mesh(
          new THREE.BoxGeometry(0.165, 0.062, 0.14),
          bearDarkFurMat
        );
        brow.position.set(side * 0.175, 0.145, 0.355);
        brow.rotation.z = -side * 0.22;
        brow.rotation.y = side * 0.22;

        const eyeSocket = new THREE.Mesh(
          new THREE.BoxGeometry(0.115, 0.078, 0.065),
          nostrilDarkMat
        );
        eyeSocket.position.set(side * 0.175, 0.088, 0.382);
        eyeSocket.rotation.z = -side * 0.16;
        eyeSocket.rotation.y = side * 0.26;

        const eyeIrisMat = new THREE.MeshStandardMaterial({
          color: 0xffb703,
          emissive: 0xd97706,
          emissiveIntensity: 0.65,
          roughness: 0.22,
        });
        const eye = new THREE.Mesh(
          new THREE.BoxGeometry(0.092, 0.056, 0.055),
          eyeIrisMat
        );
        eye.position.set(side * 0.176, 0.088, 0.398);
        eye.rotation.z = -side * 0.16;
        eye.rotation.y = side * 0.26;

        const eyePupil = new THREE.Mesh(
          new THREE.BoxGeometry(0.048, 0.046, 0.042),
          eyeMat
        );
        eyePupil.position.set(side * 0.174, 0.088, 0.414);
        eyePupil.rotation.z = -side * 0.16;
        eyePupil.rotation.y = side * 0.26;

        const eyeGlint = new THREE.Mesh(
          new THREE.SphereGeometry(0.014, 6, 6),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        eyeGlint.position.set(side * 0.162, 0.102, 0.432);

        headGroup.add(cheekJowl, earOuter, earInner, brow, eyeSocket, eye, eyePupil, eyeGlint);
      }

      // Tapered Light Sandy-Tan Muzzle (`морда медведя` — 4-sided bevelled frustum prism matching `HEAD` & `3/4 VIEW`)
      const muzzleUpper = new THREE.Mesh(
        new THREE.CylinderGeometry(0.165, 0.255, 0.42, 4),
        muzzleMat
      );
      muzzleUpper.rotation.x = Math.PI / 2 + 0.08;
      muzzleUpper.rotation.y = Math.PI / 4;
      muzzleUpper.scale.set(1.12, 1.0, 0.94);
      muzzleUpper.position.set(0, -0.08, 0.34);

      const muzzleBridge = new THREE.Mesh(
        new THREE.BoxGeometry(0.21, 0.11, 0.38),
        muzzleMat
      );
      muzzleBridge.position.set(0, 0.01, 0.34);
      muzzleBridge.rotation.x = 0.16;

      const lowerJaw = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.1, 0.34),
        muzzleMat
      );
      lowerJaw.position.set(0, -0.21, 0.29);

      const mouthLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.026, 0.33),
        noseMat
      );
      mouthLine.position.set(0, -0.155, 0.31);

      // Sculpted Polygonal Bear Nose (`нос медведя` — wide dark nose pad + tapered lower septum + 2 nostrils + philtrum line!)
      const nosePadTop = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.095, 0.1),
        noseMat
      );
      nosePadTop.position.set(0, -0.025, 0.535);
      nosePadTop.rotation.x = 0.12;

      const nosePadBottom = new THREE.Mesh(
        new THREE.ConeGeometry(0.095, 0.085, 4),
        noseMat
      );
      nosePadBottom.rotation.x = Math.PI;
      nosePadBottom.rotation.y = Math.PI / 4;
      nosePadBottom.scale.set(1.15, 1.0, 0.72);
      nosePadBottom.position.set(0, -0.085, 0.535);

      const philtrumLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, 0.09, 0.03),
        noseMat
      );
      philtrumLine.position.set(0, -0.115, 0.535);

      for (const side of [-1, 1]) {
        const nostril = new THREE.Mesh(
          new THREE.SphereGeometry(0.026, 6, 6),
          nostrilDarkMat
        );
        nostril.scale.set(0.85, 1.15, 0.7);
        nostril.position.set(side * 0.056, -0.03, 0.576);
        headGroup.add(nostril);
      }

      headGroup.add(
        cranium,
        foreheadPlate,
        muzzleUpper,
        muzzleBridge,
        lowerJaw,
        mouthLine,
        nosePadTop,
        nosePadBottom,
        philtrumLine
      );
      animParts.weaponOrTail = headGroup;

      // 3. Four Muscular Faceted Plantigrade Bear Legs & Wide Paws with 4 Curved Claws Each (`CLAW` callout)
      for (const side of [-1, 1]) {
        // Front Leg + Paw + 4 Claws
        const fShoulder = new THREE.Mesh(
          new THREE.CylinderGeometry(0.25, 0.19, 0.56, 6),
          bearFurMat
        );
        fShoulder.position.set(side * 0.37, 0.74, 0.45);
        fShoulder.rotation.x = 0.08;
        fShoulder.rotation.z = side * 0.04;

        const fForearm = new THREE.Mesh(
          new THREE.CylinderGeometry(0.19, 0.16, 0.48, 6),
          bearFurMat
        );
        fForearm.position.set(side * 0.38, 0.34, 0.47);

        const fPaw = new THREE.Mesh(
          new THREE.BoxGeometry(0.3, 0.13, 0.36),
          bearDarkFurMat
        );
        fPaw.position.set(side * 0.38, 0.065, 0.54);

        const fPawTop = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.1, 0.26),
          bearFurMat
        );
        fPawTop.position.set(side * 0.38, 0.12, 0.52);
        fPawTop.rotation.x = 0.18;

        for (const cx of [-0.096, -0.032, 0.032, 0.096]) {
          const fClaw = new THREE.Mesh(
            new THREE.ConeGeometry(0.025, 0.13, 4),
            clawMat
          );
          fClaw.rotation.x = Math.PI / 2 + 0.32;
          fClaw.position.set(side * 0.38 + cx, 0.045, 0.75);
          bodyGroup.add(fClaw);
        }

        // Hind Leg + Paw + 4 Claws
        const hThigh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.27, 0.19, 0.58, 6),
          bearFurMat
        );
        hThigh.position.set(side * 0.39, 0.74, -0.48);
        hThigh.rotation.x = -0.16;
        hThigh.rotation.z = side * 0.04;

        const hShin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.19, 0.155, 0.48, 6),
          bearFurMat
        );
        hShin.position.set(side * 0.39, 0.34, -0.54);
        hShin.rotation.x = 0.1;

        const hPaw = new THREE.Mesh(
          new THREE.BoxGeometry(0.3, 0.13, 0.38),
          bearDarkFurMat
        );
        hPaw.position.set(side * 0.39, 0.065, -0.46);

        const hPawTop = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.1, 0.28),
          bearFurMat
        );
        hPawTop.position.set(side * 0.39, 0.12, -0.48);
        hPawTop.rotation.x = 0.18;

        for (const cx of [-0.096, -0.032, 0.032, 0.096]) {
          const hClaw = new THREE.Mesh(
            new THREE.ConeGeometry(0.025, 0.13, 4),
            clawMat
          );
          hClaw.rotation.x = Math.PI / 2 + 0.32;
          hClaw.position.set(side * 0.39 + cx, 0.045, -0.24);
          bodyGroup.add(hClaw);
        }

        bodyGroup.add(
          fShoulder,
          fForearm,
          fPaw,
          fPawTop,
          hThigh,
          hShin,
          hPaw,
          hPawTop
        );
      }

      bodyGroup.add(
        ribcage,
        shoulderHump,
        backRidge,
        hindquarters,
        deepChest,
        underbelly,
        stubTail,
        headGroup
      );
      group.add(bodyGroup);
    } else if (archetype === 'skeleton_archer') {
      // STAGE 5 MOB: Скелет-Лучник (`skeleton_archer`) — Reference Sheet Top Row:
      // Aged bone-ivory skeleton with dark hollow recessed eye sockets & nasal cavity, exposed vertebral spine & curved ribcage,
      // tattered brown leather loincloth with dark belt, diagonal chest leather strap, back quiver with feathered arrows,
      // articulated skeletal limbs & feet, and carved wooden recurve bow with nocked arrow!
      const boneMat = new THREE.MeshStandardMaterial({
        color: 0xd9cfb8,
        roughness: 0.56,
        metalness: 0.06,
        flatShading: true,
      });
      const boneShadeMat = new THREE.MeshStandardMaterial({
        color: 0xb8ab90,
        roughness: 0.68,
        metalness: 0.05,
        flatShading: true,
      });
      const socketDarkMat = new THREE.MeshStandardMaterial({
        color: 0x171412,
        roughness: 0.95,
      });
      const leatherMat = new THREE.MeshStandardMaterial({
        color: 0x5c4033,
        roughness: 0.82,
        flatShading: true,
      });
      const darkStrapMat = new THREE.MeshStandardMaterial({
        color: 0x3b261d,
        roughness: 0.78,
        flatShading: true,
      });
      const bowWoodMat = new THREE.MeshStandardMaterial({
        color: 0x78553a,
        roughness: 0.62,
        metalness: 0.08,
        flatShading: true,
      });
      const arrowIronMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.36,
        metalness: 0.72,
        flatShading: true,
      });
      const stringMat = new THREE.MeshStandardMaterial({
        color: 0xd6d3d1,
        roughness: 0.5,
      });

      // Articulated Skeletal Legs (Femur + Knee Joint + Tibia + Skeletal Foot)
      for (const side of [-1, 1]) {
        const legGroup = new THREE.Group();
        const femur = new THREE.Mesh(
          new THREE.CylinderGeometry(0.068, 0.052, 0.52, 6),
          boneMat
        );
        femur.position.set(side * 0.21, 0.82, 0);
        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), boneShadeMat);
        knee.position.set(side * 0.21, 0.54, 0.02);
        const tibia = new THREE.Mesh(
          new THREE.CylinderGeometry(0.056, 0.044, 0.5, 6),
          boneMat
        );
        tibia.position.set(side * 0.21, 0.28, 0);
        const foot = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.068, 0.3),
          boneMat
        );
        foot.position.set(side * 0.22, 0.035, 0.08);
        foot.rotation.y = side * 0.12;
        legGroup.add(femur, knee, tibia, foot);
        group.add(legGroup);
      }

      // Iliac Pelvis + Leather Waist Belt + Tattered Brown Leather Loincloth (Front & Back Jagged Flaps)
      const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.28), boneMat);
      pelvis.position.set(0, 1.08, 0);
      const waistBelt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.26, 0.085, 8),
        darkStrapMat
      );
      waistBelt.scale.set(1.08, 1.0, 0.72);
      waistBelt.position.set(0, 1.11, 0);

      const loinclothGroup = new THREE.Group();
      for (const zSide of [-1, 1]) {
        for (let f = -1; f <= 1; f++) {
          const flap = new THREE.Mesh(
            new THREE.ConeGeometry(0.11, 0.36 - Math.abs(f) * 0.06, 4),
            leatherMat
          );
          flap.rotation.x = Math.PI + zSide * 0.08;
          flap.rotation.y = Math.PI / 4;
          flap.scale.set(1.15, 1.0, 0.35);
          flap.position.set(f * 0.13, 0.91, zSide * 0.16);
          loinclothGroup.add(flap);
        }
      }

      // Segmented Vertebral Spine + Open Ribcage with Individual Curved Ribs & Sternum
      const spine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.062, 0.054, 0.94, 6),
        boneShadeMat
      );
      spine.position.set(0, 1.54, -0.07);
      const ribcageGroup = new THREE.Group();
      for (let v = 0; v < 6; v++) {
        const vertebra = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.07, 0.12),
          boneMat
        );
        vertebra.position.set(0, 1.18 + v * 0.13, -0.08);
        ribcageGroup.add(vertebra);
      }

      const sternum = new THREE.Mesh(
        new THREE.BoxGeometry(0.095, 0.44, 0.065),
        boneMat
      );
      sternum.position.set(0, 1.67, 0.16);
      ribcageGroup.add(sternum);

      for (let r = 0; r < 4; r++) {
        const ribRadius = 0.25 - r * 0.018;
        const ribY = 1.82 - r * 0.11;
        const ribArc = new THREE.Mesh(
          new THREE.TorusGeometry(ribRadius, 0.032, 5, 10, Math.PI * 1.48),
          boneMat
        );
        ribArc.rotation.x = Math.PI / 2 + 0.12;
        ribArc.rotation.z = -Math.PI * 0.24;
        ribArc.scale.set(1.12, 0.78, 1.0);
        ribArc.position.set(0, ribY, 0.01);
        ribcageGroup.add(ribArc);
      }

      // Collarbones (Clavicles) & Shoulder Blades (Scapulae)
      for (const side of [-1, 1]) {
        const clavicle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.032, 0.34, 5),
          boneMat
        );
        clavicle.rotation.z = Math.PI / 2 - side * 0.14;
        clavicle.position.set(side * 0.17, 1.93, 0.08);
        const scapula = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.24, 0.045),
          boneShadeMat
        );
        scapula.position.set(side * 0.16, 1.78, -0.14);
        scapula.rotation.z = side * 0.15;
        ribcageGroup.add(clavicle, scapula);
      }

      // Diagonal Brown Leather Chest Strap & Cylindrical Back Quiver with Feathered Arrows
      const chestStrap = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.78, 0.34),
        leatherMat
      );
      chestStrap.position.set(0.02, 1.66, 0.01);
      chestStrap.rotation.z = 0.62;

      const quiverGroup = new THREE.Group();
      quiverGroup.position.set(0.14, 1.72, -0.23);
      quiverGroup.rotation.z = -0.42;
      quiverGroup.rotation.x = -0.08;
      const quiverTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.115, 0.095, 0.76, 8),
        leatherMat
      );
      const quiverRim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.125, 0.12, 0.07, 8),
        darkStrapMat
      );
      quiverRim.position.y = 0.36;
      quiverGroup.add(quiverTube, quiverRim);

      // 4 Feathered Arrows protruding from top of quiver behind right shoulder
      const arrowOffsets = [
        [-0.035, 0.02],
        [0.035, 0.02],
        [0, -0.035],
        [0.02, 0.04],
      ];
      for (const [ax, az] of arrowOffsets) {
        const qShaft = new THREE.Mesh(
          new THREE.CylinderGeometry(0.014, 0.014, 0.42, 5),
          bowWoodMat
        );
        qShaft.position.set(ax, 0.48, az);
        const qFeather = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, 0.12, 0.016),
          leatherMat
        );
        qFeather.position.set(ax, 0.64, az);
        quiverGroup.add(qShaft, qFeather);
      }

      // Sculpted Skull with Recessed Dark Hollow Eye Sockets, Triangular Nasal Cavity & Toothed Jaw
      const skullGroup = new THREE.Group();
      skullGroup.position.set(0, 2.24, 0.02);
      const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.235, 8, 8), boneMat);
      cranium.scale.set(0.96, 1.04, 1.08);
      cranium.position.set(0, 0.05, -0.02);

      const cheekbones = new THREE.Mesh(
        new THREE.BoxGeometry(0.33, 0.12, 0.21),
        boneMat
      );
      cheekbones.position.set(0, -0.02, 0.09);

      const jaw = new THREE.Mesh(
        new THREE.BoxGeometry(0.23, 0.14, 0.21),
        boneShadeMat
      );
      jaw.position.set(0, -0.15, 0.08);

      const teethGroove = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.028, 0.04),
        socketDarkMat
      );
      teethGroove.position.set(0, -0.12, 0.175);

      const nasalCavity = new THREE.Mesh(
        new THREE.ConeGeometry(0.042, 0.085, 3),
        socketDarkMat
      );
      nasalCavity.position.set(0, -0.05, 0.195);
      nasalCavity.rotation.x = 0.15;

      for (const side of [-1, 1]) {
        const eyeSocket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.066, 0.056, 0.08, 7),
          socketDarkMat
        );
        eyeSocket.rotation.x = Math.PI / 2;
        eyeSocket.position.set(side * 0.088, 0.02, 0.175);
        skullGroup.add(eyeSocket);
      }
      skullGroup.add(cranium, cheekbones, jaw, teethGroove, nasalCavity);

      // Articulated Skeletal Arms (Left Arm holds the bow forward; Right Arm draws the string)
      const rightArmGroup = new THREE.Group();
      rightArmGroup.position.set(-0.34, 1.9, 0);
      const rHumerus = new THREE.Mesh(
        new THREE.CylinderGeometry(0.048, 0.04, 0.44, 6),
        boneMat
      );
      rHumerus.position.set(-0.1, -0.16, 0.12);
      rHumerus.rotation.z = -0.45;
      rHumerus.rotation.x = -0.5;
      const rForearm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.034, 0.42, 6),
        boneMat
      );
      rForearm.position.set(-0.08, -0.28, 0.36);
      rForearm.rotation.x = -1.1;
      rForearm.rotation.z = 0.25;
      rightArmGroup.add(rHumerus, rForearm);

      // Left Arm & Carved Wooden Recurve Bow (`animParts.weaponOrTail`)
      const bowGroup = new THREE.Group();
      bowGroup.position.set(0.36, 1.64, 0.48);

      // Left skeletal arm extending into the bow grip
      const lHumerus = new THREE.Mesh(
        new THREE.CylinderGeometry(0.048, 0.04, 0.46, 6),
        boneMat
      );
      lHumerus.position.set(-0.04, 0.18, -0.34);
      lHumerus.rotation.x = Math.PI / 2 - 0.25;
      const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.11), boneShadeMat);
      lHand.position.set(0, 0, -0.04);

      // Central dark leather bow grip + faceted upper & lower wooden limbs (matching reference diagram!)
      const bowGrip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.34, 6),
        darkStrapMat
      );
      for (const vSign of [-1, 1]) {
        const innerLimb = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, 0.46, 0.085),
          bowWoodMat
        );
        innerLimb.position.set(0, vSign * 0.35, -0.04);
        innerLimb.rotation.x = -vSign * 0.24;

        const outerLimb = new THREE.Mesh(
          new THREE.ConeGeometry(0.045, 0.48, 5),
          bowWoodMat
        );
        outerLimb.position.set(0, vSign * 0.74, -0.18);
        outerLimb.rotation.x = vSign > 0 ? -0.48 : Math.PI + 0.48;
        bowGroup.add(innerLimb, outerLimb);
      }

      // Taut Bowstring + Nocked Feathered Arrow
      const bowString = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 1.72, 4),
        stringMat
      );
      bowString.position.set(0, 0, -0.32);

      const nockedShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.78, 6),
        bowWoodMat
      );
      nockedShaft.rotation.x = Math.PI / 2;
      nockedShaft.position.set(0, 0, 0.06);

      const nockedTip = new THREE.Mesh(
        new THREE.ConeGeometry(0.048, 0.16, 4),
        arrowIronMat
      );
      nockedTip.rotation.x = Math.PI / 2;
      nockedTip.position.set(0, 0, 0.48);

      const nockedFeather = new THREE.Mesh(
        new THREE.BoxGeometry(0.065, 0.08, 0.14),
        leatherMat
      );
      nockedFeather.position.set(0, 0, -0.26);

      bowGroup.add(
        lHumerus,
        lHand,
        bowGrip,
        bowString,
        nockedShaft,
        nockedTip,
        nockedFeather
      );
      animParts.weaponOrTail = bowGroup;

      group.add(
        pelvis,
        waistBelt,
        loinclothGroup,
        spine,
        ribcageGroup,
        chestStrap,
        quiverGroup,
        skullGroup,
        rightArmGroup,
        bowGroup
      );
    } else if (archetype === 'skeleton_hammer_shield') {
      // STAGE 5 MOB: Скелет с Молотом и Щитом (`skeleton_hammer_shield`) — Reference Sheet Bottom Row:
      // Aged bone-ivory skeleton wearing a Rusted Iron Barbute/Nasal Helmet, Weathered Rusted Iron Cuirass (Breastplate),
      // Asymmetric Left Shoulder Pauldron, Leather Belt with Metal Buckle + Jagged Chainmail Skirt,
      // Heavy Double-Headed War Hammer in Right Hand (`animParts.weaponOrTail`), and Round Wooden Plank Shield with Iron Rim & Boss in Left Hand (`animParts.haloOrCore`)!
      const boneMat = new THREE.MeshStandardMaterial({
        color: 0xd9cfb8,
        roughness: 0.56,
        metalness: 0.06,
        flatShading: true,
      });
      const boneShadeMat = new THREE.MeshStandardMaterial({
        color: 0xb8ab90,
        roughness: 0.68,
        metalness: 0.05,
        flatShading: true,
      });
      const socketDarkMat = new THREE.MeshStandardMaterial({
        color: 0x171412,
        roughness: 0.95,
      });
      const weatheredIronMat = new THREE.MeshStandardMaterial({
        color: 0x57534e,
        roughness: 0.5,
        metalness: 0.64,
        flatShading: true,
      });
      const darkIronMat = new THREE.MeshStandardMaterial({
        color: 0x3f3b37,
        roughness: 0.46,
        metalness: 0.72,
        flatShading: true,
      });
      const rustPatinaMat = new THREE.MeshStandardMaterial({
        color: 0x9a3412,
        roughness: 0.82,
        metalness: 0.22,
        flatShading: true,
      });
      const chainmailMat = new THREE.MeshStandardMaterial({
        color: 0x78716c,
        roughness: 0.48,
        metalness: 0.68,
        flatShading: true,
      });
      const leatherBeltMat = new THREE.MeshStandardMaterial({
        color: 0x5c4033,
        roughness: 0.78,
        flatShading: true,
      });
      const woodPlankMat = new THREE.MeshStandardMaterial({
        color: 0x6d4c41,
        roughness: 0.68,
        flatShading: true,
      });
      const bossSilverMat = new THREE.MeshStandardMaterial({
        color: 0xa8a29e,
        roughness: 0.34,
        metalness: 0.78,
        flatShading: true,
      });

      // Exposed Skeletal Legs & Skeletal Feet (matching reference bottom row!)
      for (const side of [-1, 1]) {
        const legGroup = new THREE.Group();
        const femur = new THREE.Mesh(
          new THREE.CylinderGeometry(0.075, 0.058, 0.54, 6),
          boneMat
        );
        femur.position.set(side * 0.23, 0.84, 0);
        const knee = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), boneShadeMat);
        knee.position.set(side * 0.23, 0.56, 0.02);
        const tibia = new THREE.Mesh(
          new THREE.CylinderGeometry(0.062, 0.048, 0.52, 6),
          boneMat
        );
        tibia.position.set(side * 0.23, 0.29, 0);
        const foot = new THREE.Mesh(
          new THREE.BoxGeometry(0.15, 0.072, 0.32),
          boneMat
        );
        foot.position.set(side * 0.24, 0.036, 0.09);
        foot.rotation.y = side * 0.12;
        legGroup.add(femur, knee, tibia, foot);
        group.add(legGroup);
      }

      // Jagged Grey Chainmail Skirt + Brown Leather Belt with Silver Buckle
      const skirtGroup = new THREE.Group();
      const chainSkirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.31, 0.36, 0.32, 8),
        chainmailMat
      );
      chainSkirt.scale.set(1.08, 1.0, 0.78);
      chainSkirt.position.set(0, 0.98, 0);
      skirtGroup.add(chainSkirt);

      // Jagged triangular chainmail hem points around the lower edge
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2 + 0.2;
        const hemTip = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, 0.22, 4),
          chainmailMat
        );
        hemTip.rotation.x = Math.PI;
        hemTip.position.set(Math.cos(ang) * 0.32, 0.78, Math.sin(ang) * 0.24);
        skirtGroup.add(hemTip);
      }

      const leatherBelt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.095, 8),
        leatherBeltMat
      );
      leatherBelt.scale.set(1.08, 1.0, 0.78);
      leatherBelt.position.set(0, 1.13, 0);

      const beltBuckle = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.11, 0.05),
        bossSilverMat
      );
      beltBuckle.position.set(0, 1.13, 0.26);
      skirtGroup.add(leatherBelt, beltBuckle);

      // Exposed Lumbar Spine & Lower Ribs between the Belt and the Cuirass
      const lumbarSpine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.068, 0.42, 6),
        boneShadeMat
      );
      lumbarSpine.position.set(0, 1.28, -0.04);
      for (let v = 0; v < 3; v++) {
        const disc = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.055, 0.14), boneMat);
        disc.position.set(0, 1.2 + v * 0.08, -0.04);
        group.add(disc);
      }

      // Weathered Rusted Iron Cuirass (Breastplate & Backplate) with Rust Patina Patches
      const cuirassGroup = new THREE.Group();
      const cuirassBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.39, 0.31, 0.64, 8),
        weatheredIronMat
      );
      cuirassBody.scale.set(1.12, 1.0, 0.76);
      cuirassBody.position.set(0, 1.68, 0);

      const chestPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.48, 0.32),
        weatheredIronMat
      );
      chestPlate.position.set(0, 1.72, 0.06);

      // Visible orange-brown rust patches on front & back of the iron cuirass
      const rustFront1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.18, 0.025),
        rustPatinaMat
      );
      rustFront1.position.set(-0.11, 1.75, 0.225);
      rustFront1.rotation.z = 0.22;

      const rustFront2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.24, 0.025),
        rustPatinaMat
      );
      rustFront2.position.set(0.12, 1.62, 0.225);
      rustFront2.rotation.z = -0.18;

      const rustBack = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.26, 0.025),
        rustPatinaMat
      );
      rustBack.position.set(0.04, 1.7, -0.225);
      rustBack.rotation.z = 0.3;

      // Asymmetric Left Shoulder Pauldron (`наплечник на плече со стороны щита`) + Right Bare Shoulder Collarbone
      const leftPauldronGroup = new THREE.Group();
      leftPauldronGroup.position.set(0.46, 1.94, 0);
      const pauldronMain = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.24, 0),
        weatheredIronMat
      );
      pauldronMain.scale.set(1.18, 0.88, 1.12);
      const pauldronLower = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.12, 0.34),
        darkIronMat
      );
      pauldronLower.position.set(0.06, -0.12, 0);
      pauldronLower.rotation.z = -0.25;
      const pauldronRust = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.14, 0.22),
        rustPatinaMat
      );
      pauldronRust.position.set(0.04, 0.08, 0.05);
      leftPauldronGroup.add(pauldronMain, pauldronLower, pauldronRust);

      const rightClavicle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038, 0.038, 0.28, 5),
        boneMat
      );
      rightClavicle.rotation.z = Math.PI / 2 + 0.15;
      rightClavicle.position.set(-0.34, 1.94, 0.04);

      cuirassGroup.add(
        cuirassBody,
        chestPlate,
        rustFront1,
        rustFront2,
        rustBack,
        leftPauldronGroup,
        rightClavicle
      );

      // Skull + Rusted Iron Barbute / Nasal Helmet (`шлем с наносником и ржавчиной`)
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 2.32, 0.02);

      const skullFace = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.26, 0.26),
        boneMat
      );
      skullFace.position.set(0, -0.04, 0.04);

      const jawBone = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.13, 0.22),
        boneShadeMat
      );
      jawBone.position.set(0, -0.18, 0.06);

      const teethLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.026, 0.04),
        socketDarkMat
      );
      teethLine.position.set(0, -0.14, 0.165);

      const nasalHole = new THREE.Mesh(
        new THREE.ConeGeometry(0.04, 0.08, 3),
        socketDarkMat
      );
      nasalHole.position.set(0, -0.06, 0.178);

      for (const side of [-1, 1]) {
        const socket = new THREE.Mesh(
          new THREE.CylinderGeometry(0.064, 0.054, 0.08, 7),
          socketDarkMat
        );
        socket.rotation.x = Math.PI / 2;
        socket.position.set(side * 0.09, 0.01, 0.165);
        headGroup.add(socket);
      }

      // Iron Barbute Dome + Cheek Guards + Central Nasal Guard Bar + Rust Patch
      const helmDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.265, 8, 7),
        weatheredIronMat
      );
      helmDome.scale.set(0.98, 1.06, 1.08);
      helmDome.position.set(0, 0.09, -0.01);

      const helmBackSkirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.27, 0.28, 7, 1, false, Math.PI * 0.65, Math.PI * 1.7),
        weatheredIronMat
      );
      helmBackSkirt.position.set(0, -0.04, -0.02);

      const helmBrow = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.08, 0.28),
        darkIronMat
      );
      helmBrow.position.set(0, 0.09, 0.08);

      const nasalGuard = new THREE.Mesh(
        new THREE.BoxGeometry(0.052, 0.16, 0.055),
        darkIronMat
      );
      nasalGuard.position.set(0, 0.01, 0.21);

      for (const side of [-1, 1]) {
        const cheekGuard = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, 0.24, 0.22),
          weatheredIronMat
        );
        cheekGuard.position.set(side * 0.18, -0.04, 0.05);
        headGroup.add(cheekGuard);
      }

      const helmRust = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.18, 0.22),
        rustPatinaMat
      );
      helmRust.position.set(-0.06, 0.16, 0.02);

      headGroup.add(
        skullFace,
        jawBone,
        teethLine,
        nasalHole,
        helmDome,
        helmBackSkirt,
        helmBrow,
        nasalGuard,
        helmRust
      );

      // Right Skeletal Arm + Heavy Double-Headed War Hammer (`animParts.weaponOrTail`)
      const hammerGroup = new THREE.Group();
      hammerGroup.position.set(-0.56, 1.54, 0.26);

      // Skeletal Right Arm holding the hammer shaft
      const rArmUpper = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.044, 0.46, 6),
        boneMat
      );
      rArmUpper.position.set(0.14, 0.26, -0.18);
      rArmUpper.rotation.z = -0.35;
      rArmUpper.rotation.x = 0.35;
      const rArmFore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.038, 0.42, 6),
        boneMat
      );
      rArmFore.position.set(0.05, 0.06, -0.06);
      rArmFore.rotation.x = Math.PI / 2 - 0.35;
      const rBonyHand = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.11, 0.12),
        boneShadeMat
      );

      // Wooden Hammer Handle + Leather Grip Wrap + Iron Pommel + Double-Faced Bevelled Iron Head
      const hammerPivot = new THREE.Group();
      hammerPivot.rotation.x = 0.42;
      hammerPivot.rotation.z = 0.28;

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.046, 1.55, 7),
        woodPlankMat
      );
      shaft.position.set(0, 0.32, 0);

      const leatherGrip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.058, 0.054, 0.52, 7),
        leatherBeltMat
      );
      leatherGrip.position.set(0, -0.12, 0);

      const pommel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.062, 0.09, 7),
        darkIronMat
      );
      pommel.position.set(0, -0.45, 0);

      // Central Iron Collar + Two Flared Bevelled Striking Faces (matching reference hammer diagram!)
      const headCenter = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.34, 0.34),
        darkIronMat
      );
      headCenter.position.set(0, 0.96, 0);

      const topSpike = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.09, 0.14, 6),
        weatheredIronMat
      );
      topSpike.position.set(0, 1.17, 0);

      for (const zDir of [-1, 1]) {
        const strikingFace = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.19, 0.38, 4),
          weatheredIronMat
        );
        strikingFace.rotation.x = (zDir * Math.PI) / 2;
        strikingFace.rotation.y = Math.PI / 4;
        strikingFace.position.set(0, 0.96, zDir * 0.32);

        const faceRust = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.16, 0.04),
          rustPatinaMat
        );
        faceRust.position.set(0.05 * zDir, 0.98, zDir * 0.49);
        hammerPivot.add(strikingFace, faceRust);
      }

      hammerPivot.add(shaft, leatherGrip, pommel, headCenter, topSpike);
      hammerGroup.add(rArmUpper, rArmFore, rBonyHand, hammerPivot);
      animParts.weaponOrTail = hammerGroup;

      // Left Skeletal Arm + Round Wooden Plank Shield with Riveted Iron Rim & Central Boss (`animParts.haloOrCore`)
      const shieldGroup = new THREE.Group();
      shieldGroup.position.set(0.58, 1.44, 0.44);
      shieldGroup.rotation.y = -0.28;

      const lArmUpper = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.042, 0.44, 6),
        boneMat
      );
      lArmUpper.position.set(-0.12, 0.3, -0.32);
      lArmUpper.rotation.x = 0.55;
      lArmUpper.rotation.z = 0.25;

      // Round Wooden Plank Disc
      const shieldBoard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.58, 0.08, 12),
        woodPlankMat
      );
      shieldBoard.rotation.x = Math.PI / 2;

      // Vertical Plank Seam Grooves (so vertical wooden boards are clearly readable!)
      for (const seamX of [-0.28, -0.09, 0.09, 0.28]) {
        const plankH = Math.sqrt(Math.max(0.05, 0.56 * 0.56 - seamX * seamX)) * 1.92;
        const seam = new THREE.Mesh(
          new THREE.BoxGeometry(0.018, plankH, 0.09),
          socketDarkMat
        );
        seam.position.set(seamX, 0, 0);
        shieldGroup.add(seam);
      }

      // Thick Faceted Iron Rim + 8 Perimeter Rivets
      const shieldRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.068, 6, 12),
        weatheredIronMat
      );
      for (let r = 0; r < 8; r++) {
        const rAng = (r / 8) * Math.PI * 2;
        const rivet = new THREE.Mesh(
          new THREE.SphereGeometry(0.026, 5, 5),
          bossSilverMat
        );
        rivet.position.set(Math.cos(rAng) * 0.55, Math.sin(rAng) * 0.55, 0.055);
        shieldGroup.add(rivet);
      }

      // Raised Central Metal Boss (`Умбон щита`)
      const shieldBoss = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.19, 0.11, 8),
        bossSilverMat
      );
      shieldBoss.rotation.x = Math.PI / 2;
      shieldBoss.position.set(0, 0, 0.065);

      const bossCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 7, 6),
        bossSilverMat
      );
      bossCap.scale.set(1, 1, 0.55);
      bossCap.position.set(0, 0, 0.11);

      shieldGroup.add(lArmUpper, shieldBoard, shieldRim, shieldBoss, bossCap);
      animParts.haloOrCore = shieldGroup;

      group.add(
        skirtGroup,
        lumbarSpine,
        cuirassGroup,
        headGroup,
        hammerGroup,
        shieldGroup
      );
    } else if (isStage5WormBossArchetype(archetype)) {
      // STAGE 5 GIANT SPLITTING WORM BOSS (`Древний Червь Катакомб`) — 3 Phases per Reference Image (`/public/assets/aistudio/image_13a5a342.png`)!
      // - Horizontal crawling/lunging S-curve posture ("Сделай червей немного более горизонтально. Они слишком высокие получились по размеру нормально но этот размер должен быть более горизонтально")
      // - Static non-spinning open maw with large, high-contrast ivory-white conical teeth & 4 outer mandibles ("у червя крутится круг во рту в всех стадиях. Сделай как на референсе чтоб было типа рта без кручений. и зубы чтоб было лучше видно")
      const isP1 = archetype === 'boss_worm_5_p1';
      const isP2 = archetype === 'boss_worm_5_p2_fire' || archetype === 'boss_worm_5_p2_melee';
      const wormScale = isP1 ? 1.62 : isP2 ? 1.14 : 0.78;

      const wormGroup = new THREE.Group();
      wormGroup.scale.setScalar(wormScale);

      const primaryHex = isP1
        ? 0x312e81
        : archetype === 'boss_worm_5_p2_fire'
        ? 0xea580c
        : archetype === 'boss_worm_5_p2_melee'
        ? 0xc2410c
        : archetype === 'boss_worm_5_p3_leech'
        ? 0xf59e0b
        : 0xfacc15;
      const ridgeHex = isP1 ? 0x64748b : isP2 ? 0x38bdf8 : 0xfef08a;
      const glowHex = isP1
        ? 0xf97316
        : archetype === 'boss_worm_5_p3_leech'
        ? 0xef4444
        : 0xfde047;

      const chitinMat = new THREE.MeshStandardMaterial({
        color: primaryHex,
        roughness: 0.35,
        metalness: 0.52,
        flatShading: true,
      });
      const bellyMat = new THREE.MeshStandardMaterial({
        color: isP1 ? 0x4c1d95 : isP2 ? 0x7c2d12 : 0xb45309,
        roughness: 0.55,
        metalness: 0.25,
        flatShading: true,
      });
      const ridgeMat = new THREE.MeshStandardMaterial({
        color: ridgeHex,
        roughness: 0.28,
        metalness: 0.68,
        flatShading: true,
      });
      const glowMat = new THREE.MeshStandardMaterial({
        color: glowHex,
        emissive: glowHex,
        emissiveIntensity: 1.9,
        roughness: 0.15,
      });
      // High-contrast bright ivory-white tooth material with subtle self-illumination so every tooth stands out clearly against the dark throat!
      const toothMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfef08a,
        emissiveIntensity: 0.32,
        roughness: 0.18,
        metalness: 0.1,
        flatShading: true,
      });
      const tuskMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        emissive: 0xfef9c3,
        emissiveIntensity: 0.15,
        roughness: 0.25,
        metalness: 0.2,
        flatShading: true,
      });
      const mawGumMat = new THREE.MeshStandardMaterial({
        color: 0x6b1126,
        roughness: 0.65,
        flatShading: true,
      });
      const mawDeepThroatMat = new THREE.MeshBasicMaterial({
        color: 0x07030a,
      });

      // Build 8 articulated segments in a low, long HORIZONTAL S-curve along the Z axis (from z = -2.45 tail to z = +1.35 head, peaking at y = 1.48 instead of towering vertically at y = 3.0+)
      const segPositions: Array<{ y: number; z: number; r: number; pitch: number }> = [
        { y: 0.32, z: -2.45, r: 0.52, pitch: 0.95 },
        { y: 0.48, z: -1.95, r: 0.65, pitch: 1.08 },
        { y: 0.72, z: -1.42, r: 0.76, pitch: 1.18 },
        { y: 0.98, z: -0.88, r: 0.85, pitch: 1.28 },
        { y: 1.24, z: -0.32, r: 0.91, pitch: 1.38 },
        { y: 1.42, z: 0.24, r: 0.95, pitch: 1.48 },
        { y: 1.46, z: 0.80, r: 0.92, pitch: 1.54 },
        { y: 1.38, z: 1.32, r: 0.88, pitch: 1.58 },
      ];

      const tailSwayGroup = new THREE.Group();
      segPositions.forEach((seg, sIdx) => {
        const targetParent = sIdx <= 2 ? tailSwayGroup : wormGroup;
        const segRing = new THREE.Mesh(
          new THREE.CylinderGeometry(seg.r * 0.94, seg.r, 0.68, 10),
          chitinMat
        );
        segRing.position.set(0, seg.y, seg.z);
        segRing.rotation.x = seg.pitch;
        targetParent.add(segRing);

        // Segmented ventral belly plate
        const bellyPlate = new THREE.Mesh(
          new THREE.BoxGeometry(seg.r * 1.18, 0.48, seg.r * 0.85),
          bellyMat
        );
        bellyPlate.position.set(0, seg.y - seg.r * 0.45, seg.z);
        bellyPlate.rotation.x = seg.pitch - Math.PI / 2;
        targetParent.add(bellyPlate);

        // Dorsal armor crest ridge
        const dorsalCrest = new THREE.Mesh(
          new THREE.ConeGeometry(0.16, 0.48, 4),
          ridgeMat
        );
        dorsalCrest.position.set(0, seg.y + seg.r * 0.88, seg.z - 0.08);
        dorsalCrest.rotation.x = -0.38;
        targetParent.add(dorsalCrest);

        // Lateral chitinous spikes + glowing magma pores along the horizontal body
        for (const side of [-1, 1]) {
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 5), ridgeMat);
          spike.position.set(side * (seg.r + 0.14), seg.y + 0.04, seg.z);
          spike.rotation.z = -side * 1.22;
          spike.rotation.y = -side * 0.25;
          targetParent.add(spike);

          const spot = new THREE.Mesh(new THREE.OctahedronGeometry(0.125, 0), glowMat);
          spot.position.set(side * (seg.r * 0.88), seg.y + 0.16, seg.z + 0.12);
          targetParent.add(spot);
        }
      });
      wormGroup.add(tailSwayGroup);
      // Only sway the rear tail segments slightly; NEVER rotate or spin the head or mouth!
      animParts.weaponOrTail = tailSwayGroup;

      // Sculpted Non-Rotating Head & Open Toothed Maw facing forward (+Z) matching reference image!
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.34, 1.72);

      // Outer Armored Head Carapace Hood (Upper & Lower Jaw Cowls)
      const headCarapace = new THREE.Mesh(
        new THREE.CylinderGeometry(0.84, 0.90, 0.62, 10),
        chitinMat
      );
      headCarapace.rotation.x = Math.PI / 2;
      headCarapace.position.set(0, 0.04, -0.08);
      headGroup.add(headCarapace);

      // Deep Pitch-Dark Throat Cavity so the bright ivory teeth have 100% contrast
      const mawCavity = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.42, 0.56, 12),
        mawDeepThroatMat
      );
      mawCavity.rotation.x = Math.PI / 2;
      mawCavity.position.set(0, 0, -0.02);
      headGroup.add(mawCavity);

      // Thick Fleshy/Chitinous Open Mouth Gum Rim (non-spinning!)
      const mawGumRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.68, 0.14, 7, 12),
        mawGumMat
      );
      mawGumRim.position.set(0, 0, 0.20);
      headGroup.add(mawGumRim);

      // 14 Large, Sharp Ivory-White Conical Teeth arranged cleanly around the open jaw rim pointing inward & forward!
      const numTeeth = 14;
      for (let t = 0; t < numTeeth; t++) {
        const ang = (t / numTeeth) * Math.PI * 2;
        const isMajorFang = t % 2 === 0;
        const toothRadius = isMajorFang ? 0.125 : 0.098;
        const toothLen = isMajorFang ? 0.46 : 0.36;
        const tooth = new THREE.Mesh(
          new THREE.ConeGeometry(toothRadius, toothLen, 4),
          toothMat
        );
        // Orient cone tip (+Y) along +Z so `lookAt` points the sharp tip directly toward the center of the open mouth!
        tooth.geometry.rotateX(Math.PI / 2);
        const rimX = Math.cos(ang) * 0.63;
        const rimY = Math.sin(ang) * 0.63;
        tooth.position.set(rimX, rimY, 0.24);
        tooth.lookAt(rimX * 0.15, rimY * 0.15, 0.42);
        headGroup.add(tooth);
      }

      // 4 Large Curved Outer Jaw Mandibles / Tusks (`жвалы`) on the upper & lower corners of the mouth (matching Reference!)
      for (const side of [-1, 1]) {
        // Upper Lateral Mandible Tusk
        const upperMandible = new THREE.Mesh(
          new THREE.ConeGeometry(0.15, 0.72, 5),
          tuskMat
        );
        upperMandible.position.set(side * 0.78, 0.24, 0.28);
        upperMandible.rotation.z = side * 0.85;
        upperMandible.rotation.x = 0.65;

        // Lower Jaw Mandible Tusk
        const lowerMandible = new THREE.Mesh(
          new THREE.ConeGeometry(0.16, 0.78, 5),
          tuskMat
        );
        lowerMandible.position.set(side * 0.72, -0.36, 0.30);
        lowerMandible.rotation.z = side * 0.55;
        lowerMandible.rotation.x = 0.78;

        // Glowing Furious Angled Eyes above the maw
        const eye = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), glowMat);
        eye.scale.set(1.25, 0.75, 0.9);
        eye.position.set(side * 0.54, 0.44, 0.18);
        eye.rotation.z = -side * 0.32;

        // Sweeping Dorsal Head Horns (like Phase 1 reference)
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.92, 5), ridgeMat);
        horn.position.set(side * 0.64, 0.74, -0.05);
        horn.rotation.z = -side * 0.62;
        horn.rotation.x = -0.42;

        headGroup.add(upperMandible, lowerMandible, eye, horn);
      }

      wormGroup.add(headGroup);
      group.add(wormGroup);
    }

    // Optional floor Charge Trajectory Line for Stone Crusher (`stone_crusher`) and Stage 4 Tri-Elemental Boss (`boss_elemental_4`)
    let chargeTrajectoryLine: THREE.Mesh | undefined;
    if (archetype === 'stone_crusher' || archetype === 'boss_elemental_4') {
      const lineLen = 13.0;
      const lineGeo = new THREE.PlaneGeometry(1.35, lineLen);
      lineGeo.translate(0, lineLen / 2, 0);
      const lineMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      chargeTrajectoryLine = new THREE.Mesh(lineGeo, lineMat);
      chargeTrajectoryLine.rotation.x = Math.PI / 2;
      chargeTrajectoryLine.position.set(0, 0.08, 0);
      chargeTrajectoryLine.visible = false;
      group.add(chargeTrajectoryLine);
    }

    // Large glowing translucent cyan-gold curved barrier in front of Skeleton Hammer & Shield when Shield Guard is active
    let shieldBarrierMesh: THREE.Mesh | undefined;
    if (archetype === 'skeleton_hammer_shield') {
      shieldBarrierMesh = buildSkeletonShieldBarrierMesh();
      shieldBarrierMesh.visible = false;
      group.add(shieldBarrierMesh);
    }

    // Red Emergence / Jump Landing Circle (`burrowWarningRing`) on the floor for Stage 5 Worm Bosses & Mud Monsters
    let burrowWarningRing: THREE.Mesh | undefined;
    if (isStage5WormBossArchetype(archetype) || archetype === 'mud_monster') {
      const emergeRad =
        archetype === 'boss_worm_5_p1'
          ? WORM_EMERGE_RADIUS
          : archetype === 'boss_worm_5_p3_leech'
          ? WORM_LEECH_LAND_RADIUS
          : WORM_EMERGE_RADIUS * 0.82;
      const warnGroup = new THREE.Mesh(
        new THREE.RingGeometry(emergeRad * 0.18, emergeRad, 32),
        new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      warnGroup.rotation.x = -Math.PI / 2;
      warnGroup.position.set(0, 0.09, 0);
      warnGroup.visible = false;
      this.worldContentGroup.add(warnGroup);
      burrowWarningRing = warnGroup;
    }

    // Overhead Name + Dynamic HP Bar Sprite directly on the enemy/boss in 3D space
    const isElitePlate = Boolean(eliteAffix);
    const hpBarCanvas = document.createElement('canvas');
    hpBarCanvas.width = isElitePlate ? 384 : 320;
    hpBarCanvas.height = isElitePlate ? 104 : 72;
    const hpBarTexture = new THREE.CanvasTexture(hpBarCanvas);
    hpBarTexture.colorSpace = THREE.SRGBColorSpace;
    this.drawEnemyHpBarCanvas(hpBarCanvas, hpBarTexture, name, 1, 1, eliteAffix);

    const spriteMat = new THREE.SpriteMaterial({
      map: hpBarTexture,
      transparent: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    const isBossUnit =
      archetype === 'boss_mage_1' ||
      archetype === 'boss_mage_2' ||
      archetype === 'boss_mage_3' ||
      archetype === 'boss_elemental_4' ||
      isStage5WormBossArchetype(archetype);
    if (isElitePlate) {
      sprite.scale.set(3.5, 0.96, 1);
    } else {
      sprite.scale.set(
        isBossUnit ? 4.4 : isFlying ? 3.1 : 2.6,
        isBossUnit ? 1.05 : isFlying ? 0.76 : 0.65,
        1
      );
    }
    const baseSpriteY =
      archetype === 'boss_worm_5_p1'
        ? 4.2
        : archetype === 'boss_worm_5_p2_fire' || archetype === 'boss_worm_5_p2_melee'
        ? 3.3
        : isStage5WormBossArchetype(archetype)
        ? 2.6
        : archetype === 'boss_elemental_4'
        ? 6.6
        : archetype === 'boss_mage_3'
        ? 6.5
        : archetype === 'boss_mage_2'
        ? 5.9
        : archetype === 'boss_mage_1'
        ? 4.9
        : archetype === 'boss_totem'
        ? 4.1
        : archetype === 'stone_crusher' || archetype === 'skeleton_hammer_shield'
        ? 3.85
        : archetype === 'cave_bear'
        ? 3.5
        : archetype === 'fire_demon'
        ? 3.65
        : archetype === 'water_monster'
        ? 3.55
        : archetype === 'frost_charger'
        ? 3.6
        : archetype === 'dark_kiter'
        ? 3.45
        : isFlying
        ? 2.35
        : 2.85;
    sprite.position.set(0, baseSpriteY + (isElitePlate ? 0.42 : 0), 0);
    group.add(sprite);

    return {
      group,
      telegraphMesh,
      chargeTrajectoryLine,
      burrowWarningRing,
      shieldBarrierMesh,
      hpBarCanvas,
      hpBarTexture,
      animParts,
    };
  }

  private drawEnemyHpBarCanvas(
    canvas: HTMLCanvasElement,
    tex: THREE.CanvasTexture,
    name: string,
    hp: number,
    maxHp: number,
    eliteAffix?: EliteAffixId | null
  ) {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (eliteAffix) {
      const affixDef = ELITE_AFFIX_DEFS[eliteAffix];
      ctx.save();
      ctx.fillStyle = 'rgba(9, 8, 15, 0.92)';
      ctx.strokeStyle = affixDef.color;
      ctx.lineWidth = 4;
      ctx.shadowColor = affixDef.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.roundRect(5, 5, w - 10, h - 10, 12);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Line 1: Clean short affix tag in affix color (clamped so it never overflows)
      ctx.fillStyle = affixDef.color;
      ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(affixDef.tag, w / 2, 26, w - 24);

      // Line 2: Short enemy name (+ [🛡️ ЩИТ] if shielded) in crisp white
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(name, w / 2, 50, w - 24);

      // Line 3: Thick HP bar (y = 62..88) with golden/affix trim
      const barX = 18;
      const barY = 62;
      const barW = w - 36;
      const barH = 26;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(barX, barY, barW, barH);

      const ratio = Math.max(0, Math.min(1, hp / (maxHp || 1)));
      ctx.fillStyle = ratio > 0.4 ? '#dc2626' : '#f59e0b';
      ctx.fillRect(barX, barY, Math.round(barW * ratio), barH);

      ctx.strokeStyle = affixDef.color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(barX, barY, barW, barH);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`♥ ${Math.max(0, Math.round(hp))} / ${maxHp}`, w / 2, barY + 18, barW - 12);

      tex.needsUpdate = true;
      return;
    }

    ctx.fillStyle = 'rgba(9, 8, 15, 0.88)';
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 17px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${name}`, w / 2, 26, w - 20);

    // HP Bar track with numeric HP right on the bar
    const barX = 18;
    const barY = 36;
    const barW = w - 36;
    const barH = 22;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX, barY, barW, barH);

    const ratio = Math.max(0, Math.min(1, hp / (maxHp || 1)));
    ctx.fillStyle = ratio > 0.4 ? '#dc2626' : '#f59e0b';
    ctx.fillRect(barX, barY, Math.round(barW * ratio), barH);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`♥ ${Math.max(0, Math.round(hp))} / ${maxHp}`, w / 2, barY + 16, barW - 8);

    tex.needsUpdate = true;
  }

  private spawnSingleEnemy(
    arch: EnemyActor['archetype'],
    pos: THREE.Vector3,
    idx: number,
    waveNum: number,
    customId?: string,
    forceEliteAffix?: EliteAffixId | null,
    customEliteChance?: number
  ): EnemyActor {
    const nameMap: Record<EnemyActor['archetype'], string> = {
      rat_swarmer: 'Крыса Теней',
      wild_boar: 'Дикий Кабан',
      dark_kiter: 'Темный Аколит',
      frost_charger: 'Ледяной Страж',
      sky_dive_gargoyle: 'Крылатая Горгулья (Небо)',
      storm_harpy_shooter: 'Штормовая Гарпия (Небо)',
      fire_demon: 'Огненный Демон',
      water_monster: 'Водяной Монстр',
      stone_crusher: 'Каменный Крушитель',
      mud_monster: 'Болотный Грязевик',
      cave_bear: 'Пещерный Медведь',
      skeleton_archer: 'Скелет-Лучник',
      skeleton_hammer_shield: 'Скелет-Молотобоец со Щитом',
      boss_mage_1: 'БОСС 1: Архимаг Малкор',
      boss_mage_2: 'БОСС 2: Владыка Вальтазар',
      boss_mage_3: 'БОСС 3: Повелитель Хронос',
      boss_elemental_4: 'БОСС 4: Элементаль Трёх Стихий',
      boss_worm_5_p1: 'БОСС 5: Древний Червь Катакомб (Фаза 1)',
      boss_worm_5_p2_fire: 'БОСС 5: Огненный Червь (Фаза 2)',
      boss_worm_5_p2_melee: 'БОСС 5: Подземный Червь-Таран (Фаза 2)',
      boss_worm_5_p3_fire_bomber: 'БОСС 5: Взрывной Червь Огня (Фаза 3)',
      boss_worm_5_p3_fire_pool: 'БОСС 5: Пепельный Червь Луж (Фаза 3)',
      boss_worm_5_p3_burrower: 'БОСС 5: Малый Подземный Червь (Фаза 3)',
      boss_worm_5_p3_leech: 'БОСС 5: Прыгающий Червь-Кровопийца (Фаза 3)',
      boss_totem: 'Тотем Бездны',
    };

    const lootMap: Record<EnemyActor['archetype'], ReagentId> = {
      rat_swarmer: 'rat_hair',
      wild_boar: 'boar_tusk',
      dark_kiter: 'dark_core_shard',
      frost_charger: 'ice_dragon_scale',
      sky_dive_gargoyle: 'gargoyle_heart',
      storm_harpy_shooter: 'harpy_feather',
      fire_demon: 'fire_essence',
      water_monster: 'water_essence',
      stone_crusher: 'earth_essence',
      mud_monster: 'earth_essence',
      cave_bear: 'bear_meat',
      skeleton_archer: 'dark_core_shard',
      skeleton_hammer_shield: 'earth_essence',
      boss_mage_1: 'ice_dragon_scale',
      boss_mage_2: 'ice_dragon_scale',
      boss_mage_3: 'ice_dragon_scale',
      boss_elemental_4: 'fire_essence',
      boss_worm_5_p1: 'earth_essence',
      boss_worm_5_p2_fire: 'fire_essence',
      boss_worm_5_p2_melee: 'earth_essence',
      boss_worm_5_p3_fire_bomber: 'fire_essence',
      boss_worm_5_p3_fire_pool: 'fire_essence',
      boss_worm_5_p3_burrower: 'earth_essence',
      boss_worm_5_p3_leech: 'dark_core_shard',
      boss_totem: 'dark_core_shard',
    };

    const isFlying =
      arch === 'sky_dive_gargoyle' || arch === 'storm_harpy_shooter';
    const flyHeight =
      arch === 'storm_harpy_shooter'
        ? 4.2
        : arch === 'sky_dive_gargoyle'
        ? 3.35
        : 0;

    const effStage = this.getEffectiveStage();
    const effDiff = this.getEffectiveDifficulty();

    // Diablo-style Difficulty scaling:
    // On Difficulty 2 (Nightmare), even Stage 1 mobs have strictly more HP than Stage 5 Normal mobs,
    // and scale progressively across Stages 2..5!
    const baseMaxHp = evaluateEnemyBaseMaxHp(
      arch,
      waveNum,
      effStage,
      effDiff,
      this.mapMode === 'labyrinth' || this.mapMode === 'arena'
    );

    // In 'shared' Co-op Labyrinth mode, enemies have +30% more HP and deal +20% more damage!
    const scaledStats = getScaledEnemyStatsForMode(
      baseMaxHp,
      10,
      this.labyrinthMultiplayerMode,
      this.mapMode === 'labyrinth'
    );

    // Roll regular non-boss, non-totem, non-Stage-0 mobs as Elite with a random affix (disabled on Kids mode)
    // Fire Demons already explode on death, so never roll 'explosive' on them
    const canBeElite =
      effDiff !== 0 &&
      !arch.startsWith('boss_') &&
      !(this.mapMode === 'labyrinth' && this.labyrinthStage === 0);
    const eligibleAffixes: readonly EliteAffixId[] =
      arch === 'fire_demon' ? ['swift', 'vampiric', 'stone'] : ELITE_AFFIX_IDS;
    const eliteRollChance =
      customEliteChance !== undefined ? customEliteChance : ELITE_SPAWN_CHANCE;
    const eliteAffix: EliteAffixId | null =
      forceEliteAffix !== undefined
        ? forceEliteAffix
        : canBeElite && Math.random() < eliteRollChance
        ? eligibleAffixes[Math.floor(Math.random() * eligibleAffixes.length)]
        : null;
    const isElite = eliteAffix !== null;

    const eliteHpMult = isElite ? (eliteAffix === 'stone' ? 2.6 : 1.85) : 1.0;
    const effectiveBaseMaxHp = isElite ? Math.round(baseMaxHp * eliteHpMult) : baseMaxHp;
    const maxHp = isElite
      ? Math.round(scaledStats.maxHp * eliteHpMult)
      : scaledStats.maxHp;
    const displayName = isElite ? getShortEnemyName(arch) : nameMap[arch];

    const {
      group,
      telegraphMesh,
      chargeTrajectoryLine,
      burrowWarningRing,
      shieldBarrierMesh,
      hpBarCanvas,
      hpBarTexture,
      animParts,
    } = this.createEnemyMesh(arch, displayName, eliteAffix);

    let eliteFxPivot: THREE.Group | undefined;
    if (isElite && eliteAffix) {
      group.scale.multiplyScalar(1.32);
      if (this.eliteRingGeo && this.eliteRingMats) {
        const ring = new THREE.Mesh(this.eliteRingGeo, this.eliteRingMats[eliteAffix]);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.04;
        ring.renderOrder = 2;
        ring.castShadow = false;
        ring.receiveShadow = false;
        ring.userData.sharedEliteAsset = true;
        group.add(ring);
      }

      // Low-poly orbiting affix visuals (cached shared geometries/materials, NO PointLights, NO shadows)
      eliteFxPivot = new THREE.Group();
      eliteFxPivot.position.y = isFlying ? 0.2 : 1.35;
      if (eliteAffix === 'swift' && this.eliteSwiftConeGeo && this.eliteSwiftMat) {
        for (let k = 0; k < 3; k++) {
          const ang = (k / 3) * Math.PI * 2;
          const streak = new THREE.Mesh(this.eliteSwiftConeGeo, this.eliteSwiftMat);
          streak.position.set(Math.cos(ang) * 1.15, (k - 1) * 0.14, Math.sin(ang) * 1.15);
          streak.rotation.set(Math.PI * 0.5, 0, -ang);
          streak.castShadow = false;
          streak.receiveShadow = false;
          streak.userData.sharedEliteAsset = true;
          eliteFxPivot.add(streak);
        }
      } else if (eliteAffix === 'vampiric' && this.eliteGemOctaGeo && this.eliteVampiricMat) {
        for (let k = 0; k < 3; k++) {
          const ang = (k / 3) * Math.PI * 2;
          const gem = new THREE.Mesh(this.eliteGemOctaGeo, this.eliteVampiricMat);
          gem.position.set(Math.cos(ang) * 1.15, 0.12 * (k % 2 === 0 ? 1 : -1), Math.sin(ang) * 1.15);
          gem.castShadow = false;
          gem.receiveShadow = false;
          gem.userData.sharedEliteAsset = true;
          eliteFxPivot.add(gem);
        }
      } else if (eliteAffix === 'explosive' && this.eliteGemOctaGeo && this.eliteExplosiveMat) {
        for (let k = 0; k < 3; k++) {
          const ang = (k / 3) * Math.PI * 2;
          const magma = new THREE.Mesh(this.eliteGemOctaGeo, this.eliteExplosiveMat);
          magma.position.set(Math.cos(ang) * 1.15, 0.12 * (k % 2 === 0 ? 1 : -1), Math.sin(ang) * 1.15);
          magma.castShadow = false;
          magma.receiveShadow = false;
          magma.userData.sharedEliteAsset = true;
          eliteFxPivot.add(magma);
        }
      } else if (eliteAffix === 'stone' && this.eliteStoneSlabGeo && this.eliteStoneMat) {
        for (let k = 0; k < 4; k++) {
          const ang = (k / 4) * Math.PI * 2;
          const slab = new THREE.Mesh(this.eliteStoneSlabGeo, this.eliteStoneMat);
          slab.position.set(Math.cos(ang) * 1.25, 0, Math.sin(ang) * 1.25);
          slab.rotation.y = -ang + Math.PI * 0.5;
          slab.castShadow = false;
          slab.receiveShadow = false;
          slab.userData.sharedEliteAsset = true;
          eliteFxPivot.add(slab);
        }
      }
      group.add(eliteFxPivot);
    }
    const spawnPos = pos.clone();
    if (this.mapMode === 'labyrinth') {
      this.resolveLabyrinthCollisions(spawnPos, 0.85);
    }
    spawnPos.y = flyHeight;
    group.position.copy(spawnPos);
    this.drawEnemyHpBarCanvas(hpBarCanvas, hpBarTexture, displayName, maxHp, maxHp, eliteAffix);
    this.worldContentGroup.add(group);

    const speedScale = this.mapMode === 'labyrinth' ? 0.68 : 1.0;
    const baseSpeed =
      arch === 'boss_totem'
        ? 0
        : arch === 'wild_boar'
        ? WILD_BOAR_BASE_SPEED // Fastest regular mob (6.5 m/s)
        : arch === 'boss_worm_5_p2_melee' || arch === 'boss_worm_5_p3_burrower'
        ? 4.95 // Fast boar-like rusher (`быстро набегает как кабаны`)!
        : arch === 'boss_worm_5_p3_leech' || arch === 'boss_worm_5_p3_fire_bomber'
        ? 4.45
        : arch === 'cave_bear'
        ? 4.35
        : arch === 'boss_worm_5_p1' || arch === 'boss_worm_5_p2_fire' || arch === 'boss_worm_5_p3_fire_pool'
        ? 3.45
        : arch === 'skeleton_archer'
        ? 3.2
        : arch === 'mud_monster'
        ? 2.75
        : arch === 'skeleton_hammer_shield'
        ? 2.55
        : arch === 'boss_elemental_4'
        ? 3.0
        : arch === 'boss_mage_3'
        ? 2.8
        : arch === 'boss_mage_2'
        ? 2.5
        : arch === 'boss_mage_1'
        ? 2.2
        : arch === 'fire_demon'
        ? 3.1
        : arch === 'water_monster'
        ? 2.85
        : arch === 'stone_crusher'
        ? 2.55
        : arch === 'rat_swarmer'
        ? 4.1
        : arch === 'sky_dive_gargoyle'
        ? 3.8
        : arch === 'storm_harpy_shooter'
        ? 3.1
        : arch === 'dark_kiter'
        ? 2.9
        : 2.4;

    const actor: EnemyActor = {
      id:
        customId ||
        getDeterministicEnemyId(
          this.mapMode === 'arena' ? waveNum : this.labyrinthStage,
          idx,
          this.mapMode === 'arena'
        ),
      name: displayName,
      archetype: arch,
      isFlying,
      flyHeight,
      animPhase: idx * 1.3,
      animParts,
      lootId: lootMap[arch],
      mesh: group,
      telegraphMesh,
      chargeTrajectoryLine,
      shieldBarrierMesh,
      hpBarCanvas,
      hpBarTexture,
      baseMaxHp: effectiveBaseMaxHp,
      hp: maxHp,
      maxHp,
      speed:
        baseSpeed *
        speedScale *
        getDiabloDifficultyMultipliers(effDiff, effStage).moveSpeedMultiplier *
        (eliteAffix === 'swift' ? 1.32 : 1.0),
      homePosition: spawnPos.clone(),
      position: spawnPos.clone(),
      velocity: new THREE.Vector3(),
      state: this.mapMode === 'labyrinth' && !customId ? 'idle' : 'seek',
      stateTimer: 1.5 + (idx % 4) * 0.35,
      stunTimer: 0,
      freezeTimer: 0,
      levitateTimer: 0,
      burnTimer: 0,
      burnTickAccum: 0,
      chargeCooldown: 7.0,
      chargeWindupTimer: 0,
      chargeActiveTimer: 0,
      chargeDir: new THREE.Vector3(0, 0, 1),
      chargeHitPlayer: false,
      enragedPhase2: false,
      attackCycle: idx % 3,
      hitFlashTimer: 0,
      koTimer: 0,
      strafeDir: idx % 2 === 0 ? 1 : -1,
      teleportTimer: 7.0,
      burrowTimer: 0,
      surfaceFightTimer:
        arch === 'boss_worm_5_p2_melee' || arch === 'boss_worm_5_p3_burrower'
          ? WORM_MELEE_FIGHT_DURATION_SEC
          : 5.5,
      emergeTargetPos: spawnPos.clone(),
      burrowWarningRing,
      leechGlowTimer: 0,
      leechJumpCooldown: 1.5,
      leechJumpStartPos: spawnPos.clone(),
      leechJumpTargetPos: spawnPos.clone(),
      leechLatchTimer: 0,
      leechTickAccum: 0,
      frostWindCooldown: 3.0 + (idx % 3) * 1.2,
      shieldGuardTimer: SKELETON_SHIELD_COOLDOWN_SEC,
      shieldGuardActive: false,
      boulderCooldown: STONE_CRUSHER_BOULDER_COOLDOWN_SEC,
      fearCooldown: BEAR_FEAR_INITIAL_COOLDOWN_SEC,
      hasSplitWorm: false,
      isElite,
      eliteAffix,
      eliteFxPivot,
    };
    this.enemies.push(actor);
    return actor;
  }

  private clampEnemyPositionToPlayableBounds(pos: THREE.Vector3) {
    if (this.mapMode === 'arena') {
      const distSq = pos.x * pos.x + pos.z * pos.z;
      const maxR = 32.0;
      if (distSq > maxR * maxR) {
        const scale = maxR / Math.sqrt(distSq);
        pos.x *= scale;
        pos.z *= scale;
      }
    } else if (this.mapMode === 'labyrinth') {
      const maxX = Math.max(4, this.labyrinthHalfWidth - 2.6);
      const maxZ = Math.max(4, this.labyrinthHalfLength - 2.6);
      if (pos.x < -maxX) pos.x = -maxX;
      else if (pos.x > maxX) pos.x = maxX;
      if (pos.z < -maxZ) pos.z = -maxZ;
      else if (pos.z > maxZ) pos.z = maxZ;
      this.resolveLabyrinthCollisions(pos, 1.0);
    }
  }

  public startNextArenaWave(): boolean {
    if (this.mapMode !== 'arena') return false;
    if (this.arenaPhase === 'combat') return false;
    const nextW = Math.max(1, this.arenaNextWave);
    this.spawnEnemyWave(nextW);
    return true;
  }

  public spawnEnemyWave(waveNum: number) {
    const spec = getArenaWaveSpec(waveNum);
    this.wave = spec.wave;
    this.arenaEffectiveStage = spec.effectiveStage;
    this.arenaEffectiveDifficulty = resolveArenaEffectiveDifficulty(
      this.difficultyTier,
      spec.baseDifficulty
    );
    this.arenaEndlessCycle = spec.endlessCycle;
    this.arenaPhase = 'combat';
    this.arenaIntermissionTimer = 0;
    this.arenaNextWave = spec.wave + 1;
    this.arenaBossChestDroppedForWave = 0;
    if (this.mapMode === 'arena') {
      this.rearmArenaFloorTraps();
    }

    const count = spec.enemies.length;
    const nonBossIndices: number[] = [];
    for (let i = 0; i < count; i++) {
      const arch = spec.enemies[i] as EnemyActor['archetype'];
      if (!arch.startsWith('boss_')) {
        nonBossIndices.push(i);
      }
    }

    const forcedEliteMap = new Map<number, EliteAffixId>();
    if (this.arenaEffectiveDifficulty !== 0 && spec.guaranteedElites > 0 && nonBossIndices.length > 0) {
      const pool = [...nonBossIndices];
      const toForce = Math.min(spec.guaranteedElites, pool.length);
      for (let g = 0; g < toForce; g++) {
        const pickIdx = Math.floor(Math.random() * pool.length);
        const enemyIdx = pool.splice(pickIdx, 1)[0];
        const arch = spec.enemies[enemyIdx] as EnemyActor['archetype'];
        const eligible: readonly EliteAffixId[] =
          arch === 'fire_demon' ? ['swift', 'vampiric', 'stone'] : ELITE_AFFIX_IDS;
        forcedEliteMap.set(enemyIdx, eligible[Math.floor(Math.random() * eligible.length)]);
      }
    }

    let totemIdx = 0;
    let regularIdx = 0;
    const regularCount = Math.max(1, nonBossIndices.length);
    const endlessHpMult = this.arenaEndlessCycle > 0 ? 1 + this.arenaEndlessCycle * 0.15 : 1;

    for (let i = 0; i < count; i++) {
      const arch = spec.enemies[i] as EnemyActor['archetype'];
      let x = 0;
      let z = -18;
      if (arch === 'boss_totem') {
        x = totemIdx % 2 === 0 ? -10 : 10;
        z = -14 - Math.floor(totemIdx / 2) * 4;
        totemIdx++;
      } else if (arch.startsWith('boss_')) {
        x = 0;
        z = -18;
      } else {
        const angle =
          regularCount === 1
            ? 0
            : (regularIdx / (regularCount - 1)) * Math.PI * 1.4 - Math.PI * 0.7;
        const radius = 18 + (regularIdx % 3) * 4;
        x = Math.sin(angle) * radius;
        z = -Math.cos(angle) * radius - 2;
        regularIdx++;
      }

      const dist = Math.hypot(x, z);
      if (dist > 31) {
        x = (x / dist) * 31;
        z = (z / dist) * 31;
      }

      const pos = new THREE.Vector3(x, 0, z);
      const actor = this.spawnSingleEnemy(
        arch,
        pos,
        i,
        spec.effectiveStage * 2,
        undefined,
        forcedEliteMap.get(i),
        spec.eliteChance
      );

      if (endlessHpMult > 1) {
        actor.baseMaxHp = Math.round(actor.baseMaxHp * endlessHpMult);
        actor.maxHp = Math.round(actor.maxHp * endlessHpMult);
        actor.hp = actor.maxHp;
        this.drawEnemyHpBarCanvas(
          actor.hpBarCanvas,
          actor.hpBarTexture,
          formatEnemyDisplayName(actor.name, actor.shieldGuardActive),
          actor.hp,
          actor.maxHp,
          actor.eliteAffix
        );
      }
    }

    this.lastCastBanner = {
      spellName: `⚔️ Волна ${spec.wave}: ${spec.title}${
        this.arenaEffectiveDifficulty === 2 ? ' 🔥 КОШМАР' : ''
      }`,
      qualityPercent: 100,
      damage: 0,
      detail: '',
      color: spec.isBossWave ? '#ef4444' : '#38bdf8',
      timestamp: performance.now(),
    };
    this.pushHudSnapshot();
  }

  public setMode(newMode: 'title' | 'playing' | 'paused' | 'gameover') {
    this.mode = newMode;
    this.keysHeld.clear();
    this.keysJustPressed.clear();
    if (newMode === 'playing') {
      this.camera.rotation.set(0, 0, 0, 'YXZ');
    } else {
      this.isCoopLiveOverlayOpen = false;
      this.touchMoveX = 0;
      this.touchMoveZ = 0;
      audioEngine.setCampfireLoop(false);
    }
  }

  public setCoopLiveOverlayOpen(open: boolean) {
    this.isCoopLiveOverlayOpen = open;
    if (open) {
      this.keysHeld.clear();
      this.keysJustPressed.clear();
      this.touchMoveX = 0;
      this.touchMoveZ = 0;
    }
  }

  public setMultiplayerHost(isHost: boolean) {
    this.isMultiplayerHost = isHost;
  }

  public resetRun(
    targetMapMode?: GameMapMode,
    initialStage: LabyrinthStageId = 1,
    emitMultiplayerReset = true
  ) {
    this.score = 0;
    this.wave = 1;
    this.enemiesDefeated = 0;
    this.respawnWeaknessTimer = 0;
    this.loadMapMode(targetMapMode ?? this.mapMode, initialStage, false);
    this.setMode('playing');
    if (
      emitMultiplayerReset &&
      (targetMapMode ?? this.mapMode) === 'labyrinth' &&
      this.labyrinthMultiplayerMode === 'shared'
    ) {
      this.callbacks.onMultiplayerStageAdvance?.({
        stage: initialStage,
        victory: false,
        reset: true,
      });
    }
  }

  public setLabyrinthMultiplayerMode(mode: LabyrinthMultiplayerMode) {
    const prevMode = this.labyrinthMultiplayerMode;
    this.labyrinthMultiplayerMode = mode;
    if (prevMode !== mode && this.mapMode === 'labyrinth') {
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const hpRatio = enemy.maxHp > 0 ? enemy.hp / enemy.maxHp : 1;
        const nextMaxHp = getScaledEnemyStatsForMode(
          enemy.baseMaxHp,
          10,
          mode,
          true
        ).maxHp;
        enemy.maxHp = nextMaxHp;
        enemy.hp = Math.max(1, Math.round(nextMaxHp * hpRatio));
        this.drawEnemyHpBarCanvas(
          enemy.hpBarCanvas,
          enemy.hpBarTexture,
          formatEnemyDisplayName(enemy.name, enemy.shieldGuardActive),
          enemy.hp,
          enemy.maxHp,
          enemy.eliteAffix
        );
      }
    }
    this.pushHudSnapshot();
  }

  private getScaledEnemyDamage(baseDamage: number): number {
    const effStage = this.getEffectiveStage();
    const effDiff = this.getEffectiveDifficulty();
    const stageDmgMult =
      (this.mapMode === 'labyrinth' || this.mapMode === 'arena') && (effStage >= 4 || effDiff >= 2)
        ? 1.35
        : 1.0;
    const diffDmgMult = getDiabloDifficultyMultipliers(
      effDiff,
      effStage
    ).damageMultiplier;
    return getScaledEnemyStatsForMode(
      100,
      Math.round(baseDamage * stageDmgMult * diffDmgMult),
      this.labyrinthMultiplayerMode,
      this.mapMode === 'labyrinth'
    ).damage;
  }

  private getActiveLabyrinthWalls(): WallBox[] {
    const extraBoxes: WallBox[] = [];
    for (const gate of this.runeGates) {
      if (!gate.isOpen) {
        extraBoxes.push(gate.wallBox);
      }
    }
    for (const wall of this.builtWalls) {
      extraBoxes.push(wall.wallBox);
    }
    return extraBoxes.length > 0
      ? [...this.labyrinthWalls, ...extraBoxes]
      : this.labyrinthWalls;
  }

  public rotateCamera(deltaYaw: number, deltaPitch: number) {
    if (this.mode !== 'playing' || this.isCoopLiveOverlayOpen) return;
    this.yaw -= deltaYaw;
    this.pitch = THREE.MathUtils.clamp(this.pitch - deltaPitch, -Math.PI / 2.6, Math.PI / 2.6);
  }

  public setWandGestureTraceOffset(normX: number, normY: number) {
    this.gestureAimOffset.set(normX - 0.5, normY - 0.5);
  }

  /**
   * Tames a specific animal species (only ONE animal can be tamed at a time; selecting a new one releases the previous one).
   */
  public selectAndTamePet(species: TameableSpeciesId): boolean {
    let target = this.animals.find((a) => a.species === species);
    if (!target) {
      // If on Stage 2 or if not yet spawned nearby, spawn it right in front of the player
      _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
      const pos = _v1.copy(this.playerPos).addScaledVector(_forward, 3.4);
      pos.y = 0;
      this.spawnTameableAnimal(species, pos, this.animals.length);
      target = this.animals[this.animals.length - 1];
    }
    if (!target) return false;

    for (const a of this.animals) {
      if (a === target) {
        a.isTamed = true;
        this.activeTamedPet = a;
        this.updatePetBadge(a);
      } else if (a.isTamed) {
        a.isTamed = false;
        a.position.copy(a.homePosition);
        a.mesh.position.copy(a.homePosition);
        this.updatePetBadge(a);
      }
    }

    if (species === 'cat') {
      audioEngine.playCatPurrMeow();
    } else {
      audioEngine.playPickupChime();
    }
    this.spawnParticles(target.position, PET_CATALOG[species].primaryColor, 22, 5);
    this.callbacks.onPetTamedOrUpgraded(target.species, target.level);
    this.callbacks.onQuestEvent('tame_pet', 1);
    this.pushHudSnapshot();
    return true;
  }

  /**
   * Slow, gradual pet training inside the Settings (Grimoire) menu:
   * Requires 3 training steps per level (0 -> 1 -> 2 -> Level Up!), so the player cannot max out the pet with one click.
   */
  public upgradeActiveTamedPet(): {
    success: boolean;
    newLevel: number;
    trainingStep: number;
    petName: string;
  } {
    const pet = this.activeTamedPet;
    if (!pet) {
      return { success: false, newLevel: 1, trainingStep: 0, petName: '' };
    }

    if (pet.level >= 5) {
      return { success: false, newLevel: pet.level, trainingStep: 0, petName: pet.name };
    }

    pet.trainingStep += 1;
    const def = PET_CATALOG[pet.species];

    if (pet.trainingStep >= 3) {
      pet.trainingStep = 0;
      pet.level += 1;
      pet.baseScale = Number((1.0 + (pet.level - 1) * 0.14).toFixed(2));
    }

    pet.baseAttack = def.baseAttack + (pet.level - 1) * 2 + pet.trainingStep;
    if (pet.engorgioTimer <= 0) {
      pet.targetScale = pet.baseScale;
      pet.attackPower = pet.baseAttack;
    }
    this.updatePetBadge(pet);

    if (pet.species === 'cat') {
      audioEngine.playCatPurrMeow();
    } else {
      audioEngine.playPickupChime();
    }
    this.spawnParticles(pet.position, def.primaryColor, 20, 5);
    this.callbacks.onPetTamedOrUpgraded(pet.species, pet.level);
    this.pushHudSnapshot();
    return {
      success: true,
      newLevel: pet.level,
      trainingStep: pet.trainingStep,
      petName: pet.name,
    };
  }

  private updatePetBadge(pet: TameableAnimalActor) {
    // Do NOT show any floating text above the pet once it is tamed so combat view is completely clean!
    if (pet.isTamed) {
      pet.badgeSprite.visible = false;
      return;
    }
    const def = PET_CATALOG[pet.species];
    if (pet.badgeSprite) {
      pet.mesh.remove(pet.badgeSprite);
      this.disposeHierarchy(pet.badgeSprite);
    }
    const nextSprite = this.createBillboardBadge(pet.name, def.primaryColor, '[E] Приручить питомца');
    nextSprite.position.set(0, 1.85, 0);
    nextSprite.visible = true;
    pet.badgeSprite = nextSprite;
    pet.mesh.add(nextSprite);
  }

  /**
   * Validates whether the player's crosshair is aimed at a visible, reachable floor point (`y = 0`)
   * within `maxRange` meters, inside map boundaries, not inside any wall/stele, and with unobstructed line of sight.
   */
  public getAimedTeleportFloorPoint(maxRange = 16): {
    valid: boolean;
    point: THREE.Vector3 | null;
    reason?: string;
  } {
    if (!this.camera) {
      return { valid: false, point: null, reason: 'Камера не готова' };
    }
    const camPos = this.camera.position;
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    dir.normalize();

    // Must aim downward onto the floor (not into the sky, horizon, or upper wall steles!)
    if (dir.y >= -0.045) {
      return {
        valid: false,
        point: null,
        reason: '⚡ Телепорт работает только при наведении на видимый пол!',
      };
    }

    const t = (0 - camPos.y) / dir.y;
    if (t < 0.8) {
      return {
        valid: false,
        point: null,
        reason: '⚡ Слишком близко под ногами!',
      };
    }
    if (t > maxRange) {
      return {
        valid: false,
        point: null,
        reason: `⚡ Слишком далеко (макс. дальность ${maxRange}м)! Наведите ниже на пол.`,
      };
    }

    const targetX = camPos.x + dir.x * t;
    const targetZ = camPos.z + dir.z * t;

    // Cannot teleport outside map boundaries (off textures)
    if (this.mapMode === 'arena') {
      if (Math.hypot(targetX, targetZ) > 35.5) {
        return {
          valid: false,
          point: null,
          reason: '⚡ Нельзя телепортироваться за пределы арены!',
        };
      }
    } else {
      if (
        Math.abs(targetX) > this.labyrinthHalfWidth - 2.2 ||
        Math.abs(targetZ) > this.labyrinthHalfLength - 2.2
      ) {
        return {
          valid: false,
          point: null,
          reason: '⚡ Нельзя телепортироваться за текстуры лабиринта!',
        };
      }
      // Check closed Solid Rune Gates first so players cannot teleport through or into closed gates!
      for (const gate of this.runeGates) {
        if (gate.isOpen) continue;
        const gBox = gate.wallBox;
        if (
          (targetX > gBox.minX - 0.5 &&
            targetX < gBox.maxX + 0.5 &&
            targetZ > gBox.minZ - 0.5 &&
            targetZ < gBox.maxZ + 0.5) ||
          segmentHitsWall(
            this.playerPos.x,
            this.playerPos.z,
            targetX,
            targetZ,
            [gBox],
            0.45
          )
        ) {
          return {
            valid: false,
            point: null,
            reason: `🔒 Сплошные ворота закрыты (${gate.buttonsActivated}/${gate.totalButtons} кнопок)! Нельзя телепортироваться через них.`,
          };
        }
      }

      // Cannot teleport inside a wall or through a wall/stele
      for (const box of this.labyrinthWalls) {
        if (
          targetX > box.minX - 0.45 &&
          targetX < box.maxX + 0.45 &&
          targetZ > box.minZ - 0.45 &&
          targetZ < box.maxZ + 0.45
        ) {
          return {
            valid: false,
            point: null,
            reason: '⚡ Нельзя телепортироваться внутрь стены или стелы!',
          };
        }
      }
      if (
        segmentHitsWall(
          this.playerPos.x,
          this.playerPos.z,
          targetX,
          targetZ,
          this.labyrinthWalls,
          0.35
        )
      ) {
        return {
          valid: false,
          point: null,
          reason: '⚡ Нельзя телепортироваться сквозь стены — нужен видимый пол!',
        };
      }
    }

    return {
      valid: true,
      point: new THREE.Vector3(targetX, 0, targetZ),
    };
  }

  /**
   * Executes a spell cast in the 3D world with minimal, non-intrusive feedback banner.
   * When projectileCount === 2 (combat spells upgraded to Level 4 or 5), fires 2 projectiles:
   * - Projectile 1 flies along the crosshair aim vector (_forward).
   * - Projectile 2 spawns slightly lower and flies slightly below the crosshair so both can hit or at least 1 connects!
   */
  public castSpellInWorld(params: {
    spellId: SpellId;
    spellLevel?: number;
    finalDamage: number;
    healAmount?: number;
    manaCost: number;
    cooldownSec?: number;
    projectileCount?: number;
    castQualityPercent: number;
    animalScaleMultiplier: number;
    petDamageMultiplier?: number;
    petDurationSec: number;
    teleportRange?: number;
    castDurationSec?: number;
    swordDurationSec?: number;
    cooldownReductionPercent?: number;
    spellLevels?: Record<SpellId, number>;
    detailText: string;
  }): {
    origin: { x: number; y: number; z: number };
    direction: { x: number; y: number; z: number };
  } | null {
    if (this.mode !== 'playing' || this.isDowned) return null;
    if (this.isSleepingOnBed) {
      this.isSleepingOnBed = false;
    }

    if (this.playerStunTimer > 0) {
      this.lastCastBanner = {
        spellName: `💫 Оглушение (${this.playerStunTimer.toFixed(1)}с)!`,
        qualityPercent: params.castQualityPercent,
        damage: 0,
        detail: '',
        color: '#f59e0b',
        timestamp: performance.now(),
      };
      return null;
    }

    const spell = SPELLS[params.spellId];
    const spellLevel = params.spellLevel ?? 1;

    // Check per-spell cooldown (4s->3s standard, 10s->faster for Teleport, 30s for Heal & Growth, 120s for Campfire Teleport)
    const cdRemaining = this.spellCooldowns[params.spellId] || 0;
    if (cdRemaining > 0.05) {
      this.lastCastBanner = {
        spellName: `Перезарядка: ${cdRemaining.toFixed(1)}с`,
        qualityPercent: params.castQualityPercent,
        damage: 0,
        detail: '',
        color: '#94a3b8',
        timestamp: performance.now(),
      };
      return null;
    }

    if (this.mp < params.manaCost) {
      this.lastCastBanner = {
        spellName: `Недостаточно маны (${params.manaCost} МП)`,
        qualityPercent: params.castQualityPercent,
        damage: 0,
        detail: '',
        color: '#94a3b8',
        timestamp: performance.now(),
      };
      return null;
    }

    // Validate CAMPFIRE TELEPORT ('campfire_teleport' [F]) BEFORE spending mana or starting channel!
    if (params.spellId === 'campfire_teleport') {
      if (this.campfires.length === 0) {
        this.lastCastBanner = {
          spellName: '🔥 Сначала постройте Костёр [C], чтобы переместиться к нему!',
          qualityPercent: params.castQualityPercent,
          damage: 0,
          detail: '',
          color: '#f87171',
          timestamp: performance.now(),
        };
        this.pushHudSnapshot();
        return null;
      }
      if (this.campfireTeleportChannel) {
        return null;
      }
      this.mp = Math.max(0, this.mp - params.manaCost);
      const castDur = params.castDurationSec ?? 3.0;
      const cdToApply = params.cooldownSec ?? CAMPFIRE_TELEPORT_COOLDOWN_SEC;
      this.campfireTeleportChannel = {
        remainingSec: castDur,
        totalSec: castDur,
        qualityPercent: params.castQualityPercent,
        cdToApply,
      };
      this.castRecoil = 1.0;
      audioEngine.playSpellCast('campfire_teleport', params.castQualityPercent);
      this.camera.getWorldDirection(_forward);
      _forward.normalize();
      this.spawnParticles(_v1.copy(this.playerPos).setY(1.0), 0xf97316, 22, 5.5);
      this.lastCastBanner = {
        spellName: `🏠 Домой (к костру): подготовка ${castDur.toFixed(1)}с...`,
        qualityPercent: params.castQualityPercent,
        damage: 0,
        detail: '',
        color: '#f97316',
        timestamp: performance.now(),
      };
      this.pushHudSnapshot();
      return {
        origin: { x: this.playerPos.x, y: 1.0, z: this.playerPos.z },
        direction: { x: _forward.x, y: _forward.y, z: _forward.z },
      };
    }

    // Validate TELEPORT ('teleport' [Ё]) BEFORE spending mana or triggering cooldown!
    let validatedTeleportPoint: THREE.Vector3 | null = null;
    if (params.spellId === 'teleport') {
      const tpCheck = this.getAimedTeleportFloorPoint(params.teleportRange ?? 16);
      if (!tpCheck.valid || !tpCheck.point) {
        this.lastCastBanner = {
          spellName: tpCheck.reason || '⚡ Телепорт только на видимый пол!',
          qualityPercent: params.castQualityPercent,
          damage: 0,
          detail: '',
          color: '#f87171',
          timestamp: performance.now(),
        };
        this.pushHudSnapshot();
        return null;
      }
      validatedTeleportPoint = tpCheck.point;
    }

    this.mp = Math.max(0, this.mp - params.manaCost);
    const cdToApply =
      params.cooldownSec ??
      (params.spellId === 'cooldown_reset'
        ? COOLDOWN_RESET_BASE_COOLDOWN_SEC
        : params.spellId === 'arcane_sword'
        ? ARCANE_SWORD_COOLDOWN_SEC
        : params.spellId === 'vera_verto' || params.spellId === 'engorgio'
        ? SPECIAL_COOLDOWN_SEC
        : params.spellId === 'teleport'
        ? TELEPORT_BASE_COOLDOWN_SEC
        : SPELL_COOLDOWN_SEC);
    this.spellCooldowns[params.spellId] = cdToApply;
    this.castRecoil = 1.0;
    audioEngine.playSpellCast(params.spellId, params.castQualityPercent);

    this.camera.getWorldDirection(_forward);
    _forward.normalize();

    const spawnPos = _v1.copy(this.camera.position).addScaledVector(_forward, 1.1);
    spawnPos.y -= 0.15;

    this.spawnParticles(spawnPos, spell.color, 16, 6);

    // Special Handling -2: COOLDOWN RESET ('cooldown_reset' -> Перезарядка способностей [G] / Песочные часы ⏳)
    if (params.spellId === 'cooldown_reset') {
      const pct = Math.max(0, Math.min(100, Math.round(params.cooldownReductionPercent ?? 30)));
      this.spellCooldowns = applyCooldownResetToSpellCooldowns(
        this.spellCooldowns,
        params.spellLevels || {},
        pct
      );
      this.spawnParticles(_v2.copy(this.playerPos).setY(1.0), 0x2dd4bf, 32, 7.5);
      this.spawnParticles(_v2.copy(this.playerPos).setY(1.2), 0xfde047, 20, 6.0);
      this.lastCastBanner = {
        spellName:
          pct >= 100
            ? '⏳ Перезарядка способностей: 100% — все заклинания готовы!'
            : `⏳ Перезарядка способностей: -${pct}% ко всем откатам!`,
        qualityPercent: params.castQualityPercent,
        damage: 0,
        detail: '',
        color: '#2dd4bf',
        timestamp: performance.now(),
      };
      this.pushHudSnapshot();
      return {
        origin: { x: spawnPos.x, y: spawnPos.y, z: spawnPos.z },
        direction: { x: _forward.x, y: _forward.y, z: _forward.z },
      };
    }

    // Special Handling -1: ARCANE SWORD ('arcane_sword' -> Меч [8] / Силуэт меча 🗡️)
    if (params.spellId === 'arcane_sword') {
      const swordDur = params.castDurationSec ?? 10.0;
      this.summonArcaneSword({
        durationSec: swordDur,
        slashDamage: params.finalDamage,
        level: spellLevel,
        ignitesOnHit: spellLevel >= 4,
        stunsOnHit: false,
        qualityPercent: params.castQualityPercent,
      });
      return {
        origin: { x: spawnPos.x, y: spawnPos.y, z: spawnPos.z },
        direction: { x: _forward.x, y: _forward.y, z: _forward.z },
      };
    }

    // Special Handling 0: TELEPORT ('teleport' -> Прыжок [Ё] / Круг ◯)
    if (params.spellId === 'teleport' && validatedTeleportPoint) {
      // Detach any latched Phase 3 Leech Worm immediately at the departure point ("если делаешь телепорт то он сразу спадает")!
      const detachedLeech = this.detachLatchedLeechWormsOnTeleport();

      // Departure particles
      this.spawnParticles(_v2.copy(this.playerPos).setY(1.0), 0xa855f7, 26, 7.0);
      this.playerPos.copy(validatedTeleportPoint);
      if (this.mapMode === 'labyrinth') {
        this.resolveLabyrinthCollisions(this.playerPos);
      }
      this.camera.position.set(this.playerPos.x, 1.72, this.playerPos.z);
      if (detachedLeech) {
        this.lastCastBanner = {
          spellName: '🌀 Телепорт сбросил вцепившегося Червя-Кровопийцу!',
          qualityPercent: params.castQualityPercent,
          damage: params.finalDamage,
          detail: '',
          color: '#a855f7',
          timestamp: performance.now(),
        };
      }

      // Arrival arcane blast particles & AoE damage in TELEPORT_BLAST_RADIUS (6.0m, like red barrel!)
      const blastOrigin = _v2.copy(this.playerPos).setY(0.75);
      this.spawnParticles(blastOrigin, 0xa855f7, 38, 9.5);
      this.spawnParticles(blastOrigin, 0x38bdf8, 24, 7.0);
      audioEngine.playHeavyImpact(true);
      this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.35);
      this.playerCombatEngageTimer = 10.0;

      if (spellLevel >= 6) {
        this.playerSpeedBuffTimer = 3.0;
      }

      let enemiesHit = 0;
      for (const enemy of this.enemies) {
        if (enemy.state === 'ko') continue;
        const d = Math.hypot(
          enemy.position.x - this.playerPos.x,
          enemy.position.z - this.playerPos.z
        );
        if (d <= TELEPORT_BLAST_RADIUS) {
          const knockDir = new THREE.Vector3(
            enemy.position.x - this.playerPos.x,
            0,
            enemy.position.z - this.playerPos.z
          );
          if (knockDir.lengthSq() < 0.01) knockDir.set(0, 0, -1);
          knockDir.normalize().multiplyScalar(12);
          if (spellLevel >= 6) {
            enemy.stunTimer = Math.max(enemy.stunTimer, 1.0);
            enemy.state = 'seek';
          }
          this.damageEnemy(enemy, params.finalDamage, knockDir, 0xa855f7, false, 'teleport');
          enemiesHit++;
        }
      }

      // Friendly fire / PvP on remote wizards caught in the Teleport arrival blast!
      if (this.callbacks.onMultiplayerHit) {
        for (const [remoteId, entry] of this.remoteMeshes.entries()) {
          const dRemote = Math.hypot(
            entry.data.x - this.playerPos.x,
            entry.data.z - this.playerPos.z
          );
          if (dRemote <= TELEPORT_BLAST_RADIUS) {
            this.callbacks.onMultiplayerHit(remoteId, params.finalDamage);
          }
        }
      }

      this.callbacks.onQuestEvent('cast_teleport', 1);
      this.lastCastBanner = {
        spellName: `⚡ Телепорт! Взрыв: ${params.finalDamage} ур.${
          enemiesHit > 0 ? ` (${enemiesHit} враг.)` : ''
        }${spellLevel >= 6 ? ' · Оглушение 1с + Рывок' : ''} · КД ${cdToApply.toFixed(1)}с`,
        qualityPercent: params.castQualityPercent,
        damage: params.finalDamage,
        detail: '',
        color: '#a855f7',
        timestamp: performance.now(),
      };
      this.pushHudSnapshot();

      return {
        origin: { x: this.playerPos.x, y: 1.0, z: this.playerPos.z },
        direction: { x: _forward.x, y: _forward.y, z: _forward.z },
      };
    }

    // Special Handling 1: HEAL ('vera_verto' -> Хил / Сердце ♥)
    // Strict exclusive targeting: if crosshair aims at a remote ally (<=18m, alongRay>0, dot>=0.94, perpDist<=1.35m),
    // heal ONLY that ally; otherwise heal ONLY the local player.
    if (params.spellId === 'vera_verto') {
      const healVal = params.healAmount ?? 20;
      let aimedAlly: { id: string; name: string; x: number; y: number; z: number } | null = null;
      if (this.remoteMeshes.size > 0) {
        let bestDist = Infinity;
        for (const [remoteId, entry] of this.remoteMeshes.entries()) {
          const allyCenter = _v3.set(entry.data.x, entry.data.y + 1.1, entry.data.z);
          const toAlly = _v2.copy(allyCenter).sub(this.camera.position);
          const dist = toAlly.length();
          if (dist > 0.2 && dist <= 18) {
            const alongRay = toAlly.dot(_forward);
            if (alongRay <= 0) continue;
            const dot = alongRay / dist;
            const perpSq = Math.max(0, dist * dist - alongRay * alongRay);
            const perpDist = Math.sqrt(perpSq);
            if (dot >= 0.94 && perpDist <= 1.35 && dist < bestDist) {
              if (
                !segmentHitsWall(
                  this.camera.position.x,
                  this.camera.position.z,
                  entry.data.x,
                  entry.data.z,
                  this.labyrinthWalls,
                  0.15
                )
              ) {
                bestDist = dist;
                aimedAlly = {
                  id: remoteId,
                  name: entry.data.name,
                  x: entry.data.x,
                  y: entry.data.y,
                  z: entry.data.z,
                };
              }
            }
          }
        }
      }

      this.callbacks.onQuestEvent('transfigure', 1);

      if (aimedAlly) {
        _v2.set(aimedAlly.x, aimedAlly.y + 1.1, aimedAlly.z);
        this.spawnParticles(_v2, 0x22c55e, 28, 5.8);
        this.callbacks.onMultiplayerHeal?.(aimedAlly.id, healVal);
        this.lastCastBanner = {
          spellName: `💚 +${healVal} ОЗ союзнику «${aimedAlly.name}»!`,
          qualityPercent: params.castQualityPercent,
          damage: healVal,
          detail: '',
          color: '#22c55e',
          timestamp: performance.now(),
        };
      } else {
        const prevHp = this.hp;
        this.hp = Math.min(this.maxHp, this.hp + healVal);
        this.recordHealFeedback(prevHp, this.hp - prevHp);
        if (spellLevel >= 6) {
          this.playerBurnTimer = 0;
          this.playerStunTimer = 0;
          this.playerRegenTimer = 4.0;
        }
        this.spawnParticles(_v2.copy(this.playerPos).setY(1.2), 0x22c55e, 28, 5.5);
        this.lastCastBanner = {
          spellName:
            spellLevel >= 6
              ? `+${healVal} ОЗ · Очищение + Регенерация 4с`
              : `+${healVal} здоровья`,
          qualityPercent: params.castQualityPercent,
          damage: healVal,
          detail: '',
          color: '#22c55e',
          timestamp: performance.now(),
        };
      }

      return {
        origin: { x: spawnPos.x, y: spawnPos.y, z: spawnPos.z },
        direction: { x: _forward.x, y: _forward.y, z: _forward.z },
      };
    }

    // Special Handling 2: ENGORGIO ('engorgio' -> Рост):
    // - Aiming at Water ('water') -> Summons Water Helper (`Водяной Помощник`, 2 spheres, lasts 1–3 min, shoots water balls)
    // - Aiming at Snow ('snow') -> Summons Snowman (`Боевой Снеговик`, 3 spheres, lasts 1–3 min, shoots snowballs)
    // - Aiming at neither ('none') -> Automatically grows/buffs the Cat / Tamed Pet for 10s (16s at Lv6)!
    if (params.spellId === 'engorgio') {
      if (spellLevel >= 6) {
        this.hp = Math.min(this.maxHp, this.hp + 15);
        this.mp = Math.min(this.maxMp, this.mp + 15);
      }
      const aimInfo = this.getAimedSurfaceInfo();
      if (aimInfo.target === 'water') {
        const ally = this.summonElementalAlly(
          'water_spirit',
          params.castQualityPercent,
          spellLevel,
          aimInfo.point ?? undefined
        );
        this.callbacks.onQuestEvent('transfigure', 1);
        this.lastCastBanner = {
          spellName: `💧 ${ally.name} призван (${Math.round(ally.remainingSec)}с · урон ${ally.attackDamage})`,
          qualityPercent: params.castQualityPercent,
          damage: ally.attackDamage,
          detail: '',
          color: '#0ea5e9',
          timestamp: performance.now(),
        };
        return {
          origin: { x: spawnPos.x, y: spawnPos.y, z: spawnPos.z },
          direction: { x: _forward.x, y: _forward.y, z: _forward.z },
        };
      }

      if (aimInfo.target === 'snow') {
        const ally = this.summonElementalAlly(
          'snowman',
          params.castQualityPercent,
          spellLevel,
          aimInfo.point ?? undefined
        );
        this.callbacks.onQuestEvent('transfigure', 1);
        this.lastCastBanner = {
          spellName: `⛄ ${ally.name} призван (${Math.round(ally.remainingSec)}с · урон ${ally.attackDamage})`,
          qualityPercent: params.castQualityPercent,
          damage: ally.attackDamage,
          detail: '',
          color: '#38bdf8',
          timestamp: performance.now(),
        };
        return {
          origin: { x: spawnPos.x, y: spawnPos.y, z: spawnPos.z },
          direction: { x: _forward.x, y: _forward.y, z: _forward.z },
        };
      }

      // Not aiming at water or snow -> Automatically grow/buff the Cat / Tamed Pet!
      if (!this.activeTamedPet) {
        this.selectAndTamePet('cat');
      }
      if (this.activeTamedPet) {
        const pet = this.activeTamedPet;
        const buffDur = params.petDurationSec || (spellLevel >= 6 ? 16 : ENGORGIO_BUFF_DURATION_SEC);
        pet.engorgioTimer = buffDur;
        pet.engorgioScaleMult = params.animalScaleMultiplier;
        pet.engorgioDamageMult = params.petDamageMultiplier ?? 1.8;
        pet.targetScale = Number((pet.baseScale * pet.engorgioScaleMult).toFixed(2));
        pet.attackPower = Math.round(pet.baseAttack * pet.engorgioDamageMult);
        this.updatePetBadge(pet);
        this.spawnParticles(pet.position, 0x10b981, 28, 6.5);
        this.callbacks.onQuestEvent('transfigure', 1);

        this.lastCastBanner = {
          spellName: `Рост: ${pet.name} (${buffDur}с · урон ${pet.attackPower})`,
          qualityPercent: params.castQualityPercent,
          damage: pet.attackPower,
          detail: '',
          color: '#10b981',
          timestamp: performance.now(),
        };
      }

      this.spawnSpellProjectile({
        spellId: 'engorgio',
        spellLevel,
        casterId: 'local',
        origin: spawnPos.clone(),
        direction: _forward.clone(),
        damage: params.finalDamage,
        qualityPercent: params.castQualityPercent,
        colorHex: '#4ade80',
      });

      return {
        origin: { x: spawnPos.x, y: spawnPos.y, z: spawnPos.z },
        direction: { x: _forward.x, y: _forward.y, z: _forward.z },
      };
    }

    // Mark player as actively engaging in combat so the Elemental Ally joins the battle!
    this.playerCombatEngageTimer = 10.0;

    // If casting Ice (`glacius` [2]) while aiming at Water, freeze part of the water into a Snow patch (`Снег`)!
    if (params.spellId === 'glacius') {
      const aimInfo = this.getAimedSurfaceInfo();
      if (aimInfo.target === 'water' && aimInfo.point) {
        this.freezeWaterIntoSnowPatch(aimInfo.point);
        this.callbacks.onQuestEvent('transfigure', 1);
        this.lastCastBanner = {
          spellName: `❄️ Вода заморожена в Снег! Наведите [6] Рост (3 кружка) для Снеговика`,
          qualityPercent: params.castQualityPercent,
          damage: params.finalDamage,
          detail: '',
          color: '#38bdf8',
          timestamp: performance.now(),
        };
      }
    }

    const count = params.projectileCount ?? 1;

    // Special Handling 3: Wingardium Leviosa (Telekinesis Grab / Shield / Throw)
    if (params.spellId === 'wingardium') {
      this.activeWingardiumLevel = spellLevel;
      const lv6Mult = spellLevel >= 6 ? 1.5 : 1.0;
      if (this.heldProp) {
        const thrown = this.heldProp;
        this.heldProp = null;
        thrown.isHeld = false;
        thrown.isThrown = true;
        // Red explosive barrels deal higher AoE damage scaled by Wingardium power (+50% at Lv6)!
        thrown.throwDamage = Math.round(
          (thrown.kind === 'barrel'
            ? calculateExplosiveBarrelDamage(params.finalDamage)
            : params.finalDamage) * lv6Mult
        );
        thrown.velocity.copy(_forward).multiplyScalar(28);
        thrown.velocity.y += 2.5;
        this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.22);
        this.callbacks.onQuestEvent('transfigure', 1);
        this.emitWorldEvent({
          kind: 'prop_sync',
          stage: this.labyrinthStage,
          targetId: thrown.id,
          x: Number(thrown.mesh.position.x.toFixed(2)),
          y: Number(thrown.mesh.position.y.toFixed(2)),
          z: Number(thrown.mesh.position.z.toFixed(2)),
          vx: Number(thrown.velocity.x.toFixed(2)),
          vy: Number(thrown.velocity.y.toFixed(2)),
          vz: Number(thrown.velocity.z.toFixed(2)),
          isHeld: false,
          isThrown: true,
          throwDamage: thrown.throwDamage,
        });
        return {
          origin: { x: spawnPos.x, y: spawnPos.y, z: spawnPos.z },
          direction: { x: _forward.x, y: _forward.y, z: _forward.z },
        };
      } else {
        // Strict Direct-Aim Only for Wingardium Leviosa (`Левиоса`):
        // Only pulls a physics object if the player's crosshair ray points directly at it!
        let bestProp: PhysicsProp | null = null;
        let bestDist = Infinity;
        for (const prop of this.props) {
          if (prop.isPet || prop.explodedTimer > 0) continue;
          const propCenter = _v3.copy(prop.mesh.position).setY(prop.mesh.position.y + 0.65);
          const toProp = _v2.copy(propCenter).sub(this.camera.position);
          const dist = toProp.length();
          if (dist < 18 && dist > 0.2) {
            const alongRay = toProp.dot(_forward);
            if (alongRay <= 0) continue;
            const dot = alongRay / dist;
            // Perpendicular distance from camera aim ray to the object's center
            const perpSq = Math.max(0, dist * dist - alongRay * alongRay);
            const perpDist = Math.sqrt(perpSq);
            if (dot >= 0.965 && perpDist <= 1.15 && dist < bestDist) {
              bestDist = dist;
              bestProp = prop;
            }
          }
        }
        if (bestProp) {
          bestProp.isHeld = true;
          bestProp.isThrown = false;
          this.heldProp = bestProp;
          this.spawnParticles(bestProp.mesh.position, 0x38bdf8, 18, 5);
          this.callbacks.onQuestEvent('transfigure', 1);
          this.emitWorldEvent({
            kind: 'prop_sync',
            stage: this.labyrinthStage,
            targetId: bestProp.id,
            x: Number(bestProp.mesh.position.x.toFixed(2)),
            y: Number(bestProp.mesh.position.y.toFixed(2)),
            z: Number(bestProp.mesh.position.z.toFixed(2)),
            isHeld: true,
            isThrown: false,
          });
          return {
            origin: { x: spawnPos.x, y: spawnPos.y, z: spawnPos.z },
            direction: { x: _forward.x, y: _forward.y, z: _forward.z },
          };
        }
      }
    }

    // If casting Fire spell (`Огонь` / `incendio`) while standing close to an unlit campfire, ignite it!
    if (params.spellId === 'incendio') {
      for (const cf of this.campfires) {
        if (!cf.isLit && cf.position.distanceTo(this.playerPos) < 5.0) {
          _v2.copy(cf.position).sub(this.playerPos).setY(0).normalize();
          const flatFwd = _v3.copy(_forward).setY(0).normalize();
          if (_v2.dot(flatFwd) > 0.35 || cf.position.distanceTo(this.playerPos) < 2.8) {
            this.igniteCampfire(cf);
          }
        }
      }
    }

    // Projectile 1: Directly along the crosshair aim vector
    this.spawnSpellProjectile({
      spellId: params.spellId,
      spellLevel,
      casterId: 'local',
      origin: spawnPos.clone(),
      direction: _forward.clone(),
      damage: params.finalDamage,
      qualityPercent: params.castQualityPercent,
      animalScale: params.animalScaleMultiplier,
      petDuration: params.petDurationSec,
      colorHex: spell.color,
    });

    // Projectile 2 (for Level 4+ combat spells): Spawns slightly lower and flies slightly below the crosshair!
    if (count >= 2) {
      const lowerOrigin = spawnPos.clone();
      lowerOrigin.y -= 0.26;
      const lowerDir = _forward.clone();
      lowerDir.y -= 0.048;
      lowerDir.normalize();
      this.spawnSpellProjectile({
        spellId: params.spellId,
        spellLevel,
        casterId: 'local',
        origin: lowerOrigin,
        direction: lowerDir,
        damage: params.finalDamage,
        qualityPercent: params.castQualityPercent,
        animalScale: params.animalScaleMultiplier,
        petDuration: params.petDurationSec,
        colorHex: spell.color,
      });
    }

    return {
      origin: { x: spawnPos.x, y: spawnPos.y, z: spawnPos.z },
      direction: { x: _forward.x, y: _forward.y, z: _forward.z },
    };
  }

  public spawnSpellProjectile(opts: {
    spellId: SpellId;
    spellLevel?: number;
    isFireWall?: boolean;
    isMudBall?: boolean;
    isArrow?: boolean;
    projectileScale?: number;
    speedOverride?: number;
    casterId: string;
    sourceEnemyId?: string;
    origin: THREE.Vector3;
    direction: THREE.Vector3;
    damage: number;
    qualityPercent: number;
    animalScale?: number;
    petDuration?: number;
    colorHex: string | number;
    isPetAttack?: boolean;
  }) {
    if (opts.casterId === 'enemy') {
      const dist = opts.origin.distanceTo(this.playerPos);
      audioEngine.playEnemySpellCast(opts.isArrow ? 'wingardium' : opts.spellId, dist);
    }
    const col = new THREE.Color(opts.colorHex);
    let mesh: THREE.Object3D;

    if (opts.isFireWall) {
      // Moving Wall of Fire (`Огненная стена`) launched by Stage 4 Fire Demon & Tri-Elemental Boss!
      const wallGroup = new THREE.Group();
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 1.8,
        roughness: 0.18,
        transparent: true,
        opacity: 0.9,
      });
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.85,
      });
      const wallBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.55, 0.42), wallMat);
      wallGroup.add(wallBody);

      for (let k = -2; k <= 2; k++) {
        const crest = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.85, 5), coreMat);
        crest.position.set(k * 0.68, 0.85, 0);
        wallGroup.add(crest);
      }
      wallGroup.position.copy(opts.origin);
      wallGroup.rotation.y = Math.atan2(opts.direction.x, opts.direction.z);
      mesh = wallGroup;
    } else if (opts.isMudBall) {
      // Stage 5 Mud Monster Giant Mud Ball (`в 5 раз больше стандартных шариков обычных мобов`)
      const stdRadius = 0.24;
      const mudRadius = stdRadius * MUD_BALL_SCALE_MULTIPLIER; // 5x larger!
      const mudGroup = new THREE.Group();
      const mudMat = new THREE.MeshStandardMaterial({
        color: 0x451a03,
        emissive: 0x78350f,
        emissiveIntensity: 0.55,
        roughness: 0.45,
        flatShading: true,
      });
      const coreSphere = new THREE.Mesh(new THREE.DodecahedronGeometry(mudRadius * 0.62, 1), mudMat);
      mudGroup.add(coreSphere);
      mudGroup.position.copy(opts.origin);
      mesh = mudGroup;
    } else if (opts.isArrow) {
      // Stage 5 Skeleton Archer Arrow matching the reference sheet (`wooden shaft + steel broadhead + feathered tail`)
      const arrowGroup = new THREE.Group();
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.026, 1.02, 6),
        new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.55 })
      );
      shaft.rotation.x = Math.PI / 2;
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.068, 0.24, 4),
        new THREE.MeshStandardMaterial({
          color: 0xcbd5e1,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.55,
          roughness: 0.3,
          metalness: 0.75,
        })
      );
      tip.rotation.x = Math.PI / 2;
      tip.position.z = 0.56;
      const fletching = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.09, 0.18),
        new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.78 })
      );
      fletching.position.z = -0.42;
      arrowGroup.add(shaft, tip, fletching);
      arrowGroup.position.copy(opts.origin);
      arrowGroup.rotation.y = Math.atan2(opts.direction.x, opts.direction.z);
      mesh = arrowGroup;
    } else if (
      !opts.isPetAttack &&
      this.graphicsQuality === 'high' &&
      (opts.spellId === 'incendio' ||
        opts.spellId === 'glacius' ||
        opts.spellId === 'expelliarmus' ||
        opts.spellId === 'stupefy' ||
        opts.spellId === 'wingardium')
    ) {
      const scaleMult = opts.projectileScale ?? 1;
      const radius = (0.2 + (opts.qualityPercent / 100) * 0.18) * scaleMult;
      mesh = this.buildHighGraphicsProjectileMesh(
        opts.spellId,
        radius,
        col,
        opts.origin,
        opts.direction
      );
    } else {
      const scaleMult = opts.projectileScale ?? (opts.isPetAttack ? 0.55 : 1);
      const radius = (0.2 + (opts.qualityPercent / 100) * 0.18) * scaleMult;
      const geo = new THREE.OctahedronGeometry(radius, 1);
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.5,
        roughness: 0.15,
      });
      mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(opts.origin);
    }

    this.scene.add(mesh);

    const rawSpeed =
      opts.speedOverride !== undefined
        ? opts.speedOverride
        : opts.isArrow
        ? SKELETON_ARROW_SPEED
        : opts.isFireWall
        ? 11.5
        : opts.isMudBall
        ? 11.2
        : opts.casterId === 'enemy'
        ? 13
        : 26;
    const enemyProjSpeedMult =
      opts.casterId === 'enemy'
        ? getDiabloDifficultyMultipliers(this.getEffectiveDifficulty(), this.getEffectiveStage())
            .projectileSpeedMultiplier
        : 1.0;
    const speed = rawSpeed * enemyProjSpeedMult;
    this.projectiles.push({
      active: true,
      spellId: opts.spellId,
      spellLevel: opts.spellLevel ?? 1,
      isFireWall: opts.isFireWall ?? false,
      isMudBall: opts.isMudBall ?? false,
      isArrow: opts.isArrow ?? false,
      isPetAttack: opts.isPetAttack ?? false,
      casterId: opts.casterId,
      sourceEnemyId: opts.sourceEnemyId,
      mesh,
      position: opts.origin.clone(),
      velocity: opts.direction.clone().normalize().multiplyScalar(speed),
      damage: opts.damage,
      qualityPercent: opts.qualityPercent,
      animalScale: opts.animalScale ?? 1.4,
      petDuration: opts.petDuration ?? 20,
      life: opts.isFireWall ? 4.0 : 3.4,
      color: col,
    });
  }

  /**
   * Builds high-detail 3D spell projectile meshes for High Graphics (`graphicsQuality === 'high'`)
   * matching the reference sheet (`/public/assets/aistudio/image_75db2109.png`):
   * 1. `incendio` (FIREBALL / ОГНЕННЫЙ СНАРЯД): Golden-yellow core + spiky star corona + multi-layer flame comet tail + trailing embers.
   * 2. `glacius` (ICE SHARD / ЛЕДЯНОЙ СНАРЯД): Faceted cyan-white diamond crystal head + crown of jagged ice spikes fanning backward + ice fragments.
   * 3. `expelliarmus` (LIGHTNING BOLT / СНАРЯД МОЛНИИ): Electric blue sphere core + jagged yellow-white lightning arcs wrapping sphere & forked tail bolts.
   * 4. `stupefy` (KNOCKBACK DISC / ОТТАЛКИВАЮЩИЙ СНАРЯД): Flat turquoise-cyan energy disc with concentric glowing shockwave rings.
   * 5. `wingardium` (FEATHER PROJECTILE / СНАРЯД-ПЁРЫШКО): Glowing pale-blue/white curved magical feather with quill shaft and layered barbs.
   */
  private buildHighGraphicsProjectileMesh(
    spellId: SpellId,
    radius: number,
    col: THREE.Color,
    origin: THREE.Vector3,
    direction: THREE.Vector3
  ): THREE.Group {
    const group = new THREE.Group();
    group.userData.isDirectionalProjectile = true;
    group.userData.highDetailProjectileSpell = spellId;
    const r = Math.max(0.22, radius);

    if (spellId === 'incendio') {
      // 1. FIREBALL (ОГНЕННЫЙ СНАРЯД):
      // Front: bright golden-yellow sphere surrounded by a spiky orange-red star corona.
      // Side / 3-4: tapered multi-layer flame comet tail (-Z) + floating glowing ember cubes.
      const innerCoreMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const midFlameMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.8,
        roughness: 0.2,
        flatShading: true,
      });
      const outerFlameMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 1.6,
        roughness: 0.25,
        flatShading: true,
      });
      const tailTipMat = new THREE.MeshBasicMaterial({ color: 0xea580c });

      const coreSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.92, 2), innerCoreMat);
      coreSphere.position.z = r * 0.35;
      group.add(coreSphere);

      const midShell = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 1.08, 1), midFlameMat);
      midShell.position.z = r * 0.22;
      group.add(midShell);

      // Spiky star-like flame corona around the front sphere (10 radial cones)
      const spikeCount = 10;
      for (let i = 0; i < spikeCount; i++) {
        const angle = (i / spikeCount) * Math.PI * 2;
        const spike = new THREE.Mesh(
          new THREE.ConeGeometry(r * 0.32, r * 0.72, 4),
          i % 2 === 0 ? outerFlameMat : midFlameMat
        );
        spike.position.set(
          Math.cos(angle) * r * 0.95,
          Math.sin(angle) * r * 0.95,
          r * 0.15
        );
        spike.rotation.z = angle - Math.PI / 2;
        spike.rotation.x = -0.32; // slightly swept back
        group.add(spike);
      }

      // Tapered multi-layer comet tail extending along -Z
      const mainTail = new THREE.Mesh(
        new THREE.ConeGeometry(r * 1.05, r * 3.8, 7),
        outerFlameMat
      );
      mainTail.rotation.x = -Math.PI / 2;
      mainTail.position.z = -r * 1.55;
      group.add(mainTail);

      const innerTail = new THREE.Mesh(
        new THREE.ConeGeometry(r * 0.76, r * 2.7, 6),
        midFlameMat
      );
      innerTail.rotation.x = -Math.PI / 2;
      innerTail.position.set(0, r * 0.04, -r * 1.05);
      group.add(innerTail);

      // Jagged side flame fins along the tail
      for (let k = 0; k < 4; k++) {
        const finAngle = (k / 4) * Math.PI * 2 + 0.4;
        const fin = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, r * 1.65, 4), outerFlameMat);
        fin.rotation.x = -Math.PI / 2 + Math.sin(finAngle) * 0.22;
        fin.rotation.y = Math.cos(finAngle) * 0.22;
        fin.position.set(
          Math.cos(finAngle) * r * 0.55,
          Math.sin(finAngle) * r * 0.55,
          -r * (1.1 + k * 0.32)
        );
        group.add(fin);
      }

      // Trailing ember particles floating around the comet tail
      const emberOffsets = [
        [0.85, 0.72, -0.9],
        [-0.92, -0.55, -1.35],
        [0.65, -0.82, -1.85],
        [-0.75, 0.68, -2.35],
        [0.35, 0.48, -2.95],
        [-0.32, -0.42, -3.35],
      ];
      for (let e = 0; e < emberOffsets.length; e++) {
        const [ex, ey, ez] = emberOffsets[e];
        const ember = new THREE.Mesh(
          new THREE.OctahedronGeometry(r * (0.22 - e * 0.022), 0),
          e % 2 === 0 ? innerCoreMat : tailTipMat
        );
        ember.position.set(ex * r, ey * r, ez * r);
        group.add(ember);
      }
    } else if (spellId === 'glacius') {
      // 2. ICE SHARD (ЛЕДЯНОЙ СНАРЯД):
      // Front: sharp faceted cyan-white crystalline cluster.
      // Side / 3-4: faceted diamond crystal nose + angled jagged ice spikes fanning backward + trailing ice shards.
      const iceTipMat = new THREE.MeshStandardMaterial({
        color: 0xf0f9ff,
        emissive: 0x7dd3fc,
        emissiveIntensity: 1.5,
        roughness: 0.08,
        metalness: 0.25,
        flatShading: true,
      });
      const iceBodyMat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x0284c7,
        emissiveIntensity: 1.35,
        roughness: 0.12,
        metalness: 0.3,
        flatShading: true,
      });
      const iceDarkMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 1.2,
        roughness: 0.18,
        flatShading: true,
      });

      // Faceted crystalline diamond head (+Z)
      const headCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(r * 0.95, 0), iceTipMat);
      headCrystal.scale.set(0.95, 0.95, 1.55);
      headCrystal.position.z = r * 0.45;
      group.add(headCrystal);

      // Long central ice lance tail (-Z)
      const mainIceTail = new THREE.Mesh(new THREE.ConeGeometry(r * 0.78, r * 3.9, 5), iceBodyMat);
      mainIceTail.rotation.x = -Math.PI / 2;
      mainIceTail.position.z = -r * 1.55;
      group.add(mainIceTail);

      // Crown of 9 sharp jagged crystal spikes fanning outward and backward (matching Front & 3/4 views)
      const crystalCount = 9;
      for (let i = 0; i < crystalCount; i++) {
        const angle = (i / crystalCount) * Math.PI * 2;
        const len = r * (1.75 + (i % 3) * 0.48);
        const shard = new THREE.Mesh(
          new THREE.ConeGeometry(r * 0.34, len, 4),
          i % 2 === 0 ? iceTipMat : iceDarkMat
        );
        const tiltOut = 0.42 + (i % 2) * 0.16;
        const dirVec = new THREE.Vector3(
          Math.cos(angle) * Math.sin(tiltOut),
          Math.sin(angle) * Math.sin(tiltOut),
          -Math.cos(tiltOut)
        ).normalize();
        shard.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec);
        shard.position.set(
          Math.cos(angle) * r * 0.48,
          Math.sin(angle) * r * 0.48,
          -r * (0.35 + (i % 3) * 0.25)
        );
        group.add(shard);
      }

      // Detached trailing ice crystal fragments behind the tail
      const shardOffsets = [
        [0.75, 0.55, -2.0],
        [-0.82, 0.38, -2.45],
        [0.45, -0.68, -2.85],
        [-0.48, -0.52, -3.35],
        [0.15, 0.42, -3.75],
      ];
      for (let s = 0; s < shardOffsets.length; s++) {
        const [sx, sy, sz] = shardOffsets[s];
        const frag = new THREE.Mesh(new THREE.ConeGeometry(r * 0.16, r * 0.65, 4), iceTipMat);
        frag.rotation.x = -Math.PI / 2;
        frag.position.set(sx * r, sy * r, sz * r);
        group.add(frag);
      }
    } else if (spellId === 'expelliarmus') {
      // 3. LIGHTNING BOLT (СНАРЯД МОЛНИИ):
      // Front: glowing electric blue sphere wrapped in bright yellow-white jagged lightning arcs.
      // Side / 3-4: blue-cyan energy orb head + forked zig-zag yellow-white lightning bolt tails.
      const coreOrbMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 2.0,
        roughness: 0.1,
      });
      const auraOrbMat = new THREE.MeshBasicMaterial({
        color: 0x0ea5e9,
        transparent: true,
        opacity: 0.42,
      });
      const boltYellowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const boltGoldMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

      const coreOrb = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.88, 2), coreOrbMat);
      coreOrb.position.z = r * 0.35;
      group.add(coreOrb);

      const auraOrb = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 1.18, 1), auraOrbMat);
      auraOrb.position.z = r * 0.35;
      group.add(auraOrb);

      // Front iconic zig-zag lightning bolt crest across the sphere face
      const crestSegments = [
        { x: 0.18, y: 0.52, z: 0.98, rotZ: -0.55, len: 0.62 },
        { x: 0.0, y: 0.05, z: 1.02, rotZ: 0.65, len: 0.55 },
        { x: -0.16, y: -0.45, z: 0.96, rotZ: -0.52, len: 0.62 },
      ];
      for (const seg of crestSegments) {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(r * 0.22, r * seg.len, r * 0.14),
          boltYellowMat
        );
        bar.position.set(seg.x * r, seg.y * r, seg.z * r);
        bar.rotation.z = seg.rotZ;
        group.add(bar);
      }

      // 4 Forked zig-zag lightning bolt tails streaming backward along -Z
      for (let b = 0; b < 4; b++) {
        const baseAngle = (b / 4) * Math.PI * 2 + 0.35;
        let prevPt = new THREE.Vector3(
          Math.cos(baseAngle) * r * 0.65,
          Math.sin(baseAngle) * r * 0.65,
          r * 0.2
        );
        const segSteps = 5;
        for (let s = 1; s <= segSteps; s++) {
          const t = s / segSteps;
          const zig = (s % 2 === 0 ? 1 : -1) * r * 0.36 * (1 - t * 0.45);
          const nextPt = new THREE.Vector3(
            Math.cos(baseAngle) * r * (0.55 * (1 - t * 0.75)) + Math.cos(baseAngle + 1.57) * zig,
            Math.sin(baseAngle) * r * (0.55 * (1 - t * 0.75)) + Math.sin(baseAngle + 1.57) * zig,
            r * 0.2 - t * r * 3.8
          );
          const segVec = new THREE.Vector3().subVectors(nextPt, prevPt);
          const segLen = segVec.length();
          const thickness = r * (0.14 * (1 - t * 0.55));
          const boltSeg = new THREE.Mesh(
            new THREE.CylinderGeometry(thickness * 0.65, thickness, segLen, 5),
            s % 2 === 0 ? boltYellowMat : boltGoldMat
          );
          boltSeg.position.copy(prevPt).addScaledVector(segVec, 0.5);
          boltSeg.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            segVec.clone().normalize()
          );
          group.add(boltSeg);
          prevPt = nextPt;
        }
      }
    } else if (spellId === 'stupefy') {
      // 4. KNOCKBACK DISC (ОТТАЛКИВАЮЩИЙ СНАРЯД):
      // Flat turquoise-cyan energy disc with concentric glowing shockwave rings.
      group.userData.isSpinningDisc = true;
      const discBodyMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 1.5,
        roughness: 0.15,
        metalness: 0.25,
      });
      const ringGlowMat = new THREE.MeshBasicMaterial({ color: 0xa5f3fc });
      const rimGlowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

      const discRadius = r * 1.55;
      const discThickness = r * 0.2;
      const discCore = new THREE.Mesh(
        new THREE.CylinderGeometry(discRadius, discRadius, discThickness, 28),
        discBodyMat
      );
      // Slight tilt so both the flat side profile and concentric top rings are visible in flight
      discCore.rotation.x = 0.22;
      group.add(discCore);

      const outerRim = new THREE.Mesh(
        new THREE.TorusGeometry(discRadius, r * 0.11, 8, 32),
        rimGlowMat
      );
      outerRim.rotation.x = Math.PI / 2 + 0.22;
      group.add(outerRim);

      for (const ringRatio of [0.76, 0.48, 0.22]) {
        for (const sideY of [-discThickness * 0.55, discThickness * 0.55]) {
          const cRing = new THREE.Mesh(
            new THREE.TorusGeometry(discRadius * ringRatio, r * 0.048, 6, 24),
            ringGlowMat
          );
          cRing.rotation.x = Math.PI / 2 + 0.22;
          cRing.position.y = sideY;
          group.add(cRing);
        }
      }
    } else {
      // 5. FEATHER PROJECTILE (СНАРЯД-ПЁРЫШКО / wingardium):
      // Glowing pale-blue/white aerodynamic curved feather with central quill shaft and layered barbs.
      group.userData.isFeather = true;
      const quillMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const vaneLightMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x7dd3fc,
        emissiveIntensity: 1.45,
        roughness: 0.2,
        flatShading: true,
      });
      const vaneMidMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.25,
        roughness: 0.25,
        flatShading: true,
      });
      const auraMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.28,
      });

      const featherLen = r * 3.6;
      // Central quill shaft (rachis) with slight graceful arch
      const shaftSegs = 6;
      for (let i = 0; i < shaftSegs; i++) {
        const t0 = i / shaftSegs;
        const t1 = (i + 1) / shaftSegs;
        const z0 = (0.45 - t0) * featherLen;
        const z1 = (0.45 - t1) * featherLen;
        const y0 = Math.sin(t0 * Math.PI) * r * 0.28;
        const y1 = Math.sin(t1 * Math.PI) * r * 0.28;
        const p0 = new THREE.Vector3(0, y0, z0);
        const p1 = new THREE.Vector3(0, y1, z1);
        const segVec = new THREE.Vector3().subVectors(p1, p0);
        const quillSeg = new THREE.Mesh(
          new THREE.CylinderGeometry(r * 0.045 * (1 - t1 * 0.5), r * 0.055 * (1 - t0 * 0.3), segVec.length(), 6),
          quillMat
        );
        quillSeg.position.copy(p0).addScaledVector(segVec, 0.5);
        quillSeg.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          segVec.clone().normalize()
        );
        group.add(quillSeg);
      }

      // Layered feather barbs/vanes along left and right sides of the shaft
      const barbPairs = 7;
      for (let b = 0; b < barbPairs; b++) {
        const t = b / (barbPairs - 1); // 0 (front tip) .. 1 (back base)
        const profile = Math.sin(Math.pow(t, 0.75) * Math.PI * 0.92);
        const halfWidth = r * (0.22 + profile * 0.68);
        const zPos = (0.38 - t * 0.82) * featherLen;
        const yArch = Math.sin(t * Math.PI) * r * 0.28;
        for (const side of [-1, 1] as const) {
          const barb = new THREE.Mesh(
            new THREE.BoxGeometry(halfWidth, r * 0.07, featherLen * 0.16),
            b % 2 === 0 ? vaneLightMat : vaneMidMat
          );
          barb.position.set(side * halfWidth * 0.48, yArch, zPos);
          barb.rotation.y = side * -0.38; // swept backward toward the quill stem
          barb.rotation.z = side * -0.12;
          group.add(barb);
        }
      }

      // Rounded aerodynamic front feather tip (+Z)
      const tipVane = new THREE.Mesh(
        new THREE.ConeGeometry(r * 0.42, r * 0.95, 5),
        vaneLightMat
      );
      tipVane.scale.set(1.15, 0.22, 1.0);
      tipVane.rotation.x = Math.PI / 2;
      tipVane.position.set(0, r * 0.08, featherLen * 0.46);
      group.add(tipVane);

      // Soft glowing wind aura around the feather
      const featherAura = new THREE.Mesh(
        new THREE.SphereGeometry(r * 0.72, 10, 8),
        auraMat
      );
      featherAura.scale.set(1.1, 0.45, 2.6);
      featherAura.position.set(0, r * 0.12, -featherLen * 0.05);
      group.add(featherAura);
    }

    group.position.copy(origin);
    const lookTarget = _v2.copy(origin).add(direction);
    group.lookAt(lookTarget);
    return group;
  }

  /**
   * Spawns a Stage 5 Mud Monster Mud Puddle (`Грязевая лужа`):
   * Lies on the floor for 5.0 seconds (`MUD_PUDDLE_DURATION_SEC = 5.0`) and slows player movement by 50% (`MUD_PUDDLE_SLOW_FACTOR = 0.50`)!
   */
  private spawnMudPuddle(center: THREE.Vector3) {
    const radius = MUD_PUDDLE_RADIUS;
    const group = new THREE.Group();
    group.position.set(center.x, 0.04, center.z);

    const discGeo = new THREE.CircleGeometry(radius, 28);
    discGeo.rotateX(-Math.PI / 2);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x451a03,
      emissive: 0x78350f,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      transparent: true,
      opacity: 0.88,
    });
    const disc = new THREE.Mesh(discGeo, discMat);

    const rimGeo = new THREE.RingGeometry(radius - 0.25, radius, 28);
    rimGeo.rotateX(-Math.PI / 2);
    const rim = new THREE.Mesh(
      rimGeo,
      new THREE.MeshBasicMaterial({
        color: 0xd97706,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
      })
    );
    rim.position.y = 0.02;

    group.add(disc, rim);
    this.worldContentGroup.add(group);

    this.mudPuddles.push({
      id: `mudpuddle_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      position: new THREE.Vector3(center.x, 0, center.z),
      radius,
      remainingSec: MUD_PUDDLE_DURATION_SEC,
      group,
    });
  }

  /**
   * Spawns a Stage 5 Fire Worm Boss Burning Floor Pool (`Огненная лужа`):
   * Burns on the floor for 4.0 seconds (`WORM_FIRE_POOL_DURATION_SEC = 4.0`) and ignites the player for 2.0 seconds (`WORM_FIRE_POOL_BURN_SEC = 2.0`)!
   */
  private spawnFirePool(center: THREE.Vector3, damagePerTick: number) {
    const radius = WORM_FIRE_POOL_RADIUS;
    const group = new THREE.Group();
    group.position.set(center.x, 0.05, center.z);

    const discGeo = new THREE.CircleGeometry(radius, 32);
    discGeo.rotateX(-Math.PI / 2);
    const disc = new THREE.Mesh(
      discGeo,
      new THREE.MeshBasicMaterial({
        color: 0xea580c,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      })
    );

    const ringGeo = new THREE.RingGeometry(radius - 0.26, radius, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      })
    );
    ring.position.y = 0.02;

    group.add(disc, ring);
    this.worldContentGroup.add(group);

    this.firePools.push({
      id: `firepool_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      position: new THREE.Vector3(center.x, 0, center.z),
      radius,
      remainingSec: WORM_FIRE_POOL_DURATION_SEC,
      tickAccum: 0.5,
      damagePerTick,
      group,
    });
  }

  /**
   * Spawns a Stage 5 Skeleton Hammer-Shield Linear Ground Earthquake (`полоской пошел урон в сторону меня типа землетрясение земли`)!
   * Shows a pulsing red-orange forward floor telegraph along +Z for 1.0s before erupting rock spikes and dealing damage for 0.75s.
   */
  private spawnEarthquakeLine(origin: THREE.Vector3, dir: THREE.Vector3, damage: number) {
    const flatDir = dir.clone().setY(0);
    if (flatDir.lengthSq() < 1e-6) {
      flatDir.set(0, 0, 1);
    } else {
      flatDir.normalize();
    }
    const length = SKELETON_EARTHQUAKE_LENGTH;
    const stripWidth = SKELETON_EARTHQUAKE_WIDTH;

    const { group, stripMesh, spikesGroup } = buildEarthquakeLineVisual(length, stripWidth);
    group.position.set(origin.x, 0.06, origin.z);
    group.rotation.y = Math.atan2(flatDir.x, flatDir.z);

    this.worldContentGroup.add(group);
    group.updateMatrixWorld(true);

    this.earthquakeLines.push({
      id: `eq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      origin: new THREE.Vector3(origin.x, 0, origin.z),
      direction: flatDir,
      length,
      stripWidth,
      telegraphTimer: SKELETON_EARTHQUAKE_TELEGRAPH_SEC,
      activeTimer: SKELETON_EARTHQUAKE_ACTIVE_SEC,
      damage,
      hasDamagedPlayer: false,
      group,
      stripMesh,
      spikesGroup,
    });
  }

  /**
   * Spawns a giant destructible homing Rolling Stone Boulder for Stone Crusher (`stone_crusher`).
   */
  private spawnRollingBoulder(owner: EnemyActor, dir: THREE.Vector3) {
    const flatDir = dir.clone().setY(0);
    if (flatDir.lengthSq() < 1e-6) flatDir.set(0, 0, 1);
    flatDir.normalize();

    const spawnPos = new THREE.Vector3(
      owner.position.x + flatDir.x * 2.0,
      STONE_CRUSHER_BOULDER_RADIUS,
      owner.position.z + flatDir.z * 2.0
    );
    if (
      this.mapMode === 'labyrinth' &&
      segmentHitsWall(
        owner.position.x,
        owner.position.z,
        spawnPos.x,
        spawnPos.z,
        this.getActiveLabyrinthWalls(),
        1.0
      )
    ) {
      spawnPos.set(owner.position.x, STONE_CRUSHER_BOULDER_RADIUS, owner.position.z);
    }

    const { group, rollPivot } = buildRollingBoulderMesh();
    group.position.copy(spawnPos);
    this.worldContentGroup.add(group);
    this.spawnParticles(_v1.copy(spawnPos).setY(0.8), 0x78716c, 18, 5.5);
    this.spawnParticles(_v1.copy(spawnPos).setY(1.2), 0xf97316, 12, 5.0);
    audioEngine.playHeavyImpact(false);

    this.rollingBoulders.push({
      id: `boulder_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      mesh: group,
      rollPivot,
      position: spawnPos,
      direction: flatDir,
      speed: STONE_CRUSHER_BOULDER_SPEED,
      hp: STONE_CRUSHER_BOULDER_HP,
      maxHp: STONE_CRUSHER_BOULDER_HP,
      damage: this.getScaledEnemyDamage(28),
      life: 11.0,
      ownerId: owner.id,
    });
  }

  private shatterRollingBoulder(index: number, colorHex = 0xf97316) {
    const boulder = this.rollingBoulders[index];
    if (!boulder) return;
    this.spawnParticles(_v1.copy(boulder.position), 0x57534e, 26, 7.5);
    this.spawnParticles(_v1.copy(boulder.position), colorHex, 20, 6.8);
    this.worldContentGroup.remove(boulder.mesh);
    this.disposeHierarchy(boulder.mesh);
    this.rollingBoulders.splice(index, 1);
  }

  /**
   * Spawns a Stage 4 Water Monster / Tri-Elemental Boss Ice Rain AoE Zone (`Ледяной дождь`):
   * - Shows a bright RED warning circle on the floor for 1.0 second (`telegraphTimer = 1.0`).
   * - Then turns into a 5.0-second falling Ice Rain storm (`activeTimer = 5.0`) that deals damage every 1 second if the player stays inside!
   */
  private spawnIceRainZone(center: THREE.Vector3, damagePerTick: number) {
    const radius = 3.8;
    const group = new THREE.Group();
    group.position.set(center.x, 0.05, center.z);

    const ringGeo = new THREE.RingGeometry(radius - 0.24, radius, 36);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const warningRing = new THREE.Mesh(ringGeo, ringMat);

    const fillGeo = new THREE.CircleGeometry(radius - 0.2, 32);
    fillGeo.rotateX(-Math.PI / 2);
    const fillMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const fillDisc = new THREE.Mesh(fillGeo, fillMat);

    const rainGroup = new THREE.Group();
    rainGroup.visible = false;
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 1.4,
      roughness: 0.15,
    });
    for (let i = 0; i < 14; i++) {
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 5), shardMat);
      shard.rotation.x = Math.PI;
      const angle = (i / 14) * Math.PI * 2;
      const r = (0.25 + (i % 3) * 0.3) * radius;
      shard.position.set(Math.cos(angle) * r, 1.2 + (i % 4) * 0.95, Math.sin(angle) * r);
      rainGroup.add(shard);
    }

    group.add(warningRing, fillDisc, rainGroup);
    this.worldContentGroup.add(group);

    this.iceRainZones.push({
      id: `icerain_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      position: new THREE.Vector3(center.x, 0, center.z),
      radius,
      telegraphTimer: 1.0,
      activeTimer: 5.0,
      tickAccum: 0,
      damagePerTick,
      group,
      warningRing,
      fillDisc,
      rainGroup,
    });
  }

  /**
   * Detaches any latched Phase 3 Leech Worm (`boss_worm_5_p3_leech`) when the player casts Teleport (`[Ё]` or `[F]`):
   * "последняя стадия червяка когда один из них прыгает и вгрызается в меня если делаешь телепорт то он сразу спадает."
   */
  private detachLatchedLeechWormsOnTeleport(): boolean {
    let anyDetached = false;
    for (const enemy of this.enemies) {
      if (enemy.archetype === 'boss_worm_5_p3_leech' && (enemy.leechLatchTimer ?? 0) > 0) {
        enemy.leechLatchTimer = 0;
        enemy.leechTickAccum = 0;
        enemy.position.set(this.playerPos.x, 0, this.playerPos.z);
        if (this.mapMode === 'labyrinth') {
          this.resolveLabyrinthCollisions(enemy.position, 0.85);
        }
        enemy.mesh.position.copy(enemy.position);
        enemy.state = 'seek';
        enemy.stateTimer = 1.5;
        this.spawnParticles(_v1.copy(enemy.position).setY(0.9), 0xa855f7, 20, 5.5);
        anyDetached = true;
      }
    }
    return anyDetached;
  }

  /**
   * Spawns a Snow Giant (`frost_charger`) Ice Wind Pull Zone (`Ледяной Ветер`):
   * - Every 7 seconds (`FROST_WIND_COOLDOWN_SEC`), the Snow Giant casts an icy wind zone at the player's position.
   * - Shows a bright BLUE circle (`синий кружок`, `0x38bdf8`) on the floor for 1.0 second (`FROST_WIND_TELEGRAPH_SEC = 1.0`).
   * - Then blows icy wind toward the Snow Giant for 3.0 seconds (`FROST_WIND_DURATION_SEC = 3.0`), pulling the player toward
   *   the Snow Giant (`FROST_WIND_PULL_SPEED`) while allowing the player to walk out or teleport out!
   */
  private spawnFrostWindZone(center: THREE.Vector3, casterEnemy: EnemyActor) {
    const radius = FROST_WIND_RADIUS;
    const group = new THREE.Group();
    group.position.set(center.x, 0.06, center.z);

    const ringGeo = new THREE.RingGeometry(radius - 0.28, radius, 36);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const blueRing = new THREE.Mesh(ringGeo, ringMat);

    const fillGeo = new THREE.CircleGeometry(radius - 0.24, 32);
    fillGeo.rotateX(-Math.PI / 2);
    const fillMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    });
    const fillDisc = new THREE.Mesh(fillGeo, fillMat);

    // Swirling icy wind ribbons & directional chevrons pointing toward the Snow Giant
    const windStreamGroup = new THREE.Group();
    windStreamGroup.visible = false;
    const streamMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    for (let i = 0; i < 12; i++) {
      const ribbon = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.35, 4), streamMat);
      ribbon.rotation.x = Math.PI / 2;
      const offsetX = ((i % 3) - 1) * 1.4;
      const offsetZ = (Math.floor(i / 3) - 1.5) * 1.3;
      ribbon.position.set(offsetX, 0.45 + (i % 3) * 0.35, offsetZ);
      windStreamGroup.add(ribbon);
    }

    const dirToGiant = new THREE.Vector3(
      casterEnemy.position.x - center.x,
      0,
      casterEnemy.position.z - center.z
    );
    if (dirToGiant.lengthSq() > 0.01) {
      windStreamGroup.rotation.y = Math.atan2(dirToGiant.x, dirToGiant.z);
    }

    group.add(blueRing, fillDisc, windStreamGroup);
    this.worldContentGroup.add(group);

    this.frostWindZones.push({
      id: `frostwind_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      position: new THREE.Vector3(center.x, 0, center.z),
      casterEnemyId: casterEnemy.id,
      casterPos: casterEnemy.position.clone(),
      radius,
      telegraphTimer: FROST_WIND_TELEGRAPH_SEC,
      activeTimer: FROST_WIND_DURATION_SEC,
      bannerCooldown: 0,
      group,
      blueRing,
      fillDisc,
      windStreamGroup,
    });
  }

  public setMobileHoldInteract(held: boolean) {
    this.mobileHoldInteract = held;
  }

  public tryHarvestOrInteract(): boolean {
    if (this.mode !== 'playing' || this.isDowned) return false;

    // 0a. If standing next to a downed co-op ally, holding [E] revives them (don't steal [E] for harvest/bed)
    for (const entry of this.remoteMeshes.values()) {
      if (entry.data.isDowned) {
        const dAlly = Math.hypot(
          entry.data.x - this.playerPos.x,
          entry.data.z - this.playerPos.z
        );
        if (dAlly <= REVIVE_RADIUS_M) {
          return true;
        }
      }
    }

    // 0b. Craftable Bed Sleep Toggle ([E] within BED_INTERACT_RADIUS)
    if (this.playerBed) {
      const dBed = Math.hypot(
        this.playerBed.position.x - this.playerPos.x,
        this.playerBed.position.z - this.playerPos.z
      );
      if (dBed <= BED_INTERACT_RADIUS) {
        this.isSleepingOnBed = !this.isSleepingOnBed;
        if (this.isSleepingOnBed) {
          this.playerVel.set(0, 0, 0);
          this.dashTimer = 0;
          audioEngine.playSpellCast('vera_verto', 50);
        }
        this.pushHudSnapshot();
        return true;
      }
    }

    // 0. Treasure Chest Interaction:
    // - Mobile: 1-tap instant open & loot within 4.8m (no 2-step preview modal)
    // - PC (classic/alternative): 1st press [E] opens lid & shows preview, 2nd press [E] collects into inventory
    if (this.controlScheme === 'mobile') {
      for (const chest of this.chests) {
        if (!chest.looted && chest.position.distanceTo(this.playerPos) <= 4.8) {
          this.lootTreasureChest(chest, false);
          return true;
        }
      }
    } else {
      for (const chest of this.chests) {
        if (chest.opened && !chest.looted && chest.position.distanceTo(this.playerPos) <= 4.5) {
          this.lootTreasureChest(chest, false);
          return true;
        }
      }
      for (const chest of this.chests) {
        if (!chest.opened && chest.position.distanceTo(this.playerPos) <= 4.2) {
          this.openTreasureChest(chest, false);
          return true;
        }
      }
    }

    // 0b. Check nearby LIT campfire to open Cooking & Alchemy modal [E]
    for (const cf of this.campfires) {
      if (cf.isLit && cf.position.distanceTo(this.playerPos) <= CAMPFIRE_HEAL_RADIUS + 0.6) {
        if (this.callbacks.onOpenCampfireCraft) {
          this.callbacks.onOpenCampfireCraft();
          return true;
        }
      }
    }

    // 1. Check nearby UNTAMED animals to tame (upgrading is done slowly in Settings/Grimoire, not by 1-click [E]!)
    for (const animal of this.animals) {
      if (animal.position.distanceTo(this.playerPos) < 4.5) {
        if (!animal.isTamed) {
          this.selectAndTamePet(animal.species);
          this.callbacks.onLootCollected(
            'mandrake_root',
            0,
            `Приручен спутник: ${animal.name}! Прокачка доступна в Гримуаре [G] → Питомцы.`
          );
          return true;
        }
      }
    }

    // 2. Dropped loot uses seamless automatic walk-over collection (< 1.45m) with zero buttons.

    // 3. Check nearby harvestable trees & herbs (Disappear on harvest and respawn on the same spot after 60 seconds!)
    for (const node of this.harvestNodes) {
      if (node.cooldown <= 0 && node.position.distanceTo(this.playerPos) < 4.8) {
        node.cooldown = HARVEST_NODE_RESPAWN_SEC; // 60.0 seconds (1 minute)
        node.mesh.visible = false;
        audioEngine.playHarvestSound(node.reagentId);
        this.spawnParticles(
          _v1.copy(node.position).setY(1.2),
          REAGENTS[node.reagentId].color,
          20,
          4.5
        );
        this.emitWorldEvent({
          kind: 'harvest',
          stage: this.labyrinthStage,
          targetId: node.id,
        });
        this.callbacks.onLootCollected(
          node.reagentId,
          1,
          `Собрано: ${REAGENTS[node.reagentId].name} (вырастет вновь через 1 мин.)`
        );
        this.callbacks.onQuestEvent('harvest', 1);
        this.pushHudSnapshot();
        return true;
      }
    }

    return false;
  }

  private createRemoteWizardMesh(staffId: string, detailed: boolean): THREE.Group {
    return buildRemoteWizardMesh(staffId, detailed);
  }

  public syncRemotePlayers(players: RemotePlayerState[], selfId: string) {
    const activeIds = new Set<string>();

    for (const p of players) {
      if (p.id === selfId) continue;
      activeIds.add(p.id);

      let entry = this.remoteMeshes.get(p.id);
      if (!entry) {
        const group = new THREE.Group();
        this.addContactShadow(group, 0.9);

        const detailed = this.graphicsQuality === 'high';
        const bodyGroup = this.createRemoteWizardMesh(p.staffId, detailed);

        const shieldGeo = new THREE.SphereGeometry(1.35, 16, 16);
        const shieldMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.28,
          wireframe: true,
        });
        const shield = new THREE.Mesh(shieldGeo, shieldMat);
        shield.position.y = 1.1;
        shield.visible = false;

        // Overhead 3D Name + HP Bar Sprite for Co-op / PvP Wizard
        const hpBarCanvas = document.createElement('canvas');
        hpBarCanvas.width = 320;
        hpBarCanvas.height = 72;
        const hpBarTexture = new THREE.CanvasTexture(hpBarCanvas);
        hpBarTexture.colorSpace = THREE.SRGBColorSpace;
        this.drawEnemyHpBarCanvas(
          hpBarCanvas,
          hpBarTexture,
          p.isDowned ? `⏳ [ПОВЕРЖЕН] ${p.name}` : `🧙 ${p.name}`,
          p.hp ?? 100,
          p.maxHp ?? 100
        );

        const spriteMat = new THREE.SpriteMaterial({
          map: hpBarTexture,
          transparent: true,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(2.9, 0.68, 1);
        sprite.position.set(0, 3.35, 0);

        group.add(bodyGroup, shield, sprite);
        this.scene.add(group);
        entry = {
          group,
          bodyGroup,
          isDetailed: detailed,
          staffId: p.staffId,
          shield,
          hpBarCanvas,
          hpBarTexture,
          data: p,
        };
        this.remoteMeshes.set(p.id, entry);
      } else if (entry.isDetailed && entry.staffId !== p.staffId) {
        entry.group.remove(entry.bodyGroup);
        this.disposeHierarchy(entry.bodyGroup);
        const nextBody = this.createRemoteWizardMesh(p.staffId, true);
        entry.group.add(nextBody);
        entry.bodyGroup = nextBody;
        entry.staffId = p.staffId;
      }

      if (
        entry.data.hp !== p.hp ||
        entry.data.maxHp !== p.maxHp ||
        entry.data.name !== p.name ||
        Boolean(entry.data.isDowned) !== Boolean(p.isDowned)
      ) {
        this.drawEnemyHpBarCanvas(
          entry.hpBarCanvas,
          entry.hpBarTexture,
          p.isDowned ? `⏳ [ПОВЕРЖЕН] ${p.name}` : `🧙 ${p.name}`,
          p.hp ?? 100,
          p.maxHp ?? 100
        );
      }

      entry.data = p;
      entry.group.position.set(p.x, p.y, p.z);
      entry.group.rotation.y = p.rotY;
      entry.bodyGroup.position.y = p.isDowned ? -0.58 : 0;
      entry.bodyGroup.rotation.x = p.isDowned ? 0.55 : 0;
      entry.shield.visible = !p.isDowned && p.shieldActive;
    }

    for (const [id, entry] of this.remoteMeshes.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(entry.group);
        this.disposeHierarchy(entry.group);
        this.remoteMeshes.delete(id);
      }
    }
  }

  public applyRemoteDamageToSelf(damage: number, blocked: boolean, attackerName?: string) {
    if (
      this.mode !== 'playing' ||
      this.testInvulnerable ||
      this.isDowned ||
      this.postReviveInvulnTimer > 0
    ) {
      return;
    }
    if (this.isSleepingOnBed) {
      this.isSleepingOnBed = false;
    }
    this.tookDamageThisStage = true;
    this.hp = Math.max(0, this.hp - damage);
    this.cameraTrauma = Math.min(1, this.cameraTrauma + (blocked ? 0.18 : 0.45));
    audioEngine.playPlayerHurt();
    this.lastCastBanner = {
      spellName: `⚠️ Урон от мага ${attackerName ? `«${attackerName}»` : ''}: -${damage} ОЗ`,
      qualityPercent: 100,
      damage,
      detail: '',
      color: '#f97316',
      timestamp: performance.now(),
    };
    if (this.hp <= 0) {
      if (this.mapMode === 'labyrinth' && this.labyrinthMultiplayerMode === 'shared') {
        this.handlePlayerLethalDamage();
      } else {
        this.hp = this.maxHp;
      }
    }
    this.pushHudSnapshot();
  }

  public giveUpDowned() {
    if (!this.isDowned) return;
    this.isDowned = false;
    this.downedRemainingSec = 0;
    this.reviveHoldTargetId = null;
    this.reviveHoldProgress = 0;
    this.mode = 'gameover';
    audioEngine.playDefeatSting();
    this.pushHudSnapshot();
    this.callbacks.onGameOver(false, {
      score: this.score,
      wave: this.wave,
      enemiesDefeated: this.enemiesDefeated,
    });
  }

  public applyRemoteReviveFromAlly(reviverName: string) {
    if (!this.isDowned && this.hp > 0) return;
    this.recomputeMaxVitals();
    const prevHp = this.hp;
    this.isDowned = false;
    this.downedRemainingSec = 0;
    this.isSleepingOnBed = false;
    this.mode = 'playing';
    this.hp = Math.max(1, Math.round(this.maxHp * 0.4));
    this.mp = Math.max(this.mp, Math.round(this.maxMp * 0.4));
    this.postReviveInvulnTimer = 2.0;
    this.playerBurnTimer = 0;
    this.playerStunTimer = 0;
    this.playerFearTimer = 0;
    this.playerSlowTimer = 0;
    this.playerMudBallSlowTimer = 0;
    this.respawnWeaknessTimer = 0;
    this.camera.position.set(this.playerPos.x, 1.72, this.playerPos.z);
    this.recordHealFeedback(prevHp, this.hp - prevHp);
    this.spawnParticles(_v2.copy(this.playerPos).setY(1.2), 0x22c55e, 34, 6.0);
    audioEngine.playSpellCast('vera_verto', 95);
    this.lastCastBanner = {
      spellName: `💚 ${reviverName ? `«${reviverName}»` : 'Союзник'} поднял вас! (40% ОЗ/МП)`,
      qualityPercent: 100,
      damage: Math.round(this.hp),
      detail: '',
      color: '#22c55e',
      timestamp: performance.now(),
    };
    if (this.callbacks.onMultiplayerMove) {
      this.callbacks.onMultiplayerMove({
        x: Number(this.playerPos.x.toFixed(2)),
        y: 0,
        z: Number(this.playerPos.z.toFixed(2)),
        rotY: Number(this.yaw.toFixed(2)),
        hp: Math.round(this.hp),
        maxHp: Math.round(this.maxHp),
        shieldActive: Boolean(this.heldProp),
        isDowned: false,
      });
    }
    this.pushHudSnapshot();
  }

  private hasLivingCoopAlly(): boolean {
    if (this.mapMode !== 'labyrinth' || this.labyrinthMultiplayerMode !== 'shared') {
      return false;
    }
    for (const entry of this.remoteMeshes.values()) {
      if (!entry.data.isDowned && (entry.data.hp ?? 0) > 0) {
        return true;
      }
    }
    return false;
  }

  private handlePlayerLethalDamage() {
    if (this.hasLivingCoopAlly()) {
      this.isDowned = true;
      this.downedRemainingSec = DOWNED_DURATION_SEC;
      this.hp = 0;
      this.isSleepingOnBed = false;
      this.campfireTeleportChannel = null;
      this.playerVel.set(0, 0, 0);
      this.dashTimer = 0;
      if (this.activeArcaneSword) {
        this.dismissArcaneSword();
      }
      this.camera.position.set(this.playerPos.x, 0.72, this.playerPos.z);
      if (this.callbacks.onMultiplayerMove) {
        this.callbacks.onMultiplayerMove({
          x: Number(this.playerPos.x.toFixed(2)),
          y: 0,
          z: Number(this.playerPos.z.toFixed(2)),
          rotY: Number(this.yaw.toFixed(2)),
          hp: 0,
          maxHp: Math.round(this.maxHp),
          shieldActive: false,
          isDowned: true,
        });
      }
      this.pushHudSnapshot();
      return;
    }
    this.mode = 'gameover';
    audioEngine.playDefeatSting();
    this.pushHudSnapshot();
    this.callbacks.onGameOver(false, {
      score: this.score,
      wave: this.wave,
      enemiesDefeated: this.enemiesDefeated,
    });
  }

  public applyRemoteHealToSelf(healAmount: number, healerName?: string) {
    if (this.mode !== 'playing' || healAmount <= 0) return;
    const prevHp = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + Math.max(1, Math.round(healAmount)));
    const gained = Math.max(0, Math.round(this.hp - prevHp));
    this.recordHealFeedback(prevHp, this.hp - prevHp);
    this.spawnParticles(_v2.copy(this.playerPos).setY(1.2), 0x22c55e, 28, 5.5);
    audioEngine.playSpellCast('vera_verto', 75);
    this.lastCastBanner = {
      spellName: `💚 ${healerName ? `«${healerName}»` : 'Союзник'} исцелил вас: +${
        gained > 0 ? gained : Math.round(healAmount)
      } ОЗ`,
      qualityPercent: 100,
      damage: Math.round(healAmount),
      detail: '',
      color: '#22c55e',
      timestamp: performance.now(),
    };
    this.pushHudSnapshot();
  }

  /**
   * Triggers Magic Dash / Dodge ([Q]): 4m burst along current movement direction (fallback camera forward),
   * 0.16s duration, 0.2s i-frames, 4.0s cooldown. Zero allocations.
   */
  public triggerPlayerDash(): boolean {
    if (
      this.mode !== 'playing' ||
      this.isDowned ||
      this.dashCooldown > 0 ||
      this.playerStunTimer > 0 ||
      this.playerFearTimer > 0
    ) {
      return false;
    }
    if (this.isSleepingOnBed) {
      this.isSleepingOnBed = false;
    }

    let moveZ = 0;
    let moveX = 0;
    if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) moveZ += 1;
    if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) moveZ -= 1;
    if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) moveX += 1;
    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) moveX -= 1;
    moveX += this.touchMoveX;
    moveZ += this.touchMoveZ;

    _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();

    if (Math.abs(moveZ) > 0.05 || Math.abs(moveX) > 0.05) {
      this.dashDir.set(0, 0, 0).addScaledVector(_forward, moveZ).addScaledVector(_right, moveX);
      if (this.dashDir.lengthSq() > 0.0001) {
        this.dashDir.normalize();
      } else {
        this.dashDir.copy(_forward);
      }
    } else {
      this.dashDir.copy(_forward);
    }

    this.dashTimer = DASH_DURATION_SEC;
    this.dashCooldown = this.difficultyTier === 0 ? KIDS_DASH_COOLDOWN_SEC : DASH_COOLDOWN_SEC;
    this.dashInvulnTimer = DASH_IFRAME_SEC;
    this.spawnParticles(_v1.copy(this.playerPos).setY(1.0), 0x38bdf8, 14, 5.2);
    audioEngine.playSpellCast('wingardium', 80);
    this.pushHudSnapshot();
    return true;
  }

  private spawnDeathExplosion(
    origin: THREE.Vector3,
    radius: number,
    damage: number,
    fuseSec = 1.0
  ) {
    if (
      !this.eliteExplosionRingGeo ||
      !this.eliteExplosionFillGeo ||
      !this.eliteExplosionRingMat ||
      !this.eliteExplosionFillMat
    ) {
      return;
    }
    const group = new THREE.Group();
    group.position.set(origin.x, 0.06, origin.z);
    group.scale.setScalar(radius);

    const ringMesh = new THREE.Mesh(this.eliteExplosionRingGeo, this.eliteExplosionRingMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.renderOrder = 3;
    ringMesh.castShadow = false;
    ringMesh.receiveShadow = false;
    ringMesh.userData.sharedEliteAsset = true;

    const fillMesh = new THREE.Mesh(this.eliteExplosionFillGeo, this.eliteExplosionFillMat);
    fillMesh.rotation.x = -Math.PI / 2;
    fillMesh.position.y = -0.01;
    fillMesh.renderOrder = 2;
    fillMesh.castShadow = false;
    fillMesh.receiveShadow = false;
    fillMesh.userData.sharedEliteAsset = true;

    group.add(fillMesh, ringMesh);
    this.worldContentGroup.add(group);
    this.eliteExplosions.push({
      x: origin.x,
      z: origin.z,
      radius,
      damage,
      remainingSec: fuseSec,
      maxSec: fuseSec,
      group,
      ringMesh,
      fillMesh,
    });
    this.lastCastBanner = {
      spellName: `💥 Взрыв после смерти! Отойдите из оранжевого круга (${fuseSec.toFixed(1)}с)!`,
      qualityPercent: 100,
      damage,
      detail: '',
      color: '#f97316',
      timestamp: performance.now(),
    };
  }

  /**
   * Rebuilds an enemy's 3D mesh, scale, elite ring, orbiting FX, speed, and HP bar in place
   * so non-host co-op clients ALWAYS match the Host's exact elite/affix/maxHp state!
   */
  private rebuildEnemyEliteVisuals(
    enemy: EnemyActor,
    targetAffix: EliteAffixId | null,
    targetMaxHp: number,
    targetBaseMaxHp?: number
  ) {
    const safeMaxHp = Math.max(1, Math.round(targetMaxHp));
    const prevAffix = enemy.eliteAffix;
    const isNowElite = targetAffix !== null;
    enemy.eliteAffix = targetAffix;
    enemy.isElite = isNowElite;
    enemy.maxHp = safeMaxHp;
    if (typeof targetBaseMaxHp === 'number' && Number.isFinite(targetBaseMaxHp) && targetBaseMaxHp > 0) {
      enemy.baseMaxHp = Math.round(targetBaseMaxHp);
    }

    if (prevAffix !== targetAffix) {
      const nextDisplayName = isNowElite ? getShortEnemyName(enemy.archetype) : enemy.name;
      enemy.name = nextDisplayName;

      // Remove old mesh cleanly
      this.worldContentGroup.remove(enemy.mesh);
      this.disposeHierarchy(enemy.mesh);

      const rebuilt = this.createEnemyMesh(enemy.archetype, enemy.name, targetAffix);
      let eliteFxPivot: THREE.Group | undefined;
      if (isNowElite && targetAffix) {
        rebuilt.group.scale.multiplyScalar(1.32);
        if (this.eliteRingGeo && this.eliteRingMats) {
          const ring = new THREE.Mesh(this.eliteRingGeo, this.eliteRingMats[targetAffix]);
          ring.rotation.x = -Math.PI / 2;
          ring.position.y = 0.04;
          ring.renderOrder = 2;
          ring.castShadow = false;
          ring.receiveShadow = false;
          ring.userData.sharedEliteAsset = true;
          rebuilt.group.add(ring);
        }

        eliteFxPivot = new THREE.Group();
        eliteFxPivot.position.y = enemy.isFlying ? 0.2 : 1.35;
        if (targetAffix === 'swift' && this.eliteSwiftConeGeo && this.eliteSwiftMat) {
          for (let k = 0; k < 3; k++) {
            const ang = (k / 3) * Math.PI * 2;
            const streak = new THREE.Mesh(this.eliteSwiftConeGeo, this.eliteSwiftMat);
            streak.position.set(Math.cos(ang) * 1.15, (k - 1) * 0.14, Math.sin(ang) * 1.15);
            streak.rotation.set(Math.PI * 0.5, 0, -ang);
            streak.castShadow = false;
            streak.receiveShadow = false;
            streak.userData.sharedEliteAsset = true;
            eliteFxPivot.add(streak);
          }
        } else if (targetAffix === 'vampiric' && this.eliteGemOctaGeo && this.eliteVampiricMat) {
          for (let k = 0; k < 3; k++) {
            const ang = (k / 3) * Math.PI * 2;
            const gem = new THREE.Mesh(this.eliteGemOctaGeo, this.eliteVampiricMat);
            gem.position.set(Math.cos(ang) * 1.15, 0.12 * (k % 2 === 0 ? 1 : -1), Math.sin(ang) * 1.15);
            gem.castShadow = false;
            gem.receiveShadow = false;
            gem.userData.sharedEliteAsset = true;
            eliteFxPivot.add(gem);
          }
        } else if (targetAffix === 'explosive' && this.eliteGemOctaGeo && this.eliteExplosiveMat) {
          for (let k = 0; k < 3; k++) {
            const ang = (k / 3) * Math.PI * 2;
            const magma = new THREE.Mesh(this.eliteGemOctaGeo, this.eliteExplosiveMat);
            magma.position.set(Math.cos(ang) * 1.15, 0.12 * (k % 2 === 0 ? 1 : -1), Math.sin(ang) * 1.15);
            magma.castShadow = false;
            magma.receiveShadow = false;
            magma.userData.sharedEliteAsset = true;
            eliteFxPivot.add(magma);
          }
        } else if (targetAffix === 'stone' && this.eliteStoneSlabGeo && this.eliteStoneMat) {
          for (let k = 0; k < 4; k++) {
            const ang = (k / 4) * Math.PI * 2;
            const slab = new THREE.Mesh(this.eliteStoneSlabGeo, this.eliteStoneMat);
            slab.position.set(Math.cos(ang) * 1.25, 0, Math.sin(ang) * 1.25);
            slab.rotation.y = -ang + Math.PI * 0.5;
            slab.castShadow = false;
            slab.receiveShadow = false;
            slab.userData.sharedEliteAsset = true;
            eliteFxPivot.add(slab);
          }
        }
        rebuilt.group.add(eliteFxPivot);
      }

      rebuilt.group.position.copy(enemy.position);
      this.worldContentGroup.add(rebuilt.group);

      enemy.mesh = rebuilt.group;
      enemy.telegraphMesh = rebuilt.telegraphMesh;
      enemy.chargeTrajectoryLine = rebuilt.chargeTrajectoryLine;
      enemy.burrowWarningRing = rebuilt.burrowWarningRing;
      enemy.shieldBarrierMesh = rebuilt.shieldBarrierMesh;
      enemy.hpBarCanvas = rebuilt.hpBarCanvas;
      enemy.hpBarTexture = rebuilt.hpBarTexture;
      enemy.animParts = rebuilt.animParts;
      enemy.eliteFxPivot = eliteFxPivot;

      // Adjust swift speed bonus cleanly
      if (prevAffix === 'swift' && targetAffix !== 'swift') {
        enemy.speed /= 1.32;
      } else if (prevAffix !== 'swift' && targetAffix === 'swift') {
        enemy.speed *= 1.32;
      }
    }

    enemy.hp = Math.min(enemy.hp, enemy.maxHp);
    this.drawEnemyHpBarCanvas(
      enemy.hpBarCanvas,
      enemy.hpBarTexture,
      formatEnemyDisplayName(enemy.name, enemy.shieldGuardActive),
      enemy.hp,
      enemy.maxHp,
      enemy.eliteAffix
    );
  }

  /**
   * Called strictly on the authoritative Host when a non-host client reports an `enemy_hit`.
   * Applies damage directly to the Host's real enemy (preserving exact elite HP, shield guard, and Worm Boss splits)
   * and returns the authoritative post-hit state for broadcasting back to all peers!
   */
  public applyAuthoritativeHitFromClient(data: {
    enemyId: string;
    stage: number;
    damage: number;
    spellId?: string;
    stunSec?: number;
    freezeSec?: number;
    x?: number;
    z?: number;
  }): {
    hp: number;
    maxHp: number;
    baseMaxHp: number;
    killed: boolean;
    eliteAffix: EliteAffixId | null;
    archetype: string;
    x: number;
    y: number;
    z: number;
    splitOccurred: boolean;
  } | null {
    if (
      this.mapMode !== 'labyrinth' ||
      this.labyrinthMultiplayerMode !== 'shared' ||
      data.stage !== this.labyrinthStage
    ) {
      return null;
    }
    const enemy = this.enemies.find((e) => e.id === data.enemyId);
    if (!enemy) {
      if (this.killedEnemyIds.has(data.enemyId)) {
        return {
          hp: 0,
          maxHp: 1,
          baseMaxHp: 1,
          killed: true,
          eliteAffix: null,
          archetype: 'rat_swarmer',
          x: data.x ?? 0,
          y: 0,
          z: data.z ?? 0,
          splitOccurred: false,
        };
      }
      return null;
    }

    const prevCount = this.enemies.length;
    if (enemy.state !== 'ko' && enemy.hp > 0) {
      if (data.stunSec && data.stunSec > 0) {
        enemy.stunTimer = Math.max(enemy.stunTimer, data.stunSec);
        enemy.state = 'seek';
      }
      if (data.freezeSec && data.freezeSec > 0) {
        enemy.freezeTimer = Math.max(enemy.freezeTimer, data.freezeSec);
      }
      this.damageEnemy(
        enemy,
        Math.max(1, Math.round(data.damage)),
        new THREE.Vector3(),
        0xf97316,
        true,
        data.spellId || 'incendio',
        false,
        false
      );
    }

    const splitOccurred = this.enemies.length > prevCount;
    if (splitOccurred) {
      // Force immediate enemy sync so clients spawn the exact split Worm Boss children right away
      this.enemySyncAccum = 1.0;
    }
    return {
      hp: Math.max(0, Math.round(enemy.hp)),
      maxHp: enemy.maxHp,
      baseMaxHp: enemy.baseMaxHp,
      killed: enemy.state === 'ko' || enemy.hp <= 0,
      eliteAffix: enemy.eliteAffix ?? null,
      archetype: enemy.archetype,
      x: Number(enemy.position.x.toFixed(2)),
      y: Number(enemy.position.y.toFixed(2)),
      z: Number(enemy.position.z.toFixed(2)),
      splitOccurred,
    };
  }

  public applyRemoteEnemyDamage(data: {
    enemyId: string;
    stage: number;
    hp: number;
    maxHp: number;
    baseMaxHp?: number;
    eliteAffix?: EliteAffixId | null;
    archetype?: string;
    damage: number;
    spellId?: string;
    stunSec?: number;
    freezeSec?: number;
    killed?: boolean;
    x?: number;
    z?: number;
  }) {
    if (
      this.mapMode !== 'labyrinth' ||
      this.labyrinthMultiplayerMode !== 'shared' ||
      data.stage !== this.labyrinthStage
    ) {
      return;
    }
    const enemy = this.enemies.find((e) => e.id === data.enemyId);
    if (!enemy || enemy.state === 'ko' || enemy.hp <= 0) {
      if (data.killed || data.hp <= 0) {
        this.killedEnemyIds.add(data.enemyId);
      }
      return;
    }

    // Reconcile elite affix & maxHp from Host authority BEFORE applying damage!
    const diff = computeCoopEnemySyncDiff(
      {
        hp: enemy.hp,
        maxHp: enemy.maxHp,
        eliteAffix: enemy.eliteAffix ?? null,
        isKo: false,
      },
      {
        hp: data.hp,
        maxHp: data.maxHp,
        eliteAffix: data.eliteAffix,
        killed: data.killed,
      }
    );
    if (diff.shouldRebuildEliteVisuals) {
      this.rebuildEnemyEliteVisuals(enemy, diff.nextEliteAffix, diff.nextMaxHp, data.baseMaxHp);
    }

    if (typeof data.x === 'number' && typeof data.z === 'number') {
      enemy.position.x = THREE.MathUtils.lerp(enemy.position.x, data.x, 0.5);
      enemy.position.z = THREE.MathUtils.lerp(enemy.position.z, data.z, 0.5);
      enemy.mesh.position.copy(enemy.position);
    }

    if (data.stunSec && data.stunSec > 0) {
      enemy.stunTimer = Math.max(enemy.stunTimer, data.stunSec);
      enemy.state = 'seek';
    }
    if (data.freezeSec && data.freezeSec > 0) {
      enemy.freezeTimer = Math.max(enemy.freezeTimer, data.freezeSec);
    }

    if (diff.shouldKill) {
      this.damageEnemy(enemy, enemy.hp, new THREE.Vector3(), 0xf97316, true, data.spellId || 'incendio');
      return;
    }

    // Snap HP cleanly to Host's authoritative HP (handles both damage AND elite maxHp corrections!)
    const hpDelta = Math.round(enemy.hp) - diff.nextHp;
    if (hpDelta > 0) {
      this.damageEnemy(enemy, hpDelta, new THREE.Vector3(), 0xf97316, true, data.spellId || 'incendio');
    } else if (diff.nextHp !== Math.round(enemy.hp)) {
      enemy.hp = diff.nextHp;
      this.drawEnemyHpBarCanvas(
        enemy.hpBarCanvas,
        enemy.hpBarTexture,
        formatEnemyDisplayName(enemy.name, enemy.shieldGuardActive),
        enemy.hp,
        enemy.maxHp,
        enemy.eliteAffix
      );
    }
  }

  public applyRemoteEnemySync(
    stage: number,
    records: Array<{
      id: string;
      archetype?: string;
      eliteAffix?: EliteAffixId | null;
      baseMaxHp?: number;
      hp: number;
      maxHp: number;
      x: number;
      y: number;
      z: number;
      state: string;
      killed?: boolean;
      hasSplitWorm?: boolean;
    }>
  ) {
    if (
      this.mapMode !== 'labyrinth' ||
      this.labyrinthMultiplayerMode !== 'shared' ||
      stage !== this.labyrinthStage
    ) {
      return;
    }

    for (const rec of records) {
      let enemy = this.enemies.find((e) => e.id === rec.id);

      // Spawn missing dynamic enemies from Host (e.g., Worm Boss Phase 2/3 split children!)
      if (!enemy && !rec.killed && rec.hp > 0 && rec.archetype) {
        if (this.killedEnemyIds.has(rec.id)) continue;
        const spawnPos = new THREE.Vector3(rec.x, rec.y, rec.z);
        enemy = this.spawnSingleEnemy(
          rec.archetype as EnemyActor['archetype'],
          spawnPos,
          this.enemies.length,
          stage,
          rec.id,
          rec.eliteAffix ?? null,
          0
        );
        enemy.maxHp = Math.max(1, Math.round(rec.maxHp));
        enemy.hp = Math.max(1, Math.min(enemy.maxHp, Math.round(rec.hp)));
        if (typeof rec.baseMaxHp === 'number' && rec.baseMaxHp > 0) {
          enemy.baseMaxHp = Math.round(rec.baseMaxHp);
        }
        enemy.state = (rec.state as EnemyActor['state']) || 'seek';
        enemy.hasSplitWorm = Boolean(rec.hasSplitWorm);
        this.drawEnemyHpBarCanvas(
          enemy.hpBarCanvas,
          enemy.hpBarTexture,
          formatEnemyDisplayName(enemy.name, enemy.shieldGuardActive),
          enemy.hp,
          enemy.maxHp,
          enemy.eliteAffix
        );
        continue;
      }

      if (!enemy || enemy.state === 'ko') {
        if (rec.killed || rec.hp <= 0) {
          this.killedEnemyIds.add(rec.id);
        }
        continue;
      }

      const diff = computeCoopEnemySyncDiff(
        {
          hp: enemy.hp,
          maxHp: enemy.maxHp,
          eliteAffix: enemy.eliteAffix ?? null,
          isKo: false,
        },
        {
          hp: rec.hp,
          maxHp: rec.maxHp,
          eliteAffix: rec.eliteAffix,
          killed: rec.killed,
        }
      );

      if (diff.shouldKill) {
        if (enemy.hp > 0) {
          this.damageEnemy(enemy, enemy.hp, new THREE.Vector3(), 0xf97316, true);
        }
        continue;
      }

      if (diff.shouldRebuildEliteVisuals) {
        this.rebuildEnemyEliteVisuals(enemy, diff.nextEliteAffix, diff.nextMaxHp, rec.baseMaxHp);
      }

      if (diff.hpChanged) {
        if (diff.nextHp < Math.round(enemy.hp)) {
          this.damageEnemy(enemy, Math.round(enemy.hp) - diff.nextHp, new THREE.Vector3(), 0xf97316, true);
        } else {
          // Authoritative HP correction upward (e.g. vampiric elite heal or initial elite maxHp sync)
          enemy.hp = diff.nextHp;
          this.drawEnemyHpBarCanvas(
            enemy.hpBarCanvas,
            enemy.hpBarTexture,
            formatEnemyDisplayName(enemy.name, enemy.shieldGuardActive),
            enemy.hp,
            enemy.maxHp,
            enemy.eliteAffix
          );
        }
      }

      if (typeof rec.x === 'number' && typeof rec.z === 'number') {
        const dist = Math.hypot(rec.x - enemy.position.x, rec.z - enemy.position.z);
        if (dist > 0.35 && dist < 40) {
          enemy.position.x = THREE.MathUtils.lerp(enemy.position.x, rec.x, 0.4);
          enemy.position.z = THREE.MathUtils.lerp(enemy.position.z, rec.z, 0.4);
          enemy.mesh.position.copy(enemy.position);
        }
      }
      if (rec.state === 'seek' && enemy.state === 'idle') {
        enemy.state = 'seek';
      }
    }
  }

  /**
   * Exports a complete, 100% authoritative snapshot of the current world state for:
   * 1) Syncing joining/reconnecting co-op partners
   * 2) Saving the Host's co-op progress locally for resuming from the exact same spot
   */
  public exportCoopWorldSnapshot(meta: {
    roomCode: string;
    hostProfileId: string;
    hostName: string;
  }): CoopWorldSnapshot {
    return {
      version: 1,
      savedAtMs: Date.now(),
      roomCode: meta.roomCode,
      hostProfileId: meta.hostProfileId,
      hostName: meta.hostName,
      mapMode: this.mapMode,
      labyrinthStage: this.labyrinthStage,
      difficultyTier: this.difficultyTier,
      labyrinthMultiplayerMode: this.labyrinthMultiplayerMode,
      enemies: this.enemies.map((e) => ({
        id: e.id,
        archetype: e.archetype,
        stage: this.labyrinthStage,
        hp: Math.max(0, Math.round(e.hp)),
        maxHp: e.maxHp,
        baseMaxHp: e.baseMaxHp,
        x: Number(e.position.x.toFixed(2)),
        y: Number(e.position.y.toFixed(2)),
        z: Number(e.position.z.toFixed(2)),
        state: e.state,
        killed: e.state === 'ko' || e.hp <= 0,
        eliteAffix: e.eliteAffix ?? null,
        hasSplitWorm: Boolean(e.hasSplitWorm),
      })),
      killedEnemyIds: Array.from(this.killedEnemyIds),
      campfires: this.campfires.map((cf) => ({
        id: cf.id,
        x: Number(cf.position.x.toFixed(2)),
        z: Number(cf.position.z.toFixed(2)),
        isLit: cf.isLit,
      })),
      bed: this.playerBed
        ? {
            id: this.playerBed.id,
            x: Number(this.playerBed.position.x.toFixed(2)),
            z: Number(this.playerBed.position.z.toFixed(2)),
            rotY: Number(this.playerBed.rotY.toFixed(2)),
          }
        : null,
      builtWalls: this.builtWalls.map((w) => ({
        id: w.id,
        x: Number(w.x.toFixed(2)),
        z: Number(w.z.toFixed(2)),
        rotY: Number(w.rotY.toFixed(2)),
        isBuilt: w.isBuilt,
      })),
      openedChestIds: this.chests.filter((c) => c.opened || c.looted).map((c) => c.id),
      activatedRuneButtonIds: this.runeButtons.filter((b) => b.activated).map((b) => b.id),
      triggeredFloorTrapIds: this.floorTraps.filter((t) => t.triggered).map((t) => t.id),
      disabledLaserTrapIds: this.laserTraps.filter((l) => l.cooldown > 0).map((l) => l.id),
      harvestedNodes: this.harvestNodes
        .filter((n) => n.cooldown > 0)
        .map((n) => ({ id: n.id, cooldown: Number(n.cooldown.toFixed(1)) })),
      explodedBarrelIds: this.props
        .filter((p) => p.kind === 'barrel' && p.explodedTimer > 0)
        .map((p) => p.id),
      critters: this.ambientCritters.map((c) => ({
        id: c.id,
        kind: c.kind,
        alive: c.alive,
        respawnTimer: Number(Math.max(0, c.respawnTimer).toFixed(1)),
      })),
      droppedLoot: this.lootDrops
        .filter((d) => Boolean(d.syncId))
        .map((d) => ({
          syncId: d.syncId!,
          reagentId: d.reagentId,
          amount: d.amount,
          x: Number(d.position.x.toFixed(2)),
          z: Number(d.position.z.toFixed(2)),
        })),
    };
  }

  /**
   * Restores a complete Host-authoritative world snapshot locally:
   * - Exact enemies, elite affixes, HP, dead/alive states, Worm Boss split children
   * - Campfires (lit/unlit), bed, wooden walls, opened chests, unlocked rune gates/buttons,
   *   triggered traps, disabled lasers, harvested trees/herbs, exploded barrels, ambient critters, dropped loot
   * - Spawns the player beside the campfire if one exists (or stage entrance otherwise) when requested!
   */
  public importCoopWorldSnapshot(
    snapshot: CoopWorldSnapshot,
    opts: { spawnAtCampfireIfPresent?: boolean; preserveLocalPositionIfSameStage?: boolean } = {}
  ): { spawnedAtCampfire: boolean } {
    const prevStage = this.labyrinthStage;
    const prevMapMode = this.mapMode;
    const prevPos = this.playerPos.clone();

    this.difficultyTier = snapshot.difficultyTier;
    this.labyrinthMultiplayerMode = snapshot.labyrinthMultiplayerMode;
    this.loadMapMode(snapshot.mapMode, snapshot.labyrinthStage, true);

    const killedSet = new Set<string>(snapshot.killedEnemyIds);
    const snapEnemyMap = new Map(snapshot.enemies.map((e) => [e.id, e]));

    // 1. Reconcile all deterministic enemies spawned by loadMapMode
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const localEnemy = this.enemies[i];
      const hostRec = snapEnemyMap.get(localEnemy.id);
      if (killedSet.has(localEnemy.id) || (hostRec && (hostRec.killed || hostRec.hp <= 0))) {
        this.killedEnemyIds.add(localEnemy.id);
        this.worldContentGroup.remove(localEnemy.mesh);
        this.disposeHierarchy(localEnemy.mesh);
        this.enemies.splice(i, 1);
        continue;
      }
      if (hostRec) {
        this.rebuildEnemyEliteVisuals(
          localEnemy,
          hostRec.eliteAffix,
          hostRec.maxHp,
          hostRec.baseMaxHp
        );
        localEnemy.hp = Math.max(1, Math.min(localEnemy.maxHp, Math.round(hostRec.hp)));
        localEnemy.position.set(hostRec.x, hostRec.y, hostRec.z);
        localEnemy.mesh.position.copy(localEnemy.position);
        localEnemy.state = (hostRec.state as EnemyActor['state']) || localEnemy.state;
        localEnemy.hasSplitWorm = Boolean(hostRec.hasSplitWorm);
        this.drawEnemyHpBarCanvas(
          localEnemy.hpBarCanvas,
          localEnemy.hpBarTexture,
          formatEnemyDisplayName(localEnemy.name, localEnemy.shieldGuardActive),
          localEnemy.hp,
          localEnemy.maxHp,
          localEnemy.eliteAffix
        );
      }
    }

    // 2. Spawn any Host enemies not present locally (e.g. split Worm Boss children!)
    for (const hostRec of snapshot.enemies) {
      if (hostRec.killed || hostRec.hp <= 0 || killedSet.has(hostRec.id)) {
        this.killedEnemyIds.add(hostRec.id);
        continue;
      }
      if (this.enemies.some((e) => e.id === hostRec.id)) continue;
      const spawned = this.spawnSingleEnemy(
        hostRec.archetype as EnemyActor['archetype'],
        new THREE.Vector3(hostRec.x, hostRec.y, hostRec.z),
        this.enemies.length,
        snapshot.labyrinthStage,
        hostRec.id,
        hostRec.eliteAffix,
        0
      );
      spawned.maxHp = Math.max(1, Math.round(hostRec.maxHp));
      spawned.hp = Math.max(1, Math.min(spawned.maxHp, Math.round(hostRec.hp)));
      spawned.baseMaxHp = Math.max(1, Math.round(hostRec.baseMaxHp));
      spawned.state = (hostRec.state as EnemyActor['state']) || 'seek';
      spawned.hasSplitWorm = Boolean(hostRec.hasSplitWorm);
      this.drawEnemyHpBarCanvas(
        spawned.hpBarCanvas,
        spawned.hpBarTexture,
        formatEnemyDisplayName(spawned.name, spawned.shieldGuardActive),
        spawned.hp,
        spawned.maxHp,
        spawned.eliteAffix
      );
    }

    // 3. Restore Campfires (with exact lit state)
    for (const cf of snapshot.campfires) {
      const actor = this.placeCampfire(new THREE.Vector3(cf.x, 0, cf.z), cf.id, true);
      if (cf.isLit) {
        this.igniteCampfire(actor, true, true);
      }
    }

    // 4. Restore Bed
    if (snapshot.bed) {
      this.placeBed(
        new THREE.Vector3(snapshot.bed.x, 0, snapshot.bed.z),
        snapshot.bed.rotY,
        snapshot.bed.id,
        true
      );
    }

    // 5. Restore Wooden Walls (already built)
    for (const w of snapshot.builtWalls) {
      this.placeWoodenWall(new THREE.Vector3(w.x, 0, w.z), w.rotY, w.id, w.isBuilt);
    }

    // 6. Restore Opened Chests
    for (const chestId of snapshot.openedChestIds) {
      const chest = this.chests.find((c) => c.id === chestId);
      if (chest && !chest.looted) {
        this.lootTreasureChest(chest, true);
      }
    }

    // 7. Restore Rune Buttons & Gates
    for (const btnId of snapshot.activatedRuneButtonIds) {
      this.activateRuneButton(btnId, true);
    }

    // 8. Restore Floor Traps & Laser Traps
    for (const trapId of snapshot.triggeredFloorTrapIds) {
      const trap = this.floorTraps.find((t) => t.id === trapId);
      if (trap && !trap.triggered) {
        this.triggerFloorTrap(trap, true);
      }
    }
    for (const laserId of snapshot.disabledLaserTrapIds) {
      const laser = this.laserTraps.find((l) => l.id === laserId);
      if (laser && laser.cooldown <= 0) {
        this.triggerLaserBeamTrap(laser, true);
      }
    }

    // 9. Restore Harvested Trees / Herbs
    for (const h of snapshot.harvestedNodes) {
      const node = this.harvestNodes.find((n) => n.id === h.id);
      if (node) {
        node.cooldown = h.cooldown;
        node.mesh.visible = h.cooldown <= 0;
      }
    }

    // 10. Restore Exploded Barrels
    for (const barrelId of snapshot.explodedBarrelIds) {
      const prop = this.props.find((p) => p.id === barrelId);
      if (prop && prop.explodedTimer <= 0) {
        prop.explodedTimer = BARREL_RESPAWN_SEC;
        prop.mesh.visible = false;
      }
    }

    // 11. Restore Ambient Critters (Birds & Scarabs)
    for (const cr of snapshot.critters) {
      const localCritter = this.ambientCritters.find((c) => c.id === cr.id);
      if (localCritter) {
        localCritter.alive = cr.alive;
        localCritter.mesh.visible = cr.alive;
        localCritter.respawnTimer = cr.alive ? 0 : Math.max(0.5, cr.respawnTimer);
      }
    }

    // 12. Restore Synced Dropped Loot
    for (const drop of snapshot.droppedLoot) {
      if (!this.lootDrops.some((d) => d.syncId === drop.syncId)) {
        this.spawnLootAt(
          new THREE.Vector3(drop.x, 0, drop.z),
          drop.reagentId,
          drop.reagentId,
          drop.amount,
          undefined,
          { syncId: drop.syncId, localPickupLockSec: 0, groundYOverride: DROP_FLOOR_Y }
        );
      }
    }

    // 13. Resolve Player Spawn Position (at Campfire if present, otherwise Stage Start)
    let spawnedAtCampfire = false;
    if (
      opts.preserveLocalPositionIfSameStage &&
      prevMapMode === snapshot.mapMode &&
      prevStage === snapshot.labyrinthStage
    ) {
      this.playerPos.copy(prevPos);
    } else if (opts.spawnAtCampfireIfPresent) {
      const resolved = resolveCoopResumeSpawnPosition(
        snapshot,
        this.labyrinthStartX,
        this.labyrinthStartZ
      );
      this.playerPos.set(resolved.x, 0, resolved.z);
      if (this.mapMode === 'labyrinth') {
        this.resolveLabyrinthCollisions(this.playerPos);
      }
      spawnedAtCampfire = resolved.atCampfire;
    }

    this.camera.position.set(this.playerPos.x, 1.72, this.playerPos.z);
    this.pushHudSnapshot();
    return { spawnedAtCampfire };
  }

  public spawnLootAt(
    pos: THREE.Vector3,
    itemId: string,
    reagentId: ReagentId,
    amount = 1,
    sourceArchetype?: string,
    opts?: {
      syncId?: string;
      localPickupLockSec?: number;
      groundYOverride?: number;
    }
  ) {
    if (!this.lootAssetCache) {
      this.lootAssetCache = createLootAssetCache();
    }
    const groundPos = pos.clone();
    groundPos.y = 0;

    const visualKind = resolveLootVisualKind(itemId, sourceArchetype);
    const visualCfg = getLootVisualConfig(visualKind);
    const groundY =
      typeof opts?.groundYOverride === 'number' ? opts.groundYOverride : visualCfg.groundY;
    const fallbackColorHex = REAGENTS[reagentId]?.color ?? '#f59e0b';
    const group = buildLowPolyLootMesh(this.lootAssetCache, visualKind, fallbackColorHex);
    group.scale.setScalar(visualCfg.scale);
    group.rotation.y = Math.random() * Math.PI * 2;
    group.position.set(groundPos.x, groundY, groundPos.z);

    this.worldContentGroup.add(group);

    this.lootDrops.push({
      id: `loot_${Date.now()}_${Math.random()}`,
      syncId: opts?.syncId,
      localPickupLockSec: opts?.localPickupLockSec ?? 0,
      reagentId,
      amount: Math.max(1, Math.round(amount)),
      visualKind,
      mesh: group,
      position: groundPos,
      groundY,
      hoverPhase: Math.random() * Math.PI * 2,
      age: 0,
    });
  }

  private spawnLootDrop(pos: THREE.Vector3, reagentId: ReagentId, sourceArchetype?: string) {
    this.spawnLootAt(pos, reagentId, reagentId, 1, sourceArchetype);
  }

  /**
   * Drops a reagent from the player's inventory onto the walkable floor 2.4m ahead along camera XZ look direction,
   * safely stepping against walls so it never clips inside geometry, with a 2.5s anti-self-pickup lock and co-op sync.
   */
  public dropReagentToGround(reagentId: ReagentId, amount = 1): boolean {
    const qty = Math.max(1, Math.round(amount));
    if (this.callbacks.getReagentInventory) {
      const inv = this.callbacks.getReagentInventory();
      if ((inv[reagentId] || 0) < qty) {
        return false;
      }
    }
    if (this.callbacks.onConsumeReagent) {
      const consumed = this.callbacks.onConsumeReagent(reagentId, qty);
      if (!consumed) {
        return false;
      }
    }

    // Horizontal camera look direction projected onto XZ and normalized
    _v1.set(0, 0, -1).applyQuaternion(this.camera.quaternion);
    _v1.y = 0;
    if (_v1.lengthSq() < 0.0001) {
      _v1.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    }
    _v1.normalize();

    const walls = this.mapMode === 'labyrinth' ? this.getActiveLabyrinthWalls() : [];
    const safeDrop = computeSafeGroundDropPosition(
      this.playerPos.x,
      this.playerPos.z,
      _v1.x,
      _v1.z,
      walls,
      this.mapMode === 'arena' ? 22.5 : undefined
    );

    const dropVec = _v2.set(safeDrop.x, 0, safeDrop.z);
    if (this.mapMode === 'labyrinth') {
      this.resolveLabyrinthCollisions(dropVec, DROP_WALL_BUFFER_M);
    }

    const syncId = `drop_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    this.spawnLootAt(dropVec, reagentId, reagentId, qty, undefined, {
      syncId,
      localPickupLockSec: DROP_LOCAL_PICKUP_LOCK_SEC,
      groundYOverride: DROP_FLOOR_Y,
    });
    this.spawnParticles(
      _v3.set(dropVec.x, DROP_FLOOR_Y + 0.16, dropVec.z),
      0xfbbf24,
      8,
      2.2
    );
    audioEngine.playItemDropSound();
    this.pushHudSnapshot();
    this.callbacks.onMultiplayerLootDrop?.({
      syncId,
      reagentId,
      amount: qty,
      x: Number(dropVec.x.toFixed(2)),
      z: Number(dropVec.z.toFixed(2)),
    });
    return true;
  }

  /**
   * Spawns a remote ally's dropped reagent using the cached low-poly model (deduplicated by syncId, immediate pickup).
   */
  public spawnRemoteDroppedLoot(payload: {
    syncId: string;
    reagentId: ReagentId;
    amount: number;
    x: number;
    z: number;
    dropperId?: string;
  }) {
    if (!payload || !payload.syncId) return;
    if (this.lootDrops.some((d) => d.syncId === payload.syncId)) {
      return;
    }
    const dropVec = _v1.set(payload.x, 0, payload.z);
    if (this.mapMode === 'labyrinth') {
      this.resolveLabyrinthCollisions(dropVec, 0.35);
    }
    this.spawnLootAt(
      dropVec,
      payload.reagentId,
      payload.reagentId,
      Math.max(1, Math.round(payload.amount || 1)),
      undefined,
      {
        syncId: payload.syncId,
        localPickupLockSec: 0,
        groundYOverride: DROP_FLOOR_Y,
      }
    );
    this.spawnParticles(
      _v2.set(dropVec.x, DROP_FLOOR_Y + 0.18, dropVec.z),
      0x38bdf8,
      8,
      2.0
    );
  }

  /**
   * Removes a synced ground loot item cleanly when another player picks it up (preserving shared cached GPU buffers).
   */
  public removeLootBySyncId(syncId: string): boolean {
    if (!syncId) return false;
    const idx = this.lootDrops.findIndex((d) => d.syncId === syncId);
    if (idx === -1) return false;
    const [removed] = this.lootDrops.splice(idx, 1);
    this.worldContentGroup.remove(removed.mesh);
    return true;
  }

  private harvestLoot(index: number) {
    const drop = this.lootDrops[index];
    if (!drop) return;
    this.worldContentGroup.remove(drop.mesh);
    this.lootDrops.splice(index, 1);
    if (drop.syncId) {
      this.callbacks.onMultiplayerLootPickup?.({ syncId: drop.syncId });
    }
    this.spawnParticles(
      _v1.set(drop.position.x, drop.groundY + 0.22, drop.position.z),
      0xfbbf24,
      12,
      3.2
    );
    audioEngine.playLootPickupSound();
    const label = REAGENTS[drop.reagentId]?.name ?? drop.reagentId;
    this.callbacks.onLootCollected(drop.reagentId, drop.amount, `Подобран лут: ${label}`);
  }

  private isPointClearOfLabyrinthWalls(x: number, z: number, clearance: number): boolean {
    if (
      Math.abs(x) > this.labyrinthHalfWidth - Math.max(2.2, clearance) ||
      Math.abs(z) > this.labyrinthHalfLength - Math.max(2.5, clearance)
    ) {
      return false;
    }
    for (let i = 0; i < this.labyrinthWalls.length; i++) {
      const w = this.labyrinthWalls[i];
      if (
        x >= w.minX - clearance &&
        x <= w.maxX + clearance &&
        z >= w.minZ - clearance &&
        z <= w.maxZ + clearance
      ) {
        return false;
      }
    }
    return true;
  }

  private findWellSpacedLabyrinthSpot(
    bandCenterZ: number,
    zHalfBand: number,
    avoidSame: THREE.Vector3[],
    avoidOther: THREE.Vector3[],
    hazardAvoidPts: Array<{ x: number; z: number; r: number }>,
    wallClearance: number,
    preferSideSign: number
  ): THREE.Vector3 | null {
    const maxX = Math.max(8, this.labyrinthHalfWidth - 4.0);
    const maxZ = Math.max(12, this.labyrinthHalfLength - 5.0);
    const minBandZ = Math.max(-maxZ, bandCenterZ - zHalfBand);
    const maxBandZ = Math.min(maxZ, bandCenterZ + zHalfBand);
    let bestPos: THREE.Vector3 | null = null;
    let bestScore = -Infinity;

    const xStep = 4.5;
    const zStep = 4.5;
    for (let z = minBandZ; z <= maxBandZ; z += zStep) {
      for (let x = -maxX; x <= maxX; x += xStep) {
        if (!this.isPointClearOfLabyrinthWalls(x, z, wallClearance)) continue;

        let blockedByHazard = false;
        for (let h = 0; h < hazardAvoidPts.length; h++) {
          const hz = hazardAvoidPts[h];
          const dx = x - hz.x;
          const dz = z - hz.z;
          if (dx * dx + dz * dz < hz.r * hz.r) {
            blockedByHazard = true;
            break;
          }
        }
        if (blockedByHazard) continue;

        let nearestSame = 999;
        for (let i = 0; i < avoidSame.length; i++) {
          const d = Math.hypot(x - avoidSame[i].x, z - avoidSame[i].z);
          if (d < nearestSame) nearestSame = d;
        }
        let nearestOther = 999;
        for (let i = 0; i < avoidOther.length; i++) {
          const d = Math.hypot(x - avoidOther[i].x, z - avoidOther[i].z);
          if (d < nearestOther) nearestOther = d;
        }
        if (nearestOther < 4.5) continue;

        // Prioritize maximizing distance from same-kind nodes, while also keeping clear of other nodes
        const sideBonus = x * preferSideSign > 0 ? 1.5 : 0;
        const score = Math.min(nearestSame, nearestOther * 1.65) + sideBonus;
        if (score > bestScore) {
          bestScore = score;
          bestPos = new THREE.Vector3(x, 0, z);
        }
      }
    }

    if (bestPos) return bestPos;

    // Fallback scan across full safe labyrinth length if narrow Z-band had no clear spots
    for (let z = this.labyrinthGoalPos.z + 24; z <= this.labyrinthStartZ - 10; z += 6) {
      for (let x = -maxX; x <= maxX; x += 6) {
        if (!this.isPointClearOfLabyrinthWalls(x, z, wallClearance)) continue;
        let nearestSame = 999;
        for (let i = 0; i < avoidSame.length; i++) {
          const d = Math.hypot(x - avoidSame[i].x, z - avoidSame[i].z);
          if (d < nearestSame) nearestSame = d;
        }
        if (nearestSame > bestScore) {
          bestScore = nearestSame;
          bestPos = new THREE.Vector3(x, 0, z);
        }
      }
    }
    return bestPos;
  }

  private selectAndSpaceKidsEnemies<T extends { pos: THREE.Vector3; arch: EnemyActor['archetype'] }>(
    specs: T[]
  ): Array<{ pos: THREE.Vector3; arch: EnemyActor['archetype'] }> {
    const bosses: Array<{ pos: THREE.Vector3; arch: EnemyActor['archetype'] }> = [];
    const regular: Array<{ pos: THREE.Vector3; arch: EnemyActor['archetype'] }> = [];
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const copy = { pos: s.pos.clone(), arch: s.arch };
      if (s.arch.startsWith('boss_')) {
        bosses.push(copy);
      } else {
        regular.push(copy);
      }
    }

    // Keep ~67% of regular mobs, removing tightest clusters & nearby duplicate archetypes first
    const targetKeep = Math.max(1, Math.ceil((regular.length * 2) / 3));
    const kept = regular.slice();
    while (kept.length > targetKeep) {
      let tightestScore = Infinity;
      let pairA = 0;
      let pairB = 1;
      for (let i = 0; i < kept.length; i++) {
        for (let j = i + 1; j < kept.length; j++) {
          const rawDist = Math.hypot(kept[i].pos.x - kept[j].pos.x, kept[i].pos.z - kept[j].pos.z);
          // Penalize nearby identical mob archetypes so repeated mobs get spaced out first
          const effDist = kept[i].arch === kept[j].arch ? rawDist * 0.62 : rawDist;
          if (effDist < tightestScore) {
            tightestScore = effDist;
            pairA = i;
            pairB = j;
          }
        }
      }

      // Drop whichever member of the tightest pair sits in the denser neighborhood
      const densityScore = (idx: number): number => {
        let nearest1 = 999;
        let nearest2 = 999;
        for (let k = 0; k < kept.length; k++) {
          if (k === idx) continue;
          const d = Math.hypot(kept[idx].pos.x - kept[k].pos.x, kept[idx].pos.z - kept[k].pos.z);
          if (d < nearest1) {
            nearest2 = nearest1;
            nearest1 = d;
          } else if (d < nearest2) {
            nearest2 = d;
          }
        }
        return nearest1 + nearest2;
      };
      const dropIdx = densityScore(pairA) <= densityScore(pairB) ? pairA : pairB;
      kept.splice(dropIdx, 1);
    }

    // Gentle open-corridor nudge for any remaining close pair (< 15m or identical archetype < 22m)
    const nudgeDirs: Array<[number, number]> = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [0.707, 0.707],
      [-0.707, 0.707],
      [0.707, -0.707],
      [-0.707, -0.707],
    ];
    for (let i = 0; i < kept.length; i++) {
      let minEffDist = Infinity;
      let closestIdx = -1;
      for (let j = 0; j < kept.length; j++) {
        if (i === j) continue;
        const d = Math.hypot(kept[i].pos.x - kept[j].pos.x, kept[i].pos.z - kept[j].pos.z);
        const eff = kept[i].arch === kept[j].arch ? d * 0.72 : d;
        if (eff < minEffDist) {
          minEffDist = eff;
          closestIdx = j;
        }
      }
      if (closestIdx < 0 || minEffDist >= 15.5) continue;

      let bestX = kept[i].pos.x;
      let bestZ = kept[i].pos.z;
      let bestMinEff = minEffDist;
      for (const distStep of [4.5, 7.5]) {
        for (const [dx, dz] of nudgeDirs) {
          const cx = kept[i].pos.x + dx * distStep;
          const cz = kept[i].pos.z + dz * distStep;
          if (!this.isPointClearOfLabyrinthWalls(cx, cz, 1.9)) continue;
          if (Math.hypot(cx - this.labyrinthStartX, cz - this.labyrinthStartZ) < 16) continue;
          if (cz < this.labyrinthGoalPos.z + 20) continue;

          let candMinEff = Infinity;
          for (let j = 0; j < kept.length; j++) {
            if (i === j) continue;
            const d = Math.hypot(cx - kept[j].pos.x, cz - kept[j].pos.z);
            const eff = kept[i].arch === kept[j].arch ? d * 0.72 : d;
            if (eff < candMinEff) candMinEff = eff;
          }
          if (candMinEff > bestMinEff + 0.5) {
            bestMinEff = candMinEff;
            bestX = cx;
            bestZ = cz;
          }
        }
      }
      kept[i].pos.set(bestX, 0, bestZ);
    }

    return [...kept, ...bosses];
  }

  private spawnAmbientCritters() {
    this.ambientCritters = [];
    if (!this.critterAssetCache) {
      this.critterAssetCache = createCritterAssetCache();
    }
    const isDayStage = this.isCurrentDayStage();

    if (isDayStage) {
      // Daytime Flying Birds (Day Levels 0, 1, 2 & Arena — 3 zones on Arena & Normal/Nightmare, 5 distinct well-spaced zones on Kids)
      const birdCount =
        this.mapMode === 'arena'
          ? 3
          : this.difficultyTier === 0
          ? Math.ceil(AMBIENT_BIRD_ZONE_COUNT * 1.5)
          : AMBIENT_BIRD_ZONE_COUNT;
      const zoneCenters: Array<{ x: number; z: number; halfSpan: number }> = [];
      if (this.mapMode === 'arena') {
        const arenaBirdZones: Array<{ x: number; z: number; halfSpan: number }> = [
          { x: -22, z: -14, halfSpan: 8.0 },
          { x: 22, z: 10, halfSpan: 8.0 },
          { x: 0, z: -28, halfSpan: 8.0 },
        ];
        for (let i = 0; i < birdCount; i++) {
          zoneCenters.push(arenaBirdZones[i % arenaBirdZones.length]);
        }
      } else if (this.labyrinthStage === 0) {
        // Stage 0 training room: well-spaced aerial zones across the whole room
        const stage0BirdZones: Array<{ x: number; z: number; halfSpan: number }> = [
          { x: -12.0, z: 10.0, halfSpan: 3.6 },
          { x: 12.0, z: 10.0, halfSpan: 3.6 },
          { x: 0.0, z: -11.0, halfSpan: 3.6 },
          { x: -13.0, z: -5.5, halfSpan: 3.6 },
          { x: 13.0, z: -5.5, halfSpan: 3.6 },
        ];
        for (let i = 0; i < birdCount; i++) {
          zoneCenters.push(stage0BirdZones[i % stage0BirdZones.length]);
        }
      } else {
        // Stages 1 & 2: generate `birdCount` distinct, widely separated patrol zones across the entire labyrinth
        const halfW = Math.max(12, this.labyrinthHalfWidth - 5);
        const halfL = Math.max(20, this.labyrinthHalfLength - 8);
        const totalSpanZ = this.labyrinthStartZ - this.labyrinthGoalPos.z;
        const zoneHalfSpan = birdCount > 3 ? 5.5 : 7.0;
        for (let b = 0; b < birdCount; b++) {
          const frac = birdCount <= 1 ? 0.5 : 0.14 + (b / (birdCount - 1)) * 0.72;
          const targetZ = this.labyrinthStartZ - totalSpanZ * frac;
          const preferSide = b % 2 === 0 ? -1 : 1;
          let bestSpot: { x: number; z: number } | null = null;
          let bestScore = -Infinity;

          for (let dz = -10; dz <= 10; dz += 5) {
            const tz = Math.max(-halfL, Math.min(halfL, targetZ + dz));
            for (let tx = -halfW * 0.85; tx <= halfW * 0.85; tx += 6) {
              if (!this.isPointClearOfLabyrinthWalls(tx, tz, 1.6)) continue;
              let minDistToExisting = 999;
              for (let e = 0; e < zoneCenters.length; e++) {
                const d = Math.hypot(tx - zoneCenters[e].x, tz - zoneCenters[e].z);
                if (d < minDistToExisting) minDistToExisting = d;
              }
              const sideBonus = tx * preferSide > 0 ? 4.0 : 0;
              const score = minDistToExisting + sideBonus - Math.abs(dz) * 0.25;
              if (score > bestScore) {
                bestScore = score;
                bestSpot = { x: tx, z: tz };
              }
            }
          }
          const chosen = bestSpot ?? { x: preferSide * Math.min(18, halfW * 0.45), z: targetZ };
          zoneCenters.push({ x: chosen.x, z: chosen.z, halfSpan: zoneHalfSpan });
        }
      }

      for (let i = 0; i < birdCount; i++) {
        const zc = zoneCenters[i];
        const built = buildForestBirdMesh(this.critterAssetCache);
        const startPos = new THREE.Vector3(
          zc.x + (Math.random() - 0.5) * zc.halfSpan,
          2.7 + (i % 5) * 0.42,
          zc.z + (Math.random() - 0.5) * zc.halfSpan
        );
        built.group.position.copy(startPos);
        this.worldContentGroup.add(built.group);

        this.ambientCritters.push({
          id: `critter_bird_${i}`,
          kind: 'bird',
          mesh: built.group,
          position: startPos.clone(),
          alive: true,
          respawnTimer: 0,
          animPhase: i * 1.9,
          speed: 6.4 + (i % 3) * 0.6,
          zoneCenterX: zc.x,
          zoneCenterZ: zc.z,
          zoneHalfSpan: zc.halfSpan,
          targetPos: new THREE.Vector3(
            zc.x + (Math.random() * 2 - 1) * zc.halfSpan,
            2.6 + (i % 5) * 0.35 + Math.random() * 0.6,
            zc.z + (Math.random() * 2 - 1) * zc.halfSpan
          ),
          yaw: Math.random() * Math.PI * 2,
          bankAngle: 0,
          leftWingPivot: built.leftWingPivot,
          rightWingPivot: built.rightWingPivot,
          wallNormal: new THREE.Vector3(0, 0, 1),
          wallTangent: new THREE.Vector3(1, 0, 0),
          wallOrigin: new THREE.Vector3(),
          wallMinU: 0,
          wallMaxU: 0,
          wallMinY: 0.7,
          wallMaxY: 3.1,
          uPos: 0,
          yPos: 0,
          velU: 0,
          velY: 0,
          dirChangeTimer: 1,
        });
      }
      return;
    }

    // Nighttime Wall-Crawling Scarabs (ONLY on Night Levels 3+ — exactly 4 spawn zones per map)
    const wallCandidates: Array<{
      origin: THREE.Vector3;
      normal: THREE.Vector3;
      tangent: THREE.Vector3;
      halfLen: number;
    }> = [];

    for (const w of this.labyrinthWalls) {
      const width = w.maxX - w.minX;
      const depth = w.maxZ - w.minZ;
      const cx = (w.minX + w.maxX) * 0.5;
      const cz = (w.minZ + w.maxZ) * 0.5;
      const isHoriz = width >= depth;
      const len = isHoriz ? width : depth;
      if (len < 6.5) continue;

      const sides: Array<{ nx: number; nz: number; ox: number; oz: number; tx: number; tz: number }> =
        isHoriz
          ? [
              { nx: 0, nz: 1, ox: cx, oz: w.maxZ, tx: 1, tz: 0 },
              { nx: 0, nz: -1, ox: cx, oz: w.minZ, tx: -1, tz: 0 },
            ]
          : [
              { nx: 1, nz: 0, ox: w.maxX, oz: cz, tx: 0, tz: -1 },
              { nx: -1, nz: 0, ox: w.minX, oz: cz, tx: 0, tz: 1 },
            ];

      for (const side of sides) {
        const probeX = side.ox + side.nx * 2.0;
        const probeZ = side.oz + side.nz * 2.0;
        if (
          Math.abs(probeX) > this.labyrinthHalfWidth - 1.2 ||
          Math.abs(probeZ) > this.labyrinthHalfLength - 1.2
        ) {
          continue;
        }
        const corridorBlocked = this.labyrinthWalls.some(
          (other) =>
            other !== w &&
            probeX >= other.minX - 0.9 &&
            probeX <= other.maxX + 0.9 &&
            probeZ >= other.minZ - 0.9 &&
            probeZ <= other.maxZ + 0.9
        );
        if (!corridorBlocked) {
          wallCandidates.push({
            origin: new THREE.Vector3(side.ox, 0, side.oz),
            normal: new THREE.Vector3(side.nx, 0, side.nz),
            tangent: new THREE.Vector3(side.tx, 0, side.tz),
            halfLen: Math.min(6.5, Math.max(2.0, len * 0.5 - 1.1)),
          });
        }
      }
    }

    // Select widely spaced, distinct wall faces across the full corridor span (+50% on Kids mode)
    const chosenWalls: typeof wallCandidates = [];
    const scarabCount =
      this.difficultyTier === 0
        ? Math.round(AMBIENT_SCARAB_ZONE_COUNT * 1.5)
        : AMBIENT_SCARAB_ZONE_COUNT;
    if (wallCandidates.length > 0) {
      wallCandidates.sort((a, b) => b.origin.z - a.origin.z);
      const maxCandZ = wallCandidates[0].origin.z;
      const minCandZ = wallCandidates[wallCandidates.length - 1].origin.z;
      const spanCandZ = Math.max(1, maxCandZ - minCandZ);
      const usedIdx = new Set<number>();

      for (let i = 0; i < scarabCount; i++) {
        const bandTargetZ =
          scarabCount <= 1
            ? (maxCandZ + minCandZ) * 0.5
            : maxCandZ - ((i + 0.5) / scarabCount) * spanCandZ;
        const preferSide = i % 2 === 0 ? -1 : 1;
        let bestIdx = -1;
        let bestScore = -Infinity;

        for (let c = 0; c < wallCandidates.length; c++) {
          if (usedIdx.has(c)) continue;
          const cand = wallCandidates[c];
          let minDistToChosen = 999;
          for (let j = 0; j < chosenWalls.length; j++) {
            const d = Math.hypot(
              cand.origin.x - chosenWalls[j].origin.x,
              cand.origin.z - chosenWalls[j].origin.z
            );
            if (d < minDistToChosen) minDistToChosen = d;
          }
          // Strongly penalize walls within 12m (especially opposite faces of the same wall!)
          const zPenalty = Math.abs(cand.origin.z - bandTargetZ) * 0.45;
          const sideBonus = cand.origin.x * preferSide > 0 ? 5.0 : 0;
          const spacingScore = minDistToChosen < 12 ? minDistToChosen * 4 - 120 : Math.min(minDistToChosen, 55);
          const score = spacingScore + sideBonus - zPenalty;
          if (score > bestScore) {
            bestScore = score;
            bestIdx = c;
          }
        }
        if (bestIdx >= 0) {
          usedIdx.add(bestIdx);
          chosenWalls.push(wallCandidates[bestIdx]);
        }
      }
    }

    for (let i = 0; i < chosenWalls.length; i++) {
      const wall = chosenWalls[i];
      const built = buildDungeonScarabMesh(this.critterAssetCache);
      const uPos = 0;
      const yPos = 1.4 + (i % 3) * 0.55;
      const startPos = wall.origin
        .clone()
        .addScaledVector(wall.tangent, uPos)
        .addScaledVector(wall.normal, 0.08);
      startPos.y = yPos;
      built.group.position.copy(startPos);
      this.worldContentGroup.add(built.group);

      const crawlSpeed = 4.8 + (i % 4) * 0.4;
      const angle = (i % 2 === 0 ? 0.35 : Math.PI - 0.35);
      const critter: AmbientCritterActor = {
        id: `critter_scarab_${i}`,
        kind: 'scarab',
        mesh: built.group,
        position: startPos.clone(),
        alive: true,
        respawnTimer: 0,
        animPhase: i * 1.4,
        speed: crawlSpeed,
        zoneCenterX: startPos.x,
        zoneCenterZ: startPos.z,
        zoneHalfSpan: wall.halfLen,
        targetPos: startPos.clone(),
        yaw: 0,
        bankAngle: 0,
        wallNormal: wall.normal.clone(),
        wallTangent: wall.tangent.clone(),
        wallOrigin: wall.origin.clone(),
        wallMinU: -wall.halfLen,
        wallMaxU: wall.halfLen,
        wallMinY: 0.7,
        wallMaxY: 3.1,
        uPos,
        yPos,
        velU: Math.cos(angle) * crawlSpeed,
        velY: Math.sin(angle) * crawlSpeed,
        dirChangeTimer: 0.7 + i * 0.2,
        legPivots: built.legPivots,
      };
      this.orientScarabOnWall(critter);
      this.ambientCritters.push(critter);
    }
  }

  private orientScarabOnWall(c: AmbientCritterActor) {
    // Align local +Y along wallNormal (shell faces outward from wall) and local -Z along crawl velocity
    const crawlDir = _v1
      .set(0, 0, 0)
      .addScaledVector(c.wallTangent, c.velU)
      .setY(c.velY);
    if (crawlDir.lengthSq() < 0.0001) {
      crawlDir.copy(c.wallTangent);
    } else {
      crawlDir.normalize();
    }
    const up = _v2.copy(c.wallNormal).normalize();
    const right = _v3.crossVectors(crawlDir, up).normalize();
    const back = _v4.copy(crawlDir).negate();
    _m4.makeBasis(right, up, back);
    c.mesh.quaternion.setFromRotationMatrix(_m4);
  }

  private updateAmbientCritters(dt: number) {
    const waitForHostRespawn =
      this.mapMode === 'labyrinth' &&
      this.labyrinthMultiplayerMode === 'shared' &&
      this.remoteMeshes.size > 0 &&
      !this.isMultiplayerHost;

    for (const c of this.ambientCritters) {
      if (!c.alive) {
        c.respawnTimer -= dt;
        if (waitForHostRespawn) {
          // Non-host waits for Host's authoritative critter_respawn event
          if (c.respawnTimer < 0.5) c.respawnTimer = 0.5;
          continue;
        }
        if (c.respawnTimer <= 0) {
          c.alive = true;
          c.mesh.visible = true;
          if (c.kind === 'bird') {
            c.position.set(
              c.zoneCenterX + (Math.random() * 2 - 1) * c.zoneHalfSpan * 0.6,
              2.8 + Math.random() * 1.4,
              c.zoneCenterZ + (Math.random() * 2 - 1) * c.zoneHalfSpan * 0.6
            );
            c.mesh.position.copy(c.position);
          } else {
            c.uPos = (Math.random() * 2 - 1) * Math.max(0.5, (c.wallMaxU - c.wallMinU) * 0.35);
            c.yPos = c.wallMinY + Math.random() * (c.wallMaxY - c.wallMinY);
            c.position
              .copy(c.wallOrigin)
              .addScaledVector(c.wallTangent, c.uPos)
              .addScaledVector(c.wallNormal, 0.08);
            c.position.y = c.yPos;
            c.mesh.position.copy(c.position);
            this.orientScarabOnWall(c);
          }
          if (this.mapMode === 'labyrinth' && this.labyrinthMultiplayerMode === 'shared') {
            this.emitWorldEvent({
              kind: 'critter_respawn',
              stage: this.labyrinthStage,
              targetId: c.id,
              x: Number(c.position.x.toFixed(2)),
              y: Number(c.position.y.toFixed(2)),
              z: Number(c.position.z.toFixed(2)),
            });
          }
        }
        continue;
      }

      c.animPhase += dt;

      if (c.kind === 'bird') {
        const toTarget = _v1.subVectors(c.targetPos, c.position);
        const dist = toTarget.length();
        if (dist < 1.35) {
          c.targetPos.set(
            c.zoneCenterX + (Math.random() * 2 - 1) * c.zoneHalfSpan,
            2.6 + Math.random() * 1.8,
            c.zoneCenterZ + (Math.random() * 2 - 1) * c.zoneHalfSpan
          );
        } else {
          toTarget.divideScalar(dist);
          const desiredYaw = Math.atan2(-toTarget.x, -toTarget.z);
          let deltaYaw = desiredYaw - c.yaw;
          while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
          while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
          const turnStep = THREE.MathUtils.clamp(deltaYaw, -4.6 * dt, 4.6 * dt);
          c.yaw += turnStep;
          const targetBank = THREE.MathUtils.clamp(-deltaYaw * 0.75, -0.58, 0.58);
          c.bankAngle = THREE.MathUtils.lerp(c.bankAngle, targetBank, 1 - Math.exp(-8 * dt));

          const fwdX = -Math.sin(c.yaw);
          const fwdZ = -Math.cos(c.yaw);
          c.position.x += fwdX * c.speed * dt;
          c.position.z += fwdZ * c.speed * dt;
          c.position.y = THREE.MathUtils.clamp(
            c.position.y + toTarget.y * c.speed * 0.75 * dt,
            2.6,
            4.4
          );

          // Keep strictly inside patrol square
          c.position.x = THREE.MathUtils.clamp(
            c.position.x,
            c.zoneCenterX - c.zoneHalfSpan,
            c.zoneCenterX + c.zoneHalfSpan
          );
          c.position.z = THREE.MathUtils.clamp(
            c.position.z,
            c.zoneCenterZ - c.zoneHalfSpan,
            c.zoneCenterZ + c.zoneHalfSpan
          );

          c.mesh.position.copy(c.position);
          c.mesh.rotation.set(toTarget.y * 0.25, c.yaw, c.bankAngle);
        }

        // Rapid energetic wing flapping via Math.sin(t * 18)
        const flap = Math.sin(c.animPhase * 18) * 0.78;
        if (c.leftWingPivot) c.leftWingPivot.rotation.z = flap;
        if (c.rightWingPivot) c.rightWingPivot.rotation.z = -flap;
      } else {
        // Wall-crawling scarab: brisk erratic movement along wall tangent & vertical bounds
        c.dirChangeTimer -= dt;
        if (c.dirChangeTimer <= 0) {
          c.dirChangeTimer = 0.55 + Math.random() * 0.85;
          const newAngle = Math.random() * Math.PI * 2;
          c.velU = Math.cos(newAngle) * c.speed;
          c.velY = Math.sin(newAngle) * c.speed * 0.85;
        }
        c.uPos += c.velU * dt;
        c.yPos += c.velY * dt;

        if (c.uPos < c.wallMinU) {
          c.uPos = c.wallMinU;
          c.velU = Math.abs(c.velU);
        } else if (c.uPos > c.wallMaxU) {
          c.uPos = c.wallMaxU;
          c.velU = -Math.abs(c.velU);
        }
        if (c.yPos < c.wallMinY) {
          c.yPos = c.wallMinY;
          c.velY = Math.abs(c.velY);
        } else if (c.yPos > c.wallMaxY) {
          c.yPos = c.wallMaxY;
          c.velY = -Math.abs(c.velY);
        }

        c.position
          .copy(c.wallOrigin)
          .addScaledVector(c.wallTangent, c.uPos)
          .addScaledVector(c.wallNormal, 0.08);
        c.position.y = c.yPos;
        c.mesh.position.copy(c.position);
        this.orientScarabOnWall(c);

        if (c.legPivots) {
          for (let li = 0; li < c.legPivots.length; li++) {
            const phaseOffset = li % 2 === 0 ? 0 : Math.PI;
            c.legPivots[li].rotation.y = Math.sin(c.animPhase * 22 + phaseOffset) * 0.36;
          }
        }
      }
    }
  }

  private killAmbientCritter(critter: AmbientCritterActor, fromRemote = false) {
    if (!critter.alive) return;
    critter.alive = false;
    critter.mesh.visible = false;
    critter.respawnTimer = AMBIENT_CRITTER_RESPAWN_SEC;

    if (critter.kind === 'bird') {
      this.spawnParticles(critter.position, 0x60a5fa, 12, 4.2);
      this.spawnParticles(critter.position, 0x9a5b32, 8, 3.4);
    } else {
      this.spawnParticles(critter.position, 0x2dd4bf, 10, 3.8);
      this.spawnParticles(critter.position, 0x362d54, 10, 3.2);
    }
    audioEngine.playHeavyImpact(false);

    if (fromRemote) {
      return;
    }

    // Award small XP (+18 XP) + floating XP text
    this.callbacks.onXpGain(AMBIENT_CRITTER_XP_REWARD);
    this.spawnFloatingXpText(critter.position, AMBIENT_CRITTER_XP_REWARD);

    // Drop 1x bird_meat or 1x scarab_meat onto walkable floor (scarab drop offset 0.75m along wall normal into corridor)
    const dropPos = critter.position.clone();
    if (critter.kind === 'scarab') {
      dropPos.addScaledVector(critter.wallNormal, 0.75);
    }
    dropPos.y = 0;
    const reagentId: ReagentId = critter.kind === 'bird' ? 'bird_meat' : 'scarab_meat';
    const isSharedCoop = this.mapMode === 'labyrinth' && this.labyrinthMultiplayerMode === 'shared';
    const syncId = isSharedCoop
      ? `critter_loot_${critter.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
      : undefined;
    this.spawnLootAt(dropPos, reagentId, reagentId, 1, undefined, syncId ? { syncId } : undefined);

    if (isSharedCoop) {
      this.emitWorldEvent({
        kind: 'critter_kill',
        stage: this.labyrinthStage,
        targetId: critter.id,
        x: Number(dropPos.x.toFixed(2)),
        z: Number(dropPos.z.toFixed(2)),
      });
      if (syncId) {
        this.callbacks.onMultiplayerLootDrop?.({
          syncId,
          reagentId,
          amount: 1,
          x: Number(dropPos.x.toFixed(2)),
          z: Number(dropPos.z.toFixed(2)),
        });
      }
    }
  }

  public applyRemoteWorldEvent(ev: SharedWorldEventPayload) {
    if (
      this.mapMode !== 'labyrinth' ||
      this.labyrinthMultiplayerMode !== 'shared' ||
      ev.stage !== this.labyrinthStage
    ) {
      return;
    }

    if (ev.kind === 'harvest') {
      const node = this.harvestNodes.find((n) => n.id === ev.targetId);
      if (node && node.cooldown <= 0) {
        node.cooldown = HARVEST_NODE_RESPAWN_SEC;
        node.mesh.visible = false;
        this.spawnParticles(
          _v1.copy(node.position).setY(1.2),
          REAGENTS[node.reagentId].color,
          16,
          4.0
        );
      }
    } else if (ev.kind === 'floor_trap') {
      const trap = this.floorTraps.find((t) => t.id === ev.targetId);
      if (trap && !trap.triggered) {
        this.triggerFloorTrap(trap, true);
      }
    } else if (ev.kind === 'laser_trap') {
      const laser = this.laserTraps.find((l) => l.id === ev.targetId);
      if (laser && laser.cooldown <= 0) {
        this.triggerLaserBeamTrap(laser, true);
      }
    } else if (ev.kind === 'barrel_explode') {
      const prop = this.props.find((p) => p.id === ev.targetId);
      if (prop && prop.explodedTimer <= 0) {
        if (typeof ev.x === 'number' && typeof ev.z === 'number') {
          prop.mesh.position.set(ev.x, ev.y ?? 0, ev.z);
        }
        if (typeof ev.throwDamage === 'number') {
          prop.throwDamage = ev.throwDamage;
        }
        this.detonateExplosiveBarrel(prop, true);
      }
    } else if (ev.kind === 'prop_sync') {
      const prop = this.props.find((p) => p.id === ev.targetId);
      if (prop && this.heldProp !== prop) {
        if (typeof ev.x === 'number' && typeof ev.z === 'number') {
          prop.mesh.position.set(ev.x, ev.y ?? 0.6, ev.z);
        }
        if (
          typeof ev.vx === 'number' &&
          typeof ev.vy === 'number' &&
          typeof ev.vz === 'number'
        ) {
          prop.velocity.set(ev.vx, ev.vy, ev.vz);
        }
        prop.isHeld = Boolean(ev.isHeld);
        prop.isThrown = Boolean(ev.isThrown);
        if (typeof ev.throwDamage === 'number') {
          prop.throwDamage = ev.throwDamage;
        }
      }
    } else if (ev.kind === 'campfire_place') {
      if (!this.campfires.some((c) => c.id === ev.targetId)) {
        const pos = new THREE.Vector3(ev.x ?? 0, 0, ev.z ?? 0);
        this.placeCampfire(pos, ev.targetId, true);
      }
    } else if (ev.kind === 'campfire_light') {
      let cf = this.campfires.find((c) => c.id === ev.targetId) || this.campfires[this.campfires.length - 1];
      if (!cf && typeof ev.x === 'number' && typeof ev.z === 'number') {
        cf = this.placeCampfire(new THREE.Vector3(ev.x, 0, ev.z), ev.targetId, true);
      }
      if (cf && !cf.isLit) {
        this.igniteCampfire(cf, true);
      }
    } else if (ev.kind === 'bed_place') {
      if (!this.playerBed || this.playerBed.id !== ev.targetId) {
        const pos = new THREE.Vector3(ev.x ?? 0, 0, ev.z ?? 0);
        this.placeBed(pos, ev.rotY ?? 0, ev.targetId, true);
      }
    } else if (ev.kind === 'wall_place') {
      if (
        !this.builtWalls.some((w) => w.id === ev.targetId) &&
        typeof ev.x === 'number' &&
        typeof ev.z === 'number'
      ) {
        this.placeWoodenWall(new THREE.Vector3(ev.x, 0, ev.z), ev.rotY ?? 0, ev.targetId);
      }
    } else if (ev.kind === 'wall_dismantle') {
      const idx = this.builtWalls.findIndex((w) => w.id === ev.targetId);
      if (idx !== -1) {
        const [removed] = this.builtWalls.splice(idx, 1);
        this.worldContentGroup.remove(removed.mesh);
        this.spawnParticles(_v1.copy(removed.position).setY(1.1), 0xd97706, 20, 5.0);
        this.pushHudSnapshot();
      }
    } else if (ev.kind === 'rune_button') {
      this.activateRuneButton(ev.targetId, true);
    } else if (ev.kind === 'chest_open') {
      const chest = this.chests.find((c) => c.id === ev.targetId);
      if (chest && !chest.looted) {
        this.lootTreasureChest(chest, true);
      }
    } else if (ev.kind === 'critter_kill') {
      const critter = this.ambientCritters.find((c) => c.id === ev.targetId);
      if (critter && critter.alive) {
        this.killAmbientCritter(critter, true);
      }
    } else if (ev.kind === 'critter_respawn') {
      const critter = this.ambientCritters.find((c) => c.id === ev.targetId);
      if (critter) {
        critter.alive = true;
        critter.mesh.visible = true;
        critter.respawnTimer = 0;
        if (typeof ev.x === 'number' && typeof ev.z === 'number') {
          critter.position.set(ev.x, ev.y ?? critter.position.y, ev.z);
          critter.mesh.position.copy(critter.position);
        }
      }
    }
    this.callbacks.onCoopProgressMutated?.();
  }

  /**
   * Respawns the local player WITHOUT resetting enemies, chests, or player-built walls:
   * 1) Bed -> 100% HP & 100% MP at bed position
   * 2) Campfire -> 40% HP & 40% MP at campfire
   * 3) Map start -> 40% HP & 40% MP at stage entrance
   */
  public respawnInPlaceWithoutReset(): { locationLabel: string; percentRestored: number } {
    this.recomputeMaxVitals();
    this.isDowned = false;
    this.downedRemainingSec = 0;
    this.isSleepingOnBed = false;
    this.postReviveInvulnTimer = 1.5;
    this.reviveHoldTargetId = null;
    this.reviveHoldProgress = 0;
    this.playerBurnTimer = 0;
    this.playerStunTimer = 0;
    this.playerFearTimer = 0;
    this.playerSlowTimer = 0;
    this.playerMudBallSlowTimer = 0;
    this.respawnWeaknessTimer =
      this.difficultyTier === 0 ? 0 : RESPAWN_DEBUFF_DURATION_SEC;
    this.campfireTeleportChannel = null;
    this.lastHealFeedback = null;

    let locationLabel = 'в начале карты';
    let percentRestored = 40;

    if (this.playerBed) {
      this.playerPos.set(this.playerBed.position.x, 0, this.playerBed.position.z);
      if (this.mapMode === 'labyrinth') {
        this.resolveLabyrinthCollisions(this.playerPos);
      }
      this.hp = Math.max(1, Math.round(this.maxHp * 0.8));
      this.mp = Math.round(this.maxMp * 0.8);
      locationLabel = 'у кровати';
      percentRestored = 80;
    } else if (this.campfires.length > 0) {
      const lastCampfire = this.campfires[this.campfires.length - 1];
      this.playerPos.set(lastCampfire.position.x, 0, lastCampfire.position.z + 2.2);
      if (this.mapMode === 'labyrinth') {
        this.resolveLabyrinthCollisions(this.playerPos);
      }
      this.hp = Math.max(1, Math.round(this.maxHp * 0.4));
      this.mp = Math.round(this.maxMp * 0.4);
      locationLabel = 'у костра';
      percentRestored = 40;
    } else {
      if (this.mapMode === 'labyrinth') {
        this.playerPos.set(this.labyrinthStartX, 0, this.labyrinthStartZ);
      } else {
        this.playerPos.set(0, 0, 18);
      }
      this.hp = Math.max(1, Math.round(this.maxHp * 0.4));
      this.mp = Math.round(this.maxMp * 0.4);
      locationLabel = 'в начале карты';
      percentRestored = 40;
    }

    this.playerVel.set(0, 0, 0);
    this.mode = 'playing';
    this.camera.position.set(this.playerPos.x, 1.72, this.playerPos.z);
    this.spawnParticles(_v1.copy(this.playerPos).setY(1.2), 0x22c55e, 28, 5.5);
    this.pushHudSnapshot();
    return { locationLabel, percentRestored };
  }

  private resolveLabyrinthCollisions(pos: THREE.Vector3, extraRadius = 0) {
    const walls = this.getActiveLabyrinthWalls();
    for (const box of walls) {
      const minX = box.minX - extraRadius;
      const maxX = box.maxX + extraRadius;
      const minZ = box.minZ - extraRadius;
      const maxZ = box.maxZ + extraRadius;
      if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
        const dLeft = Math.abs(pos.x - minX);
        const dRight = Math.abs(maxX - pos.x);
        const dTop = Math.abs(pos.z - minZ);
        const dBottom = Math.abs(maxZ - pos.z);
        const min = Math.min(dLeft, dRight, dTop, dBottom);
        if (min === dLeft) pos.x = minX;
        else if (min === dRight) pos.x = maxX;
        else if (min === dTop) pos.z = minZ;
        else pos.z = maxZ;
      }
    }
  }

  private updateSimulation(dt: number) {
    // Decrement per-spell cooldowns (4s->3s standard, 30s for Heal & Growth, 120s for Campfire Teleport)
    for (const k of Object.keys(this.spellCooldowns) as SpellId[]) {
      if (this.spellCooldowns[k] > 0) {
        this.spellCooldowns[k] = Math.max(0, this.spellCooldowns[k] - dt);
      }
    }

    // Update Campfire Teleport [F] Channeling (3.0s quick / 2.0s voice / 2.2..1.5s drawn)
    if (this.campfireTeleportChannel) {
      if (this.campfires.length === 0) {
        this.campfireTeleportChannel = null;
      } else {
        this.campfireTeleportChannel.remainingSec = Math.max(
          0,
          this.campfireTeleportChannel.remainingSec - dt
        );
        if (Math.random() < 0.35) {
          this.spawnParticles(_v1.copy(this.playerPos).setY(0.9), 0xf97316, 4, 3.2);
        }
        if (this.campfireTeleportChannel.remainingSec <= 0) {
          const targetCf = this.campfires[this.campfires.length - 1];
          const cdToApply = this.campfireTeleportChannel.cdToApply;
          const qual = this.campfireTeleportChannel.qualityPercent;
          this.campfireTeleportChannel = null;
          this.spellCooldowns.campfire_teleport = cdToApply;

          this.detachLatchedLeechWormsOnTeleport();
          this.spawnParticles(_v2.copy(this.playerPos).setY(1.0), 0xf97316, 28, 7.0);
          this.playerPos.set(targetCf.position.x + 1.35, 0, targetCf.position.z + 1.35);
          if (this.mapMode === 'labyrinth') {
            this.resolveLabyrinthCollisions(this.playerPos);
          }
          this.camera.position.set(this.playerPos.x, 1.72, this.playerPos.z);
          this.spawnParticles(_v2.copy(this.playerPos).setY(1.0), 0xf97316, 36, 8.0);
          this.spawnParticles(_v2.copy(this.playerPos).setY(1.0), 0xfacc15, 22, 6.0);
          this.callbacks.onQuestEvent('cast_teleport', 1);
          this.lastCastBanner = {
            spellName: `🏠 Вы вернулись Домой к Костру! (КД ${Math.round(cdToApply)}с)`,
            qualityPercent: qual,
            damage: 0,
            detail: '',
            color: '#f97316',
            timestamp: performance.now(),
          };
          this.pushHudSnapshot();
        }
      }
    }

    // Update Player-Built Wooden Walls (`Стена`: 2.0s construction animation!)
    for (const wall of this.builtWalls) {
      if (!wall.isBuilt) {
        wall.buildRemainingSec = Math.max(0, wall.buildRemainingSec - dt);
        const progress = THREE.MathUtils.clamp(
          1 - wall.buildRemainingSec / Math.max(0.1, wall.totalBuildSec),
          0.15,
          1.0
        );
        wall.bodyGroup.scale.set(1, progress, 1);
        if (Math.random() < 0.35) {
          this.spawnParticles(_v1.copy(wall.position).setY(progress * 2.2), 0xd97706, 3, 2.8);
        }
        if (wall.buildRemainingSec <= 0) {
          wall.isBuilt = true;
          wall.bodyGroup.scale.set(1, 1, 1);
          this.spawnParticles(_v1.copy(wall.position).setY(1.4), 0xfde047, 22, 5.2);
          this.lastCastBanner = {
            spellName: `🧱 Стена построена! (${this.builtWalls.length}/${MAX_BUILT_WALLS})`,
            qualityPercent: 100,
            damage: 0,
            detail: '',
            color: '#fbbf24',
            timestamp: performance.now(),
          };
          this.pushHudSnapshot();
        }
      }
    }

    // Update Player Status Timers: Burn DoT (2s from Fire Demon Wall), Stun (1s from Stone Crusher Charge),
    // Lv6 Heal Regeneration (4s), and Lv6 Teleport Speed Surge (3s)
    if (this.playerBurnTimer > 0) {
      this.playerBurnTimer = Math.max(0, this.playerBurnTimer - dt);
      this.playerBurnTickAccum += dt;
      if (this.playerBurnTickAccum >= 0.5) {
        this.playerBurnTickAccum -= 0.5;
        if (!this.testInvulnerable) {
          this.tookDamageThisStage = true;
          this.hp = Math.max(1, this.hp - 2);
        }
        this.spawnParticles(_v1.copy(this.playerPos).setY(1.1), 0xf97316, 6, 3.0);
      }
    } else {
      this.playerBurnTickAccum = 0;
    }

    if (this.playerStunTimer > 0) {
      this.playerStunTimer = Math.max(0, this.playerStunTimer - dt);
    }

    if (this.playerFearTimer > 0) {
      this.playerFearTimer = Math.max(0, this.playerFearTimer - dt);
    }

    if (this.playerFearImmunityTimer > 0) {
      this.playerFearImmunityTimer = Math.max(0, this.playerFearImmunityTimer - dt);
    }

    // Tick post-revive invulnerability & revive toast throttle
    if (this.postReviveInvulnTimer > 0) {
      this.postReviveInvulnTimer = Math.max(0, this.postReviveInvulnTimer - dt);
    }
    if (this.reviveBlockedToastCooldown > 0) {
      this.reviveBlockedToastCooldown = Math.max(0, this.reviveBlockedToastCooldown - dt);
    }

    // Co-op Downed 25s bleedout countdown
    if (this.isDowned) {
      this.downedRemainingSec = Math.max(0, this.downedRemainingSec - dt);
      this.reviveHoldTargetId = null;
      this.reviveHoldProgress = 0;
      if (this.downedRemainingSec <= 0) {
        this.giveUpDowned();
        return;
      }
    }

    const sleepRegenMult =
      !this.isDowned && this.isSleepingOnBed ? BED_SLEEP_REGEN_MULTIPLIER : 1.0;

    if (this.playerRegenTimer > 0) {
      this.playerRegenTimer = Math.max(0, this.playerRegenTimer - dt);
      if (!this.isDowned) {
        this.hp = Math.min(this.maxHp, this.hp + 5.0 * sleepRegenMult * dt);
        this.mp = Math.min(this.maxMp, this.mp + 5.0 * sleepRegenMult * dt);
      }
    }

    if (this.playerSpeedBuffTimer > 0) {
      this.playerSpeedBuffTimer = Math.max(0, this.playerSpeedBuffTimer - dt);
    }

    if (this.playerSlowTimer > 0) {
      this.playerSlowTimer = Math.max(0, this.playerSlowTimer - dt);
    }

    if (this.respawnWeaknessTimer > 0) {
      const drainRate = this.isSleepingOnBed ? RESPAWN_DEBUFF_SLEEP_DRAIN_MULT : 1.0;
      this.respawnWeaknessTimer = Math.max(0, this.respawnWeaknessTimer - dt * drainRate);
    }

    // Update Active Arcane Sword (`Магический Меч` [8]): duration, swing cooldown, 5s expiration warning sound, and slash animation!
    if (this.activeArcaneSword) {
      this.activeArcaneSword.remainingSec = Math.max(0, this.activeArcaneSword.remainingSec - dt);
      this.activeArcaneSword.swingCooldown = Math.max(0, this.activeArcaneSword.swingCooldown - dt);
      this.activeArcaneSword.swingAnimTimer = Math.max(0, this.activeArcaneSword.swingAnimTimer - dt);
      if (
        shouldTriggerArcaneSwordExpiringSound(
          this.activeArcaneSword.remainingSec,
          Boolean(this.activeArcaneSword.warningSoundPlayed)
        )
      ) {
        this.activeArcaneSword.warningSoundPlayed = true;
        audioEngine.playArcaneSwordExpiringSound();
      }
      if (this.activeArcaneSword.remainingSec <= 0) {
        this.dismissArcaneSword('⚔️ Время действия «Магического Меча» истекло');
      }
    }

    // Check Campfire Small-Radius Aura (`<= 4.2m`: +0.5 HP/s & +50% MP regen, or DOUBLED x2 when surrounded by >= 3 built walls!)
    let inLitCampfireAura = false;
    let activeCampfireSheltered = false;
    for (const cf of this.campfires) {
      const cfSheltered = isCampfireShelteredByWalls(cf.position, this.builtWalls);
      if (cf.isLit) {
        cf.animPhase += dt * 7.5;
        const flicker = 1 + Math.sin(cf.animPhase) * 0.14;
        cf.flameGroup.scale.set(1 + Math.cos(cf.animPhase * 0.7) * 0.08, flicker, 1);
        cf.flameGroup.rotation.y += dt * 1.8;
        cf.fireLight.intensity = (cfSheltered ? 13.5 : 10.0) + Math.sin(cf.animPhase * 1.3) * 1.4;
        (cf.auraRing.material as THREE.MeshBasicMaterial).color.setHex(
          cfSheltered ? 0x4ade80 : 0xf97316
        );

        const distToCampfire = Math.hypot(
          cf.position.x - this.playerPos.x,
          cf.position.z - this.playerPos.z
        );
        if (distToCampfire <= CAMPFIRE_HEAL_RADIUS) {
          inLitCampfireAura = true;
          if (cfSheltered) {
            activeCampfireSheltered = true;
          }
        }
      }
    }

    audioEngine.setCampfireLoop(inLitCampfireAura, false);

    const campfireRegen = getCampfireEffectiveRegen(activeCampfireSheltered);
    if (!this.isDowned && inLitCampfireAura) {
      this.hp = Math.min(this.maxHp, this.hp + campfireRegen.hpRegenPerSec * sleepRegenMult * dt);
    }

    // Update Active Cooked Rat/Boar/Bear Food Buff (+10..120 Max HP & +0.1..1.6 HP/s for 1..7 min)
    if (this.activeFoodBuff) {
      if (!this.isDowned) {
        this.hp = Math.min(
          this.maxHp,
          this.hp + this.activeFoodBuff.hpRegenPerSec * sleepRegenMult * dt
        );
      }
      this.activeFoodBuff.remainingSec = Math.max(0, this.activeFoodBuff.remainingSec - dt);
      if (this.activeFoodBuff.remainingSec <= 0) {
        this.activeFoodBuff = null;
        this.recomputeMaxVitals();
      }
    }

    // Gentle base sleep HP recovery when resting on bed without campfire/food buff
    if (
      !this.isDowned &&
      this.isSleepingOnBed &&
      !inLitCampfireAura &&
      !this.activeFoodBuff &&
      this.playerRegenTimer <= 0
    ) {
      this.hp = Math.min(this.maxHp, this.hp + 0.5 * BED_SLEEP_REGEN_MULTIPLIER * dt);
    }

    // Update Active Cooked Bat Food Buff (+10..70 Max MP & +0.1..0.8 MP/s for 1..6 min)
    let batMpRegenBonus = 0;
    if (this.activeBatFoodBuff) {
      batMpRegenBonus = this.activeBatFoodBuff.mpRegenPerSec || 0;
      this.activeBatFoodBuff.remainingSec = Math.max(0, this.activeBatFoodBuff.remainingSec - dt);
      if (this.activeBatFoodBuff.remainingSec <= 0) {
        this.activeBatFoodBuff = null;
        this.recomputeMaxVitals();
      }
    }

    // Wearable Artifact Bonuses (Gloves MP Regen +0.2..+1.0/s, Boots Move Speed +6..+22%)
    const artBonuses = getCombinedArtifactBonuses(this.equippedArtifacts);

    // Mana Regeneration (multiplied by x1.5 while sleeping on bed, x1.5 near campfire or x3.0 near sheltered campfire, x1.5 on Kids mode!)
    const catBonus = this.activeTamedPet?.species === 'cat' ? 0.6 : 0;
    const baseMpRegen = 1.6 + catBonus + batMpRegenBonus + artBonuses.mpRegenBonus;
    const kidsMpRegenMult =
      this.difficultyTier === 0 ? KIDS_MANA_REGEN_MULTIPLIER : 1.0;
    const effectiveMpRegen =
      (inLitCampfireAura ? baseMpRegen * campfireRegen.mpRegenMultiplier : baseMpRegen) *
      sleepRegenMult *
      kidsMpRegenMult;
    if (!this.isDowned) {
      this.mp = Math.min(this.maxMp, this.mp + dt * effectiveMpRegen);
    }

    // Co-op Ally Revive Hold ([E] or mobile hold 2.5s within 3.4m, requires 15 MP & Heal off CD)
    if (
      !this.isDowned &&
      this.playerStunTimer <= 0 &&
      this.playerFearTimer <= 0 &&
      (this.keysHeld.has(this.interactKeyCode) || this.mobileHoldInteract)
    ) {
      let nearestDownedId: string | null = null;
      let nearestDownedName = '';
      let nearestDownedX = 0;
      let nearestDownedZ = 0;
      let nearestDist = REVIVE_RADIUS_M;
      for (const [rid, entry] of this.remoteMeshes.entries()) {
        if (!entry.data.isDowned) continue;
        const dAlly = Math.hypot(
          entry.data.x - this.playerPos.x,
          entry.data.z - this.playerPos.z
        );
        if (dAlly <= nearestDist) {
          nearestDist = dAlly;
          nearestDownedId = rid;
          nearestDownedName = entry.data.name;
          nearestDownedX = entry.data.x;
          nearestDownedZ = entry.data.z;
        }
      }

      if (nearestDownedId) {
        const canRevive =
          this.mp >= REVIVE_ALLY_MANA_COST && (this.spellCooldowns.vera_verto || 0) <= 0.05;
        if (!canRevive) {
          this.reviveHoldTargetId = null;
          this.reviveHoldProgress = 0;
          if (this.reviveBlockedToastCooldown <= 0) {
            this.reviveBlockedToastCooldown = 1.8;
            this.callbacks.onReviveBlockedToast?.(
              'Для поднятия союзника нужно 15 МП и готовое Лечение!'
            );
          }
        } else {
          if (this.reviveHoldTargetId !== nearestDownedId) {
            this.reviveHoldTargetId = nearestDownedId;
            this.reviveHoldProgress = 0;
          }
          this.reviveHoldProgress += dt;
          if (this.reviveHoldProgress >= REVIVE_HOLD_DURATION_SEC) {
            this.mp = Math.max(0, this.mp - REVIVE_ALLY_MANA_COST);
            const healLevel = this.callbacks.getSpellLevel?.('vera_verto') ?? 1;
            this.spellCooldowns.vera_verto = getSpellCooldownForLevel('vera_verto', healLevel);
            this.spawnParticles(_v1.set(nearestDownedX, 1.2, nearestDownedZ), 0x22c55e, 32, 6.0);
            audioEngine.playSpellCast('vera_verto', 95);
            const revivedId = nearestDownedId;
            this.reviveHoldTargetId = null;
            this.reviveHoldProgress = 0;
            this.lastCastBanner = {
              spellName: `💚 Вы подняли союзника «${nearestDownedName}»!`,
              qualityPercent: 100,
              damage: 0,
              detail: '',
              color: '#22c55e',
              timestamp: performance.now(),
            };
            this.callbacks.onMultiplayerRevive?.(revivedId);
            this.pushHudSnapshot();
          }
        }
      } else {
        this.reviveHoldTargetId = null;
        this.reviveHoldProgress = 0;
      }
    } else {
      this.reviveHoldTargetId = null;
      this.reviveHoldProgress = 0;
    }

    if (
      !this.isDowned &&
      this.keysJustPressed.has(this.interactKeyCode) &&
      this.playerStunTimer <= 0 &&
      this.playerFearTimer <= 0
    ) {
      this.tryHarvestOrInteract();
    }
    this.keysJustPressed.clear();

    // Check if player is standing in a Stage 5 Mud Puddle (-50% move speed!)
    let inMudPuddle = false;
    for (let i = this.mudPuddles.length - 1; i >= 0; i--) {
      const puddle = this.mudPuddles[i];
      puddle.remainingSec -= dt;
      puddle.group.rotation.y += dt * 0.4;
      if (puddle.remainingSec <= 0) {
        this.worldContentGroup.remove(puddle.group);
        this.mudPuddles.splice(i, 1);
        continue;
      }
      const dPuddle = Math.hypot(
        this.playerPos.x - puddle.position.x,
        this.playerPos.z - puddle.position.z
      );
      if (dPuddle <= puddle.radius) {
        inMudPuddle = true;
      }
    }

    // Update Stage 5 Worm Boss Fire Pools (burns on floor for 4s, ignites player for 2s!)
    for (let i = this.firePools.length - 1; i >= 0; i--) {
      const pool = this.firePools[i];
      pool.remainingSec -= dt;
      pool.tickAccum += dt;
      pool.group.rotation.y += dt * 1.6;
      if (pool.remainingSec <= 0) {
        this.worldContentGroup.remove(pool.group);
        this.firePools.splice(i, 1);
        continue;
      }
      const dPool = Math.hypot(
        this.playerPos.x - pool.position.x,
        this.playerPos.z - pool.position.z
      );
      if (dPool <= pool.radius && this.mode === 'playing') {
        this.playerBurnTimer = Math.max(this.playerBurnTimer, WORM_FIRE_POOL_BURN_SEC);
        if (pool.tickAccum >= 0.9) {
          pool.tickAccum = 0;
          this.damagePlayer(pool.damagePerTick);
          this.spawnParticles(_v1.copy(this.playerPos).setY(0.9), 0xf97316, 12, 4.5);
          this.lastCastBanner = {
            spellName: `🔥 Огненная лужа Червя! -${pool.damagePerTick} ОЗ + горение ${WORM_FIRE_POOL_BURN_SEC}с!`,
            qualityPercent: 100,
            damage: pool.damagePerTick,
            detail: '',
            color: '#f97316',
            timestamp: performance.now(),
          };
        }
      }
    }

    // Update Stage 5 Skeleton Hammer Earthquake Lines (1.0s pulsing forward telegraph -> 0.75s active spikes & damage!)
    for (let i = this.earthquakeLines.length - 1; i >= 0; i--) {
      const eq = this.earthquakeLines[i];
      const stripMat = eq.stripMesh.material as THREE.MeshBasicMaterial;
      if (eq.telegraphTimer > 0) {
        eq.telegraphTimer = Math.max(0, eq.telegraphTimer - dt);
        stripMat.color.setHex(0xef4444);
        stripMat.opacity = 0.42 + Math.abs(Math.sin(performance.now() * 0.015)) * 0.42;
        if (eq.telegraphTimer <= 0) {
          eq.spikesGroup.visible = true;
          stripMat.color.setHex(0xf59e0b);
          stripMat.opacity = 0.85;
          audioEngine.playHeavyImpact(true);
          this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.28);
          this.spawnParticles(
            _v1.set(
              eq.origin.x + eq.direction.x * (eq.length * 0.5),
              0.7,
              eq.origin.z + eq.direction.z * (eq.length * 0.5)
            ),
            0xf59e0b,
            18,
            6.5
          );
        }
      } else {
        eq.activeTimer -= dt;
        if (eq.activeTimer <= 0) {
          this.worldContentGroup.remove(eq.group);
          this.disposeHierarchy(eq.group);
          this.earthquakeLines.splice(i, 1);
          continue;
        }
      }

      if (
        eq.telegraphTimer <= 0 &&
        eq.activeTimer > 0 &&
        !eq.hasDamagedPlayer &&
        this.mode === 'playing'
      ) {
        if (
          isPointInsideEarthquakeStrip(
            eq.group,
            this.playerPos,
            eq.length,
            eq.stripWidth,
            _v3
          )
        ) {
          const hitDamage = this.getScaledEnemyDamage(22);
          eq.hasDamagedPlayer = true;
          this.damagePlayer(hitDamage);
          this.playerVel.x += eq.direction.x * 5.5;
          this.playerVel.z += eq.direction.z * 5.5;
          this.playerPos.x += eq.direction.x * 0.35;
          this.playerPos.z += eq.direction.z * 0.35;
          this.spawnParticles(_v1.copy(this.playerPos).setY(0.9), 0xf59e0b, 20, 6.0);
          this.lastCastBanner = {
            spellName: `🔨 Землетрясение молотом! -${hitDamage} ОЗ (полосой по земле)!`,
            qualityPercent: 100,
            damage: hitDamage,
            detail: '',
            color: '#f59e0b',
            timestamp: performance.now(),
          };
        }
      }
    }

    // Update Stage 4 Stone Crusher Giant Homing Rolling Boulders
    for (let i = this.rollingBoulders.length - 1; i >= 0; i--) {
      const boulder = this.rollingBoulders[i];
      boulder.life -= dt;
      if (boulder.life <= 0) {
        this.shatterRollingBoulder(i);
        continue;
      }

      // Smoothly home toward player on the XZ plane
      const dx = this.playerPos.x - boulder.position.x;
      const dz = this.playerPos.z - boulder.position.z;
      const dLen = Math.hypot(dx, dz);
      if (dLen > 0.05) {
        const turnBlend = 1 - Math.exp(-2.1 * dt);
        boulder.direction.x = THREE.MathUtils.lerp(boulder.direction.x, dx / dLen, turnBlend);
        boulder.direction.z = THREE.MathUtils.lerp(boulder.direction.z, dz / dLen, turnBlend);
        boulder.direction.y = 0;
        if (boulder.direction.lengthSq() > 1e-6) {
          boulder.direction.normalize();
        }
      }

      const prevX = boulder.position.x;
      const prevZ = boulder.position.z;
      const stepDist = boulder.speed * dt;
      const nextX = prevX + boulder.direction.x * stepDist;
      const nextZ = prevZ + boulder.direction.z * stepDist;

      // Wall collision smashes the boulder
      const wallHit =
        this.mapMode === 'labyrinth'
          ? segmentHitsWall(prevX, prevZ, nextX, nextZ, this.getActiveLabyrinthWalls(), 1.1)
          : Math.abs(nextX) > 28 || Math.abs(nextZ) > 28;
      if (wallHit) {
        audioEngine.playHeavyImpact(false);
        this.shatterRollingBoulder(i);
        continue;
      }

      boulder.position.set(nextX, STONE_CRUSHER_BOULDER_RADIUS, nextZ);
      boulder.mesh.position.copy(boulder.position);

      // Visually roll around horizontal axis perpendicular to travel direction (up x dir = (dir.z, 0, -dir.x))
      _v1.set(boulder.direction.z, 0, -boulder.direction.x);
      if (_v1.lengthSq() > 1e-6) {
        _v1.normalize();
        boulder.rollPivot.rotateOnWorldAxis(_v1, stepDist / STONE_CRUSHER_BOULDER_RADIUS);
      }

      // Player impact check
      const distToPlayer = Math.hypot(
        this.playerPos.x - boulder.position.x,
        this.playerPos.z - boulder.position.z
      );
      if (distToPlayer < STONE_CRUSHER_BOULDER_PLAYER_IMPACT_RADIUS && this.mode === 'playing') {
        this.damagePlayer(boulder.damage);
        const pushX = this.playerPos.x - boulder.position.x;
        const pushZ = this.playerPos.z - boulder.position.z;
        const pushLen = Math.hypot(pushX, pushZ);
        if (pushLen > 0.01) {
          this.playerPos.x += (pushX / pushLen) * STONE_CRUSHER_BOULDER_KNOCKBACK_M;
          this.playerPos.z += (pushZ / pushLen) * STONE_CRUSHER_BOULDER_KNOCKBACK_M;
        } else {
          this.playerPos.x += boulder.direction.x * STONE_CRUSHER_BOULDER_KNOCKBACK_M;
          this.playerPos.z += boulder.direction.z * STONE_CRUSHER_BOULDER_KNOCKBACK_M;
        }
        if (this.mapMode === 'labyrinth') {
          this.resolveLabyrinthCollisions(this.playerPos, 0.55);
        }
        audioEngine.playHeavyImpact(true);
        this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.52);
        this.lastCastBanner = {
          spellName: `🪨 Катящийся валун! -${boulder.damage} ОЗ (разбивайте [3] Удар / [4] Стоп)!`,
          qualityPercent: 100,
          damage: boulder.damage,
          detail: '',
          color: '#f97316',
          timestamp: performance.now(),
        };
        this.shatterRollingBoulder(i);
      }
    }

    // Update post-death explosions (Explosive Elites & Fire Demons — zero per-frame allocations)
    for (let i = this.eliteExplosions.length - 1; i >= 0; i--) {
      const exp = this.eliteExplosions[i];
      exp.remainingSec -= dt;
      if (exp.remainingSec <= 0) {
        this.worldContentGroup.remove(exp.group);
        this.eliteExplosions.splice(i, 1);
        _v1.set(exp.x, 0.5, exp.z);
        this.spawnParticles(_v1, 0xf97316, 26, 7.5);
        this.spawnParticles(_v1, 0xfde047, 16, 6.2);
        audioEngine.playFireTrapSound();
        const distToExp = Math.hypot(this.playerPos.x - exp.x, this.playerPos.z - exp.z);
        if (
          this.mode === 'playing' &&
          this.hp > 0 &&
          !this.isDowned &&
          distToExp <= exp.radius &&
          this.dashInvulnTimer <= 0 &&
          !this.testInvulnerable
        ) {
          if (this.damagePlayer(exp.damage)) {
            this.tookDamageThisStage = true;
            this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.25);
            this.lastCastBanner = {
              spellName: `💥 Взрыв после смерти: -${exp.damage} ОЗ`,
              qualityPercent: 100,
              damage: exp.damage,
              detail: '',
              color: '#f97316',
              timestamp: performance.now(),
            };
          }
        }
      } else {
        const progress = Math.max(0, Math.min(1, 1 - exp.remainingSec / exp.maxSec));
        const pulse = 0.9 + Math.sin(progress * Math.PI * 10) * 0.1;
        exp.fillMesh.scale.setScalar(Math.max(0.15, progress));
        exp.ringMesh.scale.setScalar(pulse);
        if (this.eliteExplosionFillMat) {
          this.eliteExplosionFillMat.opacity = 0.2 + progress * 0.26;
        }
        if (this.eliteExplosionRingMat) {
          this.eliteExplosionRingMat.opacity = 0.72 + Math.sin(progress * Math.PI * 10) * 0.22;
        }
      }
    }

    // Tick Magic Dash cooldown & i-frame timers
    if (this.dashCooldown > 0) {
      this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    }
    if (this.dashInvulnTimer > 0) {
      this.dashInvulnTimer = Math.max(0, this.dashInvulnTimer - dt);
    }

    // 1. Player First-Person WASD / Arrow Movement (disabled while downed or stunned; forced backward for 1.5s during Cave Bear Fear Roar!)
    let moveZ = 0;
    let moveX = 0;
    if (this.isDowned) {
      moveZ = 0;
      moveX = 0;
      this.playerVel.set(0, 0, 0);
    } else if (this.playerFearTimer > 0) {
      // Cave Bear Fear Mechanic ("твой герой убегает назад 1.5 секунды. Типа механика страха"):
      moveZ = -1;
      moveX = 0;
    } else if (this.playerStunTimer <= 0 && !this.isCoopLiveOverlayOpen) {
      if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) moveZ += 1;
      if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) moveZ -= 1;
      if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) moveX += 1;
      if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) moveX -= 1;

      moveX += this.touchMoveX;
      moveZ += this.touchMoveZ;
    }

    // Auto-wake from bed if player presses any movement input or is feared
    if (this.isSleepingOnBed && (Math.abs(moveZ) > 0.05 || Math.abs(moveX) > 0.05)) {
      this.isSleepingOnBed = false;
      this.pushHudSnapshot();
    }

    _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();

    if (this.dashTimer > 0) {
      const stepDt = Math.min(dt, this.dashTimer);
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      const dashStepDist = DASH_DISTANCE_M * (stepDt / DASH_DURATION_SEC);
      const subSteps = 3;
      const subDist = dashStepDist / subSteps;
      for (let s = 0; s < subSteps; s++) {
        this.playerPos.x += this.dashDir.x * subDist;
        this.playerPos.z += this.dashDir.z * subDist;
        if (this.mapMode === 'arena') {
          const radialDist = Math.hypot(this.playerPos.x, this.playerPos.z);
          if (radialDist > 36.5) {
            this.playerPos.x *= 36.5 / radialDist;
            this.playerPos.z *= 36.5 / radialDist;
          }
          if (this.builtWalls.length > 0) {
            this.resolveLabyrinthCollisions(this.playerPos);
          }
        } else {
          this.resolveLabyrinthCollisions(this.playerPos);
        }
      }
      this.playerVel.set(0, 0, 0);
    } else {
      _v1.set(0, 0, 0);
      if (moveZ !== 0 || moveX !== 0) {
        _v1.addScaledVector(_forward, moveZ).addScaledVector(_right, moveX);
        if (_v1.lengthSq() > 1) {
          _v1.normalize();
        }
      }

      const speedBuffMult = this.playerSpeedBuffTimer > 0 ? 1.25 : 1.0;
      const boarSlowMult = this.playerSlowTimer > 0 ? MUD_BALL_SLOW_FACTOR : 1.0;
      const mudPuddleMult = inMudPuddle ? MUD_PUDDLE_SLOW_FACTOR : 1.0;
      const bootsSpeedMult = 1 + artBonuses.moveSpeedBonusPercent / 100;
      const respawnSlowMult =
        this.respawnWeaknessTimer > 0 && !this.testInvulnerable
          ? RESPAWN_DEBUFF_SPEED_FACTOR
          : 1.0;
      const moveSpeed =
        7.6 * speedBuffMult * boarSlowMult * mudPuddleMult * bootsSpeedMult * respawnSlowMult;
      const damp = 1 - Math.exp(-12 * dt);
      this.playerVel.x = THREE.MathUtils.lerp(this.playerVel.x, _v1.x * moveSpeed, damp);
      this.playerVel.z = THREE.MathUtils.lerp(this.playerVel.z, _v1.z * moveSpeed, damp);

      this.playerPos.addScaledVector(this.playerVel, dt);
    }

    if (this.mapMode === 'arena') {
      const radialDist = Math.hypot(this.playerPos.x, this.playerPos.z);
      if (radialDist > 36.5) {
        this.playerPos.x *= 36.5 / radialDist;
        this.playerPos.z *= 36.5 / radialDist;
      }
      if (this.builtWalls.length > 0) {
        this.resolveLabyrinthCollisions(this.playerPos);
      }
    } else {
      this.resolveLabyrinthCollisions(this.playerPos);

      // Check if player reached the Labyrinth Finish Portal!
      if (
        (this.labyrinthStage !== 0 || (this.stage0Completed && this.stage0VoiceCastDone)) &&
        this.playerPos.distanceTo(this.labyrinthGoalPos) < 5.5 &&
        this.mode === 'playing'
      ) {
        // Cannot enter the Portal until the Stage Boss is defeated! ("нельзя пройти в портал пока не убил главного босста уровня")
        if (
          !isStageBossDefeated(
            this.enemies,
            this.labyrinthStage,
            this.stage0Completed,
            this.stage0VoiceCastDone
          )
        ) {
          const pushBack = _v2.copy(this.playerPos).sub(this.labyrinthGoalPos);
          pushBack.y = 0;
          if (pushBack.lengthSq() < 0.01) pushBack.set(0, 0, 1);
          pushBack.normalize().multiplyScalar(6.0);
          this.playerPos.copy(this.labyrinthGoalPos).add(pushBack);
          this.lastCastBanner = {
            spellName:
              this.labyrinthStage === 0 && !this.stage0VoiceCastDone
                ? '🎙️ Почти готово! Зажмите [R] (или 🎤) и произнесите любое заклинание голосом хотя бы 1 раз, чтобы открыть портал на 1-й уровень!'
                : '🔒 Портал запечатан! Сначала победите главного Босса уровня!',
            qualityPercent: 100,
            damage: 0,
            detail: '',
            color: this.labyrinthStage === 0 ? '#f59e0b' : '#ef4444',
            timestamp: performance.now(),
          };
        } else if (this.labyrinthStage === 0) {
          audioEngine.playVictoryFanfare();
          this.score += 200;
          this.bestScore = Math.max(this.bestScore, this.score);
          this.loadMapMode('labyrinth', 1, true);
          if (this.labyrinthMultiplayerMode === 'shared') {
            this.callbacks.onMultiplayerStageAdvance?.({
              stage: 1,
              victory: false,
              reset: false,
            });
          }
          this.lastCastBanner = {
            spellName: '🌀 Уровень 0 завершён! Вы перешли на Уровень 1 Лабиринта!',
            qualityPercent: 100,
            damage: 0,
            detail: '',
            color: '#38bdf8',
            timestamp: performance.now(),
          };
          return;
        } else if (this.labyrinthStage === 1) {
          if (!this.tookDamageThisStage) {
            this.callbacks.onQuestEvent('flawless_stage_clear', 1);
          }
          audioEngine.playVictoryFanfare();
          this.score += 500;
          this.bestScore = Math.max(this.bestScore, this.score);
          this.callbacks.onStageUnlocked?.(2);
          this.loadMapMode('labyrinth', 2, true);
          if (this.labyrinthMultiplayerMode === 'shared') {
            this.callbacks.onMultiplayerStageAdvance?.({
              stage: 2,
              victory: false,
              reset: false,
            });
          }
          this.callbacks.onLootCollected(
            'ice_dragon_scale',
            1,
            'Портал пройден! Уровень 2 Лабиринта открыт на аккаунте!'
          );
          return;
        } else if (this.labyrinthStage === 2) {
          if (!this.tookDamageThisStage) {
            this.callbacks.onQuestEvent('flawless_stage_clear', 1);
          }
          audioEngine.playVictoryFanfare();
          this.score += 800;
          this.bestScore = Math.max(this.bestScore, this.score);
          this.callbacks.onStageUnlocked?.(3);
          this.loadMapMode('labyrinth', 3, true);
          if (this.labyrinthMultiplayerMode === 'shared') {
            this.callbacks.onMultiplayerStageAdvance?.({
              stage: 3,
              victory: false,
              reset: false,
            });
          }
          this.callbacks.onLootCollected(
            'ice_dragon_scale',
            1,
            'Портал пройден! Уровень 3 Лабиринта открыт на аккаунте!'
          );
          return;
        } else if (this.labyrinthStage === 3) {
          if (!this.tookDamageThisStage) {
            this.callbacks.onQuestEvent('flawless_stage_clear', 1);
          }
          audioEngine.playVictoryFanfare();
          this.score += 1200;
          this.bestScore = Math.max(this.bestScore, this.score);
          this.callbacks.onStageUnlocked?.(4);
          this.loadMapMode('labyrinth', 4, true);
          if (this.labyrinthMultiplayerMode === 'shared') {
            this.callbacks.onMultiplayerStageAdvance?.({
              stage: 4,
              victory: false,
              reset: false,
            });
          }
          this.callbacks.onLootCollected(
            'fire_essence',
            1,
            'Портал пройден! Уровень 4: Лабиринт Стихий открыт на аккаунте!'
          );
          return;
        } else if (this.labyrinthStage === 4) {
          if (!this.tookDamageThisStage) {
            this.callbacks.onQuestEvent('flawless_stage_clear', 1);
          }
          audioEngine.playVictoryFanfare();
          this.score += 1800;
          this.bestScore = Math.max(this.bestScore, this.score);
          this.callbacks.onStageUnlocked?.(5);
          this.loadMapMode('labyrinth', 5, true);
          if (this.labyrinthMultiplayerMode === 'shared') {
            this.callbacks.onMultiplayerStageAdvance?.({
              stage: 5,
              victory: false,
              reset: false,
            });
          }
          this.callbacks.onLootCollected(
            'earth_essence',
            1,
            'Портал пройден! Уровень 5: Великие Катакомбы открыты на аккаунте!'
          );
          return;
        } else {
          if (!this.tookDamageThisStage) {
            this.callbacks.onQuestEvent('flawless_stage_clear', 1);
          }
          this.mode = 'gameover';
          this.score += 2500;
          this.bestScore = Math.max(this.bestScore, this.score);
          audioEngine.playVictoryFanfare();
          if (this.difficultyTier >= 1) {
            this.callbacks.onWormBossDefeated?.();
          }
          if (this.labyrinthMultiplayerMode === 'shared') {
            this.callbacks.onMultiplayerStageAdvance?.({
              stage: 5,
              victory: true,
              reset: false,
            });
          }
          this.callbacks.onGameOver(true, {
            score: this.score,
            wave: this.labyrinthStage,
            enemiesDefeated: this.enemiesDefeated,
          });
          return;
        }
      }
    }

    const stepSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    this.walkDistance += stepSpeed * dt;

    this.cameraTrauma = Math.max(0, this.cameraTrauma - dt * 2.2);
    const shake = this.cameraTrauma * this.cameraTrauma;
    const shakeYaw = (Math.random() - 0.5) * 0.06 * shake;
    const shakePitch = (Math.random() - 0.5) * 0.06 * shake;

    const bobY = Math.sin(this.walkDistance * 2.6) * 0.042 * Math.min(1, stepSpeed / 4);
    const bobX = Math.cos(this.walkDistance * 1.3) * 0.024 * Math.min(1, stepSpeed / 4);

    const camY = this.isDowned ? 0.72 : this.isSleepingOnBed ? 1.05 : 1.72 + bobY;
    const camBobX = this.isDowned || this.isSleepingOnBed ? 0 : bobX;
    this.camera.position.set(this.playerPos.x + camBobX, camY, this.playerPos.z);
    this.camera.rotation.set(this.pitch + shakePitch, this.yaw + shakeYaw, 0, 'YXZ');

    // Animate First-Person Hands, Wand Rig, and Summoned Arcane Sword Slash (including Level 6 Dual-Wield Left Hand Sword)!
    this.castRecoil = Math.max(0, this.castRecoil - dt * 4.5);
    const swordSwingProgress =
      this.activeArcaneSword && this.activeArcaneSword.swingAnimTimer > 0
        ? Math.sin((1 - this.activeArcaneSword.swingAnimTimer / 0.28) * Math.PI)
        : 0;
    const isDualWieldSword = Boolean(this.activeArcaneSword?.dualWield);
    const activeSwingHand = this.activeArcaneSword?.swingHand ?? 'right';
    const rightSwingProgress =
      !isDualWieldSword || activeSwingHand === 'right' ? swordSwingProgress : 0;
    const leftSwingProgress =
      isDualWieldSword && activeSwingHand === 'left' ? swordSwingProgress : 0;
    const swordSwingDir = this.activeArcaneSword?.swingDir ?? 1;
    const rightDir = isDualWieldSword ? 1 : swordSwingDir;

    this.rightHandGroup.position.set(
      0.38 + this.gestureAimOffset.x * 0.22 + bobX * 0.5 + rightSwingProgress * rightDir * 0.26,
      -0.175 - this.gestureAimOffset.y * 0.22 + bobY * 0.5 + this.castRecoil * 0.06,
      -0.50 + this.castRecoil * 0.14 - rightSwingProgress * 0.16
    );
    this.rightHandGroup.rotation.set(
      0.26 + this.castRecoil * 0.45 - this.gestureAimOffset.y * 0.4 + rightSwingProgress * 0.52,
      -0.34 - this.gestureAimOffset.x * 0.4 - rightSwingProgress * rightDir * 0.95,
      0.28 - rightSwingProgress * rightDir * 0.75
    );
    if (isDualWieldSword) {
      this.leftHandGroup.position.set(
        -0.38 - bobX * 0.5 - leftSwingProgress * 0.26,
        -0.175 + bobY * 0.5,
        -0.50 - leftSwingProgress * 0.16
      );
      this.leftHandGroup.rotation.set(
        0.26 + leftSwingProgress * 0.52,
        0.34 + leftSwingProgress * 0.95,
        -0.28 + leftSwingProgress * 0.75
      );
    } else {
      this.leftHandGroup.position.set(
        -0.39 - bobX * 0.4,
        -0.19 + bobY * 0.4 + Math.sin(performance.now() * 0.003) * 0.01,
        -0.52 - (this.heldProp ? 0.08 : 0)
      );
      this.leftHandGroup.rotation.set(0.42, 0.42, -0.46);
    }

    // 2. Update Harvest Node Cooldowns (Disappeared trees/plants reappear after 60 seconds on the same spot!)
    for (const node of this.harvestNodes) {
      if (node.cooldown > 0) {
        node.cooldown = Math.max(0, node.cooldown - dt);
        if (node.cooldown <= 0 && !node.mesh.visible) {
          node.mesh.visible = true;
          node.mesh.scale.setScalar(1);
          this.spawnParticles(
            _v1.copy(node.position).setY(1.2),
            REAGENTS[node.reagentId].color,
            18,
            4.0
          );
        } else {
          node.mesh.visible = false;
        }
      } else {
        node.mesh.visible = true;
        node.mesh.scale.setScalar(1);
      }
    }

    // 2a. Animate Shallow Water Lakes & Update Summoned Elemental Ally (`Водяной Помощник` / `Боевой Снеговик`)
    for (const lake of this.waterLakes) {
      lake.animPhase += dt * 1.8;
      const pulse1 = 0.35 + ((lake.animPhase * 0.25) % 0.6);
      const pulse2 = 0.35 + (((lake.animPhase * 0.25) + 0.3) % 0.6);
      lake.rippleRing1.scale.set(lake.spec.radiusX * pulse1, 1, lake.spec.radiusZ * pulse1);
      lake.rippleRing2.scale.set(lake.spec.radiusX * pulse2, 1, lake.spec.radiusZ * pulse2);
    }

    if (this.playerCombatEngageTimer > 0) {
      this.playerCombatEngageTimer = Math.max(0, this.playerCombatEngageTimer - dt);
    }

    if (this.activeElementalAlly) {
      const ally = this.activeElementalAlly;
      ally.animPhase += dt * 4.0;
      ally.remainingSec = Math.max(0, ally.remainingSec - dt);

      if (ally.remainingSec <= 0) {
        this.spawnParticles(
          _v1.copy(ally.position).setY(1.0),
          ally.kind === 'water_spirit' ? 0x0ea5e9 : 0xe0f2fe,
          24,
          5.0
        );
        this.worldContentGroup.remove(ally.mesh);
        this.activeElementalAlly = null;
      } else {
        // Position the Elemental Ally in front and to the LEFT of the player (3.4m forward, 2.25m left),
        // mirroring the Cat on the right (3.4m forward, 2.25m right) so it is always visible and never inside the player!
        _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
        _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();

        const leftFollowSpot = _v3
          .copy(this.playerPos)
          .addScaledVector(_forward, 3.4)
          .addScaledVector(_right, -2.25);
        leftFollowSpot.y = 0;

        const isSnowmanMelee = ally.kind === 'snowman';
        const nearestEnemy =
          this.playerCombatEngageTimer > 0
            ? this.findNearestAliveEnemy(ally.position, 22, !isSnowmanMelee)
            : this.findNearestAliveEnemy(this.playerPos, 15, !isSnowmanMelee);

        if (nearestEnemy && (this.playerCombatEngageTimer > 0 || nearestEnemy.state !== 'idle')) {
          if (isSnowmanMelee) {
            // Snowman fights strictly in MELEE and deals higher damage!
            const toEnemy = _v2.copy(nearestEnemy.position).sub(ally.position);
            toEnemy.y = 0;
            const dist = toEnemy.length();
            if (dist > 0.01) {
              toEnemy.normalize();
              ally.mesh.rotation.y = Math.atan2(toEnemy.x, toEnemy.z) + Math.PI;
            }
            if (dist > 2.15) {
              ally.position.addScaledVector(toEnemy, 6.2 * dt);
            }
            ally.attackCooldown -= dt;
            if (ally.attackCooldown <= 0 && dist <= 2.75) {
              ally.attackCooldown = ally.attackInterval;
              const knock = toEnemy.clone().multiplyScalar(8);
              nearestEnemy.freezeTimer = Math.max(nearestEnemy.freezeTimer, 2.2);
              this.spawnParticles(
                _v1.copy(nearestEnemy.position).setY(1.2),
                0xe0f2fe,
                18,
                6.0
              );
              this.damageEnemy(nearestEnemy, ally.attackDamage, knock, 0x38bdf8, false, 'glacius', true);
            }
          } else {
            // Water Helper stays on the left front flank and shoots ranged water balls
            ally.position.lerp(leftFollowSpot, 1 - Math.exp(-5.0 * dt));

            const dirToEnemy = new THREE.Vector3()
              .copy(nearestEnemy.position)
              .sub(ally.position);
            dirToEnemy.y = 0;
            if (dirToEnemy.lengthSq() > 0.01) {
              dirToEnemy.normalize();
              ally.mesh.rotation.y = Math.atan2(dirToEnemy.x, dirToEnemy.z) + Math.PI;
            }

            ally.attackCooldown -= dt;
            if (ally.attackCooldown <= 0) {
              ally.attackCooldown = ally.attackInterval;
              const shotOrigin = _v1.copy(ally.position).setY(1.35);
              const targetCenter = new THREE.Vector3(
                nearestEnemy.position.x,
                nearestEnemy.isFlying ? nearestEnemy.position.y + 0.45 : 1.15,
                nearestEnemy.position.z
              );
              const shotDir = targetCenter.sub(shotOrigin).normalize();
              this.spawnSpellProjectile({
                spellId: 'glacius',
                casterId: 'local',
                origin: shotOrigin,
                direction: shotDir,
                damage: ally.attackDamage,
                qualityPercent: 85,
                colorHex: 0x0ea5e9,
                isPetAttack: true,
              });
            }
          }
        } else {
          // Walk visibly on the left side in front of the player (mirroring Cat on the right)
          ally.position.lerp(leftFollowSpot, 1 - Math.exp(-6.0 * dt));
          ally.mesh.rotation.y = this.yaw;
        }

        // Enforce strict minimum distance from player body (2.4m) so ally NEVER sits inside the player!
        if (ally.position.distanceTo(this.playerPos) < 2.4) {
          ally.position.copy(leftFollowSpot);
        }

        if (this.mapMode === 'labyrinth') {
          this.resolveLabyrinthCollisions(ally.position);
        }
        ally.mesh.position.copy(ally.position);
        ally.mesh.position.y = Math.abs(Math.sin(ally.animPhase * 0.7)) * 0.08;
      }
    }

    for (let i = this.lootDrops.length - 1; i >= 0; i--) {
      const drop = this.lootDrops[i];
      drop.age += dt;
      drop.mesh.position.y =
        drop.groundY + Math.sin(drop.age * 2.6 + drop.hoverPhase) * LOOT_HOVER_AMPLITUDE;
      if (drop.localPickupLockSec && drop.localPickupLockSec > 0) {
        drop.localPickupLockSec = Math.max(0, drop.localPickupLockSec - dt);
        continue;
      }
      const distXZ = Math.hypot(
        drop.position.x - this.playerPos.x,
        drop.position.z - this.playerPos.z
      );
      if (distXZ < LOOT_WALKOVER_PICKUP_RADIUS) {
        this.harvestLoot(i);
      }
    }

    // 2a. Update drifting Day clouds, sky celestial anchor, and ambient huntable critters
    this.updateSkyEnvironment(dt);
    this.updateAmbientCritters(dt);

    // 2b. Update Explosive Floor Traps & Check if Player Stepped on One (-30 HP!)
    for (const trap of this.floorTraps) {
      if (!trap.triggered) {
        trap.animPhase += dt * 4.2;
        trap.runeRing.rotation.y += dt * 1.4;
        trap.coreCrystal.position.y = 0.22 + Math.sin(trap.animPhase) * 0.05;
        trap.coreCrystal.rotation.y += dt * 2.5;

        const distToTrap = Math.hypot(
          trap.position.x - this.playerPos.x,
          trap.position.z - this.playerPos.z
        );
        if (distToTrap < trap.radius && this.mode === 'playing') {
          this.triggerFloorTrap(trap);
        }
      } else if (trap.explosionTimer > 0) {
        trap.explosionTimer = Math.max(0, trap.explosionTimer - dt);
        const progress = 1 - trap.explosionTimer / 0.42;
        trap.shockwaveMesh.scale.setScalar(0.5 + progress * 3.2);
        const mat = trap.shockwaveMesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, (1 - progress) * 0.85);
        if (trap.explosionTimer <= 0) {
          trap.shockwaveMesh.visible = false;
        }
      }
    }

    // 2c. Update Stage 2 & Stage 3 Full-Width Blue Laser Beam Traps (45 damage, disappears for 60s, bypassable via Teleport [Ё]!)
    for (const laser of this.laserTraps) {
      if (laser.cooldown > 0) {
        laser.cooldown = Math.max(0, laser.cooldown - dt);
        if (laser.cooldown <= 0 && !laser.beamGroup.visible) {
          laser.beamGroup.visible = true;
          this.spawnParticles(_v1.copy(laser.position).setY(0.9), 0x38bdf8, 22, 5.0);
        } else {
          laser.beamGroup.visible = false;
        }
      } else {
        laser.beamGroup.visible = true;
        laser.animPhase += dt * 7.5;
        const scalePulse = 1 + Math.sin(laser.animPhase) * 0.14;
        laser.beamGroup.scale.set(1, scalePulse, scalePulse);

        if (this.mode === 'playing') {
          const halfSpan = laser.spec.span / 2 + 0.45;
          const beamThickness = 0.92;
          const hit =
            laser.spec.axis === 'x'
              ? Math.abs(this.playerPos.z - laser.spec.z) < beamThickness &&
                Math.abs(this.playerPos.x - laser.spec.x) <= halfSpan
              : Math.abs(this.playerPos.x - laser.spec.x) < beamThickness &&
                Math.abs(this.playerPos.z - laser.spec.z) <= halfSpan;
          if (hit) {
            this.triggerLaserBeamTrap(laser);
          }
        }
      }
    }

    // 2d. Animate Elemental Rune Buttons & Slide Apart Unlocked Solid Gates!
    for (const btn of this.runeButtons) {
      btn.animPhase += dt * 3.2;
      btn.crystalMesh.rotation.y += dt * 2.2;
      if (btn.spec.mount === 'floor') {
        btn.crystalMesh.position.y = 0.72 + Math.sin(btn.animPhase) * 0.08;
      }
    }
    for (const gate of this.runeGates) {
      if (gate.isOpen && gate.openingProgress < 1) {
        gate.openingProgress = Math.min(1, gate.openingProgress + dt * 0.65);
        const slideOffset = gate.openingProgress * (gate.spec.w * 0.56);
        gate.leftDoor.position.x = -slideOffset;
        gate.rightDoor.position.x = slideOffset;
        if (gate.openingProgress > 0.72) {
          const fadeScale = Math.max(0.01, 1 - (gate.openingProgress - 0.72) / 0.28);
          gate.leftDoor.scale.set(fadeScale, fadeScale, fadeScale);
          gate.rightDoor.scale.set(fadeScale, fadeScale, fadeScale);
        }
        if (gate.openingProgress >= 1) {
          gate.mesh.visible = false;
        }
      }
    }

    // 2e. Update Enshrouded-Style Sequential Wave Spike Trap Zones (Stage 2+, scaled damage & 100% strip hitbox)
    for (const zone of this.spikeTrapZones) {
      zone.elapsedTime += dt;
      if (zone.hitCooldown > 0) {
        zone.hitCooldown = Math.max(0, zone.hitCooldown - dt);
      }
      const lineCount = zone.spec.lineCount;
      for (let i = 0; i < lineCount; i++) {
        const waveState = evaluateSpikeLineWaveState(
          zone.elapsedTime,
          i,
          lineCount,
          this.getEffectiveDifficulty()
        );
        const spikeGroup = zone.lineGroups[i];
        const warningMat = zone.lineWarnStrips[i].material as THREE.MeshBasicMaterial;

        // Spikes sit retracted underground (-1.15m) and thrust up to 0.0m when extended
        spikeGroup.position.y = -1.15 + waveState.extension * 1.15;
        if (waveState.isHazardActive) {
          warningMat.color.setHex(0xef4444);
          warningMat.opacity = 0.88;
        } else if (waveState.isWarning) {
          warningMat.color.setHex(0xf59e0b);
          warningMat.opacity = 0.58 + Math.sin(zone.elapsedTime * 18) * 0.24;
        } else {
          warningMat.color.setHex(0x64748b);
          warningMat.opacity = 0.2;
        }

        if (
          this.mode === 'playing' &&
          waveState.isHazardActive &&
          zone.hitCooldown <= 0 &&
          isPlayerTouchingSpikeLine(
            zone.spec,
            i,
            this.playerPos.x,
            this.playerPos.y,
            this.playerPos.z
          )
        ) {
          if (
            this.dashInvulnTimer <= 0 &&
            !this.testInvulnerable &&
            !this.isDowned &&
            this.postReviveInvulnTimer <= 0
          ) {
            if (this.isSleepingOnBed) {
              this.isSleepingOnBed = false;
            }
            const dmg = getSpikeTrapDamage(this.getEffectiveStage(), this.getEffectiveDifficulty());
            this.hp = Math.max(0, this.hp - dmg);
            this.tookDamageThisStage = true;
            zone.hitCooldown = 0.6;
            audioEngine.playPlayerHurt(dmg);
            this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.45);
            this.spawnParticles(_v1.copy(this.playerPos).setY(0.8), 0xef4444, 24, 6.5);
            this.lastCastBanner = {
              spellName: `🩸 Шипы! -${dmg} ОЗ`,
              qualityPercent: 100,
              damage: dmg,
              detail: '',
              color: '#ef4444',
              timestamp: performance.now(),
            };
            if (this.hp <= 0) {
              this.handlePlayerLethalDamage();
            }
          }
        }
      }
    }

    // 2f. Animate Treasure Chests (glow ring rotation & smooth lid opening)
    for (const chest of this.chests) {
      if (!chest.opened) {
        chest.glowRing.rotation.z += dt * 1.5;
      } else if (chest.openAnimProgress < 1) {
        chest.openAnimProgress = Math.min(1, chest.openAnimProgress + dt * 2.6);
        chest.lidPivot.rotation.x = -chest.openAnimProgress * Math.PI * 0.62;
      }
    }

    // 3. Update Physics Props & Transfigured Golems (Ground golems cannot target flying enemies!)
    for (const prop of this.props) {
      if (prop.isHeld && this.heldProp === prop) {
        this.camera.getWorldDirection(_forward);
        _v2.copy(this.camera.position).addScaledVector(_forward, 2.35);
        _v2.y = Math.max(0.8, _v2.y - 0.2);
        prop.mesh.position.lerp(_v2, 1 - Math.exp(-15 * dt));
        prop.mesh.rotation.y += dt * 2.2;
      } else if (prop.isPet) {
        prop.petDuration -= dt;
        const s = THREE.MathUtils.lerp(prop.mesh.scale.x, prop.petScale, 1 - Math.exp(-6 * dt));
        prop.mesh.scale.setScalar(s);
        prop.mesh.rotation.y += dt * 3.2;

        const nearestEnemy = this.findNearestAliveEnemy(prop.mesh.position, 22, false);
        if (nearestEnemy) {
          _v2.copy(nearestEnemy.position).sub(prop.mesh.position);
          _v2.y = 0;
          const dist = _v2.length();
          if (dist > 2.2) {
            _v2.normalize();
            prop.mesh.position.addScaledVector(_v2, 6.2 * dt);
          }
          prop.petAttackTimer -= dt;
          if (prop.petAttackTimer <= 0 && dist < 12) {
            prop.petAttackTimer = 1.25;
            _v3.copy(nearestEnemy.position).sub(prop.mesh.position).normalize();
            this.spawnSpellProjectile({
              spellId: 'vera_verto',
              casterId: 'local',
              origin: _v1.copy(prop.mesh.position).setY(1.1),
              direction: _v3,
              damage: Math.round(14 * prop.petScale),
              qualityPercent: 85,
              colorHex: 0xa855f7,
              isPetAttack: true,
            });
          }
        }

        if (prop.petDuration <= 0) {
          prop.isPet = false;
          prop.petScale = 1;
          prop.mesh.scale.setScalar(1);
          prop.mesh.position.y = 0;
        }
      } else {
        if (prop.explodedTimer > 0) {
          prop.explodedTimer = Math.max(0, prop.explodedTimer - dt);
          if (prop.explodedTimer <= 0) {
            prop.mesh.position.copy(prop.homePosition);
            prop.mesh.visible = true;
          }
          continue;
        }

        if (prop.mesh.position.y > 0 || prop.velocity.lengthSq() > 0.01) {
          const prevX = prop.mesh.position.x;
          const prevZ = prop.mesh.position.z;
          prop.velocity.y -= 18 * dt;
          prop.mesh.position.addScaledVector(prop.velocity, dt);

          // Check if thrown red barrel hit a labyrinth wall
          if (
            prop.isThrown &&
            prop.kind === 'barrel' &&
            this.mapMode === 'labyrinth' &&
            segmentHitsWall(prevX, prevZ, prop.mesh.position.x, prop.mesh.position.z, this.labyrinthWalls, 0.45)
          ) {
            this.detonateExplosiveBarrel(prop);
            continue;
          }

          if (prop.mesh.position.y <= 0) {
            prop.mesh.position.y = 0;
            if (prop.isThrown && prop.kind === 'barrel') {
              this.detonateExplosiveBarrel(prop);
              continue;
            }
            prop.velocity.y = 0;
            prop.velocity.multiplyScalar(0.82);
            if (prop.velocity.length() < 0.8) {
              prop.velocity.set(0, 0, 0);
              prop.isThrown = false;
            }
          }
        }

        if (prop.isThrown) {
          for (const enemy of this.enemies) {
            if (enemy.state === 'ko') continue;
            if (enemy.position.distanceTo(prop.mesh.position) < 2.15) {
              if (prop.kind === 'barrel') {
                this.detonateExplosiveBarrel(prop);
              } else {
                this.damageEnemy(
                  enemy,
                  prop.throwDamage,
                  prop.velocity.clone().normalize().multiplyScalar(10),
                  0x38bdf8
                );
                prop.isThrown = false;
                prop.velocity.multiplyScalar(0.25);
              }
              break;
            }
          }
        }
      }
    }

    // 4. Update Tameable Animals & Chosen Active Pet Companion
    for (const animal of this.animals) {
      animal.animPhase += dt * 4.5;

      // Update 10-second Engorgio ("Рост") temporary buff timer
      if (animal.engorgioTimer > 0) {
        const prevSec = Math.ceil(animal.engorgioTimer);
        animal.engorgioTimer = Math.max(0, animal.engorgioTimer - dt);
        const nextSec = Math.ceil(animal.engorgioTimer);
        if (animal.engorgioTimer <= 0) {
          animal.targetScale = animal.baseScale;
          animal.attackPower = animal.baseAttack;
          this.updatePetBadge(animal);
        } else if (nextSec !== prevSec) {
          this.updatePetBadge(animal);
        }
      }

      const currScale = THREE.MathUtils.lerp(
        animal.mesh.scale.x,
        animal.targetScale,
        1 - Math.exp(-5 * dt)
      );
      animal.mesh.scale.setScalar(currScale);
      animal.scaleMultiplier = currScale;

      if (animal.tailOrWingPart) {
        if (animal.species === 'owl') {
          animal.tailOrWingPart.scale.y = 1 + Math.sin(animal.animPhase * 2) * 0.25;
        } else {
          animal.tailOrWingPart.rotation.z = Math.sin(animal.animPhase) * 0.35;
        }
      }

      if (animal.isTamed && this.activeTamedPet === animal) {
        // Position the pet further to the RIGHT (3.4m forward + 2.25m right) so the center combat line of sight is completely clear!
        _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
        _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();

        const frontFollowSpot = _v3
          .copy(this.playerPos)
          .addScaledVector(_forward, 3.4)
          .addScaledVector(_right, 2.25);
        frontFollowSpot.y = 0;

        if (animal.attackCooldown > 0) {
          animal.attackCooldown = Math.max(0, animal.attackCooldown - dt);
        }

        // Ground melee/companion pets (cat, fox, salamander) CANNOT attack flying enemies!
        const canHitFlying = animal.species === 'owl';
        const nearestEnemy = this.findNearestAliveEnemy(this.playerPos, 16, canHitFlying);
        const isMeleePet = animal.species === 'cat' || animal.species === 'fox';

        if (nearestEnemy) {
          // Face the enemy directly (-Z model forward)
          animal.mesh.rotation.y = Math.atan2(
            animal.position.x - nearestEnemy.position.x,
            animal.position.z - nearestEnemy.position.z
          );

          _v2.set(
            nearestEnemy.position.x - animal.position.x,
            0,
            nearestEnemy.position.z - animal.position.z
          );
          let dist = _v2.length();

          if (isMeleePet) {
            if (dist > 2.2 && dist > 0.001) {
              _v2.divideScalar(dist);
              const step = Math.min(dist - 2.1, 6.4 * dt);
              if (step > 0) {
                animal.position.addScaledVector(_v2, step);
                if (this.mapMode === 'labyrinth') {
                  this.resolveLabyrinthCollisions(animal.position);
                }
                dist = Math.hypot(
                  nearestEnemy.position.x - animal.position.x,
                  nearestEnemy.position.z - animal.position.z
                );
                animal.mesh.rotation.y = Math.atan2(
                  animal.position.x - nearestEnemy.position.x,
                  animal.position.z - nearestEnemy.position.z
                );
              }
            }

            if (dist <= 2.4 && animal.attackCooldown <= 0) {
              const def = PET_CATALOG[animal.species];
              animal.attackCooldown = def.attackInterval;
              animal.pounceTimer = 0.28;

              if (dist > 0.001) {
                _v4
                  .set(
                    (nearestEnemy.position.x - animal.position.x) / dist,
                    0,
                    (nearestEnemy.position.z - animal.position.z) / dist
                  )
                  .multiplyScalar(3.2);
              } else {
                _v4.set(0, 0, 0);
              }

              const primaryColorHex = _color.set(def.primaryColor).getHex();
              this.damageEnemy(
                nearestEnemy,
                animal.attackPower,
                _v4,
                primaryColorHex,
                false,
                'pet_melee',
                true
              );

              _v1.set(
                (animal.position.x + nearestEnemy.position.x) * 0.5,
                0.85,
                (animal.position.z + nearestEnemy.position.z) * 0.5
              );
              const burstColor = animal.species === 'cat' ? 0xf59e0b : 0x38bdf8;
              this.spawnParticles(_v1, burstColor, 9, 4.4);

              if (animal.species === 'fox') {
                nearestEnemy.petSlowTimer = Math.max(nearestEnemy.petSlowTimer ?? 0, 2.2);
              }
            }
          } else {
            // Ranged pets (`owl`, `salamander`) shoot compact glowing sparks from pet toward enemy
            if (dist > 5.5 && dist > 0.001) {
              _v2.divideScalar(dist);
              const step = Math.min(dist - 5.2, 5.4 * dt);
              if (step > 0) {
                animal.position.addScaledVector(_v2, step);
              }
            }
            const losClear =
              this.mapMode !== 'labyrinth' ||
              !segmentHitsWall(
                animal.position.x,
                animal.position.z,
                nearestEnemy.position.x,
                nearestEnemy.position.z,
                this.labyrinthWalls,
                0.15
              );
            if (animal.attackCooldown <= 0 && dist < 14 && losClear) {
              const def = PET_CATALOG[animal.species];
              animal.attackCooldown = def.attackInterval;
              _v1.set(animal.position.x, animal.position.y + 0.7, animal.position.z);
              _v2
                .set(
                  nearestEnemy.position.x - animal.position.x,
                  nearestEnemy.position.y + 1.0 - (animal.position.y + 0.7),
                  nearestEnemy.position.z - animal.position.z
                )
                .normalize();
              this.spawnSpellProjectile({
                spellId: animal.species === 'owl' ? 'expelliarmus' : 'incendio',
                casterId: 'local',
                origin: _v1,
                direction: _v2,
                damage: animal.attackPower,
                qualityPercent: animal.engorgioTimer > 0 ? 95 : 65,
                projectileScale: 0.55,
                colorHex: def.primaryColor,
                isPetAttack: true,
              });
            }
          }

          // Prevent pet from clipping into camera while fighting nearby enemies
          const distFromPlayer = animal.position.distanceTo(this.playerPos);
          if (distFromPlayer < 1.5 && distFromPlayer > 0.001) {
            _v1.copy(animal.position).sub(this.playerPos);
            _v1.y = 0;
            if (_v1.lengthSq() > 0.0001) {
              _v1.normalize().multiplyScalar(1.5);
              animal.position.x = this.playerPos.x + _v1.x;
              animal.position.z = this.playerPos.z + _v1.z;
            }
          }
        } else {
          const followDist = Math.hypot(
            frontFollowSpot.x - animal.position.x,
            frontFollowSpot.z - animal.position.z
          );
          if (followDist > 0.15) {
            animal.mesh.rotation.y = Math.atan2(
              animal.position.x - frontFollowSpot.x,
              animal.position.z - frontFollowSpot.z
            );
          } else {
            animal.mesh.rotation.y = this.yaw;
          }
          animal.position.lerp(frontFollowSpot, 1 - Math.exp(-6.0 * dt));

          // Enforce strict minimum distance from player body (2.4m) so pet NEVER clips into the camera!
          const distFromPlayer = animal.position.distanceTo(this.playerPos);
          if (distFromPlayer < 2.4) {
            animal.position.copy(frontFollowSpot);
          }
        }

        if (this.mapMode === 'labyrinth') {
          this.resolveLabyrinthCollisions(animal.position);
        }
        animal.mesh.position.copy(animal.position);

        if (animal.pounceTimer > 0) {
          animal.pounceTimer = Math.max(0, animal.pounceTimer - dt);
          const pouncePhase = 1 - animal.pounceTimer / 0.28;
          animal.mesh.position.y = Math.sin(pouncePhase * Math.PI) * 0.55;
        }
      } else {
        // Peaceful idle bob at sanctuary spot
        animal.mesh.position.y = Math.abs(Math.sin(animal.animPhase * 0.5)) * 0.06;
      }
    }

    // 2e. Update Stage 4 Water Monster / Boss 4 Ice Rain AoE Zones (1s Red Warning Circle -> 5s Falling Ice Rain ticking every 1s!)
    for (let i = this.iceRainZones.length - 1; i >= 0; i--) {
      const zone = this.iceRainZones[i];
      if (zone.telegraphTimer > 0) {
        zone.telegraphTimer = Math.max(0, zone.telegraphTimer - dt);
        const pulse = 0.92 + Math.sin(performance.now() * 0.025) * 0.08;
        zone.warningRing.scale.setScalar(pulse);
        if (zone.telegraphTimer <= 0) {
          (zone.warningRing.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
          (zone.fillDisc.material as THREE.MeshBasicMaterial).color.setHex(0x0ea5e9);
          (zone.fillDisc.material as THREE.MeshBasicMaterial).opacity = 0.35;
          zone.rainGroup.visible = true;
          this.spawnParticles(_v1.copy(zone.position).setY(1.8), 0x38bdf8, 22, 6.0);
        }
      } else {
        zone.activeTimer -= dt;
        zone.rainGroup.rotation.y += dt * 2.5;
        for (const child of zone.rainGroup.children) {
          child.position.y -= dt * 7.5;
          if (child.position.y < 0.25) {
            child.position.y = 3.8;
          }
        }
        zone.tickAccum += dt;
        if (zone.tickAccum >= 1.0) {
          zone.tickAccum -= 1.0;
          this.spawnParticles(_v1.copy(zone.position).setY(1.2), 0x7dd3fc, 12, 4.5);
          const distToPlayer = Math.hypot(
            this.playerPos.x - zone.position.x,
            this.playerPos.z - zone.position.z
          );
          if (distToPlayer <= zone.radius && this.mode === 'playing') {
            this.damagePlayer(zone.damagePerTick);
            this.lastCastBanner = {
              spellName: `❄️ Ледяной дождь! -${zone.damagePerTick} ОЗ (выйдите из круга!)`,
              qualityPercent: 100,
              damage: zone.damagePerTick,
              detail: '',
              color: '#38bdf8',
              timestamp: performance.now(),
            };
          }
        }
        if (zone.activeTimer <= 0) {
          this.worldContentGroup.remove(zone.group);
          this.iceRainZones.splice(i, 1);
        }
      }
    }

    // 2f. Update Snow Giant (`frost_charger`) Ice Wind Pull Zones (`Ледяной Ветер`: 1s Blue Circle Warning -> 3s Icy Wind pulling player toward Snow Giant!)
    for (let i = this.frostWindZones.length - 1; i >= 0; i--) {
      const zone = this.frostWindZones[i];
      // Track live Snow Giant position if still alive
      const caster = this.enemies.find((e) => e.id === zone.casterEnemyId && e.state !== 'ko');
      if (caster) {
        zone.casterPos.copy(caster.position);
      }
      const pullVec = _v2.set(
        zone.casterPos.x - zone.position.x,
        0,
        zone.casterPos.z - zone.position.z
      );
      if (pullVec.lengthSq() > 0.01) {
        zone.windStreamGroup.rotation.y = Math.atan2(pullVec.x, pullVec.z);
      }

      if (zone.telegraphTimer > 0) {
        zone.telegraphTimer = Math.max(0, zone.telegraphTimer - dt);
        const pulse = 0.92 + Math.sin(performance.now() * 0.028) * 0.09;
        zone.blueRing.scale.setScalar(pulse);
        if (zone.telegraphTimer <= 0) {
          (zone.fillDisc.material as THREE.MeshBasicMaterial).opacity = 0.38;
          zone.windStreamGroup.visible = true;
          this.spawnParticles(_v1.copy(zone.position).setY(1.1), 0x38bdf8, 22, 6.0);
        }
      } else {
        zone.activeTimer -= dt;
        zone.bannerCooldown = Math.max(0, zone.bannerCooldown - dt);
        for (const child of zone.windStreamGroup.children) {
          child.position.z += dt * 7.5;
          if (child.position.z > 2.2) {
            child.position.z = -2.2;
          }
        }
        if (Math.random() < 0.45) {
          this.spawnParticles(_v1.copy(zone.position).setY(0.9), 0x7dd3fc, 3, 4.5);
        }

        const distToZone = Math.hypot(
          this.playerPos.x - zone.position.x,
          this.playerPos.z - zone.position.z
        );
        if (distToZone <= zone.radius && this.mode === 'playing') {
          const toGiant = _v3.set(
            zone.casterPos.x - this.playerPos.x,
            0,
            zone.casterPos.z - this.playerPos.z
          );
          const distToGiant = toGiant.length();
          // Player-built walls and labyrinth walls block the Snow Giant's icy wind pull!
          const windBlockedByWall = segmentHitsWall(
            this.playerPos.x,
            this.playerPos.z,
            zone.casterPos.x,
            zone.casterPos.z,
            this.getActiveLabyrinthWalls(),
            0.22
          );
          if (distToGiant > 1.85 && !windBlockedByWall) {
            toGiant.normalize();
            this.playerPos.addScaledVector(toGiant, FROST_WIND_PULL_SPEED * dt);
            this.resolveLabyrinthCollisions(this.playerPos);
            this.camera.position.set(this.playerPos.x, 1.72, this.playerPos.z);
          }
          if (zone.bannerCooldown <= 0) {
            zone.bannerCooldown = 1.2;
            this.lastCastBanner = {
              spellName: `🌬️❄️ Ледяной ветер тянет к Снежному Гиганту! (Выйдите из синего круга или [Ё] Прыжок)`,
              qualityPercent: 100,
              damage: 0,
              detail: '',
              color: '#38bdf8',
              timestamp: performance.now(),
            };
          }
        }

        if (zone.activeTimer <= 0) {
          this.worldContentGroup.remove(zone.group);
          this.frostWindZones.splice(i, 1);
        }
      }
    }

    // 5. Update Enemies (including Flying Gargoyles, Storm Harpies, Stage 4 Elemental Mobs, Stage 1-4 Bosses, and Allied Shooting Totems)
    let activeAttackers = 0;
    const maxConcurrentAttackers = 3;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.animPhase += dt * (enemy.isFlying ? 7.5 : 4.2);

      // Articulated 3D model animation (wings flapping, tail/weapon sway, rotating arcane halos)
      if (enemy.animParts.leftWing && enemy.animParts.rightWing) {
        const flap = Math.sin(enemy.animPhase) * 0.48;
        enemy.animParts.leftWing.rotation.z = 0.25 + flap;
        enemy.animParts.rightWing.rotation.z = -0.25 - flap;
      }
      if (enemy.animParts.weaponOrTail) {
        enemy.animParts.weaponOrTail.rotation.z = Math.sin(enemy.animPhase * 0.8) * 0.22;
      }
      if (enemy.animParts.haloOrCore) {
        if (enemy.archetype === 'skeleton_hammer_shield') {
          // Round wooden shield stays oriented on the left arm and braces forward during Shield Guard!
          const guardBlend = enemy.shieldGuardActive ? 1 : 0;
          enemy.animParts.haloOrCore.position.x = THREE.MathUtils.lerp(0.58, 0.2, guardBlend);
          enemy.animParts.haloOrCore.position.z = THREE.MathUtils.lerp(0.44, 0.62, guardBlend);
          enemy.animParts.haloOrCore.rotation.y = THREE.MathUtils.lerp(-0.28, -0.04, guardBlend);
          enemy.animParts.haloOrCore.rotation.z = Math.sin(enemy.animPhase * 0.7) * 0.08;
        } else {
          enemy.animParts.haloOrCore.rotation.z += dt * 1.8;
          enemy.animParts.haloOrCore.rotation.y += dt * 1.4;
        }
      }

      if (enemy.eliteFxPivot) {
        if (enemy.state === 'ko') {
          enemy.eliteFxPivot.visible = false;
        } else {
          enemy.eliteFxPivot.rotation.y += dt * (enemy.eliteAffix === 'swift' ? 4.2 : 1.9);
          if (enemy.eliteAffix === 'explosive') {
            const magmaPulse = 1 + Math.sin(enemy.animPhase * 6) * 0.22;
            const children = enemy.eliteFxPivot.children;
            for (let c = 0; c < children.length; c++) {
              children[c].scale.setScalar(magmaPulse);
            }
          }
        }
      }

      if (enemy.hitFlashTimer > 0) {
        enemy.hitFlashTimer = Math.max(0, enemy.hitFlashTimer - dt);
      }

      if (enemy.state === 'ko') {
        enemy.levitateTimer = 0;
        enemy.koTimer -= dt;
        if (enemy.chargeTrajectoryLine) {
          enemy.chargeTrajectoryLine.visible = false;
        }
        if (enemy.burrowWarningRing) {
          enemy.burrowWarningRing.visible = false;
        }
        if (enemy.shieldBarrierMesh) {
          enemy.shieldBarrierMesh.visible = false;
        }
        enemy.mesh.rotation.x = THREE.MathUtils.lerp(
          enemy.mesh.rotation.x,
          -Math.PI / 2,
          1 - Math.exp(-10 * dt)
        );
        enemy.position.y = Math.max(0, enemy.position.y - dt * 6.5);
        enemy.mesh.position.y = enemy.position.y;
        enemy.mesh.scale.multiplyScalar(Math.max(0.1, 1 - dt * 1.8));
        if (enemy.koTimer <= 0) {
          if (enemy.burrowWarningRing) {
            this.worldContentGroup.remove(enemy.burrowWarningRing);
          }
          this.worldContentGroup.remove(enemy.mesh);
          this.enemies.splice(i, 1);
        }
        continue;
      }

      // Enemy Burn DoT (from Level 6 Incendio, Lv4+ Arcane Sword, or Thermal Blast combo: 3 seconds of burning fire!)
      if (enemy.burnTimer > 0) {
        enemy.burnTimer = Math.max(0, enemy.burnTimer - dt);
        enemy.burnTickAccum += dt;
        if (enemy.burnTickAccum >= 1.0) {
          enemy.burnTickAccum -= 1.0;
          this.damageEnemy(enemy, 14, new THREE.Vector3(), 0xf97316, false, 'incendio', false, false, true);
          if ((enemy.state as string) === 'ko') continue;
        }
      } else {
        enemy.burnTickAccum = 0;
      }

      // Stage 3 Boss ("БОСС 3: Повелитель Хронос") Enrage at <= 50% HP:
      // Grows larger in size (1.38x), shoots 30% more frequently, and fires 5 orbs!
      if (
        enemy.archetype === 'boss_mage_3' &&
        !enemy.enragedPhase2 &&
        enemy.hp <= enemy.maxHp * 0.5
      ) {
        enemy.enragedPhase2 = true;
        enemy.mesh.scale.setScalar(1.38);
        this.spawnParticles(_v1.copy(enemy.position).setY(2.2), 0xef4444, 38, 8.5);
        audioEngine.playHeavyImpact(true);
        this.lastCastBanner = {
          spellName: '⚡ Повелитель Хронос в ярости (50% ОЗ): гигантский размер, атака +30% быстрее, 5 шаров!',
          qualityPercent: 100,
          damage: 0,
          detail: '',
          color: '#ef4444',
          timestamp: performance.now(),
        };
      }

      // Stage 4 Boss ("БОСС 4: Элементаль Трёх Стихий") Phase 2 at <= 50% HP:
      // Rises into the air and becomes a FLYING Boss for the rest of the battle!
      if (
        enemy.archetype === 'boss_elemental_4' &&
        !enemy.enragedPhase2 &&
        enemy.hp <= enemy.maxHp * 0.5
      ) {
        enemy.enragedPhase2 = true;
        enemy.isFlying = true;
        enemy.flyHeight = 3.6;
        this.spawnParticles(_v1.copy(enemy.position).setY(2.5), 0xfacc15, 42, 9.0);
        this.spawnParticles(_v1.copy(enemy.position).setY(2.5), 0x38bdf8, 32, 7.5);
        audioEngine.playHeavyImpact(true);
        this.lastCastBanner = {
          spellName: '🌪️ Элементаль Трёх Стихий взмыл в небо (50% ОЗ — теперь летающий)!',
          qualityPercent: 100,
          damage: 0,
          detail: '',
          color: '#facc15',
          timestamp: performance.now(),
        };
      }

      // Wingardium Leviosa Levitation (3.0s): slows movement by 40% (0.6x speed) and floats enemy in mid-air while still allowing attacks!
      const isLevitating = (enemy.levitateTimer ?? 0) > 0;
      if (isLevitating) {
        enemy.levitateTimer = Math.max(0, (enemy.levitateTimer ?? 0) - dt);
      }

      if (enemy.stunTimer > 0) {
        enemy.stunTimer -= dt;
        enemy.chargeWindupTimer = 0;
        enemy.chargeActiveTimer = 0;
        if (enemy.chargeTrajectoryLine) {
          enemy.chargeTrajectoryLine.visible = false;
        }
        enemy.mesh.rotation.y += dt * 8;
        (enemy.telegraphMesh.material as THREE.MeshBasicMaterial).opacity = 0;
        if (enemy.archetype !== 'boss_totem') {
          this.clampEnemyPositionToPlayableBounds(enemy.position);
        }
        enemy.mesh.position.copy(enemy.position);
        if ((enemy.levitateTimer ?? 0) > 0) {
          enemy.mesh.position.y = enemy.position.y + 1.35 + Math.sin(enemy.animPhase * 2) * 0.15;
        }
        continue;
      }

      // Glacius slows enemies by 30% (GLACIUS_SLOW_FACTOR = 0.7) for 3 seconds; Fox pet slows by 20% (0.8x); Levitation slows movement by 40% (0.6x)!
      const freezeFactor =
        enemy.freezeTimer > 0
          ? GLACIUS_SLOW_FACTOR
          : (enemy.petSlowTimer ?? 0) > 0
          ? 0.8
          : 1.0;
      const moveSlowFactor = freezeFactor * ((enemy.levitateTimer ?? 0) > 0 ? 0.6 : 1.0);
      if (enemy.freezeTimer > 0) enemy.freezeTimer -= dt;
      if (enemy.petSlowTimer && enemy.petSlowTimer > 0) {
        enemy.petSlowTimer = Math.max(0, enemy.petSlowTimer - dt);
      }

      if (enemy.archetype !== 'boss_totem' && enemy.velocity.lengthSq() > 0.01) {
        enemy.position.x += enemy.velocity.x * dt;
        enemy.position.z += enemy.velocity.z * dt;
        enemy.velocity.multiplyScalar(Math.exp(-8 * dt));
      }

      // Maintain flying altitude & bobbing for aerial enemies (including Boss 4 at <= 50% HP!)
      if (enemy.isFlying) {
        const hoverBob = Math.sin(enemy.animPhase * 0.65) * 0.26;
        const targetAltitude =
          enemy.archetype === 'sky_dive_gargoyle' &&
          (enemy.state === 'windup' || enemy.state === 'attack')
            ? 2.0
            : enemy.flyHeight + hoverBob;
        enemy.position.y = THREE.MathUtils.lerp(
          enemy.position.y,
          targetAltitude,
          1 - Math.exp(-5.5 * dt)
        );
        // Keep floor telegraph ring on the ground below the flying enemy
        enemy.telegraphMesh.position.y = Math.max(0.06 - enemy.position.y, -enemy.position.y + 0.06);
        if (enemy.chargeTrajectoryLine) {
          enemy.chargeTrajectoryLine.position.y = -enemy.position.y + 0.08;
        }
      } else {
        enemy.position.y = 0;
        if (enemy.chargeTrajectoryLine) {
          enemy.chargeTrajectoryLine.position.y = 0.08;
        }
      }

      // In 'shared' Co-op Labyrinth mode, enemies dynamically target whichever living wizard is closest!
      let aggroTargetX = this.playerPos.x;
      let aggroTargetZ = this.playerPos.z;
      let isTargetingLocal = true;

      if (
        this.mapMode === 'labyrinth' &&
        this.labyrinthMultiplayerMode === 'shared' &&
        this.remoteMeshes.size > 0
      ) {
        const candidates = [
          { id: 'local', x: this.playerPos.x, z: this.playerPos.z, hp: this.hp },
        ];
        for (const [rId, rEntry] of this.remoteMeshes.entries()) {
          candidates.push({
            id: rId,
            x: rEntry.data.x,
            z: rEntry.data.z,
            hp: rEntry.data.hp ?? 100,
          });
        }
        const picked = selectEnemyAggroTarget(
          { x: enemy.position.x, z: enemy.position.z },
          candidates
        );
        if (picked) {
          aggroTargetX = picked.target.x;
          aggroTargetZ = picked.target.z;
          isTargetingLocal = picked.target.id === 'local';
        }
      }

      _v2.set(aggroTargetX - enemy.position.x, 0, aggroTargetZ - enemy.position.z);
      const distToPlayer = _v2.length();

      const hasLineOfSight =
        this.mapMode !== 'labyrinth' ||
        !segmentHitsWall(
          enemy.position.x,
          enemy.position.z,
          aggroTargetX,
          aggroTargetZ,
          this.labyrinthWalls,
          0.15
        );

      const wakeRange =
        enemy.archetype === 'boss_mage_1' ||
        enemy.archetype === 'boss_mage_2' ||
        enemy.archetype === 'boss_mage_3' ||
        enemy.archetype === 'boss_elemental_4' ||
        isStage5WormBossArchetype(enemy.archetype) ||
        enemy.archetype === 'boss_totem'
          ? 36
          : enemy.isFlying
          ? 28
          : 25;
      // Stage 0 Phase 1 ('stationary'): Monster stands completely still and does not attack!
      if (enemy.stage0Behavior === 'stationary') {
        enemy.velocity.set(0, 0, 0);
        enemy.state = 'idle';
        (enemy.telegraphMesh.material as THREE.MeshBasicMaterial).opacity = 0;
        enemy.mesh.rotation.y = Math.atan2(_v2.x, _v2.z);
        enemy.mesh.position.copy(enemy.position);
        if ((enemy.levitateTimer ?? 0) > 0) {
          enemy.mesh.position.y = enemy.position.y + 1.35 + Math.sin(enemy.animPhase * 2) * 0.15;
        }
        continue;
      }

      if (enemy.state === 'idle') {
        if ((distToPlayer < wakeRange || enemy.stage0Behavior === 'move_only') && hasLineOfSight) {
          enemy.state = 'seek';
        } else {
          enemy.mesh.position.copy(enemy.position);
          if ((enemy.levitateTimer ?? 0) > 0) {
            enemy.mesh.position.y = enemy.position.y + 1.35 + Math.sin(enemy.animPhase * 2) * 0.15;
          }
          continue;
        }
      }

      // Stage 5 Worm Boss & Mud Monster Underground Burrowing ("на 2 секунды исчезает и вылазит, кружком где он вылезет красным, его нельзя бить"):
      if (enemy.burrowTimer && enemy.burrowTimer > 0) {
        enemy.burrowTimer = Math.max(0, enemy.burrowTimer - dt);
        enemy.mesh.visible = false;
        if (enemy.burrowWarningRing && enemy.emergeTargetPos) {
          enemy.burrowWarningRing.visible = true;
          enemy.burrowWarningRing.position.set(
            enemy.emergeTargetPos.x,
            0.05,
            enemy.emergeTargetPos.z
          );
          const pulse = 0.88 + Math.sin(performance.now() * 0.025) * 0.14;
          enemy.burrowWarningRing.scale.setScalar(pulse);
        }
        if (enemy.burrowTimer <= 0) {
          // Emerge from underground at emergeTargetPos!
          if (enemy.emergeTargetPos) {
            enemy.position.x = enemy.emergeTargetPos.x;
            enemy.position.z = enemy.emergeTargetPos.z;
            this.clampEnemyPositionToPlayableBounds(enemy.position);
          }
          enemy.mesh.visible = true;
          enemy.mesh.position.copy(enemy.position);
          if (enemy.burrowWarningRing) {
            enemy.burrowWarningRing.visible = false;
          }
          const isWorm = isStage5WormBossArchetype(enemy.archetype);
          this.spawnParticles(
            _v1.copy(enemy.position).setY(1.2),
            isWorm ? 0xef4444 : 0x78350f,
            30,
            7.0
          );
          audioEngine.playHeavyImpact(false);
          if (isWorm && isTargetingLocal) {
            const dEmerge = Math.hypot(
              this.playerPos.x - enemy.position.x,
              this.playerPos.z - enemy.position.z
            );
            if (dEmerge <= WORM_EMERGE_RADIUS) {
              const emergeDmg = this.getScaledEnemyDamage(WORM_EMERGE_DAMAGE);
              if (this.damagePlayer(emergeDmg, enemy)) {
                this.playerStunTimer = Math.max(this.playerStunTimer, WORM_EMERGE_STUN_SEC);
                this.lastCastBanner = {
                  spellName: `🪱 Прорыв Червя из-под земли! -${emergeDmg} ОЗ и Стан на ${WORM_EMERGE_STUN_SEC} сек.!`,
                  qualityPercent: 100,
                  damage: emergeDmg,
                  detail: '',
                  color: '#ef4444',
                  timestamp: performance.now(),
                };
              }
            }
          }
          enemy.state = 'seek';
          enemy.stateTimer = 0.85;
        }
        continue;
      }

      // Trigger periodic underground burrowing for Worm Bosses & Mud Monster:
      if (
        (isStage5WormBossArchetype(enemy.archetype) || enemy.archetype === 'mud_monster') &&
        (!enemy.leechLatchTimer || enemy.leechLatchTimer <= 0) &&
        (!enemy.leechGlowTimer || enemy.leechGlowTimer <= 0)
      ) {
        enemy.burrowCooldown = (enemy.burrowCooldown ?? 5.0) - dt * freezeFactor;
        if (enemy.burrowCooldown <= 0 && distToPlayer < 26) {
          enemy.burrowTimer = WORM_BURROW_DURATION_SEC; // 2.0 seconds underground!
          enemy.burrowCooldown =
            enemy.archetype === 'boss_worm_5_p2_melee' ||
            enemy.archetype === 'boss_worm_5_p3_burrower'
              ? WORM_MELEE_SURFACE_DURATION_SEC // 4.0 seconds fighting on surface ("на 2 секунды залазит 4 секунды воюет")
              : enemy.archetype === 'mud_monster'
              ? 6.5
              : WORM_RANGED_SURFACE_DURATION_SEC;
          if (!enemy.emergeTargetPos) {
            enemy.emergeTargetPos = new THREE.Vector3();
          }
          enemy.emergeTargetPos.set(
            aggroTargetX + (Math.random() - 0.5) * 2.2,
            0,
            aggroTargetZ + (Math.random() - 0.5) * 2.2
          );
          this.clampEnemyPositionToPlayableBounds(enemy.emergeTargetPos);
          if (enemy.burrowTargetPos) {
            enemy.burrowTargetPos.copy(enemy.emergeTargetPos);
          }
          this.spawnParticles(_v1.copy(enemy.position).setY(0.8), 0x78350f, 22, 5.5);
          enemy.mesh.visible = false;
          if (enemy.burrowWarningRing) {
            enemy.burrowWarningRing.visible = true;
            enemy.burrowWarningRing.position.set(
              enemy.emergeTargetPos.x,
              0.05,
              enemy.emergeTargetPos.z
            );
          }
          continue;
        }
      }

      // Phase 3 Leech Worm (`boss_worm_5_p3_leech`):
      // 1) Cooldown of 25 seconds between jumps ("И эта атака у него редка раз в 25 секунд")
      // 2) 1-second flying jump telegraph showing the red landing circle on the floor ("есть 1 секунда до прыжка он как бы летит на тебя и видно куда приземлится", "от неё можно увернутся")
      // 3) Latches onto the player for 4 seconds if it hits, and detaches immediately if the player teleports ("если делаешь телепорт то он сразу спадает")
      if (enemy.archetype === 'boss_worm_5_p3_leech') {
        enemy.leechJumpCooldown = Math.max(0, (enemy.leechJumpCooldown ?? 0) - dt * freezeFactor);

        if (enemy.leechLatchTimer && enemy.leechLatchTimer > 0) {
          enemy.leechLatchTimer = Math.max(0, enemy.leechLatchTimer - dt);
          enemy.leechTickAccum = (enemy.leechTickAccum ?? 0) + dt;
          if (enemy.burrowWarningRing) {
            enemy.burrowWarningRing.visible = false;
          }
          _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
          enemy.position
            .copy(this.playerPos)
            .addScaledVector(_forward, 1.35)
            .setY(0.85);
          enemy.mesh.position.copy(enemy.position);
          enemy.mesh.rotation.y = this.yaw + Math.PI;

          if (enemy.leechTickAccum >= 1.0) {
            enemy.leechTickAccum -= 1.0;
            const biteDmg = this.getScaledEnemyDamage(WORM_LEECH_BITE_DAMAGE);
            this.damagePlayer(biteDmg);
            enemy.hp = Math.min(enemy.maxHp, enemy.hp + WORM_LEECH_HEAL_AMOUNT);
            this.drawEnemyHpBarCanvas(
              enemy.hpBarCanvas,
              enemy.hpBarTexture,
              enemy.name,
              enemy.hp,
              enemy.maxHp
            );
            this.spawnParticles(_v1.copy(enemy.position), 0xef4444, 14, 4.5);
            this.lastCastBanner = {
              spellName: `🩸 Червь-Кровопийца вцепился! -${biteDmg} ОЗ (+${WORM_LEECH_HEAL_AMOUNT} ОЗ червю · [Ё] Телепорт сбросит его!)`,
              qualityPercent: 100,
              damage: biteDmg,
              detail: '',
              color: '#ef4444',
              timestamp: performance.now(),
            };
          }
          if (enemy.leechLatchTimer <= 0) {
            enemy.position.y = 0;
            enemy.velocity.copy(_forward).multiplyScalar(-8);
            enemy.state = 'seek';
            enemy.stateTimer = 2.0;
          }
          continue;
        }

        if (enemy.leechGlowTimer && enemy.leechGlowTimer > 0) {
          enemy.leechGlowTimer = Math.max(0, enemy.leechGlowTimer - dt * freezeFactor);
          const tMat = enemy.telegraphMesh.material as THREE.MeshBasicMaterial;
          tMat.color.setHex(0xef4444);
          tMat.opacity = 0.88;

          const startPos = enemy.leechJumpStartPos ?? enemy.position;
          const targetPos = enemy.leechJumpTargetPos ?? enemy.position;
          const progress = THREE.MathUtils.clamp(
            1 - enemy.leechGlowTimer / WORM_LEECH_GLOW_DURATION_SEC,
            0,
            1
          );
          // Fly in a parabolic arc toward the locked landing circle over 1.0 second ("есть 1 секунда до прыжка он как бы летит на тебя и видно куда приземлится")
          enemy.position.x = THREE.MathUtils.lerp(startPos.x, targetPos.x, progress);
          enemy.position.z = THREE.MathUtils.lerp(startPos.z, targetPos.z, progress);
          enemy.position.y = Math.sin(progress * Math.PI) * 2.55;
          enemy.mesh.rotation.y = Math.atan2(
            targetPos.x - startPos.x,
            targetPos.z - startPos.z
          );

          if (enemy.burrowWarningRing) {
            enemy.burrowWarningRing.visible = true;
            enemy.burrowWarningRing.position.set(targetPos.x, 0.09, targetPos.z);
            const ringPulse = 0.9 + Math.sin(performance.now() * 0.03) * 0.12;
            enemy.burrowWarningRing.scale.setScalar(ringPulse);
          }

          this.spawnParticles(_v1.copy(enemy.position).setY(enemy.position.y + 0.6), 0xef4444, 3, 4.0);
          if (enemy.leechGlowTimer <= 0) {
            tMat.opacity = 0;
            enemy.position.set(targetPos.x, 0, targetPos.z);
            this.clampEnemyPositionToPlayableBounds(enemy.position);
            if (enemy.burrowWarningRing) {
              enemy.burrowWarningRing.visible = false;
              enemy.burrowWarningRing.scale.setScalar(1.0);
            }
            const dAfterJump = Math.hypot(
              this.playerPos.x - enemy.position.x,
              this.playerPos.z - enemy.position.z
            );
            if (isTargetingLocal && dAfterJump <= WORM_LEECH_LAND_RADIUS) {
              enemy.leechLatchTimer = WORM_LEECH_LATCH_DURATION_SEC; // 4.0 seconds latched!
              enemy.leechTickAccum = 0.5;
              audioEngine.playHeavyImpact(false);
            } else if (isTargetingLocal) {
              this.lastCastBanner = {
                spellName: `⚡ Вы увернулись от прыжка Червя-Кровопийцы! (Следующий прыжок через ${WORM_LEECH_JUMP_COOLDOWN_SEC}с)`,
                qualityPercent: 100,
                damage: 0,
                detail: '',
                color: '#38bdf8',
                timestamp: performance.now(),
              };
            }
          }
          enemy.mesh.position.copy(enemy.position);
          continue;
        }
      }

      // Snow Giant (`frost_charger`) 7-Second Ice Wind Pull Ability ("Снежные гиганты добавим им новую способность они раз в 7 секунд могут притягивать меня к себе ветром ледяным"):
      if (enemy.archetype === 'frost_charger' && enemy.stage0Behavior !== 'move_only') {
        enemy.frostWindCooldown = Math.max(0, (enemy.frostWindCooldown ?? 3.5) - dt * freezeFactor);
        if (
          enemy.frostWindCooldown <= 0 &&
          distToPlayer <= 20.0 &&
          distToPlayer >= 2.4 &&
          hasLineOfSight
        ) {
          enemy.frostWindCooldown = FROST_WIND_COOLDOWN_SEC;
          this.spawnFrostWindZone(new THREE.Vector3(aggroTargetX, 0, aggroTargetZ), enemy);
          this.spawnParticles(_v1.copy(enemy.position).setY(1.8), 0x38bdf8, 20, 5.5);
          if (isTargetingLocal) {
            this.lastCastBanner = {
              spellName: `🌬️❄️ Снежный Гигант вызывает Ледяной Ветер! Синий круг — 1 сек до притяжения!`,
              qualityPercent: 100,
              damage: 0,
              detail: '',
              color: '#38bdf8',
              timestamp: performance.now(),
            };
          }
        }
      }

      // Stage 5 Cave Bear (`cave_bear`): decrement Fear Roar cooldown
      if (enemy.archetype === 'cave_bear' && (enemy.fearCooldown ?? 0) > 0) {
        enemy.fearCooldown = Math.max(0, (enemy.fearCooldown ?? 0) - dt);
      }

      // Stage 5 Skeleton Hammer Shield (`skeleton_hammer_shield`): cycles Shield Guard stance (3.0s active / 9.5s cooldown)
      if (enemy.archetype === 'skeleton_hammer_shield') {
        enemy.shieldGuardTimer = (enemy.shieldGuardTimer ?? SKELETON_SHIELD_COOLDOWN_SEC) - dt;
        if (enemy.shieldGuardTimer <= 0) {
          enemy.shieldGuardActive = !enemy.shieldGuardActive;
          enemy.shieldGuardTimer = enemy.shieldGuardActive
            ? SKELETON_SHIELD_ACTIVE_SEC
            : SKELETON_SHIELD_COOLDOWN_SEC;
          if (enemy.shieldBarrierMesh) {
            enemy.shieldBarrierMesh.visible = Boolean(enemy.shieldGuardActive);
          }
          this.drawEnemyHpBarCanvas(
            enemy.hpBarCanvas,
            enemy.hpBarTexture,
            formatEnemyDisplayName(enemy.name, enemy.shieldGuardActive),
            enemy.hp,
            enemy.maxHp,
            enemy.eliteAffix
          );
          if (enemy.shieldGuardActive) {
            this.spawnParticles(_v1.copy(enemy.position).setY(1.2), 0x38bdf8, 16, 4.2);
          }
        }
      }

      // Stage 3 Boss ("Повелитель Хронос") & Stage 4 Boss ("Элементаль Трёх Стихий") teleport every 7 seconds during combat!
      if (
        (enemy.archetype === 'boss_mage_3' || enemy.archetype === 'boss_elemental_4') &&
        enemy.chargeWindupTimer <= 0 &&
        enemy.chargeActiveTimer <= 0
      ) {
        enemy.teleportTimer -= dt * freezeFactor;
        if (enemy.teleportTimer <= 0) {
          enemy.teleportTimer = 7.0;
          this.spawnParticles(_v1.copy(enemy.position).setY(1.8), 0x38bdf8, 28, 7);
          const flyY = enemy.isFlying ? enemy.flyHeight : 0;
          if (this.mapMode === 'arena') {
            const tpAngle = Math.random() * Math.PI * 2;
            const tpRadius = 9.0 + Math.random() * 6.5;
            enemy.position.set(
              aggroTargetX + Math.cos(tpAngle) * tpRadius,
              flyY,
              aggroTargetZ + Math.sin(tpAngle) * tpRadius
            );
            this.clampEnemyPositionToPlayableBounds(enemy.position);
          } else {
            const activeWalls = this.getActiveLabyrinthWalls();
            const candidateX = [-24, -14, 0, 14, 24];
            const chosenX = candidateX[Math.floor(Math.random() * candidateX.length)];
            const chosenZ = this.labyrinthGoalPos.z + 10 + Math.random() * 14;
            enemy.position.set(chosenX, flyY, chosenZ);
            this.clampEnemyPositionToPlayableBounds(enemy.position);
            if (
              segmentHitsWall(
                aggroTargetX,
                aggroTargetZ,
                enemy.position.x,
                enemy.position.z,
                activeWalls,
                0.85
              )
            ) {
              // Fallback: clamp near the player within 9m on the same side of walls
              let foundClear = false;
              const baseAng = Math.random() * Math.PI * 2;
              for (let step = 0; step < 8; step++) {
                const ang = baseAng + (step * Math.PI) / 4;
                const dist = 6.5 + (step % 2) * 2.0; // within 9m
                enemy.position.set(
                  aggroTargetX + Math.cos(ang) * dist,
                  flyY,
                  aggroTargetZ + Math.sin(ang) * dist
                );
                this.clampEnemyPositionToPlayableBounds(enemy.position);
                if (
                  !segmentHitsWall(
                    aggroTargetX,
                    aggroTargetZ,
                    enemy.position.x,
                    enemy.position.z,
                    activeWalls,
                    0.85
                  )
                ) {
                  foundClear = true;
                  break;
                }
              }
              if (!foundClear) {
                enemy.position.set(aggroTargetX, flyY, aggroTargetZ);
                this.clampEnemyPositionToPlayableBounds(enemy.position);
              }
            }
          }
          enemy.mesh.position.copy(enemy.position);
          this.spawnParticles(_v1.copy(enemy.position).setY(1.8), 0xf97316, 28, 7);
        }
      }

      // Handle Stone Crusher (`stone_crusher`) & Stage 4 Boss (`boss_elemental_4`) 7-Second Charge Ability:
      if (enemy.archetype === 'stone_crusher' || enemy.archetype === 'boss_elemental_4') {
        if (enemy.chargeWindupTimer > 0) {
          enemy.chargeWindupTimer = Math.max(0, enemy.chargeWindupTimer - dt * freezeFactor);
          enemy.mesh.rotation.y = Math.atan2(enemy.chargeDir.x, enemy.chargeDir.z);
          const tMat = enemy.telegraphMesh.material as THREE.MeshBasicMaterial;
          tMat.color.setHex(0xef4444);
          tMat.opacity = 0.75 + Math.sin(performance.now() * 0.03) * 0.2;
          if (enemy.chargeTrajectoryLine) {
            enemy.chargeTrajectoryLine.visible = true;
            const lMat = enemy.chargeTrajectoryLine.material as THREE.MeshBasicMaterial;
            lMat.opacity = 0.65 + Math.sin(performance.now() * 0.035) * 0.25;
          }
          this.spawnParticles(_v1.copy(enemy.position).setY(1.6), 0xef4444, 2, 3.5);

          if (enemy.chargeWindupTimer <= 0) {
            enemy.chargeActiveTimer = 0.65;
            enemy.chargeHitPlayer = false;
            if (enemy.chargeTrajectoryLine) {
              enemy.chargeTrajectoryLine.visible = false;
            }
            audioEngine.playHeavyImpact(false);
          }
          enemy.mesh.position.copy(enemy.position);
          continue;
        }

        if (enemy.chargeActiveTimer > 0) {
          enemy.chargeActiveTimer = Math.max(0, enemy.chargeActiveTimer - dt);
          const dashSpeed = 18.5 * moveSlowFactor;
          const nextX = enemy.position.x + enemy.chargeDir.x * dashSpeed * dt;
          const nextZ = enemy.position.z + enemy.chargeDir.z * dashSpeed * dt;
          if (
            this.mapMode === 'labyrinth' &&
            segmentHitsWall(
              enemy.position.x,
              enemy.position.z,
              nextX,
              enemy.position.z,
              this.getActiveLabyrinthWalls(),
              0.85
            )
          ) {
            enemy.chargeActiveTimer = 0;
            this.spawnParticles(_v1.copy(enemy.position).setY(1.2), 0xf59e0b, 18, 5.5);
          } else if (
            this.mapMode === 'labyrinth' &&
            segmentHitsWall(
              enemy.position.x,
              enemy.position.z,
              nextX,
              nextZ,
              this.getActiveLabyrinthWalls(),
              0.85
            )
          ) {
            enemy.chargeActiveTimer = 0;
            this.spawnParticles(_v1.copy(enemy.position).setY(1.2), 0xf59e0b, 18, 5.5);
          } else {
            enemy.position.x = nextX;
            enemy.position.z = nextZ;
          }

          if (isTargetingLocal && !enemy.chargeHitPlayer) {
            const dPlayer = Math.hypot(
              this.playerPos.x - enemy.position.x,
              this.playerPos.z - enemy.position.z
            );
            if (dPlayer < 2.35) {
              enemy.chargeHitPlayer = true;
              const chargeDmg = this.getScaledEnemyDamage(
                enemy.archetype === 'boss_elemental_4' ? 26 : 20
              );
              if (this.damagePlayer(chargeDmg, enemy)) {
                this.playerStunTimer = Math.max(this.playerStunTimer, 1.0);
                this.lastCastBanner = {
                  spellName: `💫 Каменный таран! -${chargeDmg} ОЗ и Оглушение на 1 сек.!`,
                  qualityPercent: 100,
                  damage: chargeDmg,
                  detail: '',
                  color: '#ef4444',
                  timestamp: performance.now(),
                };
              }
            }
          }

          if (enemy.chargeActiveTimer <= 0) {
            enemy.chargeCooldown = 7.0;
            enemy.state = 'seek';
            enemy.stateTimer = 1.1;
            (enemy.telegraphMesh.material as THREE.MeshBasicMaterial).opacity = 0;
          }
          this.clampEnemyPositionToPlayableBounds(enemy.position);
          enemy.mesh.position.copy(enemy.position);
          if ((enemy.levitateTimer ?? 0) > 0) {
            enemy.mesh.position.y = enemy.position.y + 1.35 + Math.sin(enemy.animPhase * 2) * 0.15;
          }
          continue;
        }

        enemy.chargeCooldown = Math.max(0, enemy.chargeCooldown - dt * freezeFactor);
        if (
          enemy.chargeCooldown <= 0 &&
          distToPlayer < 14.5 &&
          distToPlayer > 2.2 &&
          hasLineOfSight
        ) {
          enemy.chargeCooldown = 7.0;
          enemy.chargeWindupTimer = 1.0;
          enemy.chargeDir.copy(_v2).setY(0).normalize();
          enemy.mesh.rotation.y = Math.atan2(enemy.chargeDir.x, enemy.chargeDir.z);
          if (enemy.chargeTrajectoryLine) {
            enemy.chargeTrajectoryLine.visible = true;
          }
          this.spawnParticles(_v1.copy(enemy.position).setY(1.8), 0xef4444, 24, 6.0);
          enemy.mesh.position.copy(enemy.position);
          if ((enemy.levitateTimer ?? 0) > 0) {
            enemy.mesh.position.y = enemy.position.y + 1.35 + Math.sin(enemy.animPhase * 2) * 0.15;
          }
          continue;
        }

        // Stone Crusher (`stone_crusher`): every 5.0s when awake, has line of sight, and not charging, spawns a giant homing rolling boulder!
        if (enemy.archetype === 'stone_crusher') {
          enemy.boulderCooldown = Math.max(
            0,
            (enemy.boulderCooldown ?? STONE_CRUSHER_BOULDER_COOLDOWN_SEC) - dt * freezeFactor
          );
          if (enemy.boulderCooldown <= 0 && hasLineOfSight && distToPlayer < 28) {
            enemy.boulderCooldown = STONE_CRUSHER_BOULDER_COOLDOWN_SEC;
            const boulderDir = _v3.copy(_v2).setY(0).normalize();
            this.spawnRollingBoulder(enemy, boulderDir);
          }
        }
      }

      const dirToPlayer = _v3.copy(_v2).normalize();
      enemy.mesh.rotation.y = Math.atan2(dirToPlayer.x, dirToPlayer.z);

      if (enemy.state === 'seek') {
        (enemy.telegraphMesh.material as THREE.MeshBasicMaterial).opacity = 0;

        // Stage 0 Phase 2 & 3 ('move_only'): Monster approaches the player in motion, but NEVER attacks!
        if (enemy.stage0Behavior === 'move_only') {
          if (distToPlayer > 2.2 && hasLineOfSight) {
            const perpX = -dirToPlayer.z * enemy.strafeDir * 0.35;
            const perpZ = dirToPlayer.x * enemy.strafeDir * 0.35;
            enemy.position.x += (dirToPlayer.x + perpX) * enemy.speed * moveSlowFactor * dt;
            enemy.position.z += (dirToPlayer.z + perpZ) * enemy.speed * moveSlowFactor * dt;
          }
          this.clampEnemyPositionToPlayableBounds(enemy.position);
          enemy.mesh.position.copy(enemy.position);
          if ((enemy.levitateTimer ?? 0) > 0) {
            enemy.mesh.position.y = enemy.position.y + 1.35 + Math.sin(enemy.animPhase * 2) * 0.15;
          }
          continue;
        }

        if (enemy.archetype === 'boss_totem') {
          enemy.stateTimer -= dt * freezeFactor;
          if (enemy.stateTimer <= 0 && distToPlayer < 28 && hasLineOfSight) {
            enemy.state = 'windup';
            enemy.stateTimer = 0.7;
          }
        } else if (enemy.archetype === 'sky_dive_gargoyle') {
          // Common Flying Melee Gargoyle: flies in the sky toward player, then swoops down to slash in melee!
          if (hasLineOfSight) {
            const perpX = -dirToPlayer.z * enemy.strafeDir * 0.42;
            const perpZ = dirToPlayer.x * enemy.strafeDir * 0.42;
            enemy.position.x += (dirToPlayer.x + perpX) * enemy.speed * moveSlowFactor * dt;
            enemy.position.z += (dirToPlayer.z + perpZ) * enemy.speed * moveSlowFactor * dt;
          }

          if (distToPlayer < 4.3 && hasLineOfSight && activeAttackers < maxConcurrentAttackers) {
            enemy.state = 'windup';
            enemy.stateTimer = 0.75;
          }
        } else if (enemy.archetype === 'storm_harpy_shooter') {
          // Rarer Flying Ranged Harpy: circles high in the sky and shoots storm bolts down at the player!
          if (hasLineOfSight) {
            const idealDist = 12.5;
            const radialMove =
              distToPlayer > idealDist + 1.8 ? 1 : distToPlayer < idealDist - 2 ? -0.75 : 0;
            enemy.position.x +=
              (dirToPlayer.x * radialMove - dirToPlayer.z * enemy.strafeDir * 0.85) *
              enemy.speed *
              moveSlowFactor *
              dt;
            enemy.position.z +=
              (dirToPlayer.z * radialMove + dirToPlayer.x * enemy.strafeDir * 0.85) *
              enemy.speed *
              moveSlowFactor *
              dt;
          }

          enemy.stateTimer -= dt * freezeFactor;
          if (enemy.stateTimer <= 0 && distToPlayer < 28 && hasLineOfSight) {
            enemy.state = 'windup';
            enemy.stateTimer = 0.85;
          }
        } else if (enemy.archetype === 'rat_swarmer' || enemy.archetype === 'wild_boar') {
          if (hasLineOfSight) {
            const strafeWeight = enemy.archetype === 'wild_boar' ? 0.22 : 0.55;
            const perpX = -dirToPlayer.z * enemy.strafeDir * strafeWeight;
            const perpZ = dirToPlayer.x * enemy.strafeDir * strafeWeight;
            enemy.position.x += (dirToPlayer.x + perpX) * enemy.speed * moveSlowFactor * dt;
            enemy.position.z += (dirToPlayer.z + perpZ) * enemy.speed * moveSlowFactor * dt;
          }

          if (distToPlayer < 3.8 && hasLineOfSight && activeAttackers < maxConcurrentAttackers) {
            enemy.state = 'windup';
            enemy.stateTimer =
              enemy.archetype === 'wild_boar'
                ? WILD_BOAR_WINDUP_SEC
                : this.mapMode === 'labyrinth'
                ? 0.8
                : 0.5;
          }
        } else if (
          enemy.archetype === 'dark_kiter' ||
          enemy.archetype === 'fire_demon' ||
          enemy.archetype === 'water_monster' ||
          enemy.archetype === 'mud_monster' ||
          enemy.archetype === 'skeleton_archer' ||
          enemy.archetype === 'boss_mage_1' ||
          enemy.archetype === 'boss_mage_2' ||
          enemy.archetype === 'boss_mage_3' ||
          enemy.archetype === 'boss_elemental_4' ||
          enemy.archetype === 'boss_worm_5_p1' ||
          enemy.archetype === 'boss_worm_5_p2_fire' ||
          enemy.archetype === 'boss_worm_5_p3_fire_pool'
        ) {
          if (hasLineOfSight) {
            const idealDist =
              enemy.archetype === 'dark_kiter' ||
              enemy.archetype === 'fire_demon' ||
              enemy.archetype === 'water_monster' ||
              enemy.archetype === 'mud_monster' ||
              enemy.archetype === 'skeleton_archer'
                ? 11.5
                : 12.0;
            const radialMove =
              distToPlayer > idealDist + 1.5 ? 1 : distToPlayer < idealDist - 2 ? -0.8 : 0;
            enemy.position.x +=
              (dirToPlayer.x * radialMove - dirToPlayer.z * enemy.strafeDir * 0.8) *
              enemy.speed *
              moveSlowFactor *
              dt;
            enemy.position.z +=
              (dirToPlayer.z * radialMove + dirToPlayer.x * enemy.strafeDir * 0.8) *
              enemy.speed *
              moveSlowFactor *
              dt;
          }

          enemy.stateTimer -= dt * freezeFactor;
          if (enemy.stateTimer <= 0 && distToPlayer < 28 && hasLineOfSight) {
            enemy.state = 'windup';
            enemy.stateTimer =
              enemy.archetype === 'boss_mage_3'
                ? enemy.enragedPhase2
                  ? 0.38
                  : 0.55
                : enemy.archetype === 'boss_elemental_4' || isStage5WormBossArchetype(enemy.archetype)
                ? 0.55
                : enemy.archetype === 'boss_mage_2'
                ? 0.65
                : enemy.archetype === 'boss_mage_1'
                ? 0.8
                : 0.85;
          }
        } else {
          // Melee fighters (`frost_charger`, `stone_crusher`, `cave_bear`, `skeleton_hammer_shield`, `boss_worm_5_p2_melee`, `boss_worm_5_p3_fire_bomber`, `boss_worm_5_p3_burrower`, `boss_worm_5_p3_leech`)
          const shieldSlow =
            enemy.archetype === 'skeleton_hammer_shield' && enemy.shieldGuardActive ? 0.55 : 1.0;
          if (distToPlayer > 2.8 && hasLineOfSight) {
            enemy.position.addScaledVector(
              dirToPlayer,
              enemy.speed * shieldSlow * moveSlowFactor * dt
            );
          }
          enemy.stateTimer -= dt * freezeFactor;
          if (
            (distToPlayer < 5.6 || (enemy.archetype !== 'stone_crusher' && enemy.stateTimer <= 0)) &&
            hasLineOfSight &&
            activeAttackers < maxConcurrentAttackers
          ) {
            if (
              enemy.archetype === 'boss_worm_5_p3_leech' &&
              distToPlayer <= 10.5 &&
              (enemy.leechJumpCooldown ?? 0) <= 0
            ) {
              // Rare jump once every 25s: glow bright red & fly for 1.0 second showing red landing circle on the floor!
              enemy.leechGlowTimer = WORM_LEECH_GLOW_DURATION_SEC;
              enemy.leechJumpCooldown = WORM_LEECH_JUMP_COOLDOWN_SEC;
              if (!enemy.leechJumpStartPos) {
                enemy.leechJumpStartPos = new THREE.Vector3();
              }
              enemy.leechJumpStartPos.copy(enemy.position);
              if (!enemy.leechJumpTargetPos) {
                enemy.leechJumpTargetPos = new THREE.Vector3();
              }
              enemy.leechJumpTargetPos.set(aggroTargetX, 0, aggroTargetZ);
              this.clampEnemyPositionToPlayableBounds(enemy.leechJumpTargetPos);
              if (enemy.burrowWarningRing) {
                enemy.burrowWarningRing.visible = true;
                enemy.burrowWarningRing.position.set(
                  enemy.leechJumpTargetPos.x,
                  0.09,
                  enemy.leechJumpTargetPos.z
                );
              }
              enemy.stateTimer = 2.4;
              this.spawnParticles(_v1.copy(enemy.position).setY(1.1), 0xef4444, 18, 5.0);
              if (isTargetingLocal) {
                this.lastCastBanner = {
                  spellName: `🩸 Червь-Кровопийца прыгает (1 сек)! Выйдите из красного круга!`,
                  qualityPercent: 100,
                  damage: 0,
                  detail: '',
                  color: '#ef4444',
                  timestamp: performance.now(),
                };
              }
            } else {
              enemy.state = 'windup';
              enemy.stateTimer = this.mapMode === 'labyrinth' ? 0.72 : 0.65;
            }
          }
        }
      } else if (enemy.state === 'windup') {
        activeAttackers++;
        enemy.stateTimer -= dt * freezeFactor;
        if (enemy.archetype === 'wild_boar' && hasLineOfSight && distToPlayer > 1.35) {
          // Keep Wild Boar charging forward during windup so stepping back never makes it whiff in place!
          enemy.position.addScaledVector(dirToPlayer, 0.85 * enemy.speed * freezeFactor * dt);
        }
        const mat = enemy.telegraphMesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.55 + Math.sin(performance.now() * 0.025) * 0.3;
        enemy.telegraphMesh.scale.setScalar(1.0 + (1 - enemy.stateTimer) * 0.45);

        if (enemy.stateTimer <= 0) {
          enemy.state = 'attack';
          enemy.stateTimer = 0.35;
          mat.opacity = 0;

          if (!hasLineOfSight) {
            // Wall blocked line of sight during windup
          } else if (enemy.archetype === 'boss_totem') {
            this.spawnSpellProjectile({
              spellId: 'stupefy',
              casterId: 'enemy',
              origin: _v1.copy(enemy.position).setY(3.1),
              direction: dirToPlayer,
              damage: this.getScaledEnemyDamage(15),
              qualityPercent: 85,
              colorHex: 0xa855f7,
            });
          } else if (enemy.archetype === 'storm_harpy_shooter') {
            // Ranged Flying Harpy shoots a storm bolt 3D downward from the sky toward the targeted player!
            const harpyOrigin = _v1.copy(enemy.position).setY(enemy.position.y + 0.35);
            const aim3d = new THREE.Vector3(
              aggroTargetX - harpyOrigin.x,
              1.65 - harpyOrigin.y,
              aggroTargetZ - harpyOrigin.z
            ).normalize();
            this.spawnSpellProjectile({
              spellId: 'expelliarmus',
              casterId: 'enemy',
              sourceEnemyId: enemy.id,
              origin: harpyOrigin,
              direction: aim3d,
              damage: this.getScaledEnemyDamage(14),
              qualityPercent: 85,
              colorHex: 0x38bdf8,
            });
          } else if (enemy.archetype === 'sky_dive_gargoyle') {
            // Melee Flying Gargoyle swoops down and slashes the targeted player!
            enemy.velocity.copy(dirToPlayer).multiplyScalar(9.5);
            if (isTargetingLocal && distToPlayer < 4.6) {
              this.damagePlayer(this.getScaledEnemyDamage(12), enemy);
            }
          } else if (enemy.archetype === 'mud_monster') {
            // Stage 5 Mud Monster (`Болотный Грязевик`):
            // Alternates throwing a 5-second Mud Puddle (-50% move speed) and shooting a 5x Giant Mud Ball (-30% move speed)!
            enemy.attackCycle = (enemy.attackCycle + 1) % 2;
            if (enemy.attackCycle === 0) {
              this.spawnMudPuddle(new THREE.Vector3(aggroTargetX, 0, aggroTargetZ));
            } else {
              this.spawnSpellProjectile({
                spellId: 'stupefy',
                isMudBall: true,
                casterId: 'enemy',
                sourceEnemyId: enemy.id,
                origin: _v1.copy(enemy.position).setY(1.35),
                direction: dirToPlayer,
                damage: this.getScaledEnemyDamage(15),
                qualityPercent: 95,
                colorHex: 0x78350f,
              });
            }
          } else if (enemy.archetype === 'cave_bear') {
            // Stage 5 Cave Bear (`Пещерный Медведь`):
            // Fear Roar ONLY when off 12s cooldown and player is not feared or fear-immune (6s post-fear immunity);
            // otherwise performs its melee paw cleave.
            if (
              canCaveBearUseFearRoar(
                enemy.fearCooldown ?? 0,
                this.playerFearTimer,
                this.playerFearImmunityTimer,
                distToPlayer
              )
            ) {
              enemy.fearCooldown = BEAR_FEAR_COOLDOWN_SEC;
              this.spawnParticles(_v1.copy(enemy.position).setY(1.8), 0xef4444, 28, 7.0);
              audioEngine.playHeavyImpact(false);
              if (isTargetingLocal) {
                const roarDmg = this.getScaledEnemyDamage(10);
                if (this.damagePlayer(roarDmg, enemy)) {
                  this.playerFearTimer = Math.max(this.playerFearTimer, BEAR_FEAR_DURATION_SEC);
                  this.playerFearImmunityTimer = BEAR_FEAR_DURATION_SEC + BEAR_FEAR_IMMUNITY_POST_SEC;
                  this.lastCastBanner = {
                    spellName: `🐻 Рёв Пещерного Медведя! Страх на ${BEAR_FEAR_DURATION_SEC}с (бег назад)!`,
                    qualityPercent: 100,
                    damage: roarDmg,
                    detail: '',
                    color: '#ef4444',
                    timestamp: performance.now(),
                  };
                }
              }
            } else {
              enemy.velocity.copy(dirToPlayer).multiplyScalar(11.0);
              this.spawnParticles(_v1.copy(enemy.position).setY(1.2), 0xd97706, 20, 5.5);
              if (isTargetingLocal && distToPlayer <= BEAR_CLEAVE_RADIUS) {
                const cleaveDmg = this.getScaledEnemyDamage(18);
                if (this.damagePlayer(cleaveDmg, enemy)) {
                  this.lastCastBanner = {
                    spellName: `🐾 Широкий удар лапой Медведя! -${cleaveDmg} ОЗ!`,
                    qualityPercent: 100,
                    damage: cleaveDmg,
                    detail: '',
                    color: '#d97706',
                    timestamp: performance.now(),
                  };
                }
              }
            }
          } else if (enemy.archetype === 'skeleton_archer') {
            // Stage 5 Skeleton Archer (`Скелет-Лучник`):
            // Shoots 1 fast arrow (`SKELETON_ARROW_SPEED`) or a slower dodgeable 5-arrow fan volley (`SKELETON_VOLLEY_ARROW_SPEED`)!
            enemy.attackCycle = (enemy.attackCycle + 1) % 3;
            const arrowOrigin = _v1.copy(enemy.position).setY(1.45);
            const isMultiVolley = enemy.attackCycle === 0;
            const arrowAngles = isMultiVolley ? [-0.28, -0.14, 0, 0.14, 0.28] : [0];
            const arrowSpeed = isMultiVolley
              ? SKELETON_VOLLEY_ARROW_SPEED
              : SKELETON_ARROW_SPEED;
            for (const ang of arrowAngles) {
              const cosA = Math.cos(ang);
              const sinA = Math.sin(ang);
              const spreadDir = new THREE.Vector3(
                dirToPlayer.x * cosA - dirToPlayer.z * sinA,
                0,
                dirToPlayer.x * sinA + dirToPlayer.z * cosA
              ).normalize();
              this.spawnSpellProjectile({
                spellId: 'stupefy',
                isArrow: true,
                speedOverride: arrowSpeed,
                casterId: 'enemy',
                sourceEnemyId: enemy.id,
                origin: arrowOrigin.clone(),
                direction: spreadDir,
                damage: this.getScaledEnemyDamage(13),
                qualityPercent: 90,
                colorHex: 0xfef08a,
              });
            }
          } else if (enemy.archetype === 'skeleton_hammer_shield') {
            // Stage 5 Skeleton Hammer & Shield (`Скелет-Молотобоец со Щитом`):
            // Alternates Linear Ground Earthquake ("бьет в пол молотом и полоской пошел урон типа землетрясение") and Heavy Hammer Melee!
            enemy.attackCycle = (enemy.attackCycle + 1) % 2;
            if (enemy.attackCycle === 0) {
              this.spawnEarthquakeLine(
                enemy.position,
                dirToPlayer,
                this.getScaledEnemyDamage(19)
              );
            } else {
              enemy.velocity.copy(dirToPlayer).multiplyScalar(9.5);
              if (isTargetingLocal && distToPlayer < 4.6) {
                this.damagePlayer(this.getScaledEnemyDamage(20), enemy);
              }
            }
          } else if (
            enemy.archetype === 'boss_worm_5_p1' ||
            enemy.archetype === 'boss_worm_5_p2_fire'
          ) {
            // Phase 1 Worm & Phase 2 Fire Worm:
            // Attack 0: Fire Pool on floor (burns 4s, ignites player 2s)
            // Attack 1: 3-Fireball Spit Volley ("вторая атака обычные огненные плевки по 3 шарика")
            enemy.attackCycle = (enemy.attackCycle + 1) % 2;
            if (enemy.attackCycle === 0) {
              this.spawnFirePool(
                new THREE.Vector3(aggroTargetX, 0, aggroTargetZ),
                this.getScaledEnemyDamage(14)
              );
            } else {
              const spitOrigin = _v1.copy(enemy.position).setY(2.2);
              for (const ang of [-0.22, 0, 0.22]) {
                const cosA = Math.cos(ang);
                const sinA = Math.sin(ang);
                const spreadDir = new THREE.Vector3(
                  dirToPlayer.x * cosA - dirToPlayer.z * sinA,
                  0,
                  dirToPlayer.x * sinA + dirToPlayer.z * cosA
                ).normalize();
                this.spawnSpellProjectile({
                  spellId: 'incendio',
                  casterId: 'enemy',
                  origin: spitOrigin.clone(),
                  direction: spreadDir,
                  damage: this.getScaledEnemyDamage(18),
                  qualityPercent: 95,
                  colorHex: 0xf97316,
                });
              }
            }
          } else if (
            enemy.archetype === 'boss_worm_5_p2_melee' ||
            enemy.archetype === 'boss_worm_5_p3_burrower'
          ) {
            // Phase 2 Melee Worm & Phase 3 Burrower Worm: fast boar-like melee rush ("в ближнем бою и он бьет быстро набегает как кабаны")!
            enemy.velocity.copy(dirToPlayer).multiplyScalar(14.0);
            if (isTargetingLocal && distToPlayer < 4.6) {
              const rushDmg = this.getScaledEnemyDamage(
                enemy.archetype === 'boss_worm_5_p2_melee' ? 20 : 15
              );
              this.damagePlayer(rushDmg);
            }
          } else if (enemy.archetype === 'boss_worm_5_p3_fire_bomber') {
            // Phase 3 Fire Bomber Worm: crawls close & explodes in a fiery burst + shoots fireballs ("подползает и взрывается и стреляет шариками")!
            if (distToPlayer <= 5.2) {
              this.spawnParticles(_v1.copy(enemy.position).setY(1.2), 0xf97316, 32, 7.5);
              audioEngine.playHeavyImpact(false);
              if (isTargetingLocal) {
                const expDmg = this.getScaledEnemyDamage(20);
                this.damagePlayer(expDmg);
                this.playerBurnTimer = Math.max(this.playerBurnTimer, 2.0);
                this.lastCastBanner = {
                  spellName: `💥 Взрыв Огненного Червя! -${expDmg} ОЗ + горение 2с!`,
                  qualityPercent: 100,
                  damage: expDmg,
                  detail: '',
                  color: '#f97316',
                  timestamp: performance.now(),
                };
              }
            }
            enemy.attackCycle = (enemy.attackCycle + 1) % 2;
            const spitOrigin = _v1.copy(enemy.position).setY(1.5);
            for (const ang of getEnemyTwoBallVolleyAngles(enemy.attackCycle, 0.2)) {
              const cosA = Math.cos(ang);
              const sinA = Math.sin(ang);
              const spreadDir = new THREE.Vector3(
                dirToPlayer.x * cosA - dirToPlayer.z * sinA,
                0,
                dirToPlayer.x * sinA + dirToPlayer.z * cosA
              ).normalize();
              this.spawnSpellProjectile({
                spellId: 'incendio',
                casterId: 'enemy',
                origin: spitOrigin.clone(),
                direction: spreadDir,
                damage: this.getScaledEnemyDamage(15),
                qualityPercent: 90,
                colorHex: 0xf97316,
              });
            }
          } else if (enemy.archetype === 'boss_worm_5_p3_fire_pool') {
            // Phase 3 Fire Pool Worm: throws burning fire puddles onto the floor ("кидает на пол огненные лужи которые так же горят")!
            this.spawnFirePool(
              new THREE.Vector3(aggroTargetX, 0, aggroTargetZ),
              this.getScaledEnemyDamage(13)
            );
          } else if (enemy.archetype === 'fire_demon') {
            // Stage 4 Fire Elemental alternates between Primary Attack (Moving Wall of Fire + 2s Burn)
            // and Alternative Attack (`Веер пламени`: 3-fireball fan volley)!
            enemy.attackCycle = (enemy.attackCycle + 1) % 2;
            const fireOrigin = _v1.copy(enemy.position).setY(1.15);
            if (enemy.attackCycle === 0) {
              this.spawnSpellProjectile({
                spellId: 'incendio',
                isFireWall: true,
                casterId: 'enemy',
                sourceEnemyId: enemy.id,
                origin: fireOrigin,
                direction: dirToPlayer,
                damage: this.getScaledEnemyDamage(18),
                qualityPercent: 95,
                colorHex: 0xf97316,
              });
            } else {
              const fanAngles = [-0.22, 0, 0.22];
              for (const ang of fanAngles) {
                const cosA = Math.cos(ang);
                const sinA = Math.sin(ang);
                const spreadDir = new THREE.Vector3(
                  dirToPlayer.x * cosA - dirToPlayer.z * sinA,
                  0,
                  dirToPlayer.x * sinA + dirToPlayer.z * cosA
                ).normalize();
                this.spawnSpellProjectile({
                  spellId: 'incendio',
                  casterId: 'enemy',
                  sourceEnemyId: enemy.id,
                  origin: fireOrigin.clone(),
                  direction: spreadDir,
                  damage: this.getScaledEnemyDamage(15),
                  qualityPercent: 90,
                  colorHex: 0xfb923c,
                });
              }
            }
          } else if (enemy.archetype === 'water_monster') {
            // Stage 4 Water Elemental alternates between Primary Attack (5s Falling Ice Rain AoE)
            // and Alternative Attack (`Приливной залп льда`: 3-spear frost fan volley that slows player)!
            enemy.attackCycle = (enemy.attackCycle + 1) % 2;
            if (enemy.attackCycle === 0) {
              this.spawnIceRainZone(
                new THREE.Vector3(aggroTargetX, 0, aggroTargetZ),
                this.getScaledEnemyDamage(15)
              );
            } else {
              const iceOrigin = _v1.copy(enemy.position).setY(1.25);
              const frostAngles = [-0.18, 0, 0.18];
              for (const ang of frostAngles) {
                const cosA = Math.cos(ang);
                const sinA = Math.sin(ang);
                const spreadDir = new THREE.Vector3(
                  dirToPlayer.x * cosA - dirToPlayer.z * sinA,
                  0,
                  dirToPlayer.x * sinA + dirToPlayer.z * cosA
                ).normalize();
                this.spawnSpellProjectile({
                  spellId: 'glacius',
                  casterId: 'enemy',
                  sourceEnemyId: enemy.id,
                  origin: iceOrigin.clone(),
                  direction: spreadDir,
                  damage: this.getScaledEnemyDamage(14),
                  qualityPercent: 92,
                  colorHex: 0x38bdf8,
                });
              }
            }
          } else if (enemy.archetype === 'stone_crusher') {
            // Stage 4 Earth Elemental (`Каменный Крушитель`): melee slam + ground shockwave (no mage orbs — uses Giant Homing Rolling Boulder + 7s Bull Charge!)
            enemy.velocity.copy(dirToPlayer).multiplyScalar(8.5);
            this.spawnParticles(_v1.copy(enemy.position).setY(0.3), 0xd97706, 20, 6.2);
            if (isTargetingLocal && distToPlayer < 4.8) {
              this.damagePlayer(this.getScaledEnemyDamage(18), enemy);
            }
          } else if (enemy.archetype === 'boss_elemental_4') {
            enemy.attackCycle = (enemy.attackCycle + 1) % 4;
            const bossOrigin = _v1
              .copy(enemy.position)
              .setY(enemy.isFlying ? 1.35 : 1.25);
            if (enemy.attackCycle === 0) {
              this.spawnSpellProjectile({
                spellId: 'incendio',
                isFireWall: true,
                casterId: 'enemy',
                origin: bossOrigin,
                direction: dirToPlayer,
                damage: this.getScaledEnemyDamage(24),
                qualityPercent: 100,
                colorHex: 0xf97316,
              });
            } else if (enemy.attackCycle === 1) {
              this.spawnIceRainZone(
                new THREE.Vector3(aggroTargetX, 0, aggroTargetZ),
                this.getScaledEnemyDamage(18)
              );
            } else if (enemy.attackCycle === 2) {
              const fanAngles = [-0.32, -0.16, 0, 0.16, 0.32];
              fanAngles.forEach((ang, idx) => {
                const cosA = Math.cos(ang);
                const sinA = Math.sin(ang);
                const spreadDir = new THREE.Vector3(
                  dirToPlayer.x * cosA - dirToPlayer.z * sinA,
                  0,
                  dirToPlayer.x * sinA + dirToPlayer.z * cosA
                ).normalize();
                const isFireOrb = idx % 2 === 0;
                this.spawnSpellProjectile({
                  spellId: isFireOrb ? 'incendio' : 'glacius',
                  casterId: 'enemy',
                  origin: bossOrigin.clone(),
                  direction: spreadDir,
                  damage: this.getScaledEnemyDamage(19),
                  qualityPercent: 100,
                  colorHex: isFireOrb ? 0xf97316 : 0x38bdf8,
                });
              });
            } else {
              const boulderAngles = [-0.24, 0, 0.24];
              for (const ang of boulderAngles) {
                const cosA = Math.cos(ang);
                const sinA = Math.sin(ang);
                const spreadDir = new THREE.Vector3(
                  dirToPlayer.x * cosA - dirToPlayer.z * sinA,
                  0,
                  dirToPlayer.x * sinA + dirToPlayer.z * cosA
                ).normalize();
                this.spawnSpellProjectile({
                  spellId: 'stupefy',
                  casterId: 'enemy',
                  origin: bossOrigin.clone(),
                  direction: spreadDir,
                  damage: this.getScaledEnemyDamage(21),
                  qualityPercent: 100,
                  colorHex: 0xf59e0b,
                });
              }
            }
          } else if (enemy.archetype === 'boss_mage_3') {
            enemy.attackCycle = (enemy.attackCycle + 1) % 2;
            const angles = enemy.enragedPhase2
              ? [-0.32, -0.16, 0, 0.16, 0.32]
              : enemy.attackCycle % 2 === 0
              ? [-0.26, 0, 0.14, 0.28]
              : [-0.28, -0.14, 0, 0.26];
            for (const ang of angles) {
              const cosA = Math.cos(ang);
              const sinA = Math.sin(ang);
              const spreadDir = new THREE.Vector3(
                dirToPlayer.x * cosA - dirToPlayer.z * sinA,
                0,
                dirToPlayer.x * sinA + dirToPlayer.z * cosA
              ).normalize();
              this.spawnSpellProjectile({
                spellId: 'glacius',
                casterId: 'enemy',
                origin: _v1.copy(enemy.position).setY(2.5),
                direction: spreadDir,
                damage: this.getScaledEnemyDamage(25),
                qualityPercent: 100,
                colorHex: enemy.enragedPhase2 ? 0xef4444 : 0x38bdf8,
              });
            }
          } else if (enemy.archetype === 'boss_mage_2') {
            const angles = [-0.22, 0, 0.22];
            for (const ang of angles) {
              const cosA = Math.cos(ang);
              const sinA = Math.sin(ang);
              const spreadDir = new THREE.Vector3(
                dirToPlayer.x * cosA - dirToPlayer.z * sinA,
                0,
                dirToPlayer.x * sinA + dirToPlayer.z * cosA
              ).normalize();
              this.spawnSpellProjectile({
                spellId: 'expelliarmus',
                casterId: 'enemy',
                origin: _v1.copy(enemy.position).setY(2.4),
                direction: spreadDir,
                damage: this.getScaledEnemyDamage(22),
                qualityPercent: 100,
                colorHex: 0x9333ea,
              });
            }
          } else if (enemy.archetype === 'boss_mage_1') {
            this.spawnSpellProjectile({
              spellId: 'expelliarmus',
              casterId: 'enemy',
              origin: _v1.copy(enemy.position).setY(2.1),
              direction: dirToPlayer,
              damage: this.getScaledEnemyDamage(18),
              qualityPercent: 95,
              projectileScale: 4.0,
              colorHex: 0xef4444,
            });
          } else if (enemy.archetype === 'dark_kiter') {
            enemy.attackCycle = (enemy.attackCycle + 1) % 2;
            const stageNum = this.getEffectiveStage();
            const kiterAngles = getDarkKiterVolleyAngles(stageNum, enemy.attackCycle);
            for (const ang of kiterAngles) {
              const cosA = Math.cos(ang);
              const sinA = Math.sin(ang);
              const spreadDir = new THREE.Vector3(
                dirToPlayer.x * cosA - dirToPlayer.z * sinA,
                0,
                dirToPlayer.x * sinA + dirToPlayer.z * cosA
              ).normalize();
              this.spawnSpellProjectile({
                spellId: 'stupefy',
                casterId: 'enemy',
                sourceEnemyId: enemy.id,
                origin: _v1.copy(enemy.position).setY(1.4),
                direction: spreadDir,
                damage: this.getScaledEnemyDamage(12),
                qualityPercent: 80,
                colorHex: 0xef4444,
              });
            }
          } else if (enemy.archetype === 'frost_charger') {
            enemy.velocity.copy(dirToPlayer).multiplyScalar(12);
            if (isTargetingLocal && distToPlayer < 4.5) {
              this.damagePlayer(this.getScaledEnemyDamage(14), enemy);
            }
          } else if (enemy.archetype === 'wild_boar') {
            enemy.velocity.copy(dirToPlayer).multiplyScalar(11.5);
            if (isTargetingLocal && distToPlayer < WILD_BOAR_MELEE_RANGE) {
              const boarDmg = this.getScaledEnemyDamage(11);
              if (this.damagePlayer(boarDmg, enemy)) {
                this.playerSlowTimer = BOAR_SLOW_DURATION_SEC;
                this.lastCastBanner = {
                  spellName: `🐗 Удар Дикого Кабана! Замедление -${BOAR_SLOW_PERCENT}% на ${BOAR_SLOW_DURATION_SEC}с`,
                  qualityPercent: 100,
                  damage: boarDmg,
                  detail: '',
                  color: '#ea580c',
                  timestamp: performance.now(),
                };
              }
            }
          } else {
            if (isTargetingLocal && distToPlayer < 3.8) {
              this.damagePlayer(this.getScaledEnemyDamage(8), enemy);
            }
          }
        }
      } else if (enemy.state === 'attack') {
        enemy.stateTimer -= dt;
        if (enemy.stateTimer <= 0) {
          enemy.state = 'seek';
          const baseCadence =
            enemy.archetype === 'boss_mage_3'
              ? enemy.enragedPhase2
                ? 0.94
                : 1.35
              : enemy.archetype === 'boss_elemental_4' || isStage5WormBossArchetype(enemy.archetype)
              ? 1.15
              : enemy.archetype === 'wild_boar'
              ? WILD_BOAR_CADENCE_SEC
              : enemy.archetype === 'boss_mage_2'
              ? 1.5
              : enemy.archetype === 'boss_mage_1'
              ? 1.9
              : enemy.archetype === 'boss_totem'
              ? 2.2
              : enemy.archetype === 'water_monster'
              ? 2.8
              : enemy.archetype === 'fire_demon'
              ? 2.2
              : enemy.archetype === 'storm_harpy_shooter'
              ? 2.6
              : 2.0 + Math.random() * 1.1;
          const cadenceMult = getDiabloDifficultyMultipliers(
            this.getEffectiveDifficulty(),
            this.getEffectiveStage()
          ).attackCadenceMultiplier;
          enemy.stateTimer = baseCadence / cadenceMult;
          enemy.strafeDir *= -1;
        }
      }

      if (enemy.archetype !== 'boss_totem') {
        this.clampEnemyPositionToPlayableBounds(enemy.position);
      }
      enemy.mesh.position.copy(enemy.position);
      if ((enemy.levitateTimer ?? 0) > 0) {
        enemy.mesh.position.y = enemy.position.y + 1.35 + Math.sin(enemy.animPhase * 2) * 0.15;
      }
    }

    // Progressive 22-Wave (+ Endless Diablo+) Arena state machine
    if (this.mapMode === 'arena') {
      if (this.arenaPhase === 'combat') {
        let anyAlive = false;
        for (let i = 0; i < this.enemies.length; i++) {
          if (this.enemies[i].state !== 'ko') {
            anyAlive = true;
            break;
          }
        }
        if (!anyAlive) {
          this.arenaPhase = 'intermission';
          this.arenaIntermissionTimer = ARENA_INTERMISSION_SEC;
          audioEngine.playVictoryFanfare();
          this.lastCastBanner = {
            spellName:
              this.wave === ARENA_TOTAL_PROGRESSION_WAVES
                ? `🏆 ВСЕ ${ARENA_TOTAL_PROGRESSION_WAVES} ВОЛН АРЕНЫ ПРОЙДЕНЫ! Открыт бесконечный режим Кошмар+!`
                : `✅ Волна ${this.wave} зачищена! Передышка ${Math.round(ARENA_INTERMISSION_SEC)} сек.`,
            qualityPercent: 100,
            damage: 0,
            detail: '',
            color: '#22c55e',
            timestamp: performance.now(),
          };
          this.pushHudSnapshot();
        }
      } else if (this.arenaPhase === 'intermission') {
        const prevSec = Math.ceil(this.arenaIntermissionTimer);
        this.arenaIntermissionTimer = Math.max(0, this.arenaIntermissionTimer - dt);
        const nextSec = Math.ceil(this.arenaIntermissionTimer);
        if (this.arenaIntermissionTimer <= 0) {
          this.startNextArenaWave();
        } else if (nextSec !== prevSec) {
          this.pushHudSnapshot();
        }
      }
    }

    // 6. Update Projectiles & Collisions (Walls block all projectiles!)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.life -= dt;
      const prevX = proj.position.x;
      const prevZ = proj.position.z;
      proj.position.addScaledVector(proj.velocity, dt);
      proj.mesh.position.copy(proj.position);
      if (!proj.isFireWall && !proj.isArrow) {
        if (proj.mesh.userData?.isDirectionalProjectile) {
          if (proj.mesh.userData?.isSpinningDisc) {
            proj.mesh.rotateY(dt * 14);
          } else if (!proj.mesh.userData?.isFeather) {
            proj.mesh.rotateZ(dt * 4.5);
          }
        } else {
          proj.mesh.rotation.x += dt * 6;
          proj.mesh.rotation.y += dt * 8;
        }
      }

      if (proj.life <= 0) {
        this.removeAndDisposeProjectile(i);
        continue;
      }

      // Check if player projectile hits an Elemental Rune Button (before wall collision check so wall-mounted buttons can be hit!)
      if (proj.casterId === 'local' && this.runeButtons.length > 0) {
        let hitButton = false;
        for (const btn of this.runeButtons) {
          if (btn.activated) continue;
          const btnCenter = _v1.set(
            btn.position.x,
            btn.spec.mount === 'wall' ? btn.position.y : 0.7,
            btn.position.z
          );
          if (proj.position.distanceTo(btnCenter) < 1.45) {
            if (proj.spellId === btn.spec.requiredSpellId) {
              this.activateRuneButton(btn.id, false);
            } else {
              this.spawnParticles(proj.position, proj.color.getHex(), 14, 5);
              audioEngine.playHeavyImpact(false);
              this.lastCastBanner = {
                spellName: `🔒 Для этой кнопки нужна магия «${btn.spec.spellLabel}»!`,
                qualityPercent: 100,
                damage: 0,
                detail: '',
                color: btn.spec.colorHex,
                timestamp: performance.now(),
              };
            }
            hitButton = true;
            break;
          }
        }
        if (hitButton) {
          this.removeAndDisposeProjectile(i);
          continue;
        }
      }

      // Check if player offensive projectile hits an ambient huntable critter (BEFORE wall check so wall-mounted scarabs register cleanly!)
      if (proj.casterId === 'local' && proj.damage > 0 && this.ambientCritters.length > 0) {
        let hitCritter = false;
        for (const critter of this.ambientCritters) {
          if (!critter.alive) continue;
          const hitRadius =
            critter.kind === 'bird' ? AMBIENT_BIRD_HIT_RADIUS : AMBIENT_SCARAB_HIT_RADIUS;
          if (proj.position.distanceTo(critter.position) <= hitRadius) {
            this.killAmbientCritter(critter);
            hitCritter = true;
            break;
          }
        }
        if (hitCritter) {
          this.removeAndDisposeProjectile(i);
          continue;
        }
      }

      // Check if projectile hit any Labyrinth wall, closed Rune Gate, or player-built Wooden Wall!
      const activeWalls = this.getActiveLabyrinthWalls();
      if (
        activeWalls.length > 0 &&
        segmentHitsWall(
          prevX,
          prevZ,
          proj.position.x,
          proj.position.z,
          activeWalls,
          0.22
        )
      ) {
        if (proj.casterId === 'local' && proj.damage > 0) {
          this.spawnFloatingDamageNumber(proj.position, proj.damage, proj.color.getHex());
        }
        this.spawnParticles(proj.position, proj.color.getHex(), 10, 4);
        this.removeAndDisposeProjectile(i);
        continue;
      }

      let hit = false;

      if (proj.casterId === 'enemy') {
        const hitDistToPlayer = proj.isFireWall
          ? Math.hypot(
              proj.position.x - this.playerPos.x,
              proj.position.z - this.playerPos.z
            )
          : proj.position.distanceTo(this.camera.position);
        const hitThreshold = proj.isFireWall ? 2.15 : proj.isMudBall ? 1.85 : 1.25;

        if (
          this.heldProp &&
          proj.position.distanceTo(this.heldProp.mesh.position) <
            (proj.isFireWall ? 2.2 : proj.isMudBall ? 1.95 : 1.45)
        ) {
          this.spawnParticles(proj.position, 0x38bdf8, 14, 5);
          audioEngine.playHeavyImpact(false);
          this.damagePlayer(proj.damage, proj.sourceEnemyId);
          hit = true;
        } else if (hitDistToPlayer < hitThreshold) {
          if (this.damagePlayer(proj.damage, proj.sourceEnemyId)) {
            if (proj.isFireWall) {
              this.playerBurnTimer = 2.0;
              this.playerBurnTickAccum = 0;
              this.lastCastBanner = {
                spellName: `🔥 Огненная стена! -${proj.damage} ОЗ + горение 2 сек.`,
                qualityPercent: 100,
                damage: proj.damage,
                detail: '',
                color: '#f97316',
                timestamp: performance.now(),
              };
            } else if (proj.isMudBall) {
              this.playerSlowTimer = Math.max(this.playerSlowTimer, MUD_BALL_SLOW_DURATION_SEC);
              this.lastCastBanner = {
                spellName: `🟤 Гигантский ком грязи! -${proj.damage} ОЗ и замедление -30% на ${MUD_BALL_SLOW_DURATION_SEC}с!`,
                qualityPercent: 100,
                damage: proj.damage,
                detail: '',
                color: '#a16207',
                timestamp: performance.now(),
              };
            } else if (proj.spellId === 'glacius') {
              this.playerSlowTimer = Math.max(this.playerSlowTimer, 2.0);
            }
          }
          hit = true;
        }
      } else if (proj.casterId === 'local') {
        // Destructible Rolling Stone Boulders: [3] Expelliarmus / [4] Stupefy shatter in 1 hit; other spells deal HP damage
        for (let bIdx = this.rollingBoulders.length - 1; bIdx >= 0; bIdx--) {
          const boulder = this.rollingBoulders[bIdx];
          if (proj.position.distanceTo(boulder.position) < STONE_CRUSHER_BOULDER_HIT_RADIUS) {
            const instantBreak = isInstantBoulderShatterSpell(proj.spellId);
            const appliedDmg = instantBreak
              ? boulder.hp
              : Math.max(1, Math.round(proj.damage));
            boulder.hp = Math.max(0, boulder.hp - appliedDmg);
            this.spawnFloatingDamageNumber(
              _v1.copy(boulder.position).setY(boulder.position.y + 1.5),
              appliedDmg,
              instantBreak ? 0xfde047 : proj.color.getHex(),
              instantBreak
            );
            if (boulder.hp <= 0) {
              audioEngine.playHeavyImpact(true, proj.spellId);
              this.shatterRollingBoulder(bIdx, instantBreak ? 0xfde047 : proj.color.getHex());
            } else {
              audioEngine.playHeavyImpact(false, proj.spellId);
              this.spawnParticles(proj.position, 0xf97316, 12, 5.5);
            }
            hit = true;
            break;
          }
        }
        if (hit) {
          this.removeAndDisposeProjectile(i);
          continue;
        }
        const isLv6 = (proj.spellLevel ?? 1) >= 6;
        for (const enemy of this.enemies) {
          if (enemy.state === 'ko') continue;
          if (enemy.burrowTimer && enemy.burrowTimer > 0) continue; // Cannot hit Worm Boss or Mud Monster while burrowed underground!
          const hitRadius = enemy.isFlying
            ? 2.35
            : enemy.archetype === 'boss_worm_5_p1'
            ? 2.85
            : enemy.archetype === 'boss_worm_5_p2_fire' || enemy.archetype === 'boss_worm_5_p2_melee'
            ? 2.25
            : isStage5WormBossArchetype(enemy.archetype)
            ? 1.9
            : enemy.archetype === 'boss_elemental_4'
            ? 2.5
            : enemy.archetype === 'boss_mage_3'
            ? 2.35
            : enemy.archetype === 'boss_mage_2'
            ? 2.2
            : enemy.archetype === 'boss_mage_1'
            ? 1.9
            : enemy.archetype === 'stone_crusher' || enemy.archetype === 'cave_bear'
            ? 1.95
            : 1.55;
          const levitateLift = (enemy.levitateTimer ?? 0) > 0 ? 1.35 : 0;
          const enemyCenter = _v1
            .copy(enemy.position)
            .setY((enemy.isFlying ? enemy.position.y + 0.45 : 1.3) + levitateLift);
          if (proj.position.distanceTo(enemyCenter) < hitRadius) {
            const knockMult =
              proj.spellId === 'stupefy' && isLv6
                ? 18
                : proj.spellId === 'expelliarmus'
                ? isLv6
                  ? 15
                  : 10
                : 4;
            const knock =
              enemy.archetype === 'boss_totem' || isStage5WormBossArchetype(enemy.archetype)
                ? new THREE.Vector3()
                : proj.velocity.clone().normalize().multiplyScalar(knockMult);

            if (proj.spellId === 'stupefy') {
              enemy.stunTimer =
                enemy.archetype === 'boss_mage_1' ||
                enemy.archetype === 'boss_mage_2' ||
                enemy.archetype === 'boss_mage_3' ||
                enemy.archetype === 'boss_elemental_4' ||
                isStage5WormBossArchetype(enemy.archetype)
                  ? 1.2
                  : 2.6;
              enemy.state = 'seek';
            }
            if (proj.spellId === 'glacius') {
              enemy.freezeTimer = GLACIUS_SLOW_DURATION_SEC; // 3.0 seconds 30% slow!
              // Level 6 Glacius Awakening: Completely freezes the enemy in ice for 1.0 full second!
              if (isLv6) {
                enemy.stunTimer = Math.max(enemy.stunTimer, 1.0);
                enemy.state = 'seek';
                this.spawnParticles(enemyCenter, 0xe0f2fe, 24, 6.5);
              }
            }
            if (proj.spellId === 'wingardium') {
              enemy.levitateTimer = 3.0;
              this.spawnParticles(enemyCenter, 0x38bdf8, 22, 6.0);
            }
            if (proj.spellId === 'incendio' && isLv6) {
              // Level 6 Incendio Awakening: Explodes on impact in a 4.5m fiery AoE and ignites enemies for 3 seconds!
              enemy.burnTimer = 3.0;
              this.spawnParticles(enemyCenter, 0xf97316, 28, 7.5);
              for (const other of this.enemies) {
                if (other === enemy || other.state === 'ko') continue;
                const dOther = Math.hypot(
                  other.position.x - enemy.position.x,
                  other.position.z - enemy.position.z
                );
                if (dOther <= 4.5) {
                  other.burnTimer = 3.0;
                  this.damageEnemy(
                    other,
                    Math.max(1, Math.round(proj.damage * 0.45)),
                    new THREE.Vector3(),
                    0xf97316,
                    false,
                    'incendio'
                  );
                }
              }
            }
            if (proj.spellId === 'expelliarmus' && isLv6) {
              // Level 6 Expelliarmus Awakening: Chain lightning shockwave arcs to a nearby second enemy!
              for (const other of this.enemies) {
                if (other === enemy || other.state === 'ko') continue;
                const dOther = Math.hypot(
                  other.position.x - enemy.position.x,
                  other.position.z - enemy.position.z
                );
                if (dOther <= 7.5) {
                  this.spawnParticles(
                    _v2.copy(other.position).setY(1.2),
                    0xec4899,
                    18,
                    5.5
                  );
                  this.damageEnemy(
                    other,
                    Math.max(1, Math.round(proj.damage * 0.55)),
                    knock.clone().multiplyScalar(0.5),
                    0xec4899,
                    false,
                    'expelliarmus'
                  );
                  break;
                }
              }
            }

            this.damageEnemy(
              enemy,
              proj.damage,
              knock,
              proj.color.getHex(),
              false,
              proj.spellId,
              Boolean(proj.isPetAttack)
            );
            hit = true;
            break;
          }
        }

        if (!hit && this.callbacks.onMultiplayerHit) {
          for (const [remoteId, entry] of this.remoteMeshes.entries()) {
            const rCenter = _v1.set(entry.data.x, 1.1, entry.data.z);
            if (proj.position.distanceTo(rCenter) < 1.35) {
              this.spawnParticles(proj.position, proj.color.getHex(), 18, 6);
              audioEngine.playHeavyImpact(false);
              this.callbacks.onMultiplayerHit(remoteId, proj.damage);
              this.lastCastBanner = {
                spellName:
                  this.mapMode === 'labyrinth' && this.labyrinthMultiplayerMode === 'shared'
                    ? `⚠️ Осторожно! Попадание по союзнику «${entry.data.name}»: -${proj.damage} ОЗ`
                    : `⚔️ Попадание по магу «${entry.data.name}»: -${proj.damage} ОЗ`,
                qualityPercent: 100,
                damage: proj.damage,
                detail: '',
                color: '#f97316',
                timestamp: performance.now(),
              };
              hit = true;
              break;
            }
          }
        }

        // Check if Fire projectile (`incendio` / `Огонь`) hits an unlit Campfire to ignite it!
        if (!hit && proj.spellId === 'incendio') {
          for (const cf of this.campfires) {
            if (!cf.isLit) {
              const cfCenter = _v1.copy(cf.position).setY(0.5);
              if (proj.position.distanceTo(cfCenter) < 2.2) {
                this.igniteCampfire(cf);
                hit = true;
                break;
              }
            }
          }
        }

        if (!hit) {
          for (const prop of this.props) {
            if (prop.isHeld || prop.explodedTimer > 0) continue;
            const pCenter = _v1.copy(prop.mesh.position).setY(0.6);
            if (proj.position.distanceTo(pCenter) < 1.15) {
              const impulse = proj.velocity.clone().normalize().multiplyScalar(9);
              impulse.y = 4.2;
              prop.velocity.add(impulse);
              if (proj.casterId === 'local' && proj.damage > 0) {
                this.spawnFloatingDamageNumber(proj.position, proj.damage, proj.color.getHex());
              }
              this.spawnParticles(pCenter, proj.color.getHex(), 12, 4);
              hit = true;
              break;
            }
          }
        }
      }

      if (hit) {
        this.removeAndDisposeProjectile(i);
      }
    }
  }

  private findNearestAliveEnemy(
    from: THREE.Vector3,
    maxRange: number,
    canHitFlying = false
  ): EnemyActor | null {
    let best: EnemyActor | null = null;
    let bestDist = maxRange;
    for (const e of this.enemies) {
      if (e.state === 'ko') continue;
      if (e.burrowTimer && e.burrowTimer > 0) continue;
      if (e.isFlying && !canHitFlying) continue;
      const d = Math.hypot(e.position.x - from.x, e.position.z - from.z);
      if (d < bestDist) {
        if (
          this.mapMode === 'labyrinth' &&
          segmentHitsWall(from.x, from.z, e.position.x, e.position.z, this.labyrinthWalls, 0.15)
        ) {
          continue;
        }
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  private damageEnemy(
    enemy: EnemyActor,
    amount: number,
    knockback: THREE.Vector3,
    colorHex: number,
    fromRemote = false,
    spellId = 'incendio',
    isPetAttack = false,
    isDirectPlayerHit = true,
    isBurnTick = false
  ) {
    if (enemy.state === 'ko' || enemy.hp <= 0) return;
    // Worm Boss & Mud Monster cannot be hit while burrowed underground ("исчезает под текстуры его нельзя бить")!
    if (enemy.burrowTimer && enemy.burrowTimer > 0) return;
    if (enemy.state === 'idle') enemy.state = 'seek';

    const wasLevitating = (enemy.levitateTimer ?? 0) > 0;
    const comboResult = applyElementalSpellCombo({
      spellId,
      baseDamage: amount,
      freezeTimer: enemy.freezeTimer,
      stunTimer: enemy.stunTimer,
      levitateTimer: enemy.levitateTimer ?? 0,
      fromRemote,
      isPetAttack,
      isDirectPlayerHit,
    });
    amount = comboResult.damage;
    if (comboResult.consumeFreeze) {
      enemy.freezeTimer = 0;
    }
    if (comboResult.consumeLevitate) {
      enemy.levitateTimer = 0;
    }
    if (comboResult.consumeStun) {
      enemy.stunTimer = 0;
    }
    if (comboResult.burnSec > 0) {
      enemy.burnTimer = Math.max(enemy.burnTimer, comboResult.burnSec);
    }
    if (comboResult.addStunSec > 0) {
      enemy.stunTimer += comboResult.addStunSec;
    }
    if (comboResult.comboType) {
      const comboFxPos = _v1
        .copy(enemy.position)
        .setY((enemy.isFlying ? enemy.position.y + 0.45 : 1.25) + (wasLevitating ? 1.35 : 0));
      this.spawnParticles(comboFxPos, 0xfde047, 14, 7.2);
      this.spawnParticles(comboFxPos, 0x38bdf8, 10, 6.8);
      this.callbacks.onQuestEvent('stage0_combo_practice', 1);
    }

    // Stage 5 Skeleton Hammer & Shield takes almost no damage (85% reduction) while Shield Guard is active!
    if (enemy.archetype === 'skeleton_hammer_shield' && enemy.shieldGuardActive) {
      amount = Math.max(1, Math.round(amount * SKELETON_SHIELD_DAMAGE_MULTIPLIER));
      this.spawnParticles(_v1.copy(enemy.position).setY(1.2), 0x38bdf8, 8, 3.5);
    }

    const reconciled = reconcileSharedEnemyDamage(enemy.hp, enemy.maxHp, amount);
    enemy.hp = reconciled.nextHp;

    const dmgVal = Math.max(1, Math.round(amount));
    const isLargeEnemy =
      enemy.archetype === 'boss_mage_1' ||
      enemy.archetype === 'boss_mage_2' ||
      enemy.archetype === 'boss_mage_3' ||
      enemy.archetype === 'boss_elemental_4' ||
      isStage5WormBossArchetype(enemy.archetype);
    const dmgSpawnPos = _v1
      .copy(enemy.position)
      .setY(
        (enemy.isFlying ? enemy.position.y + 1.45 : isLargeEnemy ? 3.2 : 2.3) +
          (wasLevitating ? 1.0 : 0)
      );
    this.spawnFloatingDamageNumber(
      dmgSpawnPos,
      dmgVal,
      comboResult.comboType ? 0xfde047 : colorHex,
      spellId === 'arcane_sword' || Boolean(comboResult.comboType)
    );
    if (!fromRemote && !isPetAttack && isDirectPlayerHit && dmgVal > 0) {
      this.callbacks.onPlayerEnemyHit?.({
        enemyId: enemy.id,
        damage: dmgVal,
        spellId,
      });
    }

    // Check Stage 5 Worm Boss 3-Phase Splitting at <= 30% HP ("Фаза 2 - после 30% ХП -> 2x", "Фаза 3 - после 30% ХП среднего -> 4x")!
    let splitTriggered = false;
    const splitChildren = isStage5WormBossArchetype(enemy.archetype)
      ? getWormBossSplitChildren(enemy.archetype)
      : null;
    if (
      splitChildren &&
      splitChildren.length === 2 &&
      !enemy.hasSplitWorm &&
      enemy.hp <= enemy.maxHp * WORM_SPLIT_HP_RATIO
    ) {
      enemy.hasSplitWorm = true;
      enemy.hp = 0;
      splitTriggered = true;

      const basePos = enemy.position.clone();
      const offsets = [-2.6, 2.6];
      splitChildren.forEach((childArchetype, idx) => {
        const spawnX = basePos.x + offsets[idx];
        const spawnZ = basePos.z + (idx === 0 ? -1.2 : 1.2);
        const childPos = new THREE.Vector3(spawnX, 0, spawnZ);
        if (this.mapMode === 'labyrinth') {
          this.resolveLabyrinthCollisions(childPos, 0.85);
        }
        const childId = `${enemy.id}_split_${childArchetype}_${idx}`;
        const childWaveNum =
          this.mapMode === 'arena' ? this.getEffectiveStage() * 2 : this.labyrinthStage;
        const childActor = this.spawnSingleEnemy(
          childArchetype,
          childPos,
          this.enemies.length + idx,
          childWaveNum,
          childId
        );
        if (this.mapMode === 'arena' && this.arenaEndlessCycle > 0) {
          const endlessMult = 1 + this.arenaEndlessCycle * 0.15;
          childActor.baseMaxHp = Math.round(childActor.baseMaxHp * endlessMult);
          childActor.maxHp = Math.round(childActor.maxHp * endlessMult);
          childActor.hp = childActor.maxHp;
          this.drawEnemyHpBarCanvas(
            childActor.hpBarCanvas,
            childActor.hpBarTexture,
            formatEnemyDisplayName(childActor.name, childActor.shieldGuardActive),
            childActor.hp,
            childActor.maxHp,
            childActor.eliteAffix
          );
        }
        childActor.state = 'seek';
      });

      this.spawnParticles(_v1.copy(basePos).setY(1.8), 0xf97316, 42, 9.0);
      this.spawnParticles(_v1.copy(basePos).setY(1.8), 0xfacc15, 34, 8.0);
      audioEngine.playHeavyImpact(true);
      this.lastCastBanner = {
        spellName:
          enemy.archetype === 'boss_worm_5_p1'
            ? '🪱 БОСС ЧЕРВЬ (30% ОЗ) РАЗДЕЛИЛСЯ НА 2 СРЕДНИХ ЧЕРВЕЙ (ФАЗА 2)!'
            : '🪱 СРЕДНИЙ ЧЕРВЬ (30% ОЗ) РАЗДЕЛИЛСЯ НА 2 МАЛЫХ ЧЕРВЕЙ (ФАЗА 3)!',
        qualityPercent: 100,
        damage: amount,
        detail: '',
        color: '#f97316',
        timestamp: performance.now(),
      };
    }

    if (enemy.archetype !== 'boss_totem' && !isStage5WormBossArchetype(enemy.archetype)) {
      enemy.velocity.x += knockback.x * comboResult.knockbackMultiplier;
      enemy.velocity.z += knockback.z * comboResult.knockbackMultiplier;
    }
    enemy.hitFlashTimer = 0.06;
    this.drawEnemyHpBarCanvas(
      enemy.hpBarCanvas,
      enemy.hpBarTexture,
      formatEnemyDisplayName(enemy.name, enemy.shieldGuardActive),
      enemy.hp,
      enemy.maxHp,
      enemy.eliteAffix
    );

    // Broadcast shared enemy/boss hit to co-op partner in 'shared' Labyrinth mode!
    if (
      !fromRemote &&
      this.mapMode === 'labyrinth' &&
      this.labyrinthMultiplayerMode === 'shared' &&
      this.callbacks.onMultiplayerEnemyHit
    ) {
      this.callbacks.onMultiplayerEnemyHit({
        hitId: `ehit_${enemy.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        enemyId: enemy.id,
        stage: this.labyrinthStage,
        damage: Math.max(1, Math.round(amount)),
        maxHp: enemy.maxHp,
        x: Number(enemy.position.x.toFixed(2)),
        y: Number(enemy.position.y.toFixed(2)),
        z: Number(enemy.position.z.toFixed(2)),
        spellId,
        stunSec: Number(enemy.stunTimer.toFixed(2)),
        freezeSec: Number(enemy.freezeTimer.toFixed(2)),
      });
    }

    const isKill = reconciled.isFirstKill || splitTriggered;
    this.hitstopTimer = isPetAttack ? (isKill ? 0.04 : 0) : isKill ? 0.06 : 0.035;
    this.cameraTrauma = Math.min(
      1,
      this.cameraTrauma + (isPetAttack ? (isKill ? 0.12 : 0.02) : isKill ? 0.35 : 0.14)
    );
    this.spawnParticles(
      _v1.copy(enemy.position).setY(enemy.isFlying ? enemy.position.y + 0.45 : 1.2),
      colorHex,
      isKill ? 24 : isPetAttack ? 6 : 12,
      isKill ? 7 : 4.5
    );
    if (isPetAttack) {
      audioEngine.playPetImpact(isKill);
    } else if (isBurnTick || (!isDirectPlayerHit && spellId === 'incendio')) {
      audioEngine.playFireBurnTick();
    } else {
      audioEngine.playHeavyImpact(isKill, spellId);
    }

    if (isKill) {
      enemy.state = 'ko';
      enemy.koTimer = 0.42;
      this.killedEnemyIds.add(enemy.id);
      if (splitTriggered) {
        this.enemySyncAccum = 1.0;
      }
      this.callbacks.onCoopProgressMutated?.();
      if (enemy.eliteFxPivot) {
        enemy.eliteFxPivot.visible = false;
      }
      if (enemy.burrowWarningRing) {
        enemy.burrowWarningRing.visible = false;
      }
      const isBoss =
        enemy.archetype === 'boss_mage_1' ||
        enemy.archetype === 'boss_mage_2' ||
        enemy.archetype === 'boss_mage_3' ||
        enemy.archetype === 'boss_elemental_4' ||
        isStage5WormBossArchetype(enemy.archetype);
      this.score += isBoss ? 500 : enemy.isFlying ? 150 * this.wave : 100 * this.wave;
      this.bestScore = Math.max(this.bestScore, this.score);
      this.enemiesDefeated += 1;

      const isStage0Training = this.mapMode === 'labyrinth' && this.labyrinthStage === 0;
      const isBasicResourceLoot =
        enemy.lootId === 'rat_hair' ||
        enemy.lootId === 'ancient_wood' ||
        enemy.lootId === 'mandrake_root';
      if (
        !isStage0Training &&
        (!isBasicResourceLoot || Math.random() < BASIC_RESOURCE_MOB_DROP_CHANCE)
      ) {
        this.spawnLootDrop(enemy.position, enemy.lootId, enemy.archetype);
      }
      // Mutant Rats (`rat_swarmer`) also drop Raw Rat Meat (`rat_meat`) for cooking at the Campfire!
      if (enemy.archetype === 'rat_swarmer') {
        this.spawnLootDrop(
          _v2.copy(enemy.position).add(new THREE.Vector3(0.85, 0, 0.35)),
          'rat_meat'
        );
      }
      // Wild Boars (`wild_boar`) drop both Boar Tusk (`boar_tusk` for 4th/5th Staff) AND Raw Boar Meat (`boar_meat` for superior Boar Food)!
      if (!isStage0Training && enemy.archetype === 'wild_boar') {
        this.spawnLootDrop(
          _v2.copy(enemy.position).add(new THREE.Vector3(0.85, 0, 0.35)),
          'boar_meat'
        );
      }
      // Stage 5 Cave Bears (`cave_bear`) drop Bear Meat (`bear_meat`) + an extra Boar Tusk!
      if (!isStage0Training && enemy.archetype === 'cave_bear') {
        this.spawnLootDrop(
          _v2.copy(enemy.position).add(new THREE.Vector3(0.85, 0, 0.35)),
          'boar_tusk'
        );
      }
      // Stage 4 Water Monsters (`water_monster`) drop Water (`water_essence`) AND Raw Bat Meat (`bat_meat`) for Mana Food cooking!
      if (!isStage0Training && enemy.archetype === 'water_monster') {
        this.spawnLootDrop(
          _v2.copy(enemy.position).add(new THREE.Vector3(0.85, 0, -0.35)),
          'bat_meat'
        );
      }
      // Flying creatures (`sky_dive_gargoyle` & `storm_harpy_shooter`) also drop Raw Bat Meat (`bat_meat`) for cooking at the Campfire!
      if (!isStage0Training && enemy.isFlying && enemy.archetype !== 'boss_elemental_4') {
        this.spawnLootDrop(
          _v2.copy(enemy.position).add(new THREE.Vector3(-0.85, 0, 0.35)),
          'bat_meat'
        );
      }
      // Stage 4 Tri-Elemental Boss drops all 3 Elemental Essences!
      if (enemy.archetype === 'boss_elemental_4') {
        this.spawnLootDrop(
          _v2.copy(enemy.position).add(new THREE.Vector3(-1.1, 0, 0.4)),
          'water_essence'
        );
        this.spawnLootDrop(
          _v2.copy(enemy.position).add(new THREE.Vector3(1.1, 0, 0.4)),
          'earth_essence'
        );
      }
      if (isBoss) {
        this.spawnLootDrop(
          _v2.copy(enemy.position).add(new THREE.Vector3(1.2, 0, 0)),
          'dark_core_shard'
        );
      }
      // Post-death explosions (triggered once on first kill): Explosive Elites (4.8m, 55 base) & all Fire Demons (4.2m, 35 base)
      if (enemy.eliteAffix === 'explosive') {
        this.spawnDeathExplosion(
          enemy.position,
          ELITE_EXPLOSIVE_RADIUS_M,
          this.getScaledEnemyDamage(ELITE_EXPLOSIVE_DAMAGE),
          ELITE_EXPLOSIVE_DELAY_SEC
        );
      } else if (enemy.archetype === 'fire_demon') {
        this.spawnDeathExplosion(
          enemy.position,
          4.2,
          this.getScaledEnemyDamage(35),
          1.0
        );
      }
      if (enemy.isElite) {
        // Guaranteed Elite Reward: 35% stage-appropriate wearable artifact OR 65% rare/trophy upgrade reagent
        const effStage = this.getEffectiveStage();
        const stageForPool = (effStage === 0 ? 1 : effStage) as LabyrinthStageId;
        const stageChests = getLabyrinthChests(stageForPool);
        const stageArtifacts: ArtifactId[] = [];
        for (const ch of stageChests) {
          if (ch.artifactPool) {
            for (const artId of ch.artifactPool) {
              if (!stageArtifacts.includes(artId)) {
                stageArtifacts.push(artId);
              }
            }
          }
        }
        if (stageArtifacts.length > 0 && Math.random() < ELITE_ARTIFACT_DROP_CHANCE) {
          const pickedArt = stageArtifacts[Math.floor(Math.random() * stageArtifacts.length)];
          const eliteDropLabel = enemy.eliteAffix
            ? `[Элита] ${ELITE_AFFIX_DEFS[enemy.eliteAffix].prefix} ${enemy.name}`
            : enemy.name;
          this.callbacks.onEliteArtifactDrop?.(pickedArt, eliteDropLabel);
        } else {
          const rarePoolLen = RARE_UPGRADE_REAGENTS.length + TROPHY_UPGRADE_REAGENTS.length;
          const rIdx = Math.floor(Math.random() * rarePoolLen);
          const rareReagent =
            rIdx < RARE_UPGRADE_REAGENTS.length
              ? RARE_UPGRADE_REAGENTS[rIdx]
              : TROPHY_UPGRADE_REAGENTS[rIdx - RARE_UPGRADE_REAGENTS.length];
          this.spawnLootDrop(
            _v2.set(enemy.position.x + 0.9, 0, enemy.position.z - 0.6),
            rareReagent
          );
        }
      }

      // 10-step XP gradation across Maps 1..5 (Difficulty 1) and Maps 6..10 (Difficulty 2 / Diablo)!
      const xpReward = evaluateEnemyKillXp(
        enemy.archetype,
        this.getEffectiveStage(),
        this.getEffectiveDifficulty()
      );
      this.callbacks.onXpGain(xpReward);
      if (this.activeTamedPet) {
        this.activeTamedPet.petXp += isBoss ? 40 : 15;
      }
      this.callbacks.onQuestEvent('mob_kill', 1);
      if (isStage0Training) {
        if (enemy.stage0Phase === 1) {
          this.callbacks.onQuestEvent('stage0_kill_stationary', 1);
        } else if (enemy.stage0Phase === 2) {
          this.callbacks.onQuestEvent('stage0_kill_moving', 1);
        } else if (enemy.stage0Phase === 4) {
          this.callbacks.onQuestEvent('stage0_clear', 1);
        }
        this.stage0StepIndex += 1;
        this.spawnNextStage0Enemy();
      }
      if (enemy.archetype === 'wild_boar') {
        this.callbacks.onQuestEvent('kill_boar', 1);
      }
      if (
        enemy.archetype === 'fire_demon' ||
        enemy.archetype === 'water_monster' ||
        enemy.archetype === 'stone_crusher' ||
        enemy.archetype === 'boss_elemental_4'
      ) {
        this.callbacks.onQuestEvent('kill_elemental', 1);
      }
      if (
        enemy.archetype === 'mud_monster' ||
        enemy.archetype === 'cave_bear' ||
        enemy.archetype === 'skeleton_archer' ||
        enemy.archetype === 'skeleton_hammer_shield' ||
        this.getEffectiveStage() === 5
      ) {
        if (!isBoss) {
          this.callbacks.onQuestEvent('defeat_stage5_mob', 1);
        }
      }
      if (enemy.isFlying) {
        this.callbacks.onQuestEvent('kill_flying', 1);
      }
      if (isBoss && !splitTriggered) {
        this.callbacks.onQuestEvent('kill_boss', 1);
        if (enemy.archetype === 'boss_mage_1' || (this.mapMode === 'labyrinth' && this.labyrinthStage === 1)) {
          this.callbacks.onQuestEvent('defeat_boss_1', 1);
        } else if (enemy.archetype === 'boss_mage_2' || (this.mapMode === 'labyrinth' && this.labyrinthStage === 2)) {
          this.callbacks.onQuestEvent('defeat_boss_2', 1);
        } else if (enemy.archetype === 'boss_mage_3' || (this.mapMode === 'labyrinth' && this.labyrinthStage === 3)) {
          this.callbacks.onQuestEvent('defeat_boss_3', 1);
        } else if (enemy.archetype === 'boss_elemental_4' || (this.mapMode === 'labyrinth' && this.labyrinthStage === 4)) {
          this.callbacks.onQuestEvent('defeat_boss_4', 1);
        }
        if (
          this.mapMode === 'arena' &&
          this.arenaBossChestDroppedForWave !== this.wave &&
          (enemy.archetype === 'boss_mage_1' ||
            enemy.archetype === 'boss_mage_2' ||
            enemy.archetype === 'boss_mage_3' ||
            enemy.archetype === 'boss_elemental_4')
        ) {
          this.spawnArenaBossChest(enemy.position.x, enemy.position.z);
        }
        if (
          isStage5WormBossArchetype(enemy.archetype) &&
          isStageBossDefeated(this.enemies, 5)
        ) {
          this.callbacks.onQuestEvent('defeat_boss_5', 1);
          if (this.mapMode === 'arena' && this.arenaBossChestDroppedForWave !== this.wave) {
            this.spawnArenaBossChest(enemy.position.x, enemy.position.z);
          }
          if (this.getEffectiveDifficulty() >= 1) {
            this.callbacks.onWormBossDefeated?.();
          }
        }
      }
    }
  }

  private damagePlayer(amount: number, sourceEnemy?: EnemyActor | string): boolean {
    if (
      this.testInvulnerable ||
      this.dashInvulnTimer > 0 ||
      this.postReviveInvulnTimer > 0 ||
      this.isDowned
    ) {
      return false;
    }
    if (this.isSleepingOnBed) {
      this.isSleepingOnBed = false;
    }
    const artBonuses = getCombinedArtifactBonuses(this.equippedArtifacts);
    if (artBonuses.evasionPercent > 0 && Math.random() * 100 < artBonuses.evasionPercent) {
      this.spawnParticles(_v1.copy(this.playerPos).setY(1.2), 0x38bdf8, 18, 4.5);
      this.lastCastBanner = {
        spellName: `🛡️ Уклонение мантии (${artBonuses.evasionPercent}%)! Урон не прошёл!`,
        qualityPercent: 100,
        damage: 0,
        detail: '',
        color: '#38bdf8',
        timestamp: performance.now(),
      };
      return false;
    }

    if (artBonuses.damageReductionPercent > 0) {
      amount = Math.max(
        1,
        Math.round(amount * (1 - artBonuses.damageReductionPercent / 100))
      );
    }

    if (this.heldProp) {
      // Base shield held in hand gives 50% damage reduction (`SHIELD_BASE_DAMAGE_MULTIPLIER = 0.5`)!
      // At Level 6 Wingardium Awakening, shield absorbs 90% (0.10x damage taken).
      const dmgMult = this.activeWingardiumLevel >= 6 ? 0.10 : SHIELD_BASE_DAMAGE_MULTIPLIER;
      amount = Math.max(1, Math.round(amount * dmgMult));
    }
    this.tookDamageThisStage = true;
    this.hp = Math.max(0, this.hp - amount);
    this.cameraTrauma = Math.min(1, this.cameraTrauma + 0.42);
    audioEngine.playPlayerHurt(amount);

    // Vampiric Elite Mob affix: heals itself for 25% of damage dealt + red particle burst
    if (sourceEnemy && amount > 0) {
      const attacker =
        typeof sourceEnemy === 'string'
          ? this.enemies.find((e) => e.id === sourceEnemy)
          : sourceEnemy;
      if (
        attacker &&
        attacker.eliteAffix === 'vampiric' &&
        attacker.state !== 'ko' &&
        attacker.hp > 0
      ) {
        const vampHeal = Math.max(1, Math.round(amount * 0.25));
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + vampHeal);
        this.drawEnemyHpBarCanvas(
          attacker.hpBarCanvas,
          attacker.hpBarTexture,
          formatEnemyDisplayName(attacker.name, attacker.shieldGuardActive),
          attacker.hp,
          attacker.maxHp,
          attacker.eliteAffix
        );
        this.spawnParticles(_v1.copy(attacker.position).setY(1.3), 0xef4444, 12, 4.2);
      }
    }

    if (this.hp <= 0 && this.mode === 'playing') {
      this.handlePlayerLethalDamage();
    }
    return true;
  }

  private updateParticles(dt: number) {
    let anyUpdated = false;
    for (let i = 0; i < this.maxParticles; i++) {
      if (this.particleLife[i] > 0) {
        this.particleLife[i] -= dt;
        const i3 = i * 3;
        if (this.particleLife[i] <= 0) {
          _dummyObj.position.set(0, -100, 0);
          _dummyObj.scale.setScalar(0.001);
        } else {
          this.particleVel[i3 + 1] -= 9.8 * dt;
          this.particlePos[i3] += this.particleVel[i3] * dt;
          this.particlePos[i3 + 1] += this.particleVel[i3 + 1] * dt;
          this.particlePos[i3 + 2] += this.particleVel[i3 + 2] * dt;

          const ratio = this.particleLife[i] / (this.particleMaxLife[i] || 1);
          _dummyObj.position.set(
            this.particlePos[i3],
            this.particlePos[i3 + 1],
            this.particlePos[i3 + 2]
          );
          _dummyObj.scale.setScalar(this.particleScale[i] * ratio);
        }
        _dummyObj.updateMatrix();
        this.particleMesh.setMatrixAt(i, _dummyObj.matrix);
        anyUpdated = true;
      }
    }
    if (anyUpdated) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private clearFloatingDamageNumbers() {
    for (const entry of this.floatingDamageNumbers) {
      entry.active = false;
      entry.sprite.visible = false;
    }
  }

  private spawnFloatingDamageNumber(
    worldPos: THREE.Vector3,
    amount: number,
    colorHex: number,
    isSwordHit = false
  ) {
    let slot = this.floatingDamageNumbers.find((e) => !e.active);
    if (!slot) {
      if (this.floatingDamageNumbers.length < this.maxFloatingDamageNumbers) {
        const canvas = document.createElement('canvas');
        canvas.width = 160;
        canvas.height = 72;
        const ctx = canvas.getContext('2d')!;
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.SpriteMaterial({
          map: texture,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(material);
        sprite.renderOrder = 999;
        sprite.visible = false;
        this.scene.add(sprite);
        slot = {
          sprite,
          canvas,
          ctx,
          texture,
          material,
          active: false,
          age: 0,
          maxAge: 0.85,
          velocityY: 1.9,
          baseScaleX: 1.95,
          baseScaleY: 0.88,
        };
        this.floatingDamageNumbers.push(slot);
      } else {
        // Recycle the oldest active floating damage number
        slot = this.floatingDamageNumbers.reduce((oldest, curr) =>
          curr.age > oldest.age ? curr : oldest
        );
      }
    }

    const { ctx, canvas } = slot;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const hexStr = `#${new THREE.Color(colorHex).getHexString()}`;
    ctx.font = isSwordHit
      ? '900 38px "JetBrains Mono", monospace'
      : '800 34px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(9, 8, 13, 0.92)';
    const label = `-${Math.max(1, Math.round(amount))}`;
    ctx.strokeText(label, canvas.width / 2, canvas.height / 2);
    ctx.fillStyle = isSwordHit ? '#fde047' : hexStr;
    ctx.fillText(label, canvas.width / 2, canvas.height / 2);
    slot.texture.needsUpdate = true;

    const jitterX = (Math.random() - 0.5) * 0.9;
    const jitterZ = (Math.random() - 0.5) * 0.9;
    slot.sprite.position.set(worldPos.x + jitterX, worldPos.y, worldPos.z + jitterZ);
    slot.active = true;
    slot.age = 0;
    slot.maxAge = 0.85;
    slot.velocityY = 1.95;
    slot.baseScaleX = amount >= 80 ? 2.25 : 1.85;
    slot.baseScaleY = amount >= 80 ? 1.02 : 0.84;
    slot.material.opacity = 1;
    slot.sprite.scale.set(slot.baseScaleX, slot.baseScaleY, 1);
    slot.sprite.visible = true;
  }

  private spawnFloatingXpText(worldPos: THREE.Vector3, xpAmount: number) {
    let slot = this.floatingDamageNumbers.find((e) => !e.active);
    if (!slot) {
      if (this.floatingDamageNumbers.length < this.maxFloatingDamageNumbers) {
        const canvas = document.createElement('canvas');
        canvas.width = 160;
        canvas.height = 72;
        const ctx = canvas.getContext('2d')!;
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.SpriteMaterial({
          map: texture,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(material);
        sprite.renderOrder = 999;
        sprite.visible = false;
        this.scene.add(sprite);
        slot = {
          sprite,
          canvas,
          ctx,
          texture,
          material,
          active: false,
          age: 0,
          maxAge: 0.95,
          velocityY: 1.75,
          baseScaleX: 2.05,
          baseScaleY: 0.92,
        };
        this.floatingDamageNumbers.push(slot);
      } else {
        slot = this.floatingDamageNumbers.reduce((oldest, curr) =>
          curr.age > oldest.age ? curr : oldest
        );
      }
    }

    const { ctx, canvas } = slot;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '800 32px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(9, 8, 13, 0.92)';
    const label = `+${Math.max(1, Math.round(xpAmount))} XP`;
    ctx.strokeText(label, canvas.width / 2, canvas.height / 2);
    ctx.fillStyle = '#fde047';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2);
    slot.texture.needsUpdate = true;

    slot.sprite.position.set(worldPos.x, worldPos.y + 0.35, worldPos.z);
    slot.active = true;
    slot.age = 0;
    slot.maxAge = 0.95;
    slot.velocityY = 1.75;
    slot.baseScaleX = 2.05;
    slot.baseScaleY = 0.92;
    slot.material.opacity = 1;
    slot.sprite.scale.set(slot.baseScaleX, slot.baseScaleY, 1);
    slot.sprite.visible = true;
  }

  private updateFloatingDamageNumbers(dt: number) {
    for (const entry of this.floatingDamageNumbers) {
      if (!entry.active) continue;
      entry.age += dt;
      if (entry.age >= entry.maxAge) {
        entry.active = false;
        entry.sprite.visible = false;
        continue;
      }
      const progress = entry.age / entry.maxAge;
      entry.sprite.position.y += entry.velocityY * Math.max(0.25, 1 - progress * 0.65) * dt;
      const punch = entry.age < 0.12 ? 1 + (1 - entry.age / 0.12) * 0.25 : 1;
      entry.sprite.scale.set(entry.baseScaleX * punch, entry.baseScaleY * punch, 1);
      entry.material.opacity = progress > 0.45 ? Math.max(0, 1 - (progress - 0.45) / 0.55) : 1;
    }
  }

  private updateLabyrinthTorchLights(dt: number) {
    const maxLights =
      this.graphicsQuality === 'high' ? 6 : this.graphicsQuality === 'medium' ? 4 : 0;
    if (
      maxLights === 0 ||
      this.mapMode !== 'labyrinth' ||
      this.isCurrentDayStage() ||
      this.labyrinthTorchPositions.length === 0
    ) {
      for (const tl of this.torchLightPool) {
        if (tl.intensity !== 0) tl.intensity = 0;
      }
      return;
    }

    this.torchFlickerTime += dt;
    const refPos = this.mode === 'title' ? this.camera.position : this.playerPos;
    const maxDistSq = 42 * 42;

    const nearest: Array<{ distSq: number; x: number; y: number; z: number; phase: number }> = [];
    for (const t of this.labyrinthTorchPositions) {
      const dx = t.x - refPos.x;
      const dz = t.z - refPos.z;
      const distSq = dx * dx + dz * dz;
      if (distSq > maxDistSq) continue;
      if (nearest.length < maxLights) {
        nearest.push({ distSq, ...t });
        if (nearest.length === maxLights) {
          nearest.sort((a, b) => a.distSq - b.distSq);
        }
      } else if (distSq < nearest[maxLights - 1].distSq) {
        nearest[maxLights - 1] = { distSq, ...t };
        nearest.sort((a, b) => a.distSq - b.distSq);
      }
    }

    const baseIntensity = 12.5;
    for (let i = 0; i < this.torchLightPool.length; i++) {
      const light = this.torchLightPool[i];
      if (i < nearest.length) {
        const t = nearest[i];
        light.position.set(t.x, t.y, t.z);
        light.intensity =
          baseIntensity * (0.88 + 0.12 * Math.sin(this.torchFlickerTime * 7.5 + t.phase));
      } else {
        light.intensity = 0;
      }
    }
  }

  private getCampfireHudStatus(): 'none' | 'unlit_nearby' | 'lit_in_aura' | 'lit_nearby' {
    let status: 'none' | 'unlit_nearby' | 'lit_in_aura' | 'lit_nearby' = 'none';
    for (const cf of this.campfires) {
      const d = Math.hypot(cf.position.x - this.playerPos.x, cf.position.z - this.playerPos.z);
      if (cf.isLit) {
        if (d <= CAMPFIRE_HEAL_RADIUS) {
          return 'lit_in_aura';
        }
        if (d <= 8.5) {
          status = 'lit_nearby';
        }
      } else if (d <= 6.5 && status === 'none') {
        status = 'unlit_nearby';
      }
    }
    return status;
  }

  private getNearbyInteractPrompt(): string | null {
    if (this.isDowned) return null;
    const keyLbl = formatKeyCodeLabel(this.interactKeyCode);

    for (const entry of this.remoteMeshes.values()) {
      if (entry.data.isDowned) {
        const dAlly = Math.hypot(
          entry.data.x - this.playerPos.x,
          entry.data.z - this.playerPos.z
        );
        if (dAlly <= REVIVE_RADIUS_M) {
          return `[${keyLbl}] Удерживать 2.5с — Поднять союзника (${entry.data.name})`;
        }
      }
    }

    if (this.playerBed) {
      const dBed = Math.hypot(
        this.playerBed.position.x - this.playerPos.x,
        this.playerBed.position.z - this.playerPos.z
      );
      if (dBed <= BED_INTERACT_RADIUS) {
        return this.isSleepingOnBed
          ? `[${keyLbl}] Встать с кровати`
          : `[${keyLbl}] Поспать на кровати (+50% реген ОЗ/МП)`;
      }
    }

    for (const cf of this.campfires) {
      const d = Math.hypot(cf.position.x - this.playerPos.x, cf.position.z - this.playerPos.z);
      if (cf.isLit && d <= CAMPFIRE_HEAL_RADIUS + 0.6) {
        return `[${keyLbl}] Готовить у костра (Зелья и Мясные блюда)`;
      }
      if (!cf.isLit && d <= 5.0) {
        return `Костёр сложен — выстрелите заклинанием «Огонь» [1], чтобы зажечь!`;
      }
    }
    for (const chest of this.chests) {
      if (this.controlScheme === 'mobile') {
        if (!chest.looted && chest.position.distanceTo(this.playerPos) <= 4.8) {
          return `[${keyLbl}] Взять сундук: ${chest.spec.label}`;
        }
      } else {
        if (chest.opened && !chest.looted && chest.position.distanceTo(this.playerPos) <= 4.5) {
          return `[${keyLbl}] Взять добычу: ${chest.spec.label}`;
        }
        if (!chest.opened && chest.position.distanceTo(this.playerPos) <= 4.2) {
          return `[${keyLbl}] Открыть и осмотреть: ${chest.spec.label}`;
        }
      }
    }
    for (const animal of this.animals) {
      if (animal.position.distanceTo(this.playerPos) < 4.5) {
        if (!animal.isTamed) {
          return `[${keyLbl}] Приручить питомца: ${animal.name} (${animal.title}) — можно выбрать только 1`;
        }
      }
    }
    // Dropped loot items are vacuumed automatically on walk-over (< 1.45m) with zero interact overlay.
    for (const node of this.harvestNodes) {
      if (node.cooldown <= 0 && node.position.distanceTo(this.playerPos) < 4.5) {
        return `[${keyLbl}] Собрать: ${node.name} (${REAGENTS[node.reagentId].name})`;
      }
    }
    return null;
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  public pushHudSnapshot() {
    const activeGolem = this.props.find((p) => p.isPet);
    const totalLabyrinthSpan = Math.max(1, this.labyrinthStartZ - this.labyrinthGoalPos.z);
    const currentAdvanced = Math.max(0, this.labyrinthStartZ - this.playerPos.z);
    const labyrinthProgressPercent = Math.min(
      100,
      Math.max(0, Math.round((currentAdvanced / totalLabyrinthSpan) * 100))
    );
    const distanceToGoal = Math.round(this.playerPos.distanceTo(this.labyrinthGoalPos));

    const activeWormBosses = this.enemies.filter(
      (e) => e.state !== 'ko' && isStage5WormBossArchetype(e.archetype)
    );
    const activeBoss = this.enemies.find(
      (e) =>
        e.state !== 'ko' &&
        (e.archetype === 'boss_mage_1' ||
          e.archetype === 'boss_mage_2' ||
          e.archetype === 'boss_mage_3' ||
          e.archetype === 'boss_elemental_4')
    );
    const totemsAlive = this.enemies.filter(
      (e) => e.state !== 'ko' && e.archetype === 'boss_totem'
    ).length;

    let bossHudInfo: { name: string; hp: number; maxHp: number; totemsAlive: number } | null =
      null;
    if (activeWormBosses.length > 0) {
      // Only show the Boss HP bar once the player starts damaging the Worm Boss (or after it splits into Phase 2/3)!
      const hasStartedFightingWorm =
        activeWormBosses.length > 1 ||
        activeWormBosses.some((w) => w.hp < w.maxHp || w.archetype !== 'boss_worm_5_p1');
      if (hasStartedFightingWorm) {
        const totalWormHp = activeWormBosses.reduce((sum, w) => sum + Math.max(0, w.hp), 0);
        const totalWormMaxHp = activeWormBosses.reduce((sum, w) => sum + w.maxHp, 0);
        const label =
          activeWormBosses.length === 1
            ? activeWormBosses[0].name
            : `🪱 Древний Червь Катакомб (Частей: ${activeWormBosses.length})`;
        bossHudInfo = {
          name: label,
          hp: Math.round(totalWormHp),
          maxHp: Math.round(totalWormMaxHp),
          totemsAlive: 0,
        };
      }
    } else if (activeBoss && activeBoss.hp < activeBoss.maxHp) {
      bossHudInfo = {
        name: activeBoss.name,
        hp: Math.max(0, Math.round(activeBoss.hp)),
        maxHp: activeBoss.maxHp,
        totemsAlive,
      };
    }

    const previewChest = this.chests.find(
      (c) => c.opened && !c.looted && c.contents && c.position.distanceTo(this.playerPos) <= 4.5
    );

    this.callbacks.onHudUpdate({
      mapMode: this.mapMode,
      labyrinthMultiplayerMode: this.labyrinthMultiplayerMode,
      labyrinthStage: this.labyrinthStage,
      difficultyTier: this.difficultyTier,
      hp: Math.round(this.hp),
      maxHp: Math.round(this.maxHp),
      mp: Math.round(this.mp),
      maxMp: Math.round(this.maxMp),
      score: Math.round(this.score),
      bestScore: Math.round(this.bestScore),
      wave: this.wave,
      enemiesAlive: this.enemies.filter((e) => e.state !== 'ko').length,
      labyrinthProgressPercent,
      distanceToGoal,
      bossInfo: bossHudInfo,
      heldObjectName: this.heldProp ? this.heldProp.name : null,
      tamedPet: this.activeTamedPet
        ? {
            species: this.activeTamedPet.species,
            name: this.activeTamedPet.name,
            title: this.activeTamedPet.title,
            level: this.activeTamedPet.level,
            trainingStep: this.activeTamedPet.trainingStep,
            petXp: this.activeTamedPet.petXp,
            petNextXp: this.activeTamedPet.level * 180,
            scale: Number(this.activeTamedPet.scaleMultiplier.toFixed(2)),
            attackDamage: this.activeTamedPet.attackPower,
            engorgioTimeLeft: Number(this.activeTamedPet.engorgioTimer.toFixed(1)),
            passiveBonus: PET_CATALOG[this.activeTamedPet.species].passiveBonus,
          }
        : null,
      transfiguredPetName: activeGolem ? activeGolem.name : null,
      nearbyInteractPrompt: this.getNearbyInteractPrompt(),
      campfireStatus: this.getCampfireHudStatus(),
      campfireWallsCount:
        this.campfires.length > 0
          ? countWallsSurroundingCampfire(
              this.campfires[this.campfires.length - 1].position,
              this.builtWalls
            )
          : 0,
      campfireSheltered:
        this.campfires.length > 0
          ? isCampfireShelteredByWalls(
              this.campfires[this.campfires.length - 1].position,
              this.builtWalls
            )
          : false,
      builtWallsCount: this.builtWalls.length,
      maxBuiltWalls: MAX_BUILT_WALLS,
      aimedWallId: this.getAimedWoodenWall()?.wall.id ?? null,
      activeWallBuildCast: (() => {
        const buildingWall = this.builtWalls.find((w) => !w.isBuilt && w.buildRemainingSec > 0);
        return buildingWall
          ? {
              remainingSec: Number(buildingWall.buildRemainingSec.toFixed(1)),
              totalSec: buildingWall.totalBuildSec,
            }
          : null;
      })(),
      activeFoodBuff: this.activeFoodBuff ? { ...this.activeFoodBuff } : null,
      activeBatFoodBuff: this.activeBatFoodBuff ? { ...this.activeBatFoodBuff } : null,
      aimSurfaceTarget: this.getAimedSurfaceInfo().target,
      activeElementalAlly: this.activeElementalAlly
        ? {
            kind: this.activeElementalAlly.kind,
            name: this.activeElementalAlly.name,
            remainingSec: Math.ceil(this.activeElementalAlly.remainingSec),
            totalDurationSec: this.activeElementalAlly.totalDurationSec,
            attackDamage: this.activeElementalAlly.attackDamage,
          }
        : null,
      activeArcaneSword: this.activeArcaneSword
        ? {
            remainingSec: Number(this.activeArcaneSword.remainingSec.toFixed(1)),
            totalDurationSec: this.activeArcaneSword.totalDurationSec,
            damage: this.activeArcaneSword.damage,
            slashDamage: this.activeArcaneSword.slashDamage,
            level: this.activeArcaneSword.level,
            swingCooldown: Number(this.activeArcaneSword.swingCooldown.toFixed(2)),
            ignites: this.activeArcaneSword.ignites,
            ignitesOnHit: this.activeArcaneSword.ignitesOnHit,
            stuns: this.activeArcaneSword.stuns,
            stunsOnHitSec: this.activeArcaneSword.stunsOnHitSec,
            element: this.activeArcaneSword.element,
          }
        : null,
      playerFearTimeLeft: Number(this.playerFearTimer.toFixed(1)),
      respawnWeaknessTimeLeft: Number(this.respawnWeaknessTimer.toFixed(1)),
      dashCooldown: Number(this.dashCooldown.toFixed(1)),
      healFeedback: (() => {
        if (!this.lastHealFeedback) return null;
        const remainingMs = this.lastHealFeedback.expiresAtMs - performance.now();
        if (remainingMs <= 0) {
          this.lastHealFeedback = null;
          return null;
        }
        return {
          amount: this.lastHealFeedback.amount,
          prevHpRatio: this.lastHealFeedback.prevHpRatio,
          remainingMs: Math.round(remainingMs),
        };
      })(),
      hasBed: Boolean(this.playerBed),
      hasCampfire: this.campfires.length > 0,
      isSleepingOnBed: this.isSleepingOnBed,
      downedState: this.isDowned
        ? {
            remainingSec: Number(this.downedRemainingSec.toFixed(1)),
            totalSec: DOWNED_DURATION_SEC,
          }
        : null,
      reviveProgress:
        this.reviveHoldTargetId && this.reviveHoldProgress > 0
          ? {
              targetName:
                this.remoteMeshes.get(this.reviveHoldTargetId)?.data.name || 'Союзник',
              progress: Number(this.reviveHoldProgress.toFixed(2)),
              total: REVIVE_HOLD_DURATION_SEC,
            }
          : null,
      testInvulnerable: this.testInvulnerable,
      spellCooldowns: { ...this.spellCooldowns },
      openChestPreview:
        previewChest && previewChest.contents
          ? {
              chestId: previewChest.id,
              label: previewChest.spec.label,
              reagents: previewChest.contents.reagents,
              artifactId: previewChest.contents.artifactId,
            }
          : null,
      campfireTeleportCast: this.campfireTeleportChannel
        ? {
            active: true,
            remainingSec: Number(this.campfireTeleportChannel.remainingSec.toFixed(1)),
            totalSec: this.campfireTeleportChannel.totalSec,
            qualityPercent: this.campfireTeleportChannel.qualityPercent,
          }
        : null,
      stage0Tutorial:
        this.mapMode === 'labyrinth' && this.labyrinthStage === 0
          ? {
              stepIndex: this.stage0StepIndex,
              totalSteps: STAGE_0_TOTAL_ENEMIES,
              phase: (Math.min(4, Math.floor(this.stage0StepIndex / 4) + 1) as 1 | 2 | 3 | 4),
              waitingForPrep: this.stage0PrepState.active && !this.stage0PrepState.completed,
              completed: this.stage0Completed,
              voiceCastDone: this.stage0VoiceCastDone,
              prepState: { ...this.stage0PrepState },
              activeBanner: this.stage0Completed
                ? this.stage0VoiceCastDone
                  ? '🌀 Уровень 0 пройден! Впереди открылся Портал на 1-й уровень Лабиринта — войдите в него!'
                  : '🎙️ Почти готово! Зажмите [R] (или 🎤) и произнесите любое заклинание голосом хотя бы 1 раз, чтобы открыть портал на 1-й уровень!'
                : this.stage0PrepState.active && !this.stage0PrepState.completed
                ? STAGE_0_PREP_BANNER
                : this.stage0StepIndex < 2
                ? '🎯 Этап 1/4: Неподвижные мишени! Враги стоят на месте — спокойно испытай свои заклинания на 4 монстрах по очереди!'
                : this.stage0StepIndex < 4
                ? '🎙️ Совет Арканума: Попробуй убить следующих врагов ГОЛОСОМ — зажми [R] и произнеси заклинание вслух (или нарисуй руну [ПКМ])!'
                : this.stage0StepIndex < 8
                ? '🏃 Этап 2/4: Живые мишени! Попробуй попади по врагам в движении — не спеши, они ещё не атакуют!'
                : this.stage0StepIndex < 12
                ? getStage0StepSpec(this.stage0StepIndex)?.phaseBanner || ''
                : '⚔️ Этап 4/4: Настоящий бой! Теперь враги могут бить тебя — укрывайся за стеной, уворачивайся и атакуй!',
            }
          : null,
      arenaState:
        this.mapMode === 'arena'
          ? (() => {
              const targetSpec = getArenaWaveSpec(
                this.arenaPhase === 'combat' ? Math.max(1, this.wave) : this.arenaNextWave
              );
              const targetDiff = resolveArenaEffectiveDifficulty(
                this.difficultyTier,
                targetSpec.baseDifficulty
              );
              return {
                phase: this.arenaPhase,
                currentWave: this.wave,
                nextWave: this.arenaNextWave,
                intermissionSec: Math.ceil(this.arenaIntermissionTimer),
                effectiveStage:
                  this.arenaPhase === 'combat'
                    ? this.arenaEffectiveStage
                    : targetSpec.effectiveStage,
                effectiveDifficulty:
                  this.arenaPhase === 'combat' ? this.arenaEffectiveDifficulty : targetDiff,
                nextWaveIsBoss: targetSpec.isBossWave,
                nextWaveTitle: targetSpec.title,
              };
            })()
          : null,
      lastCastBanner:
        this.lastCastBanner && performance.now() - this.lastCastBanner.timestamp < 2400
          ? this.lastCastBanner
          : null,
      radar: this.radarEnabled
        ? {
            mapMode: this.mapMode,
            stage: this.labyrinthStage,
            playerX: Number(this.playerPos.x.toFixed(2)),
            playerZ: Number(this.playerPos.z.toFixed(2)),
            playerYaw: Number(this.yaw.toFixed(3)),
            goalPortal:
              this.mapMode === 'labyrinth' &&
              (!this.finishPortalGroup || this.finishPortalGroup.visible)
                ? { x: this.labyrinthGoalPos.x, z: this.labyrinthGoalPos.z }
                : null,
            litCampfire: (() => {
              const lit = this.campfires.find((cf) => cf.isLit);
              return lit ? { x: lit.position.x, z: lit.position.z } : null;
            })(),
            unactivatedButtons: this.runeButtons
              .filter((b) => !b.activated)
              .map((b) => ({
                x: b.position.x,
                z: b.position.z,
                color: b.spec.colorHex || '#f97316',
              })),
            unopenedChests: this.chests
              .filter((c) => !c.opened)
              .map((c) => ({ x: c.position.x, z: c.position.z })),
            remotePlayers: Array.from(this.remoteMeshes.values()).map((entry) => ({
              x: entry.data.x,
              z: entry.data.z,
            })),
          }
        : null,
    });
  }

  private tick = () => {
    if (this.disposed) return;

    const nowMs = performance.now();
    const rawDt = this.lastTickTimeMs > 0 ? Math.max(0, (nowMs - this.lastTickTimeMs) / 1000) : 0.016;
    this.lastTickTimeMs = nowMs;
    const dt = Math.min(rawDt, 0.05);

    if (this.mode === 'title') {
      this.titlePanTime += dt * 0.28;
      if (this.mapMode === 'labyrinth') {
        this.camera.position.set(
          Math.sin(this.titlePanTime) * 16,
          6.5 + Math.sin(this.titlePanTime * 1.5) * 1.2,
          82 + Math.cos(this.titlePanTime) * 12
        );
        this.camera.lookAt(0, 1.5, 58);
      } else {
        const r = 21;
        this.camera.position.set(
          Math.sin(this.titlePanTime) * r,
          5.8 + Math.sin(this.titlePanTime * 1.7) * 1.1,
          Math.cos(this.titlePanTime) * r
        );
        this.camera.lookAt(0, 1.8, -4);
      }
      this.fpRig.visible = false;
      this.updateSkyEnvironment(dt);
      this.updateLabyrinthTorchLights(dt);
    } else if (this.mode === 'playing') {
      this.fpRig.visible = true;
      if (this.hitstopTimer > 0) {
        this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      } else {
        this.updateSimulation(dt);
      }
      this.updateParticles(dt);
      this.updateFloatingDamageNumbers(dt);
      this.updateLabyrinthTorchLights(dt);

      // Throttle HUD updates to ~10Hz
      this.hudSyncAccum += dt;
      if (this.hudSyncAccum >= 0.1) {
        this.hudSyncAccum = 0;
        this.pushHudSnapshot();
      }

      this.netSyncAccum += dt;
      if (this.netSyncAccum >= 0.12 && this.callbacks.onMultiplayerMove) {
        this.netSyncAccum = 0;
        this.callbacks.onMultiplayerMove({
          x: Number(this.playerPos.x.toFixed(2)),
          y: 0,
          z: Number(this.playerPos.z.toFixed(2)),
          rotY: Number(this.yaw.toFixed(2)),
          hp: Math.round(this.hp),
          maxHp: Math.round(this.maxHp),
          shieldActive: Boolean(this.heldProp),
          isDowned: this.isDowned,
        });
      }

      this.enemySyncAccum += dt;
      if (
        this.enemySyncAccum >= 0.28 &&
        this.mapMode === 'labyrinth' &&
        this.labyrinthMultiplayerMode === 'shared' &&
        this.isMultiplayerHost &&
        this.remoteMeshes.size > 0 &&
        this.callbacks.onMultiplayerEnemySync
      ) {
        this.enemySyncAccum = 0;
        const activeEnemies = this.enemies
          .filter((e) => e.state !== 'idle' || e.hp < e.maxHp || e.isElite || e.archetype.startsWith('boss_'))
          .map((e) => ({
            id: e.id,
            archetype: e.archetype,
            eliteAffix: e.eliteAffix,
            baseMaxHp: e.baseMaxHp,
            hp: Math.max(0, Math.round(e.hp)),
            maxHp: e.maxHp,
            x: Number(e.position.x.toFixed(2)),
            y: Number(e.position.y.toFixed(2)),
            z: Number(e.position.z.toFixed(2)),
            state: e.state,
            killed: e.state === 'ko' || e.hp <= 0,
            hasSplitWorm: Boolean(e.hasSplitWorm),
          }));
        if (activeEnemies.length > 0) {
          this.callbacks.onMultiplayerEnemySync({
            stage: this.labyrinthStage,
            enemies: activeEnemies,
          });
        }
      }
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.isCoopLiveOverlayOpen) {
      return;
    }
    if (
      document.activeElement &&
      (document.activeElement.tagName === 'INPUT' ||
        document.activeElement.tagName === 'TEXTAREA')
    ) {
      return;
    }
    if (!this.keysHeld.has(e.code)) {
      this.keysJustPressed.add(e.code);
    }
    this.keysHeld.add(e.code);
    if (
      this.mode === 'playing' &&
      this.isSleepingOnBed &&
      (e.code === 'KeyW' ||
        e.code === 'KeyA' ||
        e.code === 'KeyS' ||
        e.code === 'KeyD' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight')
    ) {
      this.isSleepingOnBed = false;
      this.pushHudSnapshot();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keysHeld.delete(e.code);
  };

  private onBlur = () => {
    this.keysHeld.clear();
    this.keysJustPressed.clear();
  };

  private onResize = () => {
    if (!this.container || this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('resize', this.onResize);
  }

  public dispose() {
    this.disposed = true;
    audioEngine.setCampfireLoop(false);
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('resize', this.onResize);
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      this.removeAndDisposeProjectile(i);
    }
    for (const boulder of this.rollingBoulders) {
      this.worldContentGroup.remove(boulder.mesh);
      this.disposeHierarchy(boulder.mesh);
    }
    this.rollingBoulders = [];
    this.disposeHierarchy(this.worldContentGroup);
    while (this.worldContentGroup.children.length > 0) {
      this.worldContentGroup.remove(this.worldContentGroup.children[0]);
    }
    for (const entry of this.floatingDamageNumbers) {
      this.scene.remove(entry.sprite);
      entry.texture.dispose();
      entry.material.dispose();
    }
    this.floatingDamageNumbers = [];
    for (const entry of this.remoteMeshes.values()) {
      this.scene.remove(entry.group);
      this.disposeHierarchy(entry.group);
    }
    this.remoteMeshes.clear();
    if (this.skyGroup) {
      this.scene.remove(this.skyGroup);
      this.disposeHierarchy(this.skyGroup);
      this.skyGroup = null;
    }
    this.celestialAnchor = null;
    this.driftingClouds = [];
    this.cloudSharedGeo?.dispose();
    this.cloudSharedGeo = null;
    this.cloudSharedMat?.dispose();
    this.cloudSharedMat = null;
    if (this.lootAssetCache) {
      disposeLootAssetCache(this.lootAssetCache);
      this.lootAssetCache = null;
    }
    if (this.critterAssetCache) {
      disposeCritterAssetCache(this.critterAssetCache);
      this.critterAssetCache = null;
    }
    this.ambientCritters = [];
    this.eliteExplosions = [];
    this.eliteRingGeo?.dispose();
    this.eliteRingGeo = null;
    if (this.eliteRingMats) {
      for (const k of ELITE_AFFIX_IDS) {
        this.eliteRingMats[k]?.dispose();
      }
      this.eliteRingMats = null;
    }
    this.eliteSwiftConeGeo?.dispose();
    this.eliteSwiftConeGeo = null;
    this.eliteSwiftMat?.dispose();
    this.eliteSwiftMat = null;
    this.eliteGemOctaGeo?.dispose();
    this.eliteGemOctaGeo = null;
    this.eliteVampiricMat?.dispose();
    this.eliteVampiricMat = null;
    this.eliteExplosiveMat?.dispose();
    this.eliteExplosiveMat = null;
    this.eliteStoneSlabGeo?.dispose();
    this.eliteStoneSlabGeo = null;
    this.eliteStoneMat?.dispose();
    this.eliteStoneMat = null;
    this.eliteExplosionRingGeo?.dispose();
    this.eliteExplosionRingGeo = null;
    this.eliteExplosionFillGeo?.dispose();
    this.eliteExplosionFillGeo = null;
    this.eliteExplosionRingMat?.dispose();
    this.eliteExplosionRingMat = null;
    this.eliteExplosionFillMat?.dispose();
    this.eliteExplosionFillMat = null;
    if (
      typeof window !== 'undefined' &&
      (window as unknown as { __arcaneEngine?: ArcaneWorldEngine }).__arcaneEngine === this
    ) {
      delete (window as unknown as { __arcaneEngine?: ArcaneWorldEngine }).__arcaneEngine;
    }
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}

/**
 * Builds the 3D body mesh for remote co-op / PvP wizards ONLY (never used for the local first-person player).
 * - `detailed === false` ('medium' / 'ultralow'): lightweight 5-mesh silhouette for maximum FPS.
 * - `detailed === true` ('high'): articulated low-poly faceted Heroic Allied Wizard (~650 triangles).
 * Orientation follows world3d yaw convention: -Z is forward, +X is character's right (wand/staff), -X is left (casting hand).
 */
export function buildRemoteWizardMesh(staffId: string, detailed: boolean): THREE.Group {
  const root = new THREE.Group();

  if (!detailed) {
    const robeMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.7,
      metalness: 0.2,
      flatShading: true,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      flatShading: true,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.3,
      metalness: 0.85,
      flatShading: true,
    });

    const body = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.9, 8), robeMat);
    body.position.y = 0.95;
    const mantle = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.48, 6), trimMat);
    mantle.position.y = 1.65;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), goldMat);
    head.position.y = 2.05;
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.06, 8), robeMat);
    hatBrim.position.y = 2.28;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.75, 8), robeMat);
    hat.position.y = 2.62;

    root.add(body, mantle, head, hatBrim, hat);
    return root;
  }

  // Detailed low-poly faceted Heroic Allied Wizard (< 800 triangles)
  const staffDef = EQUIPMENT_CATALOG[staffId as EquipmentId];
  const staffGemColor = staffDef?.gemColor || '#38bdf8';
  const staffWoodColor = staffDef?.primaryColor || '#78350f';

  const robeMat = new THREE.MeshStandardMaterial({
    color: 0x312e81,
    roughness: 0.78,
    metalness: 0.08,
    flatShading: true,
  });
  const innerRobeMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b4b,
    roughness: 0.85,
    metalness: 0.05,
    flatShading: true,
  });
  const mantleMat = new THREE.MeshStandardMaterial({
    color: 0x3730a3,
    roughness: 0.74,
    metalness: 0.1,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.25,
    roughness: 0.28,
    metalness: 0.82,
    flatShading: true,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.34,
    metalness: 0.78,
    flatShading: true,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x6b3e1e,
    roughness: 0.75,
    metalness: 0.08,
    flatShading: true,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x1e2028,
    roughness: 0.84,
    metalness: 0.12,
    flatShading: true,
  });
  const hoodMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.8,
    metalness: 0.12,
    flatShading: true,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xd6a584,
    roughness: 0.72,
    metalness: 0.04,
    flatShading: true,
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.9,
    roughness: 0.14,
    metalness: 0.2,
    flatShading: true,
  });
  const potionMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x991b1b,
    emissiveIntensity: 0.6,
    roughness: 0.18,
    metalness: 0.15,
    flatShading: true,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: staffWoodColor,
    roughness: 0.62,
    metalness: 0.12,
    flatShading: true,
  });
  const staffGemMat = new THREE.MeshStandardMaterial({
    color: staffGemColor,
    emissive: staffGemColor,
    emissiveIntensity: 1.85,
    roughness: 0.12,
    metalness: 0.2,
    flatShading: true,
  });

  // 1. Wide-stance dark boots & legs (grounded flush at y = 0)
  for (const side of [-1, 1]) {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.22, 0.4), bootMat);
    boot.position.set(side * 0.26, 0.11, -0.08);
    boot.rotation.y = -side * 0.18;
    root.add(boot);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.44, 6, 1, true), bootMat);
    shin.position.set(side * 0.25, 0.38, -0.02);
    root.add(shin);
  }

  // 2. Flared royal indigo-blue robe with gold bottom trim & flush front split panels
  const robeSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.6, 1.0, 8, 1, false), robeMat);
  robeSkirt.position.y = 0.68;
  root.add(robeSkirt);

  const robeGoldHem = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.625, 0.12, 8, 1, true), goldMat);
  robeGoldHem.position.y = 0.23;
  root.add(robeGoldHem);

  // Positive X rotation tilts top (+Z) inward toward waist and bottom (-Z) outward to hug the flared skirt!
  const innerFrontPanel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.94, 0.06), innerRobeMat);
  innerFrontPanel.position.set(0, 0.66, -0.455);
  innerFrontPanel.rotation.x = 0.23;
  root.add(innerFrontPanel);

  for (const side of [-1, 1]) {
    const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.96, 0.055), goldMat);
    frontTrim.position.set(side * 0.15, 0.66, -0.465);
    frontTrim.rotation.x = 0.23;
    root.add(frontTrim);
  }

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.33, 0.64, 6, 1, false), robeMat);
  torso.position.y = 1.46;
  root.add(torso);

  for (const side of [-1, 1]) {
    const chestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.54, 0.05), goldMat);
    chestTrim.position.set(side * 0.115, 1.47, -0.34);
    root.add(chestTrim);
  }

  // 3. Brown leather belt, glowing cyan rune buckle, tiny red potion vial (left hip) & pouch (right hip)
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.375, 0.385, 0.16, 8, 1, true), leatherMat);
  belt.position.y = 1.15;
  root.add(belt);

  const buckleFrame = new THREE.Mesh(new THREE.OctahedronGeometry(0.145, 0), steelMat);
  buckleFrame.scale.set(1.05, 1.15, 0.42);
  buckleFrame.position.set(0, 1.15, -0.39);
  root.add(buckleFrame);

  const buckleRune = new THREE.Mesh(new THREE.OctahedronGeometry(0.102, 0), cyanGlowMat);
  buckleRune.scale.set(0.95, 1.05, 0.48);
  buckleRune.position.set(0, 1.15, -0.415);
  root.add(buckleRune);

  const potionBulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.092, 0), potionMat);
  potionBulb.position.set(-0.42, 0.95, -0.1);
  root.add(potionBulb);

  const potionNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.08, 6, 1, true), steelMat);
  potionNeck.position.set(-0.42, 1.045, -0.1);
  root.add(potionNeck);

  const hipPouch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.17, 0.11), leatherMat);
  hipPouch.position.set(0.42, 0.97, -0.06);
  root.add(hipPouch);

  // 4. Layered shoulder mantle, open-front high collar, clasps & steel-grey pauldrons
  const mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.49, 0.28, 8, 1, false), mantleMat);
  mantle.position.y = 1.66;
  root.add(mantle);

  const mantleGoldTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.51, 0.05, 8, 1, true), goldMat);
  mantleGoldTrim.position.y = 1.53;
  root.add(mantleGoldTrim);

  // Open-front high collar arc (wraps back + sides of neck, leaving front -Z face unobstructed!)
  const highCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.26, 0.24, 7, 1, true, -Math.PI * 0.62, Math.PI * 1.24),
    mantleMat
  );
  highCollar.position.set(0, 1.88, 0.02);
  root.add(highCollar);

  for (const side of [-1, 1]) {
    const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), goldMat);
    clasp.position.set(side * 0.11, 1.74, -0.36);
    root.add(clasp);

    const pauldronTop = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.13, 0.34), steelMat);
    pauldronTop.position.set(side * 0.44, 1.78, 0);
    pauldronTop.rotation.z = -side * 0.32;
    root.add(pauldronTop);

    const pauldronLower = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.11, 0.29), steelMat);
    pauldronLower.position.set(side * 0.52, 1.66, 0);
    pauldronLower.rotation.z = -side * 0.52;
    root.add(pauldronLower);
  }

  // 5. Hooded head, glowing cyan eyes & pointed indigo wizard hat with wide brim and gold band
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.34, 6, 1, false), hoodMat);
  hood.position.set(0, 2.0, 0.05);
  hood.rotation.y = Math.PI / 6;
  root.add(hood);

  const face = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.29, 0.22), skinMat);
  face.position.set(0, 1.99, -0.095);
  root.add(face);

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.036, 0.03), cyanGlowMat);
    eye.position.set(side * 0.06, 2.06, -0.208);
    eye.rotation.z = side * 0.14;
    root.add(eye);
  }

  const hatBrim = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.14, 8), robeMat);
  hatBrim.position.y = 2.25;
  root.add(hatBrim);

  const hatBrimTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.69, 0.03, 8, 1, true), goldMat);
  hatBrimTrim.position.y = 2.19;
  root.add(hatBrimTrim);

  const hatGoldBand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 0.13, 8, 1, true), goldMat);
  hatGoldBand.position.y = 2.35;
  root.add(hatGoldBand);

  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.29, 6, 1, true), robeMat);
  hatCrown.position.set(0, 2.54, 0.03);
  hatCrown.rotation.x = 0.15;
  root.add(hatCrown);

  const hatTip = new THREE.Mesh(new THREE.ConeGeometry(0.155, 0.36, 6), robeMat);
  hatTip.position.set(0, 2.76, 0.16);
  hatTip.rotation.x = 0.68;
  root.add(hatTip);

  // 6. Left casting arm (-X) with steel wrist bracer & glowing cyan ring gem
  const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.33, 6, 1, true), robeMat);
  leftSleeve.position.set(-0.56, 1.48, -0.05);
  leftSleeve.rotation.z = -0.42;
  root.add(leftSleeve);

  const leftCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.122, 0.045, 6, 1, true), goldMat);
  leftCuff.position.set(-0.62, 1.35, -0.07);
  leftCuff.rotation.z = -0.38;
  root.add(leftCuff);

  const leftBracer = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.27, 6, 1, true), steelMat);
  leftBracer.position.set(-0.68, 1.22, -0.11);
  leftBracer.rotation.set(-0.25, 0, -0.3);
  root.add(leftBracer);

  const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 0.105), skinMat);
  leftHand.position.set(-0.74, 1.05, -0.16);
  root.add(leftHand);

  const leftRingGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), cyanGlowMat);
  leftRingGem.position.set(-0.74, 1.05, -0.22);
  root.add(leftRingGem);

  // 7. Right arm (+X) with steel wrist bracer & carved wooden wand/staff
  const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.33, 6, 1, true), robeMat);
  rightSleeve.position.set(0.56, 1.48, -0.06);
  rightSleeve.rotation.z = 0.38;
  root.add(rightSleeve);

  const rightCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.122, 0.045, 6, 1, true), goldMat);
  rightCuff.position.set(0.61, 1.36, -0.11);
  rightCuff.rotation.z = 0.32;
  root.add(rightCuff);

  const rightBracer = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.27, 6, 1, true), steelMat);
  rightBracer.position.set(0.65, 1.24, -0.2);
  rightBracer.rotation.set(-0.58, 0, 0.22);
  root.add(rightBracer);

  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), skinMat);
  rightHand.position.set(0.68, 1.14, -0.33);
  root.add(rightHand);

  const staffGroup = new THREE.Group();
  staffGroup.position.set(0.68, 1.14, -0.36);
  staffGroup.rotation.set(-0.18, 0, -0.08);

  const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.96, 6, 1, false), woodMat);
  staffShaft.position.y = 0.18;
  staffGroup.add(staffShaft);

  const staffPommel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.055, 6, 1, true), goldMat);
  staffPommel.position.y = -0.28;
  staffGroup.add(staffPommel);

  const staffGripBand = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.055, 6, 1, true), goldMat);
  staffGripBand.position.y = 0.2;
  staffGroup.add(staffGripBand);

  const staffSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.042, 0.075, 6, 1, true), goldMat);
  staffSocket.position.y = 0.65;
  staffGroup.add(staffSocket);

  const staffGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), staffGemMat);
  staffGem.name = 'staff_crystal_gem';
  staffGem.scale.set(0.85, 1.55, 0.85);
  staffGem.position.y = 0.81;
  staffGroup.add(staffGem);

  root.add(staffGroup);
  return root;
}

/**
 * Builds the giant rolling granite boulder for Stone Crusher (`stone_crusher`).
 * Radius is STONE_CRUSHER_BOULDER_RADIUS (1.45m, ~2x larger than the Mud Monster's mud ball)
 * with embedded glowing orange crack crystals so rolling motion reads clearly in motion.
 */
export function buildRollingBoulderMesh(): { group: THREE.Group; rollPivot: THREE.Group } {
  const group = new THREE.Group();
  group.name = 'stone_crusher_rolling_boulder';

  const rollPivot = new THREE.Group();
  rollPivot.name = 'boulder_roll_pivot';

  const graniteMat = new THREE.MeshStandardMaterial({
    color: 0x3f3f46,
    roughness: 0.92,
    metalness: 0.08,
    flatShading: true,
  });
  const crackCrystalMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 1.65,
    roughness: 0.25,
    metalness: 0.15,
    flatShading: true,
  });

  const core = new THREE.Mesh(
    new THREE.DodecahedronGeometry(STONE_CRUSHER_BOULDER_RADIUS, 1),
    graniteMat
  );
  core.name = 'boulder_granite_core';
  rollPivot.add(core);

  // Embedded glowing orange crack crystal ridges at 6 opposing axes so physical roll rotation is unmistakable
  const crystalDirs: Array<[number, number, number]> = [
    [1, 0.35, 0.2],
    [-1, -0.25, 0.35],
    [0.25, 1, -0.2],
    [-0.3, -1, 0.25],
    [0.2, -0.25, 1],
    [-0.25, 0.3, -1],
  ];
  const crystalGeo = new THREE.OctahedronGeometry(0.42, 0);
  for (let i = 0; i < crystalDirs.length; i++) {
    const [dx, dy, dz] = crystalDirs[i];
    const len = Math.hypot(dx, dy, dz) || 1;
    const nx = dx / len;
    const ny = dy / len;
    const nz = dz / len;
    const crystal = new THREE.Mesh(crystalGeo, crackCrystalMat);
    crystal.name = `boulder_crack_crystal_${i}`;
    crystal.scale.set(0.65, 1.45, 0.45);
    crystal.position.set(
      nx * (STONE_CRUSHER_BOULDER_RADIUS * 0.88),
      ny * (STONE_CRUSHER_BOULDER_RADIUS * 0.88),
      nz * (STONE_CRUSHER_BOULDER_RADIUS * 0.88)
    );
    crystal.lookAt(nx * 4, ny * 4, nz * 4);
    rollPivot.add(crystal);
  }

  group.add(rollPivot);
  return { group, rollPivot };
}

/**
 * Builds the curved translucent cyan-gold protective shield barrier mounted in front (+Z)
 * of Skeleton Hammer & Shield (`skeleton_hammer_shield`) while its Shield Guard is active.
 */
export function buildSkeletonShieldBarrierMesh(): THREE.Mesh {
  const barrierGeo = new THREE.CylinderGeometry(
    1.15,
    1.15,
    2.2,
    12,
    1,
    true,
    -Math.PI * 0.45,
    Math.PI * 0.9
  );
  const barrierMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.35,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
    roughness: 0.22,
    metalness: 0.15,
  });
  const barrierMesh = new THREE.Mesh(barrierGeo, barrierMat);
  barrierMesh.name = 'skeleton_shield_barrier';
  barrierMesh.position.set(0, 1.25, 0.12);

  const rimMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const rimGeo = new THREE.CylinderGeometry(
    1.17,
    1.17,
    0.08,
    12,
    1,
    true,
    -Math.PI * 0.45,
    Math.PI * 0.9
  );
  const topRim = new THREE.Mesh(rimGeo, rimMat);
  topRim.position.y = 1.06;
  const bottomRim = new THREE.Mesh(rimGeo, rimMat);
  bottomRim.position.y = -1.06;
  barrierMesh.add(topRim, bottomRim);

  barrierMesh.visible = false;
  return barrierMesh;
}

export interface AppliedEquipmentBonuses {
  staffId: EquipmentId;
  staffPowerBonus: number;
  gestureForgiveness: number;
  gemColor: string;
  artifacts: Partial<Record<ArtifactSlot, ArtifactId>>;
  bonusMaxHp: number;
  bonusMaxMp: number;
  spellDamageMultiplier: number;
  mpRegenBonus: number;
  moveSpeedBonusPercent: number;
  damageReductionPercent: number;
  evasionPercent: number;
  cooldownReductionSec: number;
  teleportRangeBonus: number;
}

/**
 * Validates a raw equipped gear map against EQUIPMENT_CATALOG & ARTIFACT_CATALOG
 * and computes all derived player bonuses deterministically.
 */
export function resolveEquippedGearSnapshot(
  equipped: Record<string, string | null> | null | undefined
): {
  cleanEquipped: Record<string, string | null>;
  bonuses: AppliedEquipmentBonuses;
} {
  const rawStaff = equipped?.staff;
  const staffId: EquipmentId =
    typeof rawStaff === 'string' && Object.prototype.hasOwnProperty.call(EQUIPMENT_CATALOG, rawStaff)
      ? (rawStaff as EquipmentId)
      : 'wand_ollivander';
  const staffDef = EQUIPMENT_CATALOG[staffId];

  const validSlots: ArtifactSlot[] = ['robe', 'gloves', 'ring', 'boots'];
  const artifacts: Partial<Record<ArtifactSlot, ArtifactId>> = {};
  const cleanEquipped: Record<string, string | null> = {
    staff: staffId,
    robe: null,
    gloves: null,
    ring: null,
    boots: null,
  };

  if (equipped && typeof equipped === 'object') {
    for (const slot of validSlots) {
      const rawId = equipped[slot];
      if (
        typeof rawId === 'string' &&
        Object.prototype.hasOwnProperty.call(ARTIFACT_CATALOG, rawId)
      ) {
        const artDef = ARTIFACT_CATALOG[rawId as ArtifactId];
        if (artDef && artDef.slot === slot) {
          artifacts[slot] = artDef.id;
          cleanEquipped[slot] = artDef.id;
        }
      }
    }
  }

  const artBonuses = getCombinedArtifactBonuses(artifacts);
  const spellDamageMultiplier = Number(
    (staffDef.powerBonus * (1 + artBonuses.spellDamageBonusPercent / 100)).toFixed(4)
  );

  return {
    cleanEquipped,
    bonuses: {
      staffId,
      staffPowerBonus: staffDef.powerBonus,
      gestureForgiveness: staffDef.gestureForgiveness,
      gemColor: staffDef.gemColor,
      artifacts,
      bonusMaxHp: artBonuses.bonusMaxHp,
      bonusMaxMp: artBonuses.bonusMaxMp,
      spellDamageMultiplier,
      mpRegenBonus: artBonuses.mpRegenBonus,
      moveSpeedBonusPercent: artBonuses.moveSpeedBonusPercent,
      damageReductionPercent: artBonuses.damageReductionPercent,
      evasionPercent: artBonuses.evasionPercent,
      cooldownReductionSec: artBonuses.cooldownReductionSec,
      teleportRangeBonus: artBonuses.teleportRangeBonus,
    },
  };
}

/**
 * Checks whether a world-space player position falls inside the continuous rectangular
 * Skeleton Hammer & Shield earthquake warning strip by transforming directly into the strip's
 * local space via `group.worldToLocal()`. Guarantees zero safe gaps between individual spikes.
 */
export function isPointInsideEarthquakeStrip(
  group: THREE.Group,
  worldPos: THREE.Vector3,
  length: number,
  stripWidth: number,
  scratchVec: THREE.Vector3
): boolean {
  group.updateMatrixWorld(false);
  const localP = scratchVec.copy(worldPos);
  group.worldToLocal(localP);
  return (
    localP.z >= -0.45 &&
    localP.z <= length + 0.45 &&
    Math.abs(localP.x) <= stripWidth * 0.5 + 0.55 &&
    worldPos.y < 3.2
  );
}

/**
 * Builds the forward (+Z) Earthquake Line telegraph strip and initially hidden rock spikes group
 * for Skeleton Hammer & Shield (`skeleton_hammer_shield`).
 * Uses `BoxGeometry(stripWidth, 0.06, length)` positioned at local `(0, 0.04, length / 2)`
 * so the warning road spans strictly `localX ∈ [-stripWidth/2, +stripWidth/2]` and `localZ ∈ [0, length]`.
 */
export function buildEarthquakeLineVisual(
  length: number,
  stripWidth: number
): { group: THREE.Group; stripMesh: THREE.Mesh; spikesGroup: THREE.Group } {
  const group = new THREE.Group();
  group.name = 'earthquake_line_group';

  const stripGeo = new THREE.BoxGeometry(stripWidth, 0.06, length);
  const stripMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const stripMesh = new THREE.Mesh(stripGeo, stripMat);
  stripMesh.name = 'earthquake_telegraph_strip';
  stripMesh.position.set(0, 0.04, length / 2);
  stripMesh.castShadow = false;
  stripMesh.receiveShadow = false;
  group.add(stripMesh);

  const spikesGroup = new THREE.Group();
  spikesGroup.name = 'earthquake_spikes_group';
  spikesGroup.visible = false;

  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x57534e,
    emissive: 0x7c2d12,
    emissiveIntensity: 0.45,
    roughness: 0.9,
    flatShading: true,
  });
  const spikeGeo = new THREE.ConeGeometry(0.28, 1.35, 5);
  const sideOffset = stripWidth * 0.32;
  const innerOffset = stripWidth * 0.18;
  let rowIdx = 0;
  for (let z = 0.6; z <= length - 0.3; z += 0.9, rowIdx++) {
    const offsets =
      rowIdx % 2 === 0 ? [-sideOffset, 0, sideOffset] : [-innerOffset, innerOffset];
    for (let j = 0; j < offsets.length; j++) {
      const spike = new THREE.Mesh(spikeGeo, rockMat);
      const scaleY = offsets[j] === 0 ? 1.12 : 0.92;
      spike.scale.set(1, scaleY, 1);
      spike.position.set(offsets[j], 0.675 * scaleY, z);
      spike.castShadow = false;
      spike.receiveShadow = false;
      spikesGroup.add(spike);
    }
  }
  group.add(spikesGroup);

  return { group, stripMesh, spikesGroup };
}

/**
 * Detects touch / coarse-pointer mobile devices (Android/iOS) so WebGL renderer settings
 * cap DPR and disable heavy shadow maps to prevent GPU thermal throttling.
 */
export function isMobileTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const touchPoints =
    typeof navigator !== 'undefined' && typeof navigator.maxTouchPoints === 'number'
      ? navigator.maxTouchPoints
      : 0;
  return coarsePointer || touchPoints > 0;
}

/**
 * Resolves WebGL renderer pixelRatio, shadowMap, and frustum settings for a given quality tier.
 * On mobile touch devices, 'high' caps pixelRatio at 1.35 and disables shadowMap to avoid Android GPU lag.
 */
export function computeRendererGraphicsConfig(
  quality: GraphicsQuality,
  dpr: number,
  isSoftwareGl: boolean,
  isMobile: boolean
): {
  pixelRatio: number;
  shadowsEnabled: boolean;
  cameraFar: number;
  imageRendering: 'auto' | 'pixelated';
} {
  if (quality === 'high') {
    return {
      pixelRatio: isSoftwareGl ? 1 : Math.min(dpr, isMobile ? 1.35 : 2),
      shadowsEnabled: !isSoftwareGl && !isMobile,
      cameraFar: 160,
      imageRendering: 'auto',
    };
  }
  if (quality === 'medium') {
    return {
      pixelRatio: Math.min(dpr, 0.85),
      shadowsEnabled: false,
      cameraFar: 78,
      imageRendering: 'auto',
    };
  }
  return {
    pixelRatio: 0.5,
    shadowsEnabled: false,
    cameraFar: 44,
    imageRendering: 'pixelated',
  };
}

// ============================================================================
// SUPER-LOW-POLY DROPPED LOOT GEOMETRY & MATERIAL CACHE (MAX FPS)
// ============================================================================

export type LootVisualKind =
  | 'ancient_wood'
  | 'mandrake_root'
  | 'bone'
  | 'ore'
  | 'crystal_shards'
  | 'wolf_fur'
  | 'beast_claw'
  | 'beast_meat'
  | 'bird_meat'
  | 'scarab_meat'
  | 'potion_red'
  | 'potion_blue'
  | 'potion_green'
  | 'gem';

export const LOOT_WALKOVER_PICKUP_RADIUS = 1.45;
export const LOOT_HOVER_AMPLITUDE = 0.04;
export const DROP_TARGET_DISTANCE_M = 2.4;
export const DROP_WALL_BUFFER_M = 0.55;
export const DROP_FLOOR_Y = 0.12;
export const DROP_LOCAL_PICKUP_LOCK_SEC = 2.5;

/**
 * Computes a wall-safe ground drop point along a horizontal look direction:
 * Steps in 8 increments from 0.3m to 2.4m checking segmentHitsWall and wall AABBs,
 * stops 0.55m in front of any encountered wall, resolves AABB overlap, and clamps y to 0.12.
 */
export function computeSafeGroundDropPosition(
  originX: number,
  originZ: number,
  dirX: number,
  dirZ: number,
  walls: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }>,
  arenaRadiusLimit?: number
): { x: number; y: number; z: number } {
  const len = Math.hypot(dirX, dirZ);
  const nx = len > 0.0001 ? dirX / len : 0;
  const nz = len > 0.0001 ? dirZ / len : -1;

  const steps = 8;
  const stepDist = DROP_TARGET_DISTANCE_M / steps; // 0.3m per step up to 2.4m
  let safeDist = 0;
  let prevX = originX;
  let prevZ = originZ;

  const isInsideWall = (px: number, pz: number, pad: number): boolean => {
    for (const w of walls) {
      if (px > w.minX - pad && px < w.maxX + pad && pz > w.minZ - pad && pz < w.maxZ + pad) {
        return true;
      }
    }
    return false;
  };

  for (let i = 1; i <= steps; i++) {
    const d = stepDist * i;
    const candX = originX + nx * d;
    const candZ = originZ + nz * d;
    const hitSegment = walls.length > 0 && segmentHitsWall(prevX, prevZ, candX, candZ, walls);
    const hitBox = walls.length > 0 && isInsideWall(candX, candZ, 0.15);
    if (hitSegment || hitBox) {
      // Refine exact hit distance between (d - stepDist) and d, then back off 0.55m from the wall
      let lo = d - stepDist;
      let hi = d;
      for (let b = 0; b < 5; b++) {
        const mid = (lo + hi) * 0.5;
        const mx = originX + nx * mid;
        const mz = originZ + nz * mid;
        if (segmentHitsWall(originX, originZ, mx, mz, walls) || isInsideWall(mx, mz, 0.05)) {
          hi = mid;
        } else {
          lo = mid;
        }
      }
      safeDist = Math.max(0, lo - DROP_WALL_BUFFER_M);
      break;
    }
    safeDist = d;
    prevX = candX;
    prevZ = candZ;
  }

  let outX = originX + nx * safeDist;
  let outZ = originZ + nz * safeDist;

  // Final AABB pushout pass with buffer
  for (const w of walls) {
    const minX = w.minX - DROP_WALL_BUFFER_M;
    const maxX = w.maxX + DROP_WALL_BUFFER_M;
    const minZ = w.minZ - DROP_WALL_BUFFER_M;
    const maxZ = w.maxZ + DROP_WALL_BUFFER_M;
    if (outX > minX && outX < maxX && outZ > minZ && outZ < maxZ) {
      const dLeft = Math.abs(outX - minX);
      const dRight = Math.abs(maxX - outX);
      const dTop = Math.abs(outZ - minZ);
      const dBottom = Math.abs(maxZ - outZ);
      const m = Math.min(dLeft, dRight, dTop, dBottom);
      if (m === dLeft) outX = minX;
      else if (m === dRight) outX = maxX;
      else if (m === dTop) outZ = minZ;
      else outZ = maxZ;
    }
  }

  if (typeof arenaRadiusLimit === 'number' && arenaRadiusLimit > 0) {
    const r = Math.hypot(outX, outZ);
    if (r > arenaRadiusLimit) {
      const s = arenaRadiusLimit / r;
      outX *= s;
      outZ *= s;
    }
  }

  return { x: outX, y: DROP_FLOOR_Y, z: outZ };
}

export function resolveLootVisualKind(itemId: string, sourceArchetype?: string): LootVisualKind {
  if (sourceArchetype === 'skeleton_archer' || sourceArchetype === 'skeleton_hammer_shield') {
    return 'bone';
  }
  switch (itemId) {
    case 'ancient_wood':
      return 'ancient_wood';
    case 'mandrake_root':
      return 'mandrake_root';
    case 'bone':
      return 'bone';
    case 'ore':
    case 'earth_essence':
    case 'gargoyle_heart':
      return 'ore';
    case 'crystal_shards':
    case 'dark_core_shard':
    case 'ice_dragon_scale':
    case 'harpy_feather':
      return 'crystal_shards';
    case 'wolf_fur':
    case 'bear_hide':
    case 'rat_hair':
      return 'wolf_fur';
    case 'beast_claw':
    case 'tusk':
    case 'boar_tusk':
      return 'beast_claw';
    case 'bird_meat':
      return 'bird_meat';
    case 'scarab_meat':
      return 'scarab_meat';
    case 'beast_meat':
    case 'rat_meat':
    case 'boar_meat':
    case 'bear_meat':
    case 'bat_meat':
      return 'beast_meat';
    case 'potion_red':
    case 'health_potion':
    case 'fire_essence':
      return 'potion_red';
    case 'potion_blue':
    case 'mana_potion':
    case 'water_essence':
      return 'potion_blue';
    case 'potion_green':
    case 'buff_potion':
      return 'potion_green';
    default:
      return 'gem';
  }
}

export function getLootVisualConfig(kind: LootVisualKind): { scale: number; groundY: number } {
  switch (kind) {
    case 'ancient_wood':
      return { scale: 1.05, groundY: 0.16 };
    case 'mandrake_root':
      return { scale: 1.0, groundY: 0.14 };
    case 'bone':
      return { scale: 1.05, groundY: 0.1 };
    case 'ore':
      return { scale: 1.05, groundY: 0.14 };
    case 'crystal_shards':
      return { scale: 1.12, groundY: 0.12 };
    case 'wolf_fur':
      return { scale: 1.0, groundY: 0.13 };
    case 'beast_claw':
      return { scale: 1.05, groundY: 0.1 };
    case 'beast_meat':
      return { scale: 1.05, groundY: 0.1 };
    case 'bird_meat':
      return { scale: 0.96, groundY: 0.12 };
    case 'scarab_meat':
      return { scale: 0.95, groundY: 0.12 };
    case 'potion_red':
    case 'potion_blue':
    case 'potion_green':
      return { scale: 1.05, groundY: 0.16 };
    case 'gem':
    default:
      return { scale: 0.85, groundY: 0.16 };
  }
}

export interface LootAssetCache {
  geometries: {
    // ancient_wood
    logTrunk: THREE.CylinderGeometry;
    logInnerEnd: THREE.CylinderGeometry;
    logDarkRing: THREE.CylinderGeometry;
    logBranchCyl: THREE.CylinderGeometry;
    logBranchBox: THREE.BoxGeometry;
    // mandrake_root
    rootBody: THREE.CylinderGeometry;
    rootLegLarge: THREE.CylinderGeometry;
    rootLegSmall: THREE.CylinderGeometry;
    rootStem: THREE.CylinderGeometry;
    rootLeaf: THREE.PlaneGeometry;
    // bone
    boneShaftLong: THREE.CylinderGeometry;
    boneShaftBox: THREE.BoxGeometry;
    boneCondyle: THREE.BoxGeometry;
    boneShard: THREE.BoxGeometry;
    // ore
    oreRock: THREE.DodecahedronGeometry;
    oreGlintDodeca: THREE.DodecahedronGeometry;
    oreGlintBox: THREE.BoxGeometry;
    // crystal_shards
    crystalTall: THREE.ConeGeometry;
    crystalMed: THREE.ConeGeometry;
    crystalSmall: THREE.ConeGeometry;
    crystalTiny: THREE.ConeGeometry;
    // wolf_fur / bear_hide
    furCore: THREE.DodecahedronGeometry;
    furCoilCenter: THREE.CylinderGeometry;
    furTuftBox: THREE.BoxGeometry;
    // beast_claw / tusk
    tuskBase: THREE.CylinderGeometry;
    tuskTip: THREE.ConeGeometry;
    // beast_meat
    meatSlabLarge: THREE.BoxGeometry;
    meatSlabSmall: THREE.BoxGeometry;
    meatMarble: THREE.BoxGeometry;
    meatBoneShaft: THREE.CylinderGeometry;
    meatBoneKnob: THREE.BoxGeometry;
    // bird_meat (drumstick) & scarab_meat (carapace)
    drumstickBulb: THREE.DodecahedronGeometry;
    drumstickTaper: THREE.ConeGeometry;
    scarabShell: THREE.DodecahedronGeometry;
    scarabRuneSpeck: THREE.BoxGeometry;
    // potions
    vialLiquid: THREE.CylinderGeometry;
    vialNeck: THREE.CylinderGeometry;
    vialCork: THREE.CylinderGeometry;
    // gem fallback
    gemOcta: THREE.OctahedronGeometry;
  };
  materials: {
    woodBark: THREE.MeshStandardMaterial;
    woodEndLight: THREE.MeshStandardMaterial;
    woodRingDark: THREE.MeshStandardMaterial;
    rootBrown: THREE.MeshStandardMaterial;
    rootDark: THREE.MeshStandardMaterial;
    leafGreen: THREE.MeshStandardMaterial;
    leafBright: THREE.MeshStandardMaterial;
    boneLight: THREE.MeshStandardMaterial;
    boneShade: THREE.MeshStandardMaterial;
    oreSlate: THREE.MeshStandardMaterial;
    oreDark: THREE.MeshStandardMaterial;
    oreGoldGlint: THREE.MeshStandardMaterial;
    crystalCyan: THREE.MeshStandardMaterial;
    crystalViolet: THREE.MeshStandardMaterial;
    furBrown: THREE.MeshStandardMaterial;
    furHighlight: THREE.MeshStandardMaterial;
    furDarkCoil: THREE.MeshStandardMaterial;
    tuskIvory: THREE.MeshStandardMaterial;
    tuskBaseCream: THREE.MeshStandardMaterial;
    meatCrimson: THREE.MeshStandardMaterial;
    meatDeep: THREE.MeshStandardMaterial;
    meatMarblePink: THREE.MeshStandardMaterial;
    drumstickRoast: THREE.MeshStandardMaterial;
    drumstickDark: THREE.MeshStandardMaterial;
    scarabChitin: THREE.MeshStandardMaterial;
    scarabChitinDark: THREE.MeshStandardMaterial;
    scarabRuneCyan: THREE.MeshBasicMaterial;
    potionRed: THREE.MeshBasicMaterial;
    potionBlue: THREE.MeshBasicMaterial;
    potionGreen: THREE.MeshBasicMaterial;
    potionGlass: THREE.MeshBasicMaterial;
    potionCork: THREE.MeshStandardMaterial;
  };
  gemMaterials: Map<string, THREE.MeshStandardMaterial>;
}

export function createLootAssetCache(): LootAssetCache {
  return {
    geometries: {
      logTrunk: new THREE.CylinderGeometry(0.18, 0.18, 0.58, 6),
      logInnerEnd: new THREE.CylinderGeometry(0.145, 0.145, 0.588, 6),
      logDarkRing: new THREE.CylinderGeometry(0.08, 0.08, 0.594, 6),
      logBranchCyl: new THREE.CylinderGeometry(0.036, 0.06, 0.22, 5),
      logBranchBox: new THREE.BoxGeometry(0.08, 0.13, 0.08),

      rootBody: new THREE.CylinderGeometry(0.1, 0.15, 0.34, 6),
      rootLegLarge: new THREE.CylinderGeometry(0.025, 0.052, 0.24, 5),
      rootLegSmall: new THREE.CylinderGeometry(0.018, 0.036, 0.18, 5),
      rootStem: new THREE.CylinderGeometry(0.024, 0.038, 0.14, 5),
      rootLeaf: new THREE.PlaneGeometry(0.24, 0.13),

      boneShaftLong: new THREE.CylinderGeometry(0.042, 0.048, 0.5, 5),
      boneShaftBox: new THREE.BoxGeometry(0.4, 0.068, 0.068),
      boneCondyle: new THREE.BoxGeometry(0.1, 0.078, 0.11),
      boneShard: new THREE.BoxGeometry(0.13, 0.05, 0.11),

      oreRock: new THREE.DodecahedronGeometry(0.24, 0),
      oreGlintDodeca: new THREE.DodecahedronGeometry(0.068, 0),
      oreGlintBox: new THREE.BoxGeometry(0.085, 0.07, 0.075),

      crystalTall: new THREE.ConeGeometry(0.095, 0.46, 5),
      crystalMed: new THREE.ConeGeometry(0.08, 0.36, 5),
      crystalSmall: new THREE.ConeGeometry(0.062, 0.26, 5),
      crystalTiny: new THREE.ConeGeometry(0.052, 0.2, 5),

      furCore: new THREE.DodecahedronGeometry(0.22, 0),
      furCoilCenter: new THREE.CylinderGeometry(0.068, 0.068, 0.16, 5),
      furTuftBox: new THREE.BoxGeometry(0.17, 0.1, 0.13),

      tuskBase: new THREE.CylinderGeometry(0.044, 0.082, 0.2, 5),
      tuskTip: new THREE.ConeGeometry(0.045, 0.22, 5),

      meatSlabLarge: new THREE.BoxGeometry(0.36, 0.11, 0.28),
      meatSlabSmall: new THREE.BoxGeometry(0.26, 0.105, 0.22),
      meatMarble: new THREE.BoxGeometry(0.17, 0.125, 0.055),
      meatBoneShaft: new THREE.CylinderGeometry(0.035, 0.035, 0.26, 5),
      meatBoneKnob: new THREE.BoxGeometry(0.075, 0.055, 0.095),

      drumstickBulb: new THREE.DodecahedronGeometry(0.14, 0),
      drumstickTaper: new THREE.ConeGeometry(0.105, 0.24, 5),
      scarabShell: new THREE.DodecahedronGeometry(0.18, 0),
      scarabRuneSpeck: new THREE.BoxGeometry(0.045, 0.025, 0.055),

      vialLiquid: new THREE.CylinderGeometry(0.12, 0.12, 0.32, 5),
      vialNeck: new THREE.CylinderGeometry(0.072, 0.132, 0.09, 5),
      vialCork: new THREE.CylinderGeometry(0.058, 0.046, 0.09, 5),

      gemOcta: new THREE.OctahedronGeometry(0.22, 0),
    },
    materials: {
      woodBark: new THREE.MeshStandardMaterial({
        color: 0x78350f,
        roughness: 0.9,
        metalness: 0.0,
        flatShading: true,
      }),
      woodEndLight: new THREE.MeshStandardMaterial({
        color: 0xc2783e,
        roughness: 0.85,
        metalness: 0.0,
        flatShading: true,
      }),
      woodRingDark: new THREE.MeshStandardMaterial({
        color: 0x451a03,
        roughness: 0.92,
        metalness: 0.0,
        flatShading: true,
      }),
      rootBrown: new THREE.MeshStandardMaterial({
        color: 0x854d0e,
        roughness: 0.88,
        metalness: 0.0,
        flatShading: true,
      }),
      rootDark: new THREE.MeshStandardMaterial({
        color: 0x5c3409,
        roughness: 0.92,
        metalness: 0.0,
        flatShading: true,
      }),
      leafGreen: new THREE.MeshStandardMaterial({
        color: 0x15803d,
        roughness: 0.68,
        metalness: 0.0,
        side: THREE.DoubleSide,
        flatShading: true,
      }),
      leafBright: new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        roughness: 0.62,
        metalness: 0.0,
        side: THREE.DoubleSide,
        flatShading: true,
      }),
      boneLight: new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.72,
        metalness: 0.0,
        flatShading: true,
      }),
      boneShade: new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.78,
        metalness: 0.0,
        flatShading: true,
      }),
      oreSlate: new THREE.MeshStandardMaterial({
        color: 0x475569,
        roughness: 0.84,
        metalness: 0.15,
        flatShading: true,
      }),
      oreDark: new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.88,
        metalness: 0.18,
        flatShading: true,
      }),
      oreGoldGlint: new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0x9a3412,
        emissiveIntensity: 0.35,
        roughness: 0.3,
        metalness: 0.7,
        flatShading: true,
      }),
      crystalCyan: new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.48,
        roughness: 0.22,
        metalness: 0.15,
        flatShading: true,
      }),
      crystalViolet: new THREE.MeshStandardMaterial({
        color: 0x8b5cf6,
        emissive: 0x6d28d9,
        emissiveIntensity: 0.48,
        roughness: 0.22,
        metalness: 0.15,
        flatShading: true,
      }),
      furBrown: new THREE.MeshStandardMaterial({
        color: 0x783b31,
        roughness: 0.92,
        metalness: 0.0,
        flatShading: true,
      }),
      furHighlight: new THREE.MeshStandardMaterial({
        color: 0x9c8273,
        roughness: 0.88,
        metalness: 0.0,
        flatShading: true,
      }),
      furDarkCoil: new THREE.MeshStandardMaterial({
        color: 0x3f1d17,
        roughness: 0.95,
        metalness: 0.0,
        flatShading: true,
      }),
      tuskIvory: new THREE.MeshStandardMaterial({
        color: 0xf1f5f9,
        roughness: 0.55,
        metalness: 0.05,
        flatShading: true,
      }),
      tuskBaseCream: new THREE.MeshStandardMaterial({
        color: 0xd6d3d1,
        roughness: 0.68,
        metalness: 0.0,
        flatShading: true,
      }),
      meatCrimson: new THREE.MeshStandardMaterial({
        color: 0xb91c1c,
        roughness: 0.62,
        metalness: 0.0,
        flatShading: true,
      }),
      meatDeep: new THREE.MeshStandardMaterial({
        color: 0x991b1b,
        roughness: 0.68,
        metalness: 0.0,
        flatShading: true,
      }),
      meatMarblePink: new THREE.MeshStandardMaterial({
        color: 0xfecaca,
        roughness: 0.55,
        metalness: 0.0,
        flatShading: true,
      }),
      drumstickRoast: new THREE.MeshStandardMaterial({
        color: 0xb45309,
        roughness: 0.65,
        metalness: 0.0,
        flatShading: true,
      }),
      drumstickDark: new THREE.MeshStandardMaterial({
        color: 0x9a3412,
        roughness: 0.72,
        metalness: 0.0,
        flatShading: true,
      }),
      scarabChitin: new THREE.MeshStandardMaterial({
        color: 0x312e4a,
        roughness: 0.42,
        metalness: 0.25,
        flatShading: true,
      }),
      scarabChitinDark: new THREE.MeshStandardMaterial({
        color: 0x1b162a,
        roughness: 0.5,
        metalness: 0.2,
        flatShading: true,
      }),
      scarabRuneCyan: new THREE.MeshBasicMaterial({ color: 0x2dd4bf }),
      potionRed: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
      potionBlue: new THREE.MeshBasicMaterial({ color: 0x3b82f6 }),
      potionGreen: new THREE.MeshBasicMaterial({ color: 0x22c55e }),
      potionGlass: new THREE.MeshBasicMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
      potionCork: new THREE.MeshStandardMaterial({
        color: 0x92400e,
        roughness: 0.9,
        metalness: 0.0,
        flatShading: true,
      }),
    },
    gemMaterials: new Map(),
  };
}

function makeCachedLootMesh(geo: THREE.BufferGeometry, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = false;
  m.receiveShadow = false;
  m.userData.sharedLootAsset = true;
  return m;
}

export function buildLowPolyLootMesh(
  cache: LootAssetCache,
  kind: LootVisualKind,
  fallbackColorHex = '#f59e0b'
): THREE.Group {
  const group = new THREE.Group();
  const g = cache.geometries;
  const mat = cache.materials;

  switch (kind) {
    case 'ancient_wood': {
      const trunk = makeCachedLootMesh(g.logTrunk, mat.woodBark);
      trunk.rotation.z = Math.PI / 2;
      const endLight = makeCachedLootMesh(g.logInnerEnd, mat.woodEndLight);
      endLight.rotation.z = Math.PI / 2;
      const darkRing = makeCachedLootMesh(g.logDarkRing, mat.woodRingDark);
      darkRing.rotation.z = Math.PI / 2;

      const branch1 = makeCachedLootMesh(g.logBranchCyl, mat.woodBark);
      branch1.position.set(-0.08, 0.14, 0.04);
      branch1.rotation.set(0.22, 0.1, 0.42);

      const branch2 = makeCachedLootMesh(g.logBranchBox, mat.woodBark);
      branch2.position.set(0.14, 0.06, -0.14);
      branch2.rotation.set(-0.68, 0.15, -0.32);

      group.add(trunk, endLight, darkRing, branch1, branch2);
      break;
    }

    case 'mandrake_root': {
      const body = makeCachedLootMesh(g.rootBody, mat.rootBrown);
      body.position.set(0, 0.05, 0);
      body.rotation.set(0.32, 0.2, 0.16);

      const leg1 = makeCachedLootMesh(g.rootLegLarge, mat.rootBrown);
      leg1.position.set(-0.11, -0.04, 0.09);
      leg1.rotation.set(0.95, 0.2, 0.55);

      const leg2 = makeCachedLootMesh(g.rootLegLarge, mat.rootDark);
      leg2.position.set(0.1, -0.05, 0.06);
      leg2.rotation.set(0.82, -0.3, -0.6);

      const leg3 = makeCachedLootMesh(g.rootLegSmall, mat.rootBrown);
      leg3.position.set(-0.04, -0.06, -0.11);
      leg3.rotation.set(-0.92, 0.1, 0.25);

      const leg4 = makeCachedLootMesh(g.rootLegSmall, mat.rootDark);
      leg4.position.set(0.14, -0.07, -0.04);
      leg4.rotation.set(-0.5, 0.4, -0.98);

      const stem = makeCachedLootMesh(g.rootStem, mat.leafGreen);
      stem.position.set(0.02, 0.2, -0.05);
      stem.rotation.set(-0.22, 0, -0.15);

      const leaf1 = makeCachedLootMesh(g.rootLeaf, mat.leafGreen);
      leaf1.position.set(-0.11, 0.27, -0.04);
      leaf1.rotation.set(-0.35, 0.35, 0.42);

      const leaf2 = makeCachedLootMesh(g.rootLeaf, mat.leafBright);
      leaf2.position.set(0.13, 0.24, -0.08);
      leaf2.rotation.set(-0.2, -0.45, -0.52);

      const leaf3 = makeCachedLootMesh(g.rootLeaf, mat.leafGreen);
      leaf3.position.set(0.02, 0.26, 0.07);
      leaf3.scale.setScalar(0.8);
      leaf3.rotation.set(0.55, 0.1, 0.12);

      group.add(body, leg1, leg2, leg3, leg4, stem, leaf1, leaf2, leaf3);
      break;
    }

    case 'bone': {
      // Main bone shaft + twin condyle ends
      const boneA = new THREE.Group();
      const shaftA = makeCachedLootMesh(g.boneShaftLong, mat.boneLight);
      shaftA.rotation.z = Math.PI / 2;
      const endA1 = makeCachedLootMesh(g.boneCondyle, mat.boneLight);
      endA1.position.set(-0.25, 0, 0.01);
      endA1.rotation.y = 0.25;
      const endA2 = makeCachedLootMesh(g.boneCondyle, mat.boneLight);
      endA2.position.set(0.25, 0, -0.01);
      endA2.rotation.y = -0.2;
      boneA.add(shaftA, endA1, endA2);
      boneA.position.set(0, 0.03, -0.04);
      boneA.rotation.y = 0.24;

      // Crossed secondary bone
      const boneB = new THREE.Group();
      const shaftB = makeCachedLootMesh(g.boneShaftBox, mat.boneShade);
      const endB1 = makeCachedLootMesh(g.boneCondyle, mat.boneShade);
      endB1.scale.setScalar(0.82);
      endB1.position.set(-0.2, 0, 0);
      const endB2 = makeCachedLootMesh(g.boneCondyle, mat.boneShade);
      endB2.scale.setScalar(0.82);
      endB2.position.set(0.2, 0, 0);
      boneB.add(shaftB, endB1, endB2);
      boneB.position.set(-0.04, -0.01, 0.12);
      boneB.rotation.set(0, -0.48, 0.08);

      // Broken jaw/bone fragment beside them
      const shard = makeCachedLootMesh(g.boneShard, mat.boneLight);
      shard.position.set(0.17, -0.01, 0.14);
      shard.rotation.set(0.1, 0.65, -0.08);

      group.add(boneA, boneB, shard);
      break;
    }

    case 'ore': {
      const rock1 = makeCachedLootMesh(g.oreRock, mat.oreSlate);
      rock1.position.set(-0.07, 0.04, -0.02);
      rock1.scale.set(1.1, 0.85, 0.96);
      rock1.rotation.set(0.2, 0.4, 0.15);

      const rock2 = makeCachedLootMesh(g.oreRock, mat.oreDark);
      rock2.position.set(0.15, -0.01, 0.08);
      rock2.scale.set(0.76, 0.68, 0.82);
      rock2.rotation.set(0.55, 1.1, 0.32);

      const glint1 = makeCachedLootMesh(g.oreGlintDodeca, mat.oreGoldGlint);
      glint1.position.set(-0.04, 0.19, 0.06);
      glint1.rotation.set(0.4, 0.8, 0.2);

      const glint2 = makeCachedLootMesh(g.oreGlintBox, mat.oreGoldGlint);
      glint2.position.set(-0.22, 0.07, 0.08);
      glint2.rotation.set(0.3, -0.5, 0.6);

      const glint3 = makeCachedLootMesh(g.oreGlintDodeca, mat.oreGoldGlint);
      glint3.position.set(0.18, 0.11, 0.13);
      glint3.scale.setScalar(0.85);

      const glint4 = makeCachedLootMesh(g.oreGlintBox, mat.oreGoldGlint);
      glint4.position.set(0.05, 0.09, -0.15);
      glint4.scale.setScalar(0.75);
      glint4.rotation.set(-0.4, 0.7, 0.3);

      group.add(rock1, rock2, glint1, glint2, glint3, glint4);
      break;
    }

    case 'crystal_shards': {
      const c1 = makeCachedLootMesh(g.crystalTall, mat.crystalCyan);
      c1.position.set(-0.05, 0.16, 0);
      c1.rotation.set(0.05, 0.2, 0.08);

      const c2 = makeCachedLootMesh(g.crystalMed, mat.crystalViolet);
      c2.position.set(0.13, 0.11, 0.05);
      c2.rotation.set(0.14, 0.6, -0.25);

      const c3 = makeCachedLootMesh(g.crystalSmall, mat.crystalCyan);
      c3.position.set(-0.17, 0.07, 0.08);
      c3.rotation.set(0.18, -0.4, 0.34);

      const c4 = makeCachedLootMesh(g.crystalTiny, mat.crystalViolet);
      c4.position.set(0.03, 0.04, 0.14);
      c4.rotation.set(0.34, 0.3, -0.12);

      group.add(c1, c2, c3, c4);
      break;
    }

    case 'wolf_fur': {
      const core = makeCachedLootMesh(g.furCore, mat.furBrown);
      core.scale.set(1.12, 0.62, 1.06);
      core.position.set(0, 0.01, 0);

      const coil = makeCachedLootMesh(g.furCoilCenter, mat.furDarkCoil);
      coil.position.set(0, 0.04, 0);
      coil.rotation.set(0.15, 0.3, 0.1);

      group.add(core, coil);
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const tuft = makeCachedLootMesh(
          g.furTuftBox,
          i % 2 === 0 ? mat.furBrown : mat.furHighlight
        );
        tuft.position.set(Math.cos(angle) * 0.17, 0.01 + (i % 2) * 0.02, Math.sin(angle) * 0.17);
        tuft.rotation.set(0.22 * Math.sin(angle), -angle + 0.45, 0.28 * Math.cos(angle));
        group.add(tuft);
      }
      break;
    }

    case 'beast_claw': {
      for (let idx = 0; idx < 2; idx++) {
        const claw = new THREE.Group();
        const base = makeCachedLootMesh(g.tuskBase, mat.tuskBaseCream);
        base.rotation.z = Math.PI / 2 - 0.18;
        base.position.set(-0.08, 0.02, 0);

        const tip = makeCachedLootMesh(g.tuskTip, mat.tuskIvory);
        tip.rotation.z = -Math.PI / 2 + 0.48;
        tip.position.set(0.09, -0.01, 0);

        claw.add(base, tip);
        claw.position.set(idx === 0 ? -0.11 : 0.11, 0.01, idx === 0 ? -0.04 : 0.06);
        claw.rotation.set(0.08, idx === 0 ? 0.55 : -0.35, 0);
        group.add(claw);
      }
      break;
    }

    case 'beast_meat': {
      const slab1 = makeCachedLootMesh(g.meatSlabLarge, mat.meatCrimson);
      slab1.position.set(-0.03, 0.01, 0);
      slab1.rotation.set(0.05, 0.18, -0.04);

      const slab2 = makeCachedLootMesh(g.meatSlabSmall, mat.meatDeep);
      slab2.position.set(-0.08, 0.03, 0.03);
      slab2.rotation.set(-0.04, -0.34, 0.06);

      const marble = makeCachedLootMesh(g.meatMarble, mat.meatMarblePink);
      marble.position.set(0.0, 0.02, 0.01);
      marble.rotation.set(0.05, 0.22, -0.04);

      const shaft = makeCachedLootMesh(g.meatBoneShaft, mat.tuskIvory);
      shaft.rotation.z = Math.PI / 2;
      shaft.position.set(0.22, 0.01, -0.02);

      const knob = makeCachedLootMesh(g.meatBoneKnob, mat.tuskIvory);
      knob.position.set(0.34, 0.01, -0.02);
      knob.rotation.y = 0.2;

      group.add(slab1, slab2, marble, shaft, knob);
      break;
    }

    case 'bird_meat': {
      // Small faceted red-brown drumstick resting on the ground
      const bulb = makeCachedLootMesh(g.drumstickBulb, mat.drumstickRoast);
      bulb.scale.set(1.18, 0.85, 0.92);
      bulb.position.set(-0.08, 0.02, 0);

      const taper = makeCachedLootMesh(g.drumstickTaper, mat.drumstickDark);
      taper.rotation.z = -Math.PI / 2;
      taper.position.set(0.08, 0.01, 0);

      const boneEnd = makeCachedLootMesh(g.meatBoneShaft, mat.tuskIvory);
      boneEnd.scale.set(0.75, 0.7, 0.75);
      boneEnd.rotation.z = Math.PI / 2;
      boneEnd.position.set(0.22, 0.0, 0);

      const knob = makeCachedLootMesh(g.meatBoneKnob, mat.tuskIvory);
      knob.scale.setScalar(0.8);
      knob.position.set(0.31, 0.0, 0);

      group.add(bulb, taper, boneEnd, knob);
      break;
    }

    case 'scarab_meat': {
      // Tiny dark purple-black faceted carapace with glowing cyan-emerald rune specks
      const shell = makeCachedLootMesh(g.scarabShell, mat.scarabChitin);
      shell.scale.set(0.95, 0.55, 1.32);
      shell.position.set(0, 0.02, 0);

      const pronotum = makeCachedLootMesh(g.scarabShell, mat.scarabChitinDark);
      pronotum.scale.set(0.76, 0.45, 0.58);
      pronotum.position.set(0, 0.01, -0.18);

      const runeL = makeCachedLootMesh(g.scarabRuneSpeck, mat.scarabRuneCyan);
      runeL.position.set(-0.06, 0.11, 0.04);
      runeL.rotation.y = 0.25;

      const runeR = makeCachedLootMesh(g.scarabRuneSpeck, mat.scarabRuneCyan);
      runeR.position.set(0.06, 0.11, 0.04);
      runeR.rotation.y = -0.25;

      group.add(shell, pronotum, runeL, runeR);
      break;
    }

    case 'potion_red':
    case 'potion_blue':
    case 'potion_green': {
      const liquidMat =
        kind === 'potion_red'
          ? mat.potionRed
          : kind === 'potion_blue'
          ? mat.potionBlue
          : mat.potionGreen;
      const body = makeCachedLootMesh(g.vialLiquid, liquidMat);
      body.position.set(0, 0.02, 0);

      const neck = makeCachedLootMesh(g.vialNeck, mat.potionGlass);
      neck.position.set(0, 0.21, 0);

      const cork = makeCachedLootMesh(g.vialCork, mat.potionCork);
      cork.position.set(0, 0.28, 0);

      // Slight jaunty tilt on floor
      group.rotation.z = 0.14;
      group.add(body, neck, cork);
      break;
    }

    case 'gem':
    default: {
      let gemMat = cache.gemMaterials.get(fallbackColorHex);
      if (!gemMat) {
        const col = new THREE.Color(fallbackColorHex);
        gemMat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.65,
          roughness: 0.25,
          flatShading: true,
        });
        cache.gemMaterials.set(fallbackColorHex, gemMat);
      }
      const gem = makeCachedLootMesh(g.gemOcta, gemMat);
      group.add(gem);
      break;
    }
  }

  return group;
}

export function disposeLootAssetCache(cache: LootAssetCache): void {
  for (const geo of Object.values(cache.geometries)) {
    geo.dispose();
  }
  for (const mat of Object.values(cache.materials)) {
    mat.dispose();
  }
  for (const gemMat of cache.gemMaterials.values()) {
    gemMat.dispose();
  }
  cache.gemMaterials.clear();
}

// ============================================================================
// DAY/NIGHT STAGE HELPER & AMBIENT HUNTABLE CRITTER CACHE (BIRDS & SCARABS)
// ============================================================================

export function isDaytimeStage(stageIndex: number): boolean {
  return stageIndex <= 2;
}

export const AMBIENT_CRITTER_XP_REWARD = 18;
export const AMBIENT_CRITTER_RESPAWN_SEC = 40.0;
export const AMBIENT_BIRD_HIT_RADIUS = 0.8;
export const AMBIENT_SCARAB_HIT_RADIUS = 0.75;
export const AMBIENT_BIRD_ZONE_COUNT = 3;
export const AMBIENT_SCARAB_ZONE_COUNT = 4;

export interface CritterAssetCache {
  geometries: {
    birdBody: THREE.DodecahedronGeometry;
    birdHead: THREE.DodecahedronGeometry;
    birdBeak: THREE.ConeGeometry;
    birdWingInner: THREE.BoxGeometry;
    birdWingTip: THREE.BoxGeometry;
    birdTail: THREE.BoxGeometry;
    birdEye: THREE.BoxGeometry;
    scarabElytra: THREE.DodecahedronGeometry;
    scarabPronotum: THREE.DodecahedronGeometry;
    scarabMandible: THREE.ConeGeometry;
    scarabLeg: THREE.BoxGeometry;
    scarabRune: THREE.BoxGeometry;
  };
  materials: {
    birdBrown: THREE.MeshStandardMaterial;
    birdBreast: THREE.MeshStandardMaterial;
    birdSkyBlue: THREE.MeshStandardMaterial;
    birdBeakGold: THREE.MeshStandardMaterial;
    birdEyeDark: THREE.MeshBasicMaterial;
    scarabShell: THREE.MeshStandardMaterial;
    scarabDark: THREE.MeshStandardMaterial;
    scarabRuneGlow: THREE.MeshBasicMaterial;
  };
}

export function createCritterAssetCache(): CritterAssetCache {
  return {
    geometries: {
      birdBody: new THREE.DodecahedronGeometry(0.32, 0),
      birdHead: new THREE.DodecahedronGeometry(0.21, 0),
      birdBeak: new THREE.ConeGeometry(0.065, 0.2, 4),
      birdWingInner: new THREE.BoxGeometry(0.46, 0.055, 0.26),
      birdWingTip: new THREE.BoxGeometry(0.38, 0.045, 0.22),
      birdTail: new THREE.BoxGeometry(0.26, 0.045, 0.36),
      birdEye: new THREE.BoxGeometry(0.045, 0.045, 0.045),

      scarabElytra: new THREE.DodecahedronGeometry(0.34, 0),
      scarabPronotum: new THREE.DodecahedronGeometry(0.24, 0),
      scarabMandible: new THREE.ConeGeometry(0.045, 0.22, 4),
      scarabLeg: new THREE.BoxGeometry(0.28, 0.055, 0.06),
      scarabRune: new THREE.BoxGeometry(0.055, 0.025, 0.075),
    },
    materials: {
      birdBrown: new THREE.MeshStandardMaterial({
        color: 0x9a5b32,
        roughness: 0.8,
        metalness: 0.0,
        flatShading: true,
      }),
      birdBreast: new THREE.MeshStandardMaterial({
        color: 0xd4a373,
        roughness: 0.82,
        metalness: 0.0,
        flatShading: true,
      }),
      birdSkyBlue: new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        roughness: 0.65,
        metalness: 0.0,
        flatShading: true,
      }),
      birdBeakGold: new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.45,
        metalness: 0.1,
        flatShading: true,
      }),
      birdEyeDark: new THREE.MeshBasicMaterial({ color: 0x0f172a }),
      scarabShell: new THREE.MeshStandardMaterial({
        color: 0x342a4f,
        roughness: 0.4,
        metalness: 0.3,
        flatShading: true,
      }),
      scarabDark: new THREE.MeshStandardMaterial({
        color: 0x1c162b,
        roughness: 0.55,
        metalness: 0.2,
        flatShading: true,
      }),
      scarabRuneGlow: new THREE.MeshBasicMaterial({ color: 0x2dd4bf }),
    },
  };
}

function makeCachedCritterMesh(geo: THREE.BufferGeometry, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = false;
  m.receiveShadow = false;
  m.userData.sharedCritterAsset = true;
  return m;
}

export function buildForestBirdMesh(cache: CritterAssetCache): {
  group: THREE.Group;
  leftWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
} {
  const group = new THREE.Group();
  const g = cache.geometries;
  const m = cache.materials;

  // Body facing -Z (matches yaw convention)
  const body = makeCachedCritterMesh(g.birdBody, m.birdBrown);
  body.scale.set(0.88, 0.82, 1.32);

  const breast = makeCachedCritterMesh(g.birdBody, m.birdBreast);
  breast.scale.set(0.76, 0.62, 0.96);
  breast.position.set(0, -0.09, -0.05);

  const head = makeCachedCritterMesh(g.birdHead, m.birdBrown);
  head.position.set(0, 0.16, -0.34);

  const cheek = makeCachedCritterMesh(g.birdHead, m.birdSkyBlue);
  cheek.scale.set(0.95, 0.58, 0.72);
  cheek.position.set(0, 0.12, -0.39);

  const beak = makeCachedCritterMesh(g.birdBeak, m.birdBeakGold);
  beak.rotation.x = -Math.PI / 2;
  beak.position.set(0, 0.13, -0.57);

  const eyeL = makeCachedCritterMesh(g.birdEye, m.birdEyeDark);
  eyeL.position.set(-0.13, 0.18, -0.45);
  const eyeR = makeCachedCritterMesh(g.birdEye, m.birdEyeDark);
  eyeR.position.set(0.13, 0.18, -0.45);

  const tail = makeCachedCritterMesh(g.birdTail, m.birdBrown);
  tail.position.set(0, 0.04, 0.5);
  tail.rotation.x = 0.15;

  const tailTrim = makeCachedCritterMesh(g.birdTail, m.birdSkyBlue);
  tailTrim.scale.set(0.78, 0.9, 0.42);
  tailTrim.position.set(0, 0.05, 0.62);
  tailTrim.rotation.x = 0.15;

  // Left wing pivot (-X)
  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(-0.22, 0.08, -0.04);
  const lwInner = makeCachedCritterMesh(g.birdWingInner, m.birdBrown);
  lwInner.position.set(-0.24, 0, 0.02);
  const lwTip = makeCachedCritterMesh(g.birdWingTip, m.birdSkyBlue);
  lwTip.position.set(-0.56, 0.02, 0.06);
  lwTip.rotation.y = 0.16;
  leftWingPivot.add(lwInner, lwTip);

  // Right wing pivot (+X)
  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(0.22, 0.08, -0.04);
  const rwInner = makeCachedCritterMesh(g.birdWingInner, m.birdBrown);
  rwInner.position.set(0.24, 0, 0.02);
  const rwTip = makeCachedCritterMesh(g.birdWingTip, m.birdSkyBlue);
  rwTip.position.set(0.56, 0.02, 0.06);
  rwTip.rotation.y = -0.16;
  rightWingPivot.add(rwInner, rwTip);

  group.add(body, breast, head, cheek, beak, eyeL, eyeR, tail, tailTrim, leftWingPivot, rightWingPivot);
  group.scale.setScalar(0.55);
  return { group, leftWingPivot, rightWingPivot };
}

export function buildDungeonScarabMesh(cache: CritterAssetCache): {
  group: THREE.Group;
  legPivots: THREE.Group[];
} {
  const group = new THREE.Group();
  const g = cache.geometries;
  const m = cache.materials;

  // Domed obsidian-violet shell (head faces -Z, back faces +Y away from wall)
  const elytra = makeCachedCritterMesh(g.scarabElytra, m.scarabShell);
  elytra.scale.set(0.95, 0.56, 1.32);
  elytra.position.set(0, 0.12, 0.08);

  const pronotum = makeCachedCritterMesh(g.scarabPronotum, m.scarabDark);
  pronotum.scale.set(1.0, 0.55, 0.72);
  pronotum.position.set(0, 0.1, -0.32);

  const head = makeCachedCritterMesh(g.scarabPronotum, m.scarabDark);
  head.scale.set(0.68, 0.42, 0.52);
  head.position.set(0, 0.07, -0.5);

  const mandL = makeCachedCritterMesh(g.scarabMandible, m.scarabShell);
  mandL.position.set(-0.11, 0.06, -0.66);
  mandL.rotation.set(-Math.PI / 2, 0, -0.32);
  const mandR = makeCachedCritterMesh(g.scarabMandible, m.scarabShell);
  mandR.position.set(0.11, 0.06, -0.66);
  mandR.rotation.set(-Math.PI / 2, 0, 0.32);

  // Glowing cyan-emerald eyes + dorsal rune accents
  const eyeL = makeCachedCritterMesh(g.scarabRune, m.scarabRuneGlow);
  eyeL.scale.set(0.75, 0.9, 0.65);
  eyeL.position.set(-0.1, 0.11, -0.56);
  const eyeR = makeCachedCritterMesh(g.scarabRune, m.scarabRuneGlow);
  eyeR.scale.set(0.75, 0.9, 0.65);
  eyeR.position.set(0.1, 0.11, -0.56);

  const rune1 = makeCachedCritterMesh(g.scarabRune, m.scarabRuneGlow);
  rune1.position.set(-0.11, 0.29, 0.04);
  rune1.rotation.y = 0.24;
  const rune2 = makeCachedCritterMesh(g.scarabRune, m.scarabRuneGlow);
  rune2.position.set(0.11, 0.29, 0.04);
  rune2.rotation.y = -0.24;
  const rune3 = makeCachedCritterMesh(g.scarabRune, m.scarabRuneGlow);
  rune3.scale.setScalar(0.8);
  rune3.position.set(-0.08, 0.28, 0.2);
  const rune4 = makeCachedCritterMesh(g.scarabRune, m.scarabRuneGlow);
  rune4.scale.setScalar(0.8);
  rune4.position.set(0.08, 0.28, 0.2);

  // 6 animated scuttling legs (3 left, 3 right)
  const legPivots: THREE.Group[] = [];
  const legZs = [-0.26, 0.04, 0.3];
  for (let i = 0; i < 3; i++) {
    for (const side of [-1, 1] as const) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.24, 0.06, legZs[i]);
      const leg = makeCachedCritterMesh(g.scarabLeg, m.scarabDark);
      leg.position.set(side * 0.14, -0.02, 0);
      leg.rotation.z = -side * 0.28;
      pivot.add(leg);
      group.add(pivot);
      legPivots.push(pivot);
    }
  }

  group.add(elytra, pronotum, head, mandL, mandR, eyeL, eyeR, rune1, rune2, rune3, rune4);
  group.scale.setScalar(0.55);
  return { group, legPivots };
}

export function disposeCritterAssetCache(cache: CritterAssetCache): void {
  for (const geo of Object.values(cache.geometries)) {
    geo.dispose();
  }
  for (const mat of Object.values(cache.materials)) {
    mat.dispose();
  }
}




