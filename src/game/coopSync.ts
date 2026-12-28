import {
  ELITE_AFFIX_IDS,
  REAGENTS,
  type DifficultyTier,
  type EliteAffixId,
  type LabyrinthMultiplayerMode,
  type LabyrinthStageId,
  type ReagentId,
} from './spells';

export type CoopMapMode = 'arena' | 'labyrinth';

export const COOP_SAVE_STORAGE_KEY_PREFIX = 'vox_arcanum_coop_world_save_v1_';
export const COOP_LATEST_SAVE_KEY = 'vox_arcanum_coop_latest_room_v1';

export interface CoopEnemyManifestEntry {
  id: string;
  archetype: string;
  stage: number;
  hp: number;
  maxHp: number;
  baseMaxHp: number;
  x: number;
  y: number;
  z: number;
  state: string;
  killed: boolean;
  eliteAffix: EliteAffixId | null;
  hasSplitWorm?: boolean;
}

export interface CoopCampfireSnapshot {
  id: string;
  x: number;
  z: number;
  isLit: boolean;
}

export interface CoopBedSnapshot {
  id: string;
  x: number;
  z: number;
  rotY: number;
}

export interface CoopWallSnapshot {
  id: string;
  x: number;
  z: number;
  rotY: number;
  isBuilt: boolean;
}

export interface CoopCritterSnapshot {
  id: string;
  kind: 'bird' | 'scarab';
  alive: boolean;
  respawnTimer: number;
}

export interface CoopDroppedLootSnapshot {
  syncId: string;
  reagentId: ReagentId;
  amount: number;
  x: number;
  z: number;
}

export interface CoopHarvestedNodeSnapshot {
  id: string;
  cooldown: number;
}

export interface CoopWorldSnapshot {
  version: 1;
  savedAtMs: number;
  roomCode: string;
  hostProfileId: string;
  hostName: string;
  mapMode: CoopMapMode;
  labyrinthStage: LabyrinthStageId;
  difficultyTier: DifficultyTier;
  labyrinthMultiplayerMode: LabyrinthMultiplayerMode;
  enemies: CoopEnemyManifestEntry[];
  killedEnemyIds: string[];
  campfires: CoopCampfireSnapshot[];
  bed: CoopBedSnapshot | null;
  builtWalls: CoopWallSnapshot[];
  openedChestIds: string[];
  activatedRuneButtonIds: string[];
  triggeredFloorTrapIds: string[];
  disabledLaserTrapIds: string[];
  harvestedNodes: CoopHarvestedNodeSnapshot[];
  explodedBarrelIds: string[];
  critters: CoopCritterSnapshot[];
  droppedLoot: CoopDroppedLootSnapshot[];
}

export interface CoopSaveSummary {
  roomCode: string;
  stage: LabyrinthStageId;
  difficultyTier: DifficultyTier;
  aliveEnemiesCount: number;
  killedEnemiesCount: number;
  hasCampfire: boolean;
  hasLitCampfire: boolean;
  hostName: string;
  savedAtMs: number;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
}

function isValidEliteAffix(v: unknown): v is EliteAffixId {
  return typeof v === 'string' && (ELITE_AFFIX_IDS as readonly string[]).includes(v);
}

function isValidReagentId(v: unknown): v is ReagentId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(REAGENTS, v);
}

function clampFinite(val: unknown, fallback = 0): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function sanitizeStage(val: unknown): LabyrinthStageId {
  if (val === 0 || val === 1 || val === 2 || val === 3 || val === 4 || val === 5) {
    return val;
  }
  return 1;
}

function sanitizeDifficulty(val: unknown): DifficultyTier {
  if (val === 0 || val === 1 || val === 2) {
    return val;
  }
  return 1;
}

function normalizeTwoDigitRoom(raw: unknown): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length >= 2) return digits.slice(0, 2);
  return '';
}

export function sanitizeCoopWorldSnapshot(raw: unknown): CoopWorldSnapshot | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const roomCode = normalizeTwoDigitRoom(obj.roomCode);
  if (!roomCode) return null;

  const mapMode: CoopMapMode = obj.mapMode === 'arena' ? 'arena' : 'labyrinth';
  const labyrinthStage = sanitizeStage(obj.labyrinthStage);
  const difficultyTier = sanitizeDifficulty(obj.difficultyTier);
  const labyrinthMultiplayerMode: LabyrinthMultiplayerMode =
    obj.labyrinthMultiplayerMode === 'parallel' ? 'parallel' : 'shared';

  const enemies: CoopEnemyManifestEntry[] = [];
  if (Array.isArray(obj.enemies)) {
    for (const item of obj.enemies) {
      if (!item || typeof item !== 'object') continue;
      const e = item as Record<string, unknown>;
      if (typeof e.id !== 'string' || !e.id) continue;
      const maxHp = Math.max(1, Math.round(clampFinite(e.maxHp, 100)));
      const hp = Math.max(0, Math.min(maxHp, Math.round(clampFinite(e.hp, maxHp))));
      const baseMaxHp = Math.max(1, Math.round(clampFinite(e.baseMaxHp, maxHp)));
      const eliteAffix: EliteAffixId | null = isValidEliteAffix(e.eliteAffix)
        ? e.eliteAffix
        : null;
      enemies.push({
        id: e.id.slice(0, 80),
        archetype: typeof e.archetype === 'string' && e.archetype ? e.archetype.slice(0, 48) : 'rat_swarmer',
        stage: sanitizeStage(e.stage ?? labyrinthStage),
        hp,
        maxHp,
        baseMaxHp,
        x: Number(clampFinite(e.x, 0).toFixed(2)),
        y: Number(clampFinite(e.y, 0).toFixed(2)),
        z: Number(clampFinite(e.z, 0).toFixed(2)),
        state: typeof e.state === 'string' && e.state ? e.state.slice(0, 24) : 'idle',
        killed: Boolean(e.killed) || hp <= 0,
        eliteAffix,
        hasSplitWorm: Boolean(e.hasSplitWorm),
      });
    }
  }

  const killedEnemyIdsSet = new Set<string>();
  if (Array.isArray(obj.killedEnemyIds)) {
    for (const id of obj.killedEnemyIds) {
      if (typeof id === 'string' && id) killedEnemyIdsSet.add(id.slice(0, 80));
    }
  }
  for (const e of enemies) {
    if (e.killed) killedEnemyIdsSet.add(e.id);
  }

  const campfires: CoopCampfireSnapshot[] = [];
  if (Array.isArray(obj.campfires)) {
    for (const item of obj.campfires) {
      if (!item || typeof item !== 'object') continue;
      const c = item as Record<string, unknown>;
      if (typeof c.id !== 'string' || !c.id) continue;
      campfires.push({
        id: c.id.slice(0, 64),
        x: Number(clampFinite(c.x, 0).toFixed(2)),
        z: Number(clampFinite(c.z, 0).toFixed(2)),
        isLit: Boolean(c.isLit),
      });
    }
  }

  let bed: CoopBedSnapshot | null = null;
  if (obj.bed && typeof obj.bed === 'object') {
    const b = obj.bed as Record<string, unknown>;
    if (typeof b.id === 'string' && b.id) {
      bed = {
        id: b.id.slice(0, 64),
        x: Number(clampFinite(b.x, 0).toFixed(2)),
        z: Number(clampFinite(b.z, 0).toFixed(2)),
        rotY: Number(clampFinite(b.rotY, 0).toFixed(2)),
      };
    }
  }

  const builtWalls: CoopWallSnapshot[] = [];
  if (Array.isArray(obj.builtWalls)) {
    for (const item of obj.builtWalls) {
      if (!item || typeof item !== 'object') continue;
      const w = item as Record<string, unknown>;
      if (typeof w.id !== 'string' || !w.id) continue;
      builtWalls.push({
        id: w.id.slice(0, 64),
        x: Number(clampFinite(w.x, 0).toFixed(2)),
        z: Number(clampFinite(w.z, 0).toFixed(2)),
        rotY: Number(clampFinite(w.rotY, 0).toFixed(2)),
        isBuilt: w.isBuilt !== false,
      });
    }
  }

  const sanitizeStringList = (val: unknown): string[] => {
    if (!Array.isArray(val)) return [];
    const seen = new Set<string>();
    for (const item of val) {
      if (typeof item === 'string' && item) {
        seen.add(item.slice(0, 80));
      }
    }
    return Array.from(seen);
  };

  const harvestedNodes: CoopHarvestedNodeSnapshot[] = [];
  if (Array.isArray(obj.harvestedNodes)) {
    for (const item of obj.harvestedNodes) {
      if (!item || typeof item !== 'object') continue;
      const h = item as Record<string, unknown>;
      if (typeof h.id !== 'string' || !h.id) continue;
      const cd = Math.max(0, clampFinite(h.cooldown, 0));
      if (cd > 0) {
        harvestedNodes.push({
          id: h.id.slice(0, 64),
          cooldown: Number(cd.toFixed(1)),
        });
      }
    }
  }

  const critters: CoopCritterSnapshot[] = [];
  if (Array.isArray(obj.critters)) {
    for (const item of obj.critters) {
      if (!item || typeof item !== 'object') continue;
      const cr = item as Record<string, unknown>;
      if (typeof cr.id !== 'string' || !cr.id) continue;
      critters.push({
        id: cr.id.slice(0, 64),
        kind: cr.kind === 'scarab' ? 'scarab' : 'bird',
        alive: Boolean(cr.alive),
        respawnTimer: Math.max(0, Number(clampFinite(cr.respawnTimer, 0).toFixed(1))),
      });
    }
  }

  const droppedLoot: CoopDroppedLootSnapshot[] = [];
  if (Array.isArray(obj.droppedLoot)) {
    for (const item of obj.droppedLoot) {
      if (!item || typeof item !== 'object') continue;
      const d = item as Record<string, unknown>;
      if (typeof d.syncId !== 'string' || !d.syncId || !isValidReagentId(d.reagentId)) continue;
      droppedLoot.push({
        syncId: d.syncId.slice(0, 80),
        reagentId: d.reagentId,
        amount: Math.max(1, Math.round(clampFinite(d.amount, 1))),
        x: Number(clampFinite(d.x, 0).toFixed(2)),
        z: Number(clampFinite(d.z, 0).toFixed(2)),
      });
    }
  }

  return {
    version: 1,
    savedAtMs: Math.max(0, Math.round(clampFinite(obj.savedAtMs, Date.now()))),
    roomCode,
    hostProfileId:
      typeof obj.hostProfileId === 'string' && obj.hostProfileId
        ? obj.hostProfileId.slice(0, 80)
        : 'local_host',
    hostName:
      typeof obj.hostName === 'string' && obj.hostName.trim()
        ? obj.hostName.trim().slice(0, 40)
        : 'Арканист',
    mapMode,
    labyrinthStage,
    difficultyTier,
    labyrinthMultiplayerMode,
    enemies,
    killedEnemyIds: Array.from(killedEnemyIdsSet),
    campfires,
    bed,
    builtWalls,
    openedChestIds: sanitizeStringList(obj.openedChestIds),
    activatedRuneButtonIds: sanitizeStringList(obj.activatedRuneButtonIds),
    triggeredFloorTrapIds: sanitizeStringList(obj.triggeredFloorTrapIds),
    disabledLaserTrapIds: sanitizeStringList(obj.disabledLaserTrapIds),
    harvestedNodes,
    explodedBarrelIds: sanitizeStringList(obj.explodedBarrelIds),
    critters,
    droppedLoot,
  };
}

/**
 * Resolves where the host (or rejoining player) spawns when continuing a saved co-op run:
 * - If a campfire is placed in the saved world, spawn safely beside the campfire.
 * - Otherwise spawn at the level's starting coordinates.
 */
export function resolveCoopResumeSpawnPosition(
  snapshot: Pick<CoopWorldSnapshot, 'campfires'>,
  defaultStartX: number,
  defaultStartZ: number
): { x: number; z: number; atCampfire: boolean } {
  if (snapshot.campfires.length > 0) {
    const activeCampfire = snapshot.campfires[snapshot.campfires.length - 1];
    return {
      x: Number((activeCampfire.x + 1.8).toFixed(2)),
      z: Number((activeCampfire.z + 1.8).toFixed(2)),
      atCampfire: true,
    };
  }
  return {
    x: Number(defaultStartX.toFixed(2)),
    z: Number(defaultStartZ.toFixed(2)),
    atCampfire: false,
  };
}

/**
 * In co-op mode (connected/active room), opening Pause/Settings or Grimoire MUST NOT
 * pause simulation so enemies, timers, and partner actions stay alive in real time.
 */
export function shouldPauseSimulationOnOverlay(opts: {
  isCoopRoomActive: boolean;
  labyrinthMultiplayerMode: LabyrinthMultiplayerMode;
}): boolean {
  if (opts.isCoopRoomActive && opts.labyrinthMultiplayerMode === 'shared') {
    return false;
  }
  return true;
}

/**
 * Authoritative Host election:
 * 1. If any player explicitly created or loaded the room (`isHost: true`), that player is authoritative Host.
 * 2. Otherwise fall back to earliest `joinedAtMs` (deterministic tie-break by `id`).
 */
export function electAuthoritativeHostId(
  players: Iterable<{ id: string; joinedAtMs: number; isHost?: boolean }>
): string | null {
  let hostWinner: { id: string; joinedAtMs: number } | null = null;
  let fallbackWinner: { id: string; joinedAtMs: number } | null = null;

  for (const p of players) {
    if (p.isHost) {
      if (
        !hostWinner ||
        p.joinedAtMs < hostWinner.joinedAtMs ||
        (p.joinedAtMs === hostWinner.joinedAtMs && p.id < hostWinner.id)
      ) {
        hostWinner = p;
      }
    }
    if (
      !fallbackWinner ||
      p.joinedAtMs < fallbackWinner.joinedAtMs ||
      (p.joinedAtMs === fallbackWinner.joinedAtMs && p.id < fallbackWinner.id)
    ) {
      fallbackWinner = p;
    }
  }
  return (hostWinner ?? fallbackWinner)?.id ?? null;
}

export interface CoopEnemyReconcileDiff {
  shouldKill: boolean;
  shouldRebuildEliteVisuals: boolean;
  nextEliteAffix: EliteAffixId | null;
  nextMaxHp: number;
  nextHp: number;
  hpChanged: boolean;
}

/**
 * Computes exact reconciliation actions for a client enemy against the Host's authoritative record
 * so elites, affixes, maxHp, and living/dead states never diverge between players.
 */
export function computeCoopEnemySyncDiff(
  local: {
    hp: number;
    maxHp: number;
    eliteAffix: EliteAffixId | null;
    isKo: boolean;
  },
  host: {
    hp: number;
    maxHp: number;
    eliteAffix?: EliteAffixId | null;
    killed?: boolean;
  }
): CoopEnemyReconcileDiff {
  const hostMaxHp = Math.max(1, Math.round(host.maxHp));
  const hostHp = Math.max(0, Math.min(hostMaxHp, Math.round(host.hp)));
  const shouldKill = Boolean(host.killed) || hostHp <= 0;
  const nextEliteAffix: EliteAffixId | null =
    host.eliteAffix !== undefined ? host.eliteAffix : local.eliteAffix;
  const shouldRebuildEliteVisuals =
    !shouldKill &&
    (nextEliteAffix !== local.eliteAffix || hostMaxHp !== Math.round(local.maxHp));
  const hpChanged = !shouldKill && Math.round(local.hp) !== hostHp;

  return {
    shouldKill,
    shouldRebuildEliteVisuals,
    nextEliteAffix,
    nextMaxHp: hostMaxHp,
    nextHp: shouldKill ? 0 : hostHp,
    hpChanged,
  };
}

function resolveDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore storage restriction
  }
  return null;
}

export function saveCoopWorldSnapshotToStorage(
  snapshot: CoopWorldSnapshot,
  storage?: StorageLike | null
): boolean {
  const store = storage ?? resolveDefaultStorage();
  if (!store) return false;
  const clean = sanitizeCoopWorldSnapshot(snapshot);
  if (!clean) return false;
  try {
    store.setItem(`${COOP_SAVE_STORAGE_KEY_PREFIX}${clean.roomCode}`, JSON.stringify(clean));
    store.setItem(COOP_LATEST_SAVE_KEY, clean.roomCode);
    return true;
  } catch {
    return false;
  }
}

export function loadCoopWorldSnapshotForRoom(
  roomCode: string,
  storage?: StorageLike | null
): CoopWorldSnapshot | null {
  const store = storage ?? resolveDefaultStorage();
  if (!store) return null;
  const code = normalizeTwoDigitRoom(roomCode);
  if (!code) return null;
  try {
    const raw = store.getItem(`${COOP_SAVE_STORAGE_KEY_PREFIX}${code}`);
    if (!raw) return null;
    return sanitizeCoopWorldSnapshot(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function loadLatestCoopWorldSnapshot(
  storage?: StorageLike | null
): CoopWorldSnapshot | null {
  const store = storage ?? resolveDefaultStorage();
  if (!store) return null;
  try {
    const latestRoom = store.getItem(COOP_LATEST_SAVE_KEY);
    if (!latestRoom) return null;
    return loadCoopWorldSnapshotForRoom(latestRoom, store);
  } catch {
    return null;
  }
}

export function clearCoopWorldSnapshotForRoom(
  roomCode: string,
  storage?: StorageLike | null
): void {
  const store = storage ?? resolveDefaultStorage();
  if (!store) return;
  const code = normalizeTwoDigitRoom(roomCode);
  if (!code) return;
  try {
    store.removeItem?.(`${COOP_SAVE_STORAGE_KEY_PREFIX}${code}`);
    if (store.getItem(COOP_LATEST_SAVE_KEY) === code) {
      store.removeItem?.(COOP_LATEST_SAVE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function summarizeCoopSave(snapshot: CoopWorldSnapshot): CoopSaveSummary {
  const aliveEnemiesCount = snapshot.enemies.filter((e) => !e.killed && e.hp > 0).length;
  const killedEnemiesCount = snapshot.killedEnemyIds.length;
  const hasCampfire = snapshot.campfires.length > 0;
  const hasLitCampfire = snapshot.campfires.some((c) => c.isLit);
  return {
    roomCode: snapshot.roomCode,
    stage: snapshot.labyrinthStage,
    difficultyTier: snapshot.difficultyTier,
    aliveEnemiesCount,
    killedEnemiesCount,
    hasCampfire,
    hasLitCampfire,
    hostName: snapshot.hostName,
    savedAtMs: snapshot.savedAtMs,
  };
}
